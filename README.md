# Gator CLI
Gator is a command-line tool to manage and read RSS feeds. Users can add feeds, follow/unfollow feeds, aggregate posts, and browse the latest posts.
## Requirements
- Node.js 
- npm
- PostgreSQL database
## Setup
 Clone the repository:

git clone https://github.com/alaa-dere/gator.git
cd gator

## Install dependencies:
npm install

## Configure database:

Create a config.json file in the root of the project:

{
  "dbUrl": "postgres://postgres:postgres@localhost:5432/gator?sslmode=disable"
}

## Run migrations:
npx drizzle-kit generate
npx drizzle-kit migrate

## Usage

Run commands using npm:

npm run start <command> [args]

## Commands

-Register a user

npm run start register <username>

-Login as a user

npm run start login <username>

-Add a feed

npm run start addfeed "Feed Name" <feed-url>

-Follow a feed

npm run start follow <feed-url>

-Unfollow a feed

npm run start unfollow <feed-url>

-Aggregate feeds (fetch posts continuously)

npm run start agg <interval>

# Example: npm run start agg 10s

Browse posts (view posts from feeds you follow)

npm run start browse [limit]

# Default limit is 2


The CLI keeps track of the current user in the config file.

Be careful not to overload feed servers when running agg.
