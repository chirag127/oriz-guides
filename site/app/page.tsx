import { buildMetadata } from '@chirag127/seo';
import { ChevronRight } from 'lucide-react';
import type { Metadata } from 'next';
import { FEED_PATH, FEED_TITLE, summarize } from '../lib/feed.ts';
import { HUBS, hubHref, postHref } from '../lib/hubs.ts';
import { BLOG_DESCRIPTION, SEO_SITE } from '../lib/seo.ts';
import { getFeedItems } from '../lib/snapshot.ts';

const base = buildMetadata({
  site: SEO_SITE,
  page: {
    title: 'Guides: 16 hubs',
    description: BLOG_DESCRIPTION,
    path: '/blog/',
  },
});

export const metadata: Metadata = {
  ...base,
  alternates: {
    ...base.alternates,
    types: { 'application/rss+xml': [{ url: FEED_PATH, title: FEED_TITLE }] },
  },
};

const BADGE_BASE =
  'inline-flex h-5 w-fit shrink-0 items-center justify-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap';

export default function BlogIndexPage() {
  const { total, hubs } = summarize(getFeedItems());
  const bySlug = new Map(hubs.map((h) => [h.slug, h]));

  return (
    <>
      <div className="mb-8 space-y-3 border-b pb-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li className="inline-flex items-center gap-1.5">
              <a href="/" className="hover:text-foreground hover:underline">
                Home
              </a>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <span aria-current="page" className="font-medium text-foreground">
                Blog
              </span>
            </li>
          </ol>
        </nav>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Guides</h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          {total} guides in 16 hubs. Money, tax, health and law guides cite primary sources and show the date
          they were last checked.
        </p>
        <p className="text-sm">
          <a href={FEED_PATH} className="font-medium underline underline-offset-4">
            RSS feed of the 100 newest guides from all 16 hubs
          </a>
          <span className="text-muted-foreground"> or </span>
          {/* Opt-in push alerts live on the root site settings page; nothing asks for permission here. */}
          <a href="/settings/#alerts" className="font-medium underline underline-offset-4">
            Get alerts for new guides
          </a>
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {HUBS.map((hub) => {
          const summary = bySlug.get(hub.slug);
          const post = summary?.featured;
          return (
            <li key={hub.slug} className="flex flex-col gap-3 rounded-xl border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-tight">
                  <a href={hubHref(hub.slug)} className="hover:underline">
                    {hub.name}
                  </a>
                </h2>
                <div className="flex gap-1.5">
                  {hub.ymyl && (
                    <span className={`${BADGE_BASE} border-border text-foreground`}>Sources checked</span>
                  )}
                  <span className={`${BADGE_BASE} border-transparent bg-secondary text-secondary-foreground`}>
                    {summary?.count ?? 0} guides
                  </span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{hub.summary}</p>
              {post && (
                <p className="text-sm">
                  <span className="text-muted-foreground">Start with: </span>
                  <a
                    href={postHref(post.hub, post.slug)}
                    className="font-medium underline underline-offset-4"
                  >
                    {post.title}
                  </a>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
