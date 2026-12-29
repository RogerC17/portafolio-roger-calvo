// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages: https://rogerc17.github.io/portafolio-roger-calvo/
export default defineConfig({
  site: 'https://rogerc17.github.io',
  base: '/portafolio-roger-calvo',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [sitemap()],
  build: {
    inlineStylesheets: 'always',
  },
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
