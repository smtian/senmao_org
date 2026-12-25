import { readFileSync } from 'node:fs';
// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  output: 'static',
  site: 'https://senmao.org',
  integrations: [mdx(), sitemap({
    // Sitemap runs after Astro has rendered the filtered, non-draft blog.
    filter: url => new URL(url).pathname !== '/blog/' ||
      !readFileSync(new URL('./dist/blog/index.html', import.meta.url), 'utf8').includes('noindex, follow'),
  })],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: false,
    },
  },
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      assetsInlineLimit: 0,
    },
  },
});
