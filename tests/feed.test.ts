import { describe, expect, it, vi } from 'vitest';
import { buildFeed, liveUrls, toFeedItem } from '../scripts/lib/feed-builder.ts';
import type { PostFile } from '../scripts/lib/hub-files.ts';
import {
  assertFeedItems,
  buildRssXml,
  escapeXml,
  FEED_LIMIT,
  type FeedItem,
  newestItems,
  pickFeatured,
  rfc822,
  summarize,
} from '../site/lib/feed.ts';
import { HUBS } from '../site/lib/hubs.ts';

const item = (
  hub: string,
  slug: string,
  published: string,
  type: FeedItem['type'] = 'supporting',
): FeedItem => ({
  hub,
  slug,
  title: `Post ${slug}`,
  description: `About ${slug}`,
  category: 'cat',
  type,
  published,
  updated: published,
});

const post = (hub: string, slug: string, extra: Record<string, unknown> = {}): PostFile => ({
  hub,
  rel: `cat/sub/${slug}.mdx`,
  data: {
    hub,
    slug,
    title: `Title ${slug}`,
    description: 'Desc',
    category: 'cat',
    type: 'supporting',
    published: new Date('2026-12-11T00:00:00Z'),
    ...extra,
  },
  body: '',
});

function sitemapFetch(urls: Record<string, string[]>) {
  return vi.fn(async (input: string) => {
    const hub = /\/blog\/([a-z]+)\/sitemap\.xml$/.exec(input)?.[1] ?? '';
    const locs = (urls[hub] ?? []).map((u) => `<url><loc>${u}</loc></url>`).join('');
    return new Response(`<urlset>${locs}</urlset>`, { status: 200 });
  });
}

describe('feed', () => {
  it('orders newest first and takes turns by hub on the same date', () => {
    const list = newestItems([
      item('tax', 'a', '2026-12-11'),
      item('tax', 'b', '2026-12-11'),
      item('invest', 'c', '2026-12-11'),
      item('invest', 'd', '2026-12-12'),
      item('style', 'e', '2026-01-01'),
    ]);
    expect(list.map((i) => i.slug)).toEqual(['d', 'c', 'a', 'b', 'e']);
  });

  it('escapes XML and formats RFC 822 dates', () => {
    expect(escapeXml('A & B <c> "d" \'e\'\u0001')).toBe('A &amp; B &lt;c&gt; &quot;d&quot; &apos;e&apos;');
    expect(rfc822('2026-12-11')).toBe('Fri, 11 Dec 2026 00:00:00 GMT');
    expect(() => rfc822('2026-13-99')).toThrow();
  });

  it('builds RSS 2.0 with at most 100 items and absolute links', () => {
    const many = Array.from({ length: 120 }, (_, i) =>
      item(HUBS[i % 16]?.slug ?? 'tax', `p-${i}`, '2026-12-11'),
    );
    const xml = buildRssXml(many);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"')).toBe(true);
    expect(xml).toContain(
      '<atom:link href="https://oriz.in/blog/rss.xml" rel="self" type="application/rss+xml"/>',
    );
    expect(xml.match(/<item>/g)).toHaveLength(FEED_LIMIT);
    expect(xml).toContain('<link>https://oriz.in/blog/invest/p-0/</link>');
  });

  it('rejects bad snapshot rows', () => {
    expect(() => assertFeedItems([item('nope', 'a', '2026-12-11')])).toThrow(/unknown hub/);
    expect(() => assertFeedItems([item('tax', 'Bad Slug', '2026-12-11')])).toThrow(/bad slug/);
    expect(() => assertFeedItems([item('tax', 'a', '11-12-2026')])).toThrow(/bad date/);
    expect(() => assertFeedItems([{ ...item('tax', 'a', '2026-12-11'), type: 'x' }])).toThrow(/bad type/);
    expect(() => assertFeedItems([item('tax', 'a', '2026-12-11'), item('tax', 'a', '2026-12-11')])).toThrow(
      /duplicate/,
    );
  });

  it('counts real posts per hub and features the newest pillar', () => {
    const items = [
      item('tax', 'a', '2026-12-10', 'pillar'),
      item('tax', 'b', '2026-12-11'),
      item('tax', 'c', '2026-12-09', 'pillar'),
      item('invest', 'd', '2026-12-11'),
    ];
    const { total, hubs } = summarize(items);
    expect(total).toBe(4);
    expect(hubs).toHaveLength(16);
    expect(hubs.find((h) => h.slug === 'tax')?.count).toBe(3);
    expect(hubs.find((h) => h.slug === 'tax')?.featured?.slug).toBe('a');
    expect(hubs.find((h) => h.slug === 'invest')?.featured?.slug).toBe('d');
    expect(hubs.find((h) => h.slug === 'food')?.count).toBe(0);
    expect(pickFeatured([])).toBeUndefined();
  });
});

describe('feed builder', () => {
  it('turns YAML dates back into YYYY-MM-DD and falls back to tldr', () => {
    const row = toFeedItem(post('tax', 'x', { description: undefined, tldr: 'Short', type: 'pillar' }));
    expect(row).toMatchObject({
      published: '2026-12-11',
      updated: '2026-12-11',
      description: 'Short',
      type: 'pillar',
    });
    expect(() => toFeedItem(post('tax', 'x', { hub: 'invest' }))).toThrow(/frontmatter hub/);
  });

  it('reads post URLs from the hub sitemap with a mocked fetch', async () => {
    const fetchImpl = sitemapFetch({ tax: ['https://oriz.in/blog/tax/a/', 'https://oriz.in/blog/tax/'] });
    const urls = await liveUrls('tax', fetchImpl);
    expect(urls.has('https://oriz.in/blog/tax/a/')).toBe(true);
    expect(fetchImpl).toHaveBeenCalledWith('https://oriz.in/blog/tax/sitemap.xml', expect.anything());
    const failing = vi.fn(async () => new Response('', { status: 404 }));
    await expect(liveUrls('tax', failing)).rejects.toThrow(/404/);
  });

  it('keeps only posts the live sitemap lists', async () => {
    const readPosts = (_root: string, hub: string) =>
      hub === 'tax' ? [post('tax', 'live'), post('tax', 'draft')] : [];
    const fetchImpl = sitemapFetch({ tax: ['https://oriz.in/blog/tax/live/'] });
    const { items, report } = await buildFeed({ root: '.', fetchImpl, readPosts });
    expect(items.map((i) => i.slug)).toEqual(['live']);
    expect(report.find((r) => r.hub === 'tax')).toMatchObject({ posts: 2, kept: 1, notLive: ['draft'] });
    expect(fetchImpl).toHaveBeenCalledTimes(16);

    const offline = await buildFeed({ root: '.', live: false, readPosts });
    expect(offline.items).toHaveLength(2);
  });
});
