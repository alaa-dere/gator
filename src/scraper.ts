import { getNextFeedToFetch, markFeedFetched } from "./queries/feeds";
import { fetchFeed } from "./rss";
import { createPost } from "./queries/posts";

export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) return;

  console.log(`Fetching feed: ${feed.name}`);

  await markFeedFetched(feed.id);

  const rss = await fetchFeed(feed.url);

  for (const item of rss.channel.item) {
    let publishedAt: Date | undefined;

    if (item.pubDate) {
      publishedAt = new Date(item.pubDate);
    }

    await createPost({
      title: item.title,
      url: item.link,
      description: item.description,
      publishedAt,
      feedId: feed.id,
    });
  }

  console.log(`Saved posts from ${feed.name}`);
}
