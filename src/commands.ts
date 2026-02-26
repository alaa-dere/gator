import { setUser, readConfig } from "./config.js";
import { createUser, getUserByName, getAllUsers, deleteAllUsers } from "./queries/users";
import { fetchFeed } from "./rss";
import { createFeed,getFeedsWithUsers } from "./queries/feeds";
import type { Feed } from "./schema";
import { getFeedByUrl } from "./queries/feeds";
import { createFeedFollow,getFeedFollowsForUser } from "./queries/feedFollows";
import type { User } from "./schema";
import { deleteFeedFollowByUserAndUrl } from "./queries/feedFollows";
import { parseDuration } from "./utils";
import { scrapeFeeds } from "./scraper";
import { getPostsForUser } from "./queries/posts";

export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;


export const middlewareLoggedIn =
  (handler: UserCommandHandler): CommandHandler =>
  async (cmdName, ...args) => {
    const config = readConfig();
    const username = config.currentUserName;

    if (!username) {
      throw new Error("No current user");
    }

    const user = await getUserByName(username);

    if (!user) {
      throw new Error(`User ${username} not found`);
    }

    // استدعاء الدالة الأصلية مع user
    await handler(cmdName, user, ...args);
  };

export type CommandHandler = (cmdName: string, ...args: string[])=> Promise<void>;


export const handlerBrowse: UserCommandHandler = async (
  cmdName,
  user,
  ...args
) => {
  const limit = args[0] ? parseInt(args[0]) : 2;

  const posts = await getPostsForUser(user.id, limit);

  if (posts.length === 0) {
    console.log("No posts found.");
    return;
  }

  for (const post of posts) {
    console.log(`
Title: ${post.title}
URL: ${post.url}
Published: ${post.publishedAt}
`);
  }
};


export const handlerAgg: CommandHandler = async (cmdName, ...args) => {
  if (args.length === 0) {
    throw new Error("Usage: agg <time_between_reqs>");
  }

  const timeBetweenRequests = parseDuration(args[0]);

  console.log(`Collecting feeds every ${args[0]}...`);

  await scrapeFeeds().catch(console.error);

  const interval = setInterval(() => {
    scrapeFeeds().catch(console.error);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
};

// Login command
export const handlerLogin: CommandHandler = async (cmdName, ...args) => {
  if (args.length === 0) {
    throw new Error("Username is required for login");
  }

  const username = args[0];

  const user = await getUserByName(username);
  if (!user) {
    throw new Error(`User '${username}' does not exist`);
  }

  await setUser(username, "postgres://example?sslmode=disable");
  console.log(`User has been set to ${username}`);
};

// Register command
export const handlerRegister: CommandHandler = async (cmdName, ...args) => {
 if (args.length === 0) {
    throw new Error("Username is required for register");
  }

  const username = args[0];

  const existingUser = await getUserByName(username);
  if (existingUser) {
    throw new Error(`User '${username}' already exists`);
  }

  const newUser = await createUser(username);

  await setUser(username, "postgres://example?sslmode=disable");
  console.log(`User created:`, newUser);
};
// Reset command
export const handlerReset: CommandHandler = async (cmdName, ...args) => {
 try {
    await deleteAllUsers();
    console.log("Database reset successfully");
    process.exit(0);
  } catch (error) {
    console.error("Failed to reset database:", error);
    process.exit(1);
  }
};

export const handlerUsers: CommandHandler = async (cmdName, ...args) => {
 try {
    const users = await getAllUsers();

    let currentUser = "";
    try {
      const config = readConfig();
      currentUser = config.currentUserName;
    } catch (error) {
    }

    if (users.length === 0) {
      console.log("No users found");
    } else {
      for (const user of users) {
        if (user.name === currentUser) {
          console.log(`* ${user.name} (current)`);
        } else {
          console.log(`* ${user.name}`);
        }
      }
    }

    process.exit(0);
  } catch (error) {
    console.error("Failed to list users:", error);
    process.exit(1);
  }
};

// Commands registry
export type CommandsRegistry = Record<string, CommandHandler>;

export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
) {
  registry[cmdName] = handler;
}

// Run command
export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
) {
  const handler = registry[cmdName];
  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }
  await handler(cmdName, ...args);
}
export function printFeed(feed: Feed, user: User) {
  console.log("Feed created:");
  console.log("ID:", feed.id);
  console.log("Created At:", feed.createdAt);
  console.log("Updated At:", feed.updatedAt);
  console.log("Name:", feed.name);
  console.log("URL:", feed.url);
  console.log("User:", user.name);
}



export const handlerAddFeed: CommandHandler = async (
  cmdName,
  user,
  ...args
) => {
  if (args.length < 2) {
    throw new Error("Usage: addfeed <name> <url>");
  }

  const [name, url] = args;


  if (!user) {
    throw new Error("User not found");
  }

  const feed = await createFeed(name, url, user.id);

  printFeed(feed, user);
const follow = await createFeedFollow(user.id, feed.id);

// اطبع معلومات المتابعة
console.log("User is now following:");
console.log("Feed:", follow.feedName);
console.log("User:", follow.userName);
};
export const handlerFeeds: CommandHandler = async (cmdName, ...args) => {
  if (args.length > 0) {
    throw new Error("Usage: feeds");
  }

  const allFeeds = await getFeedsWithUsers();

  if (allFeeds.length === 0) {
    console.log("No feeds found");
    return;
  }

  for (const feed of allFeeds) {
    console.log("Name:", feed.name);
    console.log("URL:", feed.url);
    console.log("User:", feed.userName);
    console.log("-------------");
  }
};
export const handlerFollow: CommandHandler = async (cmdName,user, ...args) => {
  if (args.length !== 1) {
    throw new Error("Usage: follow <url>");
  }

  const url = args[0];


  const feed = await getFeedByUrl(url);

  if (!feed) {
    throw new Error("Feed not found");
  }

  const follow = await createFeedFollow(user.id, feed.id);

  console.log("Feed:", follow.feedName);
  console.log("User:", follow.userName);
};
export const handlerFollowing: CommandHandler = async (  cmdName,
  user,
  ...args) => {


  const follows = await getFeedFollowsForUser(user.id);

  for (const follow of follows) {
    console.log(follow.feedName);
  }
};
export const handlerUnfollow: UserCommandHandler = async (
  cmdName,
  user,
  ...args
) => {
  if (args.length === 0) {
    throw new Error("Usage: unfollow <feed-url>");
  }

  const [feedUrl] = args;

  try {
    const result = await deleteFeedFollowByUserAndUrl(user.id, feedUrl);
const displayName = user.name ?? user.username ?? `User ${user.id}`;
    console.log(`${displayName} has unfollowed '${result.feedName}'`);
} catch (err) {
    if (err.message.includes("not found")) {
      console.log(`No subscription found for: ${feedUrl}`);
    } else {
      console.error("Error while unfollowing:", err.message);
    }
  }
};
