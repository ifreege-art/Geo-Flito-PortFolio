import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  output: 'static',
  // Netlify provides the production URL as `URL` at build time (also after a custom domain is set).
  site: process.env.URL || undefined,
  trailingSlash: 'ignore',
  redirects: { '/about': '/#about' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
