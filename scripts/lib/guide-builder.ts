// Builds the study data of one guide (summary, checklist, level, area) from its MDX post.
import { areaOfHub, levelOf } from '../../site/lib/areas.ts';
import type { GuideRecord } from '../../site/lib/guides.ts';
import type { PostFile } from './hub-files.ts';
import { text } from './hub-files.ts';

/** Markdown to plain text: links keep their label, emphasis, code marks and HTML tags go. */
export function stripMarkdown(value: string): string {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]{1,3}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The text under a `## <heading>` line up to the next `## ` heading, or null. `pattern` matches the heading. */
export function section(body: string, pattern: RegExp): string | null {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => /^## /.test(line) && pattern.test(line.slice(3).trim()));
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^## /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n');
}

/** Top-level bullet or numbered items of a block, as plain text. */
export function listItems(block: string | null): string[] {
  if (!block) return [];
  const items: string[] = [];
  for (const line of block.split(/\r?\n/)) {
    const m = /^(?:[-*]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.+)$/.exec(line);
    if (m) items.push(stripMarkdown(m[1] ?? ''));
    else if (/^\s{2,}\S/.test(line) && items.length > 0 && !/^\s*(?:[-*]|\d+[.)])\s/.test(line)) {
      items[items.length - 1] = `${items[items.length - 1]} ${stripMarkdown(line)}`;
    }
  }
  return items.filter((item) => item.length > 0);
}

export function sentences(value: string): string[] {
  return stripMarkdown(value)
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const MIN_FACT = 25;
const MAX_FACT = 240;

function usableFact(value: string): boolean {
  return value.length >= MIN_FACT && value.length <= MAX_FACT;
}

/** Plain paragraphs of a post (no headings, tables, lists, code fences or MDX tags), for the last-resort key points. */
export function proseOf(body: string): string {
  let fenced = false;
  const keep: string[] = [];
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced) continue;
    const t = line.trim();
    if (!t || /^(#|\||<|\/>|[-*]\s|\d+[.)]\s|>|import\s|export\s)/.test(t)) continue;
    keep.push(t);
  }
  return keep.join(' ');
}

/** Key points: the "In short" bullets first, then sentences of the tldr, then of the description. */
export function keyPoints(body: string, tldr: string, description: string): string[] {
  const out: string[] = [];
  const add = (value: string) => {
    if (usableFact(value) && !out.includes(value)) out.push(value);
  };
  for (const item of listItems(section(body, /^(in short|key points|key takeaways|tl;dr|summary)$/i)))
    add(item);
  if (out.length < 5) for (const s of sentences(tldr)) add(s);
  if (out.length < 5) for (const s of sentences(description)) add(s);
  if (out.length < 5) for (const s of sentences(proseOf(body))) add(s);
  return out.slice(0, 6);
}

export function toGuide(post: PostFile, ymyl: boolean): GuideRecord {
  const where = `${post.hub}/${post.rel}`;
  const data = post.data;
  if (!data) throw new Error(`${where}: missing frontmatter`);
  const slug = text(data.slug);
  const type = text(data.type) === 'pillar' ? 'pillar' : 'supporting';
  const published = text(data.published);
  const words = post.body.split(/\s+/).filter(Boolean).length;
  const checklist = listItems(section(post.body, /checklist/i))
    .filter((item) => item.length >= 8)
    .slice(0, 12);
  return {
    id: `${post.hub}/${slug}`,
    hub: post.hub,
    slug,
    title: text(data.title),
    area: areaOfHub(post.hub).slug,
    level: levelOf({ slug, type }),
    category: text(data.category),
    type,
    summary: keyPoints(post.body, text(data.tldr), text(data.description)),
    checklist,
    minutes: Math.max(1, Math.round(words / 220)),
    lastChecked: text(data.lastChecked) || text(data.updated) || published,
    ymyl,
  };
}
