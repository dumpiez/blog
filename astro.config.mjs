import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import deflist from 'remark-deflist';

export default defineConfig({
  site: 'https://blog.dumpiez.com',
  integrations: [mdx(), sitemap()],
  markdown: {
    // GFM (tables, task lists, strikethrough, footnotes) is on by
    // default; deflist adds definition lists. Both collections
    // (daily + posts) share this pipeline.
    remarkPlugins: [deflist],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
});
