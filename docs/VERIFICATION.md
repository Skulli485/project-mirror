# Verification

What was tested, with which result, and what you can reproduce from this repository. All runs were
made on one Windows 11 machine (Node 24.15.0, npm 11.12.1, Playwright 1.66.0 with Chromium,
Firefox 162 and WebKit 27.2). They are lab results, not field data.

## 1. Release QA (before the release, 2026-12-15)

Recorded in the private development repository on the released source.

| Suite | Command | Result |
|---|---|---|
| Unit tests | `npm run test:unit` | **42 / 42** |
| Playwright, dev server, serial (binding run) | `npx playwright test --workers=1` | **131 / 131** |
| Playwright, local production build | `npm run test:build` | **18 / 18** |
| Cross-browser QA (3 engines × desktop 1440×900 and phone 390×844) | `npm run test:cross` | **120 / 120** |
| axe-core, WCAG 2.0/2.1/2.2 A and AA rules | scans inside the dev suite, plus a separate final audit of all 72 pages × 2 themes (audit script not part of this repository) | 0 violations |
| Prettier, ESLint, `astro check` | `npm run format:check`, `npm run lint`, `npm run check` | pass, 0 errors, 0 warnings |
| Reproducible build | `npm run build` three times | 87 files, byte-identical |

A parallel run of the dev suite with three workers passed 130 of 131 (a timing failure under load
that passed on its own); the serial run is the binding one.

## 2. Live checks (deployed site, 2026-12-15)

Run against [https://lusty-canopy-n7wn.here.now/](https://lusty-canopy-n7wn.here.now/), not
against a local build.

| Check | Result |
|---|---|
| Deployed files vs. release build (SHA-256) | 87 / 87 identical; the host injects nothing |
| Routes with trailing slash | 72 / 72 → 200 |
| Routes without trailing slash | one `308` to the slash form, then 200 |
| Unknown paths | HTTP 404 with the project's own 404 page |
| Canonical, `og:url`, `og:image`, feed links | absolute, pointing to the live address |
| Live crawl | 72 pages, 577 anchors, 0 broken links, 0 external requests, 0 browser errors |
| Production + cross-browser suites against the live address | **138 / 138** after a re-test |

The first live run passed 132 of 138. All six failures were the same assertion in six browser
projects: it expected the URL `/integrations/submit` and got `/integrations/submit/` because of the
host's trailing-slash redirect. After making that URL expectation slash-tolerant (the actual check –
"the form never sends a request" – unchanged), 6 / 6 passed. The live runs used copies of the suites
pointed at the live address; those copies are not part of this repository, and the repository's
tests are unchanged (they run against local servers without that redirect).

Not checked live: a full axe scan of every page (done locally), social-card previews in real
networks, real Safari or real phones.

## 3. Re-run in this public repository (2026-12-16)

Everything below ran inside this repository's directory, which contains only the files of this
repository (the build and the tests read nothing from the private repository). `node_modules`,
`dist`, `.astro` and earlier test output were deleted first; the run started from `npm ci`.

| Step | Command | Result |
|---|---|---|
| Fresh install | `npm ci` | pass, 8 s; `npm audit` summary: 4 moderate (see section 6) |
| Lockfile consistency | `npm ls --all` | pass, no missing or invalid packages; lockfile identical to the released one |
| Format | `npm run format:check` | pass |
| Lint | `npm run lint` | pass |
| Type, template and token check | `npm run check` | 0 errors, 0 warnings, 0 hints; `tokens.css` up to date |
| Unit tests | `npm run test:unit` | **42 / 42** |
| Production build | `npm run build` | 87 files; **87 / 87 byte-identical** with the release build without address |
| Local production build suite | `npm run test:build` | **18 / 18** |
| Cross-browser QA | `npm run test:cross` | **120 / 120** (5.5 min) |
| Dev server, serial | `npx playwright test --workers=1` | **131 / 131** (4.7 min) |
| Build with the live address | `MIRROR_SITE_URL=https://lusty-canopy-n7wn.here.now/ npm run build` | **87 / 87 byte-identical** with the deployed site (`docs/release-v1.0.0-dist.sha256`) |

So this repository's source rebuilds exactly the site that is live. All required assets (fonts,
license texts, favicon, social card, token source) are in the repository or are copied from the
pinned npm packages by `npm run build`. The only source change against the released code is the
location of the token source (section 5); it changes a comment in `tokens.css`, which does not
reach the built CSS. No test was weakened: the token tests read the same values from the new path
with unchanged assertions.

## 4. Reproduce the deployed build

`docs/release-v1.0.0-dist.sha256` is the SHA-256 manifest of the 87 files deployed on 2026-12-15.

```bash
cd app
npm ci
MIRROR_SITE_URL="https://lusty-canopy-n7wn.here.now/" npm run build
cd dist && sha256sum -c ../../docs/release-v1.0.0-dist.sha256
```

## 5. What stays reproducible only in the private repository

The public repository contains the released source and its tests. These historical checks depend on
material that is deliberately not published (measurements and captures of a third-party website,
internal work orders and evidence) and can only be repeated in the private development repository:

- **Discovery and design forensics:** browser instrumentation of the reference site, raw
  measurements, the deterministic capture profile and the integrity manifests of the captures.
- **Token provenance:** the link from each of the 133 token values to its raw measurement
  (`app/design/design-tokens.json` ships the values without this provenance; the two entries in
  `app/scripts/token-corrections.json` still name the raw files they came from).
- **Visual comparisons** with the reference website (side-by-side captures).
- **Asset inventory, requirement coverage and traceability matrix** (57 requirements, 62
  components) and the gap list with every accepted deviation.
- **Character sheet** of Mira (the approved model sheet and its generator).
- **History:** all earlier test reports, work orders, handovers and decision records.

## 6. Known limits

- Automated tests cannot prove full WCAG conformance; no screen-reader test has been done.
- WebKit on Windows is not Safari; no test on real Apple devices or real phones.
- `npm audit`: 4 moderate findings (`css-what` via `svgo` in Astro's build tooling), not reachable
  in this configuration and never shipped to the browser; no compatible fix available.
- Performance values are single lab runs.
- No pixel-perfect or visual identity with the reference is claimed.
