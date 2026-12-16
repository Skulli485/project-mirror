# License scope – what the MIT License covers and what it does not

Project Mirror uses more than one set of terms. This file explains which one applies to which part
of the repository. It is a plain-language summary written by the project, not legal advice, and it
has not been reviewed by a lawyer.

## 1. Source code – MIT License

The project's own source code is licensed under the [MIT License](LICENSE), **except for the
elements listed in section 2 and the third-party material listed in section 3**.

This covers, for example, the Astro pages and templates, the TypeScript controllers, styles, data
and content files, build scripts, configuration and tests under `app/`, and the documentation in
`docs/` (text only, not the screenshots).

## 2. Not covered by the MIT License – brand identity, Mira and illustrations

The following are **not** licensed under MIT:

| Element | Files |
|---|---|
| The name **"Project Mirror"** as the project's brand | wherever it appears |
| The **logo** (rounded-square "M" mark and wordmark) | `app/src/components/primitives/Logo.astro`, `app/src/components/primitives/LogoMark.astro`, `app/public/favicon.svg` |
| **Mira**, the project's mascot character, and all **original illustrations** (scene vignettes, footer scene "release train", social bot, social card) | `app/src/illustrations/` (all files), `app/src/components/art/` (all files), `app/src/styles/illustrations.css`, `app/scripts/build-social-card.mjs`, `app/public/social-card.png` |
| **Screenshots** of the project (they show the logo and Mira) | `docs/images/` (all files) |

For these elements:

- You may clone, build, run and view this repository **unmodified**, including these elements, to
  evaluate or study the project, and you may link to it and describe it.
- Any other use – in particular using the name, the logo, Mira or the illustrations in other
  projects, creating derivative characters or artwork from them, or any commercial use – needs
  prior permission from Skulli.
- This does not limit what applicable law allows anyway (for example quotation), nor the rights
  GitHub users have under the GitHub Terms of Service to view and fork public repositories on
  GitHub.

If you fork the code under MIT for your own project, please remove or replace these elements and
use your own name and artwork.

## 3. Third-party material – own licenses

Third-party fonts and icons keep their own licenses and copyright notices. They are listed with
versions and full license texts in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md):

- Inter and JetBrains Mono – SIL Open Font License 1.1 (`app/public/fonts/`, texts included)
- Lucide icons – ISC, Feather-derived icons also MIT (`app/public/licenses/Lucide-LICENSE.txt`)
- Build and test tools installed by `npm ci` – their own licenses, see `app/package-lock.json`;
  they are not part of this repository or of the built website.

## 4. AI-generated work – no claim beyond what the law grants

The code, the texts and all artwork of Project Mirror were produced by AI coding agents (ChatGPT,
Claude Code and Codex) under the direction, review and approval of Skulli. Whether, and how far,
such output is protected by copyright is legally unsettled and differs between jurisdictions.

- The MIT License and the reservation in section 2 apply **only as far as rights actually exist**.
- No exclusive rights are claimed beyond what applicable law grants.
- "Project Mirror" is not a registered trademark, and no trademark search has been made. The
  reservation in section 2 describes how the project wants its identity to be treated; it is not
  a claim to registered rights.

## 5. Reference website and measured design values

The public website [itsaplan.dev](https://itsaplan.dev/) served only as visual and functional
inspiration. None of its code, text, images, logos or illustrations is part of this repository.
Its own license does not apply to this independent implementation, because no code was copied
(the project's assessment, not legally reviewed).

The design token values in `app/design/design-tokens.json` (and the generated
`app/src/styles/tokens.css`) – colours, font sizes, spacing, radii, shadows and timing – were
derived from measurements of the publicly rendered reference site. No exclusive rights are claimed
in these values as such. The token names and structure are the project's own.

## 6. Synthetic content

All product content on the demo site – prices, reviews, testimonials, people, companies, blog
posts and release notes – is invented and labelled as synthetic on the site. Any resemblance to
real people or companies is unintended.
