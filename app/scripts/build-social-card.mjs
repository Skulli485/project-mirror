// A-IMG-16 · Social card (Open Graph / Twitter), 1280×640 PNG – Auftrag 017-B (S6).
// Own composition: logo mark, wordmark and claim on the left, the approved Mira figure on the
// right. Rendered locally with the Playwright Chromium already used for the test suite; no
// external services, no new dependencies. The figure, the colours and the fonts come from the
// project sources (mira-rig.ts, tokens.css, illustrations.css, public/fonts).
//
// Usage (from app/): node scripts/build-social-card.mjs  → public/social-card.png
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { place, spriteDefs } from '../src/illustrations/mira-rig.ts';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const url = (path) => pathToFileURL(join(root, path)).href;
const out = join(root, 'public', 'social-card.png');

const sparkle = (x, y, size, cls) =>
  `<use class="${cls}" href="#mira-shape-sparkle" transform="translate(${x} ${y}) scale(${size / 16})"/>`;

const figure = place(
  { x: 1000, y: 584, scale: 2.9 },
  {
    view: 'front',
    expression: 'happy',
    shadow: true,
    pose: { name: 'wave', antenna: 8, right: { s: -150, e: -30 }, left: { s: 12, e: -6 } },
  },
  4.5,
);

const html = `<!doctype html>
<html class="light"><head><meta charset="utf-8">
<link rel="stylesheet" href="${url('src/styles/tokens.css')}">
<link rel="stylesheet" href="${url('src/styles/illustrations.css')}">
<style>
  @font-face { font-family: Inter; font-weight: 100 900; src: url('${url('public/fonts/inter-latin-wght-normal.woff2')}') format('woff2'); }
  html, body { margin: 0; }
  body { width: 1280px; height: 640px; overflow: hidden; position: relative;
    background: var(--color-bg-page); color: var(--color-text-primary); font-family: Inter, sans-serif; }
  .copy { position: absolute; left: 96px; top: 150px; width: 620px; }
  .brand { display: flex; align-items: center; gap: 20px; font-size: 56px; font-weight: 640; letter-spacing: -0.03em; }
  .brand svg { width: 64px; height: 64px; color: var(--color-text-primary); }
  h1 { margin: 44px 0 0; font-size: 40px; line-height: 1.22; font-weight: 560; letter-spacing: -0.02em; }
  h1 span { color: var(--color-text-secondary); }
  p { margin: 36px 0 0; font-size: 22px; color: var(--color-text-secondary); }
  .art { position: absolute; inset: 0; }
  .ground { stroke: var(--color-border-strong); stroke-width: 2; }
</style></head>
<body>
  <svg class="art" width="1280" height="640" viewBox="0 0 1280 640" aria-hidden="true">
    <defs>${spriteDefs}</defs>
    <line class="ground" x1="760" y1="584" x2="1240" y2="584"/>
    ${sparkle(1180, 170, 40, 'art__accent')}
    ${sparkle(1228, 236, 22, 'art__accent2')}
    ${sparkle(820, 210, 26, 'art__accent2')}
    ${figure}
  </svg>
  <div class="copy">
    <div class="brand">
      <svg viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="9" fill="currentColor"/>
      <path d="M7 23V9h5.5l3.5 5 3.5-5H25v14h-5v-6.5L16 22l-4-5.5V23z" fill="var(--color-bg-page)"/></svg>
      Project Mirror
    </div>
    <h1>Plan work clearly. <span>Collaborate with helpful agents. Automate repeatable routines.</span></h1>
    <p>An independent reconstruction built from measured behavior and original design.</p>
  </div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'social-card-'));
const page = join(dir, 'card.html');
writeFileSync(page, html);
const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  await tab.goto(pathToFileURL(page).href);
  await tab.evaluate('document.fonts.ready');
  await tab.screenshot({ path: out, type: 'png' });
  console.log(`social card → ${out}`);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
