import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.vinyl-scrobbler.app',
  // The app and the App Store link to /privacy-policy/, so addresses keep their slash.
  trailingSlash: 'always',
  integrations: [sitemap()],
});
