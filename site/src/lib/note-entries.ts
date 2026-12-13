// Loads published notes from the content collection (drafts are left out of pages, the index and the feed).
import { getCollection } from 'astro:content';
import { type NoteMeta, sortNotes } from './notes.ts';

export async function getNotes() {
  const entries = await getCollection('notes', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.published.localeCompare(a.data.published));
}

export async function getNoteMetas(): Promise<NoteMeta[]> {
  const entries = await getNotes();
  return sortNotes(
    entries.map((e) => ({
      slug: e.id,
      title: e.data.title,
      description: e.data.description,
      kind: e.data.kind,
      published: e.data.published,
      updated: e.data.updated,
      tags: e.data.tags,
    })),
  );
}
