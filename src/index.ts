import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";
import { registerCommand, runCommand, CommandsRegistry } from "./commands";
import { 
  handlerLogin, 
  handlerRegister, 
  handlerReset,
  handlerUsers,
handlerAgg,
 handlerFeeds,
 middlewareLoggedIn,
handlerFollow,
handlerFollowing,
handlerUnfollow,
handlerBrowse
} from "./commands";
import { handlerAddFeed } from "./commands";

const connectionString = "postgres://alaa:postgres@localhost:5432/gator?sslmode=disable";
const client = postgres(connectionString);

export const db = drizzle(client, { schema });

const commandsRegistry: CommandsRegistry = {};

// تسجيل جميع الأوامر
registerCommand(commandsRegistry, "login", handlerLogin);
registerCommand(commandsRegistry, "register", handlerRegister);
registerCommand(commandsRegistry, "reset", handlerReset);
registerCommand(commandsRegistry, "users", handlerUsers); // أمر جديد
registerCommand(commandsRegistry, "agg", handlerAgg);
registerCommand(commandsRegistry, "addfeed",middlewareLoggedIn(handlerAddFeed));
registerCommand(commandsRegistry, "feeds", handlerFeeds);
registerCommand(commandsRegistry, "follow", middlewareLoggedIn(handlerFollow));
registerCommand(commandsRegistry, "following", middlewareLoggedIn(handlerFollowing));
registerCommand(
  commandsRegistry,
  "unfollow",
  middlewareLoggedIn(handlerUnfollow)
);
registerCommand(commandsRegistry, "browse", middlewareLoggedIn(handlerBrowse));
async function main() {
    const args = process.argv.slice(2);
    if (args.length === 0) {
        console.error("Not enough arguments provided.");
        process.exit(1);
    }

    const cmdName = args[0];
    const cmdArgs = args.slice(1);

    try {
        await runCommand(commandsRegistry, cmdName, ...cmdArgs);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }

    process.exit(0);
}

main();
