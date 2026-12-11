// Builds the post snapshot (data/blog-feed.json) from the hub checkouts. A post counts only when the hub's live
// sitemap lists it, so drafts and posts that were pushed but not deployed yet stay out of the counts and the feed.
import { assertFeedItems, type FeedItem } from '../../site/lib/feed.ts';
import { absoluteUrl, HUBS, hubHref, postHref } from '../../site/lib/hubs.ts';
import { type PostFile, readHubPosts, text } from './hub-files.ts';

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** One snapshot row from a post's frontmatter. Throws on a hub mismatch or a missing slug. */
export function toFeedItem(post: PostFile): FeedItem {
  const where = `${post.hub}/${post.rel}`;
  const data = post.data;
  if (!data) throw new Error(`${where}: missing frontmatter`);
  const hub = text(data.hub);
  if (hub !== post.hub) throw new Error(`${where}: frontmatter hub "${hub}" is not "${post.hub}"`);
  const published = text(data.published);
  const type = text(data.type) === 'pillar' ? 'pillar' : 'supporting';
  return {
    hub,
    slug: text(data.slug),
    title: text(data.title),
    description: text(data.description) || text(data.tldr),
    category: text(data.category),
    type,
    published,
    updated: text(data.updated) || published,
  };
}

/** Post URLs in https://oriz.in/blog/<hub>/sitemap.xml. */
export async function liveUrls(hub: string, fetchImpl: FetchLike = fetch): Promise<Set<string>> {
  const url = absoluteUrl(`${hubHref(hub)}sitemap.xml`);
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  const xml = await response.text();
  return new Set([...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1] ?? ''));
}

export interface HubFeedReport {
  readonly hub: string;
  readonly posts: number;
  readonly kept: number;
  /** Posts in the repo that the live sitemap does not list yet. */
  readonly notLive: readonly string[];
}

export interface BuildFeedOptions {
  readonly root: string;
  /** Check each post against the hub's live sitemap (default true). */
  readonly live?: boolean;
  readonly fetchImpl?: FetchLike;
  readonly readPosts?: (root: string, hub: string) => PostFile[];
}

export async function buildFeed(
  options: BuildFeedOptions,
): Promise<{ items: FeedItem[]; report: HubFeedReport[] }> {
  const { root, live = true, fetchImpl = fetch, readPosts = readHubPosts } = options;
  const items: FeedItem[] = [];
  const report: HubFeedReport[] = [];
  for (const { slug: hub } of HUBS) {
    const posts = readPosts(root, hub).map(toFeedItem);
    const urls = live ? await liveUrls(hub, fetchImpl) : null;
    const kept = urls ? posts.filter((p) => urls.has(absoluteUrl(postHref(p.hub, p.slug)))) : posts;
    const keptSet = new Set(kept);
    items.push(...kept);
    report.push({
      hub,
      posts: posts.length,
      kept: kept.length,
      notLive: posts.filter((p) => !keptSet.has(p)).map((p) => p.slug),
    });
  }
  items.sort((a, b) => a.hub.localeCompare(b.hub) || a.slug.localeCompare(b.slug));
  return { items: assertFeedItems(items), report };
}

export function serializeFeed(items: readonly FeedItem[]): string {
  return `${JSON.stringify(items, null, 2)}\n`;
}
