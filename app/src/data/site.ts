// Auftrag 021 (DL-081/DL-092): one place for the production address. It is read from the build
// environment (`MIRROR_SITE_URL=https://… npm run build`) in astro.config.mjs and reaches pages as
// `Astro.site` / the endpoint `site`. Without it, metadata and the feed stay root-relative: no
// address is invented.

/** Validates the configured production address; empty means "not decided yet". */
export function parseSiteUrl(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const url = new URL(trimmed);
  // Internal links are root-relative throughout, so the site must live at the root of its origin.
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('MIRROR_SITE_URL must be a plain https origin, e.g. https://name.example/');
  }
  return url.href;
}

/** Absolute URL when a site is configured, otherwise the unchanged root-relative path. */
export function absoluteUrl(path: string, site: URL | string | undefined): string {
  return site ? new URL(path.replace(/^\//, ''), site).href : path;
}
