// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static site. URLs match the old Booqable site exactly (no trailing slash),
// so every ranked page keeps its address.
export default defineConfig({
  site: 'https://scgbackline.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !page.includes('/search') })],
});
