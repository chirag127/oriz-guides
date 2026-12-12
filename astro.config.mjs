// @ts-check
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// /blog/ index and /blog/rss.xml. Static output with base /blog. oriz-in copies site/out/ into its own out/blog/
// (oriz-in/scripts/blog.ts): there is no Worker or route for this site.
export default defineConfig({
  site: 'https://oriz.in',
  base: '/blog',
  srcDir: './site',
  outDir: './site/out',
  output: 'static',
  integrations: [react()],
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { '~': new URL('./site', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') } },
  },
});
