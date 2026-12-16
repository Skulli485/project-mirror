# PROJECT MIRROR

**Reconstructed, not copied.**
**Engineered through Vibe Coding.**

An independently implemented, responsive project-management website reconstruction, engineered
through Vibe Coding and multi-agent AI collaboration.

Author: **Skulli** · Built with **ChatGPT** (as "Jarvis", coordination), **Claude Code** and **Codex** ·
Release: **v1.0.0** (2026-12-15)

> **Live demo:** [https://lusty-canopy-n7wn.here.now/](https://lusty-canopy-n7wn.here.now/)
> Static build hosted on here.now. All content is synthetic; the product does not exist.

![Project Mirror homepage, light theme](docs/images/home-light.webp)

---

## Contents

- [About the project](#about-the-project)
- [Highlights](#highlights)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Release status and verification](#release-status-and-verification)
- [Known limitations](#known-limitations)
- [How it was built](#how-it-was-built)
- [License](#license)

## About the project

Project Mirror is an independent, non-commercial demonstration project, made for a vibe-coding
challenge in a software development training programme.

**The challenge:** take a complex, modern product website and rebuild its look and behaviour as
closely as possible – layout, navigation, micro-interactions, scroll animations, SVG artwork and
theme switching – without using any of its source code. The code is written by AI coding agents
working from requirements, measurements and reviews, under human direction.

**The reference:** the public website [itsaplan.dev](https://itsaplan.dev/) served as visual and
functional inspiration. Only the public, rendered website was examined. Its repository was not
cloned, and none of its code, text, images, logos or illustrations were copied.

**Independent implementation:** Project Mirror has its own name, logo, copy, demo data and artwork.
All product content is synthetic – prices, reviews, testimonials, customers, blog posts and release
notes are invented for the demo and labelled as such on the site. Project Mirror is not affiliated
with the operator of the reference website or with any other company.

### Meet Mira

Mira is the project's own mascot: a small, rounded helper robot with an antenna and a diamond badge.
Mira appears in ten scene vignettes, a footer scene (a "release train" moving cards from TODO to
DONE), a social-card illustration and a kite-flying corner figure on the homepage.

Mira and every illustration are hand-written SVG, generated from one shared code rig
(`app/src/illustrations/`). No image generator was used and no reference image was used as input.
All artwork works in light and dark mode and respects reduced-motion settings.

![Mira in the "Who it's for" vignettes](docs/images/mira-vignettes.webp)

## Highlights

- **Interactive hero demo.** Three modes and nine product views (board, table, timeline, calendar,
  delegation, mentions, schedules, AI chat, workflows) with autoplay, pause and keyboard navigation.
- **Light and dark mode.** Follows the system setting or a manual choice, kept across page loads,
  driven by one set of semantic design tokens.
- **Responsive design.** Checked from 320 px up to 1440 px, with a separate mobile navigation.
- **Motion with care.** Scroll reveals on CSS view timelines, a word-by-word statement, canvas
  particles, marquees and animated illustrations. Everything can be paused, stops when off screen,
  and falls back to a static end state under `prefers-reduced-motion` or without JavaScript.
- **Interactive product demos.** Tabs for goals, cycles, dashboards and roles, popovers, a
  testimonial carousel and a local-only consent banner (no tracking, no cookies sent anywhere).
- **Reusable page templates.** 72 pages plus an RSS feed come from a central route table and a
  handful of templates: marketing pages (features, use cases, comparisons, deploy guides), blog,
  changelog with release pages, text pages, a form surface and a 404 page.
- **Fully static and local.** No backend, no external requests at runtime, no analytics. Fonts and
  icons are self-hosted.

## Screenshots

| Light | Dark |
|---|---|
| ![Homepage, light](docs/images/home-light.webp) | ![Homepage, dark](docs/images/home-dark.webp) |

| Hero demo (board view) | Mobile (390 px) |
|---|---|
| ![Interactive hero demo, board view](docs/images/hero-demo-board.webp) | ![Homepage on a phone](docs/images/mobile-light.webp) |

![Feature page "Agents", dark theme](docs/images/feature-page-dark.webp)

All screenshots show Project Mirror only. Some were taken during development and may differ in small
details (for example the footer text) from the released build.

## Architecture

| Layer | Choice |
|---|---|
| Site generator | [Astro](https://astro.build/) 7.5.1, static output, one `index.html` per route directory |
| Language | TypeScript 6.0.3 (strict) |
| Styling | Vanilla CSS with CSS custom properties; tokens generated from one design-token file |
| Behaviour | Small vanilla TypeScript controllers (one 8.5 KB gzip bundle on the homepage) |
| Motion | CSS animations, view timelines, Web Animations API, Canvas 2D |
| Artwork | Own inline SVG from a code rig; icons from Lucide (ISC) |
| Fonts | Inter and JetBrains Mono (SIL OFL 1.1), self-hosted WOFF2 |
| Testing | Node test runner, Playwright 1.66 (Chromium, Firefox, WebKit), axe-core |
| Code quality | ESLint, Prettier, `astro check` |

Deliberately not used: React or other SPA frameworks, UI kits, Tailwind, a backend or a database.

```mermaid
flowchart LR
  subgraph Sources
    T[Design tokens<br/>app/design/design-tokens.json] --> G[generate-tokens.mjs]
    R[Route table<br/>src/data/routes.ts]
    D[Synthetic content<br/>src/data, src/content]
    I[Illustration rig<br/>src/illustrations]
  end
  G --> CSS[tokens.css + styles]
  R --> P[Page templates<br/>src/components/page]
  D --> P
  I --> P
  CSS --> B[Astro static build]
  P --> B
  C[Vanilla TS controllers<br/>theme, hero, tabs, motion] --> B
  F[Fonts + licenses<br/>sync-fonts.mjs] --> B
  B --> DIST[(app/dist<br/>73 HTML + RSS)]
  DIST --> Q{Quality gates}
  Q --> U[Unit tests]
  Q --> E[Playwright dev + production]
  Q --> X[Cross-browser + axe]
  DIST --> H[Static hosting<br/>here.now, live]
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Getting started

### Requirements

- **Node.js 24** or newer (developed with 24.15.0)
- **npm 11** (the project pins `npm@11.12.1` in `package.json`)
- Git
- About 1 GB of disk space for dependencies and Playwright browsers (only needed for the tests)

### Install

All commands run inside `app/`. `npm ci` installs exactly the versions in `package-lock.json`.

```bash
git clone https://github.com/Skulli485/project-mirror.git
cd project-mirror/app
npm ci
```

For the end-to-end tests, also install the Playwright browsers once:

```bash
npx playwright install chromium firefox webkit
```

### Run, build, test

| Task | Command |
|---|---|
| Development server (`127.0.0.1:4321`) | `npm run dev` |
| Production build to `app/dist/` | `npm run build` |
| Preview the production build | `npm run preview` |
| Unit tests | `npm run test:unit` |
| End-to-end tests against the dev server (binding run is serial) | `npx playwright test --workers=1` |
| Tests against the production build | `npm run test:build` |
| Cross-browser smoke tests (Chromium, Firefox, WebKit) | `npm run test:cross` |
| Type, template and token check | `npm run check` |
| Lint / format check | `npm run lint` / `npm run format:check` |

The dev-server suite reuses a server that is already running on port 4321. Stop other local
servers first, or set `MIRROR_DEV_PORT` to run the suite against a fresh server on another port.

### Production address

`MIRROR_SITE_URL` sets canonical links, `og:url`, the absolute social-card URL and absolute links in
the RSS feed. It must be a plain `https` origin without a sub-path. Without it, every URL stays
root-relative and the site still works.

```bash
# Git Bash, macOS, Linux
MIRROR_SITE_URL="https://<your-address>/" npm run build
```

```powershell
# PowerShell
$env:MIRROR_SITE_URL = "https://<your-address>/"; npm run build; Remove-Item Env:MIRROR_SITE_URL
```

```bat
:: Command Prompt
set "MIRROR_SITE_URL=https://<your-address>/" && npm run build
```

The output in `app/dist/` is a plain static site and can be served by any static host that serves
`index.html` for directory paths and `404.html` for unknown paths.

## Project structure

```text
project-mirror/
├── app/                      # The website (Astro project)
│   ├── design/               # Design-token source (design-tokens.json)
│   ├── src/
│   │   ├── pages/            # Routes: home, features, compare, deploy, blog, changelog, …
│   │   ├── components/       # chrome (header/footer), hero, sections, page templates, art
│   │   ├── data/             # Route table and synthetic page data
│   │   ├── content/blog/     # Demo articles (Markdown)
│   │   ├── illustrations/    # SVG rig for Mira and all scenes
│   │   ├── scripts/          # Vanilla TS controllers and state models
│   │   └── styles/           # Tokens, base, sections, pages, interactions, illustrations
│   ├── public/               # Fonts, license texts, favicon, social card
│   ├── scripts/              # Token generator, font sync, social card, Astro runner
│   └── tests/                # unit, e2e (dev), production, cross-browser
├── docs/                     # Architecture, development process, verification, screenshots
├── ASSET_LICENSE.md          # What the MIT License covers and what it does not
├── CHANGELOG.md
├── LICENSE                   # MIT (source code, see ASSET_LICENSE.md for the scope)
└── THIRD_PARTY_NOTICES.md
```

## Release status and verification

**v1.0.0 – released and deployed on 2026-12-15.** Feature freeze; this repository contains the
released source. The numbers below come from the recorded release runs on one Windows 11 machine
(lab results, not field data). Local QA and live checks are listed separately. Details and the
re-run in this public repository: [docs/VERIFICATION.md](docs/VERIFICATION.md).

### Build output

| Measure | Value |
|---|---|
| HTML pages | **73** (72 pages + 404 page) |
| RSS feed | **1** (`/changelog/rss.xml`) |
| Source maps | 0 |
| Link crawl | 72 pages, 577 anchor links, 0 broken |

### Local QA (before the release)

| Suite | Result |
|---|---|
| Unit tests | **42 / 42** |
| Playwright, dev server, serial (binding run) | **131 / 131** |
| Playwright, local production build (crawl, 404, RSS, motion, no-JS) | **18 / 18** |
| Cross-browser QA: Chromium, Firefox 162, WebKit 27.2 × desktop and phone | **120 / 120** |
| axe-core (WCAG 2.0/2.1/2.2, A and AA rules) | 0 violations on 72 pages in both themes |

### Live checks (deployed site, 2026-12-15)

| Check | Result |
|---|---|
| Deployed files byte-identical with the release build | 87 / 87 |
| Live crawl | 72 pages, 0 broken links, 0 external requests |
| Production and cross-browser suites against the live address | **138 / 138 passed** after making one URL assertion tolerant of the host's trailing-slash redirect (first run 132 / 138; all six failures were that assertion, not a product error) |

### Requirement coverage

57 requirements were derived from the reference analysis. **53 of 57** are met (35) or met with an
accepted, documented deviation (18); 1 is partly met (form pages: the form surface exists, sign-up
was left out), 2 are deliberately excluded (the login page and a video page that would need
unlicensed third-party media), 1 is not verifiable (the reference's grain mechanism).

## Known limitations

- **No visual identity with the reference is claimed.** Content density, timing and parts of the
  mobile layout differ on purpose or as accepted deviations; brand, copy, data and artwork are own.
- **Accessibility:** automated checks (axe-core, keyboard, focus, reflow, reduced motion) passed,
  but automated tests cannot prove full WCAG conformance and this project does not claim it. No
  screen-reader test (NVDA, VoiceOver) has been done.
- **Browsers:** WebKit on Windows is not Safari. Safari on real Apple devices and real phones were
  not tested.
- **Security:** a static site without backend, forms that send data, tracking or runtime requests.
  This is a demo, not a security-audited product. `npm audit` reports 4 moderate findings
  (`css-what` via `svgo` inside Astro's build tooling); the affected code only runs if
  `svgoOptimizer()` is enabled, which this project does not do, and it never reaches the browser.
  No compatible fix exists yet.
- **Hosting (here.now):** directory paths without a trailing slash answer with one `308` redirect;
  the 404 page carries a canonical URL that itself answers 404 (cosmetic). The host sets no
  Content-Security-Policy.
- **Performance values** are single lab runs (desktop FCP/LCP 368 ms, phone with 4× CPU slowdown
  1516 ms, CLS 0 on the homepage), not real-user data.
- **Not built:** sign-up and login pages, the video page (unlicensed third-party media) and one
  page that depends on a third-party brand. Six external targets are marked "not available".
- Social-card previews in real social networks were not checked.

## How it was built

Skulli led the project, set the goals and approved every step. Jarvis (ChatGPT) planned the work
and wrote numbered work orders. Claude Code did design analysis, motion, illustrations, large parts
of the implementation and audits. Codex built the foundation, early slices and independent audits.

The work ran in phases – discovery of the reference, design forensics (133 measured tokens,
62 components), asset and license analysis, reconstruction in slices, final QA, release – with an
audit or acceptance review and an approved commit at the end of each step. Agents start every
session with a fresh context, so the project kept its memory in files: shared rules, a state file,
a handover log, the verbatim work orders and their reports, decisions as ADRs, and quality gates
that every change must pass. When Codex ran out of its usage quota in the middle of the interactive
hero, Claude Code took over the uncommitted state from those files and completed it without losing
work.

The full story: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

This repository is a cleaned public release with its own fresh history. The development history,
the reference measurements and the internal evidence stay in a private repository.

## License

- **Source code:** [MIT License](LICENSE), as far as rights exist – see the scope below.
- **Not covered by MIT:** the Project Mirror name and logo, the mascot **Mira**, all original
  illustrations and the screenshots in `docs/images/`. They may be viewed, built and run with this
  repository but not reused elsewhere without permission. Details: [ASSET_LICENSE.md](ASSET_LICENSE.md).
- **AI-generated work:** code, text and artwork were produced by AI agents under Skulli's direction.
  Their copyright status is legally unsettled; no rights are claimed beyond what applicable law
  grants.
- **Third-party components** keep their own licenses – see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md):
  Inter and JetBrains Mono (SIL OFL 1.1), Lucide icons (ISC, Feather-derived icons also MIT), and the
  build and test tools in `app/package-lock.json` (not distributed with the site).

**Reference:** [itsaplan.dev](https://itsaplan.dev/) is a third-party website and served only as
visual and functional inspiration. Its code is licensed separately by its authors; none of it is
part of this project. All trademarks belong to their owners.
