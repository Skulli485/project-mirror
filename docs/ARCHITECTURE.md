# Architecture

Project Mirror is a fully static, multi-page website. Everything is rendered at build time by
Astro; the browser receives HTML, two CSS files, one small JavaScript bundle, self-hosted fonts and
inline SVG. There is no backend, no database and no runtime request to another origin.

## Key decisions

The stack was fixed only after the design-forensics phase had measured what the site needs.

| Decision | Reason |
|---|---|
| **Astro, static output** (`output: 'static'`, one `index.html` per route directory) | Multi-page marketing site; HTML-first; works on any static host and without JavaScript |
| **TypeScript strict** | Typed data models for routes, pages, hero state and demos |
| **Vanilla CSS with semantic custom properties** | One token layer drives both themes; no runtime styling library needed |
| **Small vanilla TypeScript controllers** | Each interactive part has its own controller and a pure, unit-tested state model; homepage JS stays at 8.5 KB gzip |
| **Native motion** (CSS animations, view timelines, Web Animations API, Canvas 2D) | No animation library; every effect can pause, stops off screen and has a reduced-motion end state |
| **Own SVG artwork from a code rig** | Brand-independent illustrations, theme-aware, no image files to license |
| **Playwright + axe-core + Node test runner** | Unit, dev-server, production-build and cross-browser suites as quality gates |

Deliberately excluded: React or other SPA frameworks, UI kits, Tailwind, GSAP, a backend and a
database. Preact and GSAP were allowed only after a documented single decision; neither was needed.

## Design tokens

```text
app/design/design-tokens.json  ──►  scripts/generate-tokens.mjs  ──►  src/styles/tokens.css
          (133 tokens)               + scripts/token-corrections.json      (:root + html.dark)
```

- 133 semantic tokens in 10 categories: colour, font, typography, space, size, radius, shadow,
  motion, breakpoint and z-index. Names are the project's own.
- Values were derived from measurements of the publicly rendered reference site (computed styles
  and geometry in Chromium across seven viewports, light and dark). The measurement provenance stays
  in the private development repository; this repository ships the values only.
- `token-corrections.json` holds two documented corrections where the original source carried an
  unusable value; the generator rejects abbreviated or prose values instead of emitting broken CSS.
- `npm run build` regenerates `tokens.css`; `npm run check` fails if it is stale.
- Breakpoints (min-width): 640 / 768 / 1024 / 1280 px, fluid above.

## Pages and reusable components

**Route table.** `src/data/routes.ts` lists every navigation target (55 targets: 49 linked pages,
6 marked "not available"). Header, mobile menu, footer and the crawl test all read from it, so a
page cannot be linked without being registered.

**Page model and templates.** `src/data/page-model.ts` and `src/data/pages.ts` describe each page as
data; a few templates render them:

| Template | Used for |
|---|---|
| `components/page/MarketingPage.astro` + `Blocks.astro` | Features, use cases, comparisons, deploy guides, integrations, templates |
| `components/page/TextPage.astro` | Privacy, terms, telemetry and other text pages |
| Blog list / article (`components/editorial/`, `src/content/blog/`) | 10 demo articles, categories, pagination |
| Changelog list / release page | 6 demo releases (`/changelog/v0.4.0/` … `/v0.9.0/`) and the RSS feed |
| Form surface (`/integrations/submit`) | Form UI that never sends data |
| `pages/404.astro` | Own 404 page |

Together they produce **72 pages + the 404 page (73 HTML files) and one RSS feed**.

**Homepage.** The hero (`components/hero/`) has three modes and nine product views rendered from
`demo-data.ts`. Thirteen sections live in `components/sections/` with their content in
`components/sections/content.ts`. Shared chrome (header with flyouts, mobile navigation, footer,
consent banner) lives in `components/chrome/`.

## Behaviour

Each interactive part has a controller in `src/scripts/controllers/` and, where it holds state, a
pure model that is unit-tested without a browser:

| Controller | Model | Purpose |
|---|---|---|
| `theme-controller` | – | Light/dark, system preference, persistence |
| `nav-controller` | – | Desktop flyouts, mobile menu, Escape and focus handling |
| `hero-controller` | `hero-model.ts` | Modes, views, autoplay, pause, keyboard |
| `manage-controller`, `tabs-controller` | `manage-model.ts` | Product demo tabs with autoplay |
| `carousel-controller` | `carousel-model.ts` | Testimonial carousel |
| `consent-controller` | `consent-model.ts` | Local-only consent choice (nothing is sent) |
| `popover-controller` | – | Runner and health popovers |
| `marquee-controller` | – | Marquees with pause and off-screen stop |
| `sections-controller` | – | Scroll reveals, word-by-word statement |
| `hero-particles` | – | Canvas particle field |
| `illustration-controller` | – | Runs artwork only while it is visible |
| `filter-controller` | – | Local search filter on the templates page (no request, no storage) |

Without JavaScript every page stays readable and shows the static end state.

## Original artwork

- `src/illustrations/mira-rig.ts` defines Mira from basic shapes (ellipse, circle, line, capsule) as
  reusable SVG symbols; `scenes.ts` and `vignettes.ts` compose the ten vignettes, the footer scene
  and the social bot.
- Colours map to the semantic tokens, so the artwork follows the theme in the same frame as the page.
- Motion uses only transform and opacity, never runs under reduced motion and only while in view.
- `scripts/build-social-card.mjs` renders the social card (`public/social-card.png`) from the same rig.
- Icons come from Lucide (inlined SVG); there are no brand logos, stock photos or photos of people.
  People in the demos are shown with initials.

See [ASSET_LICENSE.md](../ASSET_LICENSE.md): the artwork is not covered by the MIT License.

## Build and output

- `npm run build` = `prepare-assets` (tokens, fonts and license texts from the pinned packages) +
  `astro build`. The output is deterministic: repeated builds are byte-identical.
- `MIRROR_SITE_URL` (plain `https` origin) adds canonical links, `og:url`, an absolute social-card
  URL and absolute feed links. Without it, all URLs stay root-relative.
- Output: 87 files, about 5.4 MB, no source maps, no external `src`/`href`.

## Tests

| Suite | Config | What it covers |
|---|---|---|
| Unit (`tests/unit/`) | `node --test` | Token pipeline, routes, page registry, hero/manage/carousel/consent models, illustrations, site URL |
| Dev server (`tests/e2e/`) | `playwright.config.ts` | Hero, sections, interactions, illustrations, pages, accessibility (axe), visual captures to `test-results/` |
| Production build (`tests/production/`) | `playwright.build.config.ts` | Crawl of all pages and anchors, 404, RSS, motion, no-JS |
| Cross-browser (`tests/cross-browser/`) | `playwright.cross.config.ts` | 20 smoke tests × Chromium, Firefox, WebKit × desktop and phone |

Results and their limits: [VERIFICATION.md](VERIFICATION.md).

Code comments sometimes cite internal identifiers such as work orders ("Auftrag 016"), decision
records ("ADR-016") or gap entries ("DL-064"). They point to the private development log and are
kept so that the published code is identical to the released code.
