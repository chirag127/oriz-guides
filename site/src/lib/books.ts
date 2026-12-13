// Book links. They open an Amazon.in search for the title and author. The affiliate tag comes from the build
// environment (PUBLIC_AMAZON_TAG); without it the link carries no tag. The disclosure is always shown.
import type { Book } from './areas.ts';

export const AFFILIATE_DISCLOSURE =
  'Affiliate disclosure: book links go to Amazon.in. As an Amazon Associate, Oriz may earn from qualifying purchases at no extra cost to you. Book picks are general reading and are not tied to any one guide.';

export function bookUrl(book: Book, tag: string | undefined): string {
  const url = new URL('https://www.amazon.in/s');
  url.searchParams.set('k', `${book.title} ${book.author}`);
  const clean = (tag ?? '').trim();
  if (clean) url.searchParams.set('tag', clean);
  return url.href;
}

/** `rel` for a book link: sponsored when it carries a tag. */
export function bookRel(tag: string | undefined): string {
  return (tag ?? '').trim() ? 'sponsored noopener noreferrer' : 'noopener noreferrer';
}
