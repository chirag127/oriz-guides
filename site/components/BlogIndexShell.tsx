// Shared layout, metadata, header, sidebar and footer for /blog/ (matches oriz-in's look with the same kit).
'use client';

import { Analytics, ConsentBanner, ConsentSettingsButton } from '@chirag127/consent';
import {
  SiteShell as KitShell,
  orizSections,
  orizSettingsHref,
  type SiteFooterProps,
  type SiteNav,
} from '@chirag127/layout';
import type { ReactNode } from 'react';
import { APPS, HUBS, hubHref } from '../lib/hubs.ts';
import { SITE_INFO } from '../lib/seo.ts';

const SITE_NAME = SITE_INFO.name;
const SITE_OWNER = SITE_INFO.owner;
const SITE_TAGLINE = SITE_INFO.tagline;
const SITE_REPO = SITE_INFO.repo;

const SECTIONS = orizSections('');
const SETTINGS_HREF = orizSettingsHref('');

const PUBLIC_ENV = {
  cfBeaconToken: process.env.NEXT_PUBLIC_CF_BEACON_TOKEN?.trim() || undefined,
  gaId: process.env.NEXT_PUBLIC_GA_ID?.trim() || undefined,
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || undefined,
  posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || undefined,
  posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || 'https://us.i.posthog.com',
} as const;

const NAV: SiteNav = {
  label: 'Oriz directory',
  items: [
    { title: 'Home', href: '/' },
    { title: 'All tools', href: '/tools/' },
    { title: 'All blog hubs', href: '/blog/' },
    { title: 'Open datasets', href: '/data/' },
  ],
  groups: [
    {
      title: '16 Blog hubs',
      defaultOpen: true,
      hub: { title: 'Browse all 16 hubs', href: '/blog/' },
      items: HUBS.map((hub) => ({ title: hub.name, href: hubHref(hub.slug) })),
    },
    {
      title: '10 Tool apps',
      defaultOpen: false,
      hub: { title: 'Browse all tools', href: '/tools/' },
      items: APPS.map((app) => ({ title: app.name, href: app.href })),
    },
    {
      title: 'Settings',
      defaultOpen: false,
      items: [
        { title: 'Account and preferences', href: '/settings/' },
        { title: 'AI settings', href: '/settings/#ai' },
      ],
    },
  ],
  bottomItems: [
    { title: 'Help centre', href: '/help/' },
    { title: 'Support Oriz', href: '/support/' },
    { title: 'About', href: '/about/' },
    { title: 'Privacy', href: '/privacy/' },
    { title: 'Legal and disclaimers', href: '/legal/' },
  ],
};

const FOOTER: Omit<SiteFooterProps, 'linkComponent' | 'bottom'> = {
  brandName: SITE_NAME,
  tagline: SITE_TAGLINE,
  columns: [
    {
      title: 'Explore',
      items: [
        { title: 'Tool directory', href: '/tools/' },
        { title: '16 Blog hubs', href: '/blog/' },
        { title: 'Open datasets', href: '/data/' },
        { title: 'Card comparisons', href: '/cards/' },
        { title: 'AI settings', href: '/settings/#ai' },
      ],
    },
    {
      title: 'Oriz',
      items: [
        { title: 'About', href: '/about/' },
        { title: 'Support plans', href: '/support/' },
        { title: 'Help centre', href: '/help/' },
        { title: 'Glossary', href: '/help/glossary/' },
        { title: 'Contact', href: '/contact/' },
      ],
    },
    {
      title: 'Legal',
      items: [
        { title: 'Privacy policy', href: '/privacy/' },
        { title: 'Terms of use', href: '/terms/' },
        { title: 'Disclaimers hub', href: '/legal/' },
        { title: 'Your data rights', href: '/legal/data-rights/' },
        { title: 'Grievance redressal', href: '/legal/grievance/' },
        { title: 'Source code (MIT)', href: SITE_REPO },
      ],
    },
  ],
};

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold tracking-tight text-primary-foreground"
    aria-hidden="true"
  >
    OZ
  </span>
);

export function BlogIndexShell({ children }: { readonly children: ReactNode }) {
  const year = new Date().getFullYear();
  const footerBottom = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span>
        © {year} {SITE_NAME} by {SITE_OWNER}. Open source (MIT).
      </span>
      <div className="flex flex-wrap items-center gap-4">
        <ConsentSettingsButton className="rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          Privacy choices
        </ConsentSettingsButton>
        <a
          href="/settings/"
          className="rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Settings
        </a>
      </div>
    </div>
  );

  // Every link from /blog/ crosses into another build (the root site, a tool app, or a hub Worker),
  // so plain <a> elements avoid broken cross-build Next.js RSC prefetches.
  return (
    <>
      <div className="oriz-shell">
        <KitShell
          brand={{ name: SITE_NAME, href: '/', icon: BRAND_ICON }}
          sections={SECTIONS}
          settingsHref={SETTINGS_HREF}
          nav={NAV}
          currentPath="/blog/"
          linkComponent="a"
          footer={{ ...FOOTER, bottom: footerBottom }}
          search={{
            enabled: true,
            bundlePath: '/pagefind/',
            label: 'Search oriz.in...',
            placeholder: 'Search tools, hubs, datasets, help...',
          }}
          mainClassName="block"
        >
          {children}
        </KitShell>
      </div>
      <ConsentBanner privacyHref="/privacy/" />
      <Analytics
        cloudflareToken={PUBLIC_ENV.cfBeaconToken}
        ga4Id={PUBLIC_ENV.gaId}
        clarityId={PUBLIC_ENV.clarityId}
        posthog={
          PUBLIC_ENV.posthogKey ? { key: PUBLIC_ENV.posthogKey, host: PUBLIC_ENV.posthogHost } : undefined
        }
      />
    </>
  );
}
