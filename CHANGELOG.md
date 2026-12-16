# Changelog

All notable changes to Project Mirror. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

The in-site "changelog" pages (`/changelog/…`) belong to the fictional demo product and are not
this project's history.

## [1.0.0] – 2026-12-15

First public release. Deployed on 2026-12-15 to
[https://lusty-canopy-n7wn.here.now/](https://lusty-canopy-n7wn.here.now/) (static build, here.now)
and verified live: 87/87 files byte-identical with the release build, 72 pages crawled without
broken links, 138/138 live browser checks (Chromium, Firefox, WebKit; after making one URL
assertion tolerant of the host's trailing-slash redirect). Published as a cleaned public
repository on GitHub on 2026-12-16; the tag `v1.0.0` marks this release.

### Release notes

Project Mirror v1.0.0 is a complete, static reconstruction study of a modern product website,
built by AI coding agents under human direction – with its own brand, copy, synthetic data and
original illustrations, including the mascot Mira.

- **Homepage** with an interactive hero (3 modes, 9 product views, autoplay with pause), 13 content
  sections, product demos (goals, cycles, dashboards, roles), testimonial carousel, marquees,
  canvas particles, animated illustrations and a footer scene.
- **72 pages and an RSS feed** (73 HTML files including the 404 page) from reusable templates:
  features, use cases, comparisons, deploy guides, blog with articles, changelog with release
  pages, integrations, text pages, a form surface and a 404 page.
- **Light and dark mode**, responsive from 320 px, keyboard operable, every animation pausable,
  reduced-motion and no-JavaScript fallbacks.
- **Fully static and local:** no backend, no tracking, no external requests at runtime.
- **Verified locally:** unit 42/42, Playwright dev (serial) 131/131, local production build 18/18,
  cross-browser 120/120 (Chromium, Firefox, WebKit), axe 0 violations on 72 pages in both themes.
  53 of 57 requirements met or met with an accepted deviation.
- **Known limits:** no screen-reader or real-device Safari test; 4 moderate `npm audit` findings in
  unused build tooling; lab performance values only. Details in the README.

### Known hosting notes (accepted)

- The host answers directory routes without a trailing slash with one `308` redirect to the
  slash form. Functionally without effect; internal links stay unchanged (feature freeze).
- The 404 page carries a canonical URL that itself answers 404. Cosmetic only.

### Release preparation

- Portfolio README, third-party notices, public screenshots in `docs/images/`.
- Footer legal line on every page states "independent vibe-coding demonstration with synthetic
  content, not a commercial product and not affiliated with any other company or website".
- Homepage manage tabs at 320–340 px: the autoplay pause button was clipped at the right edge; it
  now wraps under the tabs. Layout from 360 px up is unchanged.

### Public repository (2026-12-16)

- Fresh, independent history with one initial commit of the released source; the private
  development history is not published.
- Added `LICENSE` (MIT for the source code) and `ASSET_LICENSE.md` (scope: name, logo, Mira,
  illustrations and screenshots are not covered by MIT).
- The design-token source now lives in `app/design/design-tokens.json` (same values, without the
  internal measurement provenance). The generated `tokens.css` differs only in its header comment;
  the built site is byte-identical with the deployed release.
- Added `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md` and `docs/VERIFICATION.md`.

### Earlier milestones (private development repository)

| Date | Milestone |
|---|---|
| 2026-12-15 | Cross-browser suite, accessibility and release quality fixes |
| 2026-12-15 | Public page integration and visual refinements |
| 2026-12-15 | Public pages and site navigation |
| 2026-12-15 | Homepage effects and integration |
| 2026-12-15 | Mira and original animated illustrations |
| 2026-12-15 | Homepage motion and accessible animation states |
| 2026-12-15 | Homepage interactions and accessible controls |
| 2026-12-15 | Homepage sections and footer |
| 2026-12-15 | Interactive hero and product demos |
| 2026-12-14 | Responsive foundation and navigation |
| 2026-12-14 | Asset analysis and reconstruction plan |
| 2026-12-13 | Design forensics and architecture lock |
| 2026-12-13 | Reference discovery and evidence audit |
| 2026-12-13 | Project foundation |
