// Reads the committed post snapshot (data/blog-feed.json) at build time. Server only.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertFeedItems, type FeedItem } from './feed.ts';

export const SNAPSHOT_FILE = 'data/blog-feed.json';

/** `pnpm build` runs `next build site` from the repo root; `next dev` inside site/ runs one level down. */
export function snapshotPath(cwd: string = process.cwd()): string {
  for (const dir of [cwd, resolve(cwd, '..')]) {
    const file = resolve(dir, SNAPSHOT_FILE);
    if (existsSync(file)) return file;
  }
  throw new Error(`Missing ${SNAPSHOT_FILE} next to ${cwd}. Run pnpm feed in oriz-guides.`);
}

let cached: readonly FeedItem[] | null = null;

export function getFeedItems(): readonly FeedItem[] {
  if (cached) return cached;
  cached = assertFeedItems(JSON.parse(readFileSync(snapshotPath(), 'utf8')) as unknown);
  return cached;
}
