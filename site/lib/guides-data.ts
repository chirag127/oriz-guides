// Reads the committed guide snapshot (data/guides.json) at build time. Server only.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertGuides, type GuideRecord } from './guides.ts';

export const GUIDES_FILE = 'data/guides.json';

export function guidesPath(cwd: string = process.cwd()): string {
  for (const dir of [cwd, resolve(cwd, '..')]) {
    const file = resolve(dir, GUIDES_FILE);
    if (existsSync(file)) return file;
  }
  throw new Error(`Missing ${GUIDES_FILE} next to ${cwd}. Run pnpm guides in oriz-guides.`);
}

let cached: readonly GuideRecord[] | null = null;

export function getGuides(): readonly GuideRecord[] {
  if (cached) return cached;
  cached = assertGuides(JSON.parse(readFileSync(guidesPath(), 'utf8')) as unknown);
  return cached;
}
