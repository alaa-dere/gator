import { db } from "../index";
import { posts } from "../schema";
import { desc, eq, inArray } from "drizzle-orm";
import { feedFollows, posts } from "../schema";

export async function getPostsForUser(userId: string, limit: number) {
  const followedFeeds = await db
    .select()
    .from(feedFollows)
    .where(eq(feedFollows.userId, userId));

  const feedIds = followedFeeds.map((f) => f.feedId);

  if (feedIds.length === 0) return [];

  const userPosts = await db
    .select()
    .from(posts)
    .where(inArray(posts.feedId, feedIds))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);

  return userPosts;
}

export async function createPost(post: {
  title: string;
  url: string;
  description?: string;
  publishedAt?: Date;
  feedId: string;
}) {
  try {
    await db.insert(posts).values({
      title: post.title,
      url: post.url,
      description: post.description,
      publishedAt: post.publishedAt,
      feedId: post.feedId,
    });
  } catch (err) {
    // Ignore duplicate URL errors
  }
}
