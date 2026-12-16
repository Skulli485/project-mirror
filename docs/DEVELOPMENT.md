# How Project Mirror was built

A compact account of the development process. Project Mirror was developed in a private repository
between 2026-12-13 and 2026-12-16; this public repository contains the released result with a
fresh history. Identifiers such as "work order 013" refer to that private log.

## 1. The vibe-coding challenge

The task: rebuild a complex, modern product website – layout, navigation, micro-interactions,
scroll animations, SVG artwork and theme switching – as closely as possible, **without using any
of its source code**. The code is written by AI coding agents; the human role is to set goals,
decide and approve.

Ground rules from day one:

- Only the public, rendered reference website may be examined. Its repository is never cloned.
- No copied code, text, images, logos or illustrations. Own brand, own copy, own artwork.
- No invented measurements or test results. Assumptions and unverified statements are labelled.
- No commit without the project lead's approval. No destructive git operations.

## 2. Team and collaboration

| Role | Who | Responsibilities |
|---|---|---|
| Project lead | **Skulli** | Goals, decisions, approvals, every commit |
| Coordination | **ChatGPT** ("Jarvis") | Planning, numbered work orders, acceptance criteria |
| Agent | **Claude Code** | Design analysis, motion, illustrations, large parts of the implementation, audits |
| Agent | **Codex** | Project foundation, early slices, independent audits |

Work was strictly sequential: one agent, one numbered work order at a time. Each order listed its
goal, scope, the files it may touch, the checks it must pass and the report it must deliver. The
foundation, discovery, design-forensics and asset phases were each audited independently by the
other agent (read-only). Later slices were checked in a separate acceptance review at the start of
the next order before Skulli approved the commit.

## 3. Phases

1. **Foundation** – repository, shared rules, documentation skeleton.
2. **Discovery** – the reference website was explored with browser instrumentation: pages,
   components, interactions, assets.
3. **Design forensics** – measurements turned into a design system (section 4).
4. **Asset analysis** – every visual asset of the reference got a strategy (section 6), plus a
   license check of every third-party component.
5. **Reconstruction** – the homepage in eight slices (foundation and navigation, interactive hero,
   sections, interactivity, motion, illustrations, effects, integration), then the sub-pages from
   templates.
6. **Final QA** – cross-browser, accessibility, security, performance and release readiness.
7. **Release** – documentation, deployment, live verification, this public repository.

Every phase and slice ended with an acceptance review or an independent audit and an approved
commit.

## 4. Design forensics

Instead of eyeballing screenshots, the reference was **measured** in a deterministic browser
profile (Chromium, fixed device pixel ratio, fonts loaded, consent declined, motion reduced except
for motion measurements) across seven viewports in light and dark mode.

Results:

- **133 design tokens** in 10 categories; 116 taken directly from measurements, 15 derived (scales,
  formulas, rounding), 2 marked unverified. Names are Project Mirror's own.
- Breakpoints 640 / 768 / 1024 / 1280 px.
- **62 components** and 9 demo views specified; the hero as a state model with 3 modes, 9 views and
  measured autoplay timings.
- **57 requirements** with a traceability matrix from requirement to component to test.

Measurement data and capture protocols stay in the private repository. This repository ships only
the resulting token values (`app/design/design-tokens.json`).

## 5. Architecture decisions

The stack was decided only after forensics showed what was needed: Astro static output, TypeScript
strict, vanilla CSS on semantic tokens, small vanilla controllers, native motion, own SVG, Canvas,
Playwright. Frameworks were excluded unless a single documented decision justified them – none was
needed. Every larger choice was recorded as an architecture decision record (ADR) with context,
decision and consequences; 21 ADRs were written. Details: [ARCHITECTURE.md](ARCHITECTURE.md).

## 6. Reusable components and page factory

- One **route table** drives header, mobile menu, footer and the crawl test.
- Pages are **data**: a page model and a handful of templates (marketing page, text page, blog,
  changelog/release, form surface, 404) produce 72 pages and an RSS feed.
