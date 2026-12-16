import process from 'node:process';
import { defineConfig } from 'astro/config';
import { parseSiteUrl } from './src/data/site.ts';

// Auftrag 021 (DL-081/DL-092): the production address is set once at build time, e.g.
// `MIRROR_SITE_URL=https://<final-address>/ npm run build`. Unset, all URLs stay root-relative.
const site = parseSiteUrl(process.env.MIRROR_SITE_URL);

export default defineConfig({
  output: 'static',
  ...(site ? { site } : {}),
  devToolbar: { enabled: false },
  server: {
    host: '127.0.0.1',
  },
});
