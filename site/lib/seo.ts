// SEO config for /blog/. Same site facts as oriz-in/lib/seo.ts, so titles and Open Graph match the root site.
import type { SiteConfig } from '@chirag127/seo';
import { ORIGIN } from './hubs.ts';

export const SITE_INFO = {
  name: 'Oriz',
  url: ORIGIN,
  tagline: 'Free tools, guides and open data for India. The tools run in your browser.',
  repo: 'https://github.com/chirag127/oriz-guides',
  owner: 'Chirag Singhal',
} as const;

export const BLOG_DESCRIPTION =
  'India-first guides in 16 hubs: investing, tax, banking, careers, business, tech, AI, government, learning, health, family, home, food, travel, style and leisure.';

export const SEO_SITE: SiteConfig = {
  name: SITE_INFO.name,
  url: SITE_INFO.url,
  tagline: SITE_INFO.tagline,
  description: BLOG_DESCRIPTION,
  locale: 'en_IN',
  defaultOgImage: '/og-default.png',
  logoPath: '/pwa-512.png',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/pwa-192.png' }],
  },
  manifest: '/manifest.webmanifest',
};
