import { themeInitScript } from '@chirag127/layout';
import { buildMetadata, JsonLd, organizationJsonLd, webSiteJsonLd } from '@chirag127/seo';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { BlogIndexShell } from '../components/BlogIndexShell.tsx';
import { BLOG_DESCRIPTION, SEO_SITE, SITE_INFO } from '../lib/seo.ts';
import './globals.css';

export const metadata: Metadata = buildMetadata({ site: SEO_SITE });

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'light dark',
};

const ROOT_JSON_LD = [
  organizationJsonLd({
    name: SITE_INFO.name,
    url: SITE_INFO.url,
    logo: `${SITE_INFO.url}/pwa-512.png`,
    sameAs: [SITE_INFO.repo],
  }),
  webSiteJsonLd({
    name: SITE_INFO.name,
    url: SITE_INFO.url,
    description: BLOG_DESCRIPTION,
    inLanguage: 'en-IN',
  }),
];

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: theme init script prevents a light/dark flash */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <JsonLd data={ROOT_JSON_LD} />
      </head>
      <body className="min-h-svh antialiased">
        <BlogIndexShell>{children}</BlogIndexShell>
      </body>
    </html>
  );
}
