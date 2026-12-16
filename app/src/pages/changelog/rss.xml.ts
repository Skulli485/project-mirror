// Auftrag 019 – legal-row "feed" target: static RSS 2.0 feed of the release dataset.
// Auftrag 021 (DL-092): links become absolute once MIRROR_SITE_URL is set at build time
// (src/data/site.ts). Until a production address is decided they stay root-relative and no
// channel URL is invented; readers resolve them against the address the feed was loaded from.
import type { APIRoute } from 'astro';
import { releaseList, releaseRoute } from '../../data/releases.ts';
import { absoluteUrl } from '../../data/site.ts';

const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const GET: APIRoute = ({ site }) => {
  const items = releaseList
    .map(
      (entry) => `    <item>
      <title>${escape(entry.version)}</title>
      <link>${absoluteUrl(releaseRoute(entry), site)}</link>
      <guid isPermaLink="false">project-mirror-${entry.slug}</guid>
      <pubDate>${new Date(`${entry.iso}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${escape(entry.summary)}</description>
    </item>`,
    )
    .join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Project Mirror releases</title>
    <link>${absoluteUrl('/changelog', site)}</link>
    <description>Release notes of the Project Mirror demonstration product (synthetic content).</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
