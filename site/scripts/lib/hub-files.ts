// Reads hub checkouts under hubs/oriz-blog-<slug>/: post files, frontmatter, migration lists and taxonomies.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { hubRepo } from '../../src/lib/hubs.ts';

export const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;

export type Frontmatter = Record<string, unknown>;

/** The YAML frontmatter of an MDX file, or null when the file has none. Dates stay `YYYY-MM-DD` strings. */
export function readFrontmatter(source: string): Frontmatter | null {
  const match = FRONTMATTER.exec(source);
  if (!match) return null;
  const data: unknown = parse(match[1] ?? '');
  return data && typeof data === 'object' && !Array.isArray(data) ? (data as Frontmatter) : null;
}

/** The text after the frontmatter. */
export function readBody(source: string): string {
  const match = FRONTMATTER.exec(source);
  return match ? source.slice(match[0].length) : source;
}

/** A frontmatter value as text. YAML timestamps are turned back into `YYYY-MM-DD`. */
export function text(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

export function hubDir(root: string, hub: string): string {
  return join(root, '..', 'subs', hubRepo(hub));
}

export function listFiles(dir: string, extension: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) return listFiles(full, extension);
      return entry.name.endsWith(extension) ? [full] : [];
    })
    .sort();
}

export interface PostFile {
  readonly hub: string;
  /** Path inside the hub's content/ folder, with forward slashes. */
  readonly rel: string;
  readonly data: Frontmatter | null;
  readonly body: string;
}

/** Every MDX post of a hub. Throws when the hub has no content/ folder (a missing submodule checkout). */
export function readHubPosts(root: string, hub: string): PostFile[] {
  const content = join(hubDir(root, hub), 'content');
  if (!existsSync(content)) {
    throw new Error(`Missing ${content}. Run: git submodule update --init hubs/${hubRepo(hub)}`);
  }
  return listFiles(content, '.mdx').map((file) => {
    const source = readFileSync(file, 'utf8');
    return {
      hub,
      rel: relative(content, file).split(sep).join('/'),
      data: readFrontmatter(source),
      body: readBody(source),
    };
  });
}

export interface MigrationItem {
  readonly old_path?: string;
  readonly old_url_guess?: string | null;
  readonly new_slug?: string;
  readonly status?: string;
  /** Hub that owns new_slug when it is not the hub whose migration.json lists the item (invest uses `hub`, health `owner_hub`). */
  readonly hub?: string;
  readonly owner_hub?: string;
}

/** The hub whose post new_slug names: the item's own `hub` or `owner_hub`, else the listing hub. */
export function targetHub(item: MigrationItem, listingHub: string): string {
  return item.owner_hub || item.hub || listingHub;
}

/** migration.json is either `{ items: [...] }` or a bare array (careers). */
export function migrationItems(raw: unknown): MigrationItem[] {
  if (Array.isArray(raw)) return raw as MigrationItem[];
  if (raw && typeof raw === 'object' && Array.isArray((raw as { items?: unknown }).items)) {
    return (raw as { items: MigrationItem[] }).items;
  }
  throw new Error('migration.json must be an array or an object with an items array');
}

export function readMigration(root: string, hub: string): MigrationItem[] {
  const file = join(hubDir(root, hub), 'migration.json');
  if (!existsSync(file)) return [];
  return migrationItems(JSON.parse(readFileSync(file, 'utf8')) as unknown);
}

/** Category slug to its subcategory slugs. */
export type Taxonomy = ReadonlyMap<string, ReadonlySet<string>>;

interface RawCategory {
  readonly slug?: string;
  readonly id?: string;
  readonly subcategories?: readonly (string | { readonly slug?: string; readonly id?: string })[];
}

/** Finds the exported category array in a taxonomy module (hubs name it differently and use slug or id). */
export function taxonomyFromModule(mod: Record<string, unknown>): Taxonomy | null {
  for (const value of Object.values(mod)) {
    if (!Array.isArray(value) || value.length === 0) continue;
    const first = value[0] as RawCategory | undefined;
    if (!first || !Array.isArray(first.subcategories)) continue;
    const map = new Map<string, Set<string>>();
    for (const category of value as RawCategory[]) {
      const slug = category.slug ?? category.id;
      if (!slug) continue;
      const subs = (category.subcategories ?? []).map((s) =>
        typeof s === 'string' ? s : (s.slug ?? s.id ?? ''),
      );
      map.set(slug, new Set(subs.filter(Boolean)));
    }
    return map;
  }
  return null;
}

/** Imports hubs/<repo>/lib/taxonomy.ts. Every hub keeps it free of imports, so Node can load it directly. */
export async function loadTaxonomy(root: string, hub: string): Promise<Taxonomy | null> {
  const file = join(hubDir(root, hub), 'lib', 'taxonomy.ts');
  if (!existsSync(file)) return null;
  const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
  return taxonomyFromModule(mod);
}
