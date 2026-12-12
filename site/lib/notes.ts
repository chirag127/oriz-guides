// Pure helpers for the /notes/ blog: ordering, links and the RSS 2.0 feed. No Astro imports, so Vitest can run it.
import { escapeXml, rfc822 } from './feed.ts';
import { absoluteUrl } from './hubs.ts';

export type NoteKind = 'essay' | 'take' | 'note';

export interface NoteMeta {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly kind: NoteKind;
  /** YYYY-MM-DD */
  readonly published: string;
  /** YYYY-MM-DD */
  readonly updated?: string | undefined;
  readonly tags: readonly string[];
}

export const NOTES_PATH = '/notes/';
export const NOTES_FEED_PATH = '/notes/rss.xml';
export const NOTES_FEED_LIMIT = 50;
export const NOTES_TITLE = 'Oriz notes';
export const NOTES_DESCRIPTION =
  'Personal essays, news takes and short notes on whatever is worth writing down. Not financial, tax or legal advice.';
export const KIND_LABEL: Record<NoteKind, string> = { essay: 'Essay', take: 'News take', note: 'Short note' };

export function noteHref(slug: string): string {
  return `${NOTES_PATH}${slug}/`;
}

/** Newest first; same date falls back to title so the order is stable. */
export function sortNotes(notes: readonly NoteMeta[]): NoteMeta[] {
  return [...notes].sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title));
}

export function buildNotesRss(notes: readonly NoteMeta[]): string {
  const list = sortNotes(notes).slice(0, NOTES_FEED_LIMIT);
  const newest = list.reduce<string | null>((max, n) => {
    const date = n.updated && n.updated > n.published ? n.updated : n.published;
    return !max || date > max ? date : max;
  }, null);
  const body = list
    .map((n) => {
      const url = absoluteUrl(noteHref(n.slug));
      return [
        '<item>',
        `<title>${escapeXml(n.title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<pubDate>${rfc822(n.published)}</pubDate>`,
        `<category>${escapeXml(KIND_LABEL[n.kind])}</category>`,
        ...n.tags.map((t) => `<category>${escapeXml(t)}</category>`),
        `<description>${escapeXml(n.description)}</description>`,
        '</item>',
      ].join('');
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(NOTES_TITLE)}</title>
<link>${absoluteUrl(NOTES_PATH)}</link>
<atom:link href="${absoluteUrl(NOTES_FEED_PATH)}" rel="self" type="application/rss+xml"/>
<description>${escapeXml(NOTES_DESCRIPTION)}</description>
<language>en-IN</language>
${newest ? `<lastBuildDate>${rfc822(newest)}</lastBuildDate>\n` : ''}${body}
</channel>
</rss>
`;
}
