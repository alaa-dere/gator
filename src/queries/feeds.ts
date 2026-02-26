import { db } from "../index";
import { feeds, users  } from "../schema";
import { eq } from "drizzle-orm";
import { asc, sql } from "drizzle-orm";

export async function getNextFeedToFetch() {
  const feedsResult = await db
    .select()
    .from(feeds)
    .orderBy(
      sql`${feeds.lastFetchedAt} NULLS FIRST`,
      asc(feeds.lastFetchedAt)
    )
    .limit(1);

  return feedsResult[0]; // ✅ نرجع أول عنصر
}

export const createFeed = async (
  name: string,
  url: string,
  userId: string
) => {
  const result = await db
    .insert(feeds)
    .values({
      name,
      url,
      userId,
    })
    .returning();

  return result[0];
};
export async function getFeedsWithUsers() {
  return await db
    .select({
      id: feeds.id,
      name: feeds.name,
      url: feeds.url,
      userName: users.name,
    })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));
}
export async function getFeedByUrl(url: string) {
  const result = await db
    .select()
    .from(feeds)
    .where(eq(feeds.url, url));

  return result[0];
}
export async function markFeedFetched(feedId: string) {
  await db
    .update(feeds)
    .set({
      lastFetchedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(feeds.id, feedId));
}
