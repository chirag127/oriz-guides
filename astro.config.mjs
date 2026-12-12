// @ts-check
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// Static output, no base. Pages: /blog/ and /blog/rss.xml (16 hub index) and /notes/ with /notes/rss.xml.
// Assets go to /guides/_astro/ so they never clash with other sites on oriz.in. oriz-in copies site/out/
// (oriz-in/scripts/blog.ts): there is no Worker or route for this site.
export default defineConfig({
  site: 'https://oriz.in',
  srcDir: './site',
  outDir: './site/out',
  output: 'static',
  integrations: [react()],
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'guides/_astro' },
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: { '~': new URL('./site', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') } },
  },
});
