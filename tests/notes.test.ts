import { describe, expect, it } from 'vitest';
import {
  buildNotesRss,
  KIND_LABEL,
  NOTES_FEED_LIMIT,
  type NoteMeta,
  noteHref,
  sortNotes,
} from '../site/lib/notes.ts';

const note = (slug: string, published: string, extra: Partial<NoteMeta> = {}): NoteMeta => ({
  slug,
  title: `Note ${slug}`,
  description: `About ${slug}`,
  kind: 'note',
  published,
  tags: [],
  ...extra,
});

describe('notes', () => {
  it('builds trailing-slash links under /notes/', () => {
    expect(noteHref('a-b')).toBe('/notes/a-b/');
  });

  it('sorts newest first and breaks date ties by title', () => {
    const sorted = sortNotes([note('b', '2026-12-01'), note('a', '2026-12-01'), note('c', '2026-12-05')]);
    expect(sorted.map((n) => n.slug)).toEqual(['c', 'a', 'b']);
  });

  it('does not change the input array', () => {
    const input = [note('a', '2026-12-01'), note('b', '2026-12-02')];
    sortNotes(input);
    expect(input[0]?.slug).toBe('a');
  });

  it('writes RSS 2.0 with absolute links, kind and tags, and escapes XML', () => {
    const xml = buildNotesRss([note('x', '2026-12-10', { title: 'A & B <c>', kind: 'essay', tags: ['t1'] })]);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<link>https://oriz.in/notes/x/</link>');
    expect(xml).toContain('<guid isPermaLink="true">https://oriz.in/notes/x/</guid>');
    expect(xml).toContain('<title>A &amp; B &lt;c&gt;</title>');
    expect(xml).toContain(`<category>${KIND_LABEL.essay}</category>`);
    expect(xml).toContain('<category>t1</category>');
    expect(xml).toContain('<pubDate>Thu, 10 Dec 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('<atom:link href="https://oriz.in/notes/rss.xml"');
  });

  it('uses the updated date for lastBuildDate when it is newer', () => {
    const xml = buildNotesRss([note('x', '2026-12-01', { updated: '2026-12-09' })]);
    expect(xml).toContain('<lastBuildDate>Wed, 09 Dec 2026 00:00:00 GMT</lastBuildDate>');
  });

  it('limits the feed and handles zero notes', () => {
    const many = Array.from({ length: NOTES_FEED_LIMIT + 5 }, (_, i) => note(`n${i}`, '2026-12-01'));
    expect(buildNotesRss(many).match(/<item>/g)).toHaveLength(NOTES_FEED_LIMIT);
    const empty = buildNotesRss([]);
    expect(empty).not.toContain('<item>');
    expect(empty).not.toContain('lastBuildDate');
  });

  it('throws on an invalid date so a bad note fails the build', () => {
    expect(() => buildNotesRss([note('x', '12/12/2026')])).toThrow(/Invalid feed date/);
  });
});