- Interactive parts follow one pattern: a pure state model (unit-tested) and a thin controller.
- Motion follows one policy: pausable, stops off screen, reduced-motion end state, no-JS fallback.

## 7. Own asset production

The asset analysis gave each of 59 reference assets a strategy instead of copying it: generate own
artwork, substitute (neutral icons instead of social logos, initials instead of photos), draw on
canvas, reuse licensed open-source material (fonts, icons), recreate in SVG/CSS/HTML, or leave out.

The brand identity (Project Mirror, logo) and the mascot **Mira** were designed for the project.
Mira started as a character sheet with fixed proportions, colours and poses that Skulli approved
before any scene was built. All illustrations are SVG generated from one code rig – no image
generator and no reference image as input. Third-party material is limited to Inter and JetBrains
Mono (SIL OFL 1.1) and Lucide icons (ISC/MIT).

## 8. Persistent context management

AI agents start every session without memory. The project therefore kept its memory **in the
repository**, not in chats:

- **Shared rules** for all agents (one rule file, plus short agent-specific notes).
- **Project state** – a single page with the current status, the last commits and the next step.
- **Handover log** – after every session: what changed, which files were touched or only read, what
  is open, what is released for the next order.
- **Work orders and reports** – every order stored verbatim, every result as a report with numbers.
- **Decisions, coverage, gaps, test history** – ADRs, the requirement status (57 items), a gap list
  with an ID per deviation and its decision, and a test report per run.

A new session reads the rules, the state and the last handover first, then the order. This made
agents interchangeable at any point.

## 9. Harness engineering

The "harness" is everything around the agents that keeps their output reliable:

- **Quality gates** every change must pass: Prettier, ESLint, `astro check` (including the token
  freshness check), unit tests, Playwright against the dev server, the production build and three
  browser engines, and axe-core accessibility scans.
- **Binding test runs** are defined (for example, the serial dev-suite run); flaky parallel results
  are documented separately instead of being retried until green.
- **Evidence protection** – test runs write to ignored folders, so they cannot overwrite earlier
  evidence.
- **Honesty rules** – no invented numbers; assumptions marked; tests are never weakened to pass.
- **Scope control** – each order names the files it may change; unexpected states stop the work
  until the project lead decides.
- **Release hygiene** – deterministic builds with SHA-256 manifests, a release checklist, and this
  separate public repository with an explicit file allowlist.

## 10. Recovery after the Codex quota stop

During the interactive-hero slice, Codex ran out of its usage quota in the middle of the work. The
state was uncommitted, with 32 of 33 tests passing.

Because the state, the open points and the order were written down, Claude Code could take over in
a dedicated recovery order: it verified the uncommitted state, fixed and completed it (15 documented
corrections, for example protecting historical evidence from test runs and an accessibility finding
in the mobile hero) and finished with 42 of 42 tests passing and no axe violations. No work was
lost, and the slice was accepted and committed in the next order.

## 11. Quality assurance and deployment

- **Final QA:** cross-browser suite (Chromium, Firefox, WebKit × desktop and phone), axe on all 72
  pages in both themes, reflow at 320 px, text spacing, focus visibility, reduced motion, no-JS,
  lab performance, `npm audit` and a secret scan of the build.
- **Release preparation:** feature freeze, portfolio documentation, third-party notices, a
  reproducible build (three builds, byte-identical), and a review of what may be published.
- **Deployment (2026-12-15):** only the built `app/dist/` folder was published to here.now as a
  static site. All 87 files were checked live to be byte-identical with the release build.
- **Live verification:** routing and 404, metadata and feed, a crawl of all 72 pages, and the
  production and cross-browser suites against the live address (138/138 after one URL assertion was
  made tolerant of the host's trailing-slash redirect).
- **Public repository (2026-12-16):** a separate repository with a fresh history, built from an
  explicit allowlist. The reference measurements, internal evidence, work orders and logs were not
  included. The released source was re-built and re-tested here; see [VERIFICATION.md](VERIFICATION.md).
