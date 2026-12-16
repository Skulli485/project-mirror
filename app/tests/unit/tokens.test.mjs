import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import {
  applyTokenCorrections,
  buildTokenCss,
  flattenTokenLeaves,
  invalidCssValueReason,
} from '../../scripts/generate-tokens.mjs';

const tokenSource = new URL('../../design/design-tokens.json', import.meta.url);
const correctionSource = new URL('../../scripts/token-corrections.json', import.meta.url);
const generatedCss = new URL('../../src/styles/tokens.css', import.meta.url);

const loadTokens = async () => JSON.parse(await readFile(tokenSource, 'utf8'));
const loadCorrections = async () =>
  JSON.parse(await readFile(correctionSource, 'utf8')).corrections;

test('flattens token leaves without emitting metadata fields', async () => {
  const tokens = await loadTokens();
  const leaves = flattenTokenLeaves(tokens);

  assert.equal(leaves.length, 133);
  assert.ok(leaves.every((token) => !token.path.includes('provenance')));
  assert.ok(leaves.every((token) => !token.path.includes('status')));
});

test('builds semantic light and dark CSS from the measured token source', async () => {
  const tokens = await loadTokens();
  const css = buildTokenCss(tokens, await loadCorrections());

  assert.match(css, /:root \{/);
  assert.match(css, /html\.dark \{/);
  assert.match(css, /--color-/);
  assert.match(css, /--breakpoint-sm: 640px;/);
  assert.match(css, /--shadow-ring-surface-gap: 0 0 0 2px var\(--color-bg-page\);/);
  assert.doesNotMatch(css, /provenance|MEASURED_DIRECT|UNVERIFIED/);
  assert.doesNotMatch(css, /var\(color\./);
});

// Auftrag 016 – DL-064 / DL-036 regression tests.
test('rejects abbreviated or prose token values instead of emitting them', async () => {
  const tokens = await loadTokens();
  // The untouched Phase-02 source still holds the abbreviated dark popover note.
  assert.throws(() => buildTokenCss(tokens), /--shadow-popover: contains an ellipsis/);
  assert.equal(
    invalidCssValueReason('0 0 0 1px rgb(255 255 255 / 0.1), …'),
    'contains an ellipsis (abbreviated value)',
  );
  assert.equal(invalidCssValueReason('0 2px rgb(0 0 0'), 'unbalanced parentheses');
  assert.equal(invalidCssValueReason('see raw/theme-pairs.json'), 'contains a prose note');
  assert.equal(invalidCssValueReason('drop-shadow(0 8px 16px rgb(19 20 23 / 0.12))'), null);
});

test('applies every documented correction to an existing token and theme', async () => {
  const tokens = await loadTokens();
  const corrections = await loadCorrections();
  const corrected = applyTokenCorrections(tokens, corrections);
  assert.ok(corrections.length >= 2);
  for (const { token, theme, value, status, refs } of corrections) {
    assert.equal(status, 'MEASURED', `${token} correction must name its evidence status`);
    assert.ok(refs.length > 0, `${token} correction must reference raw measurements`);
    const leaf = token.split('.').reduce((node, key) => node[key], corrected);
    assert.equal(leaf[theme], value);
  }
  // The token source object itself is not mutated.
  assert.match(tokens.shadow.popover.dark, /…/);
});

const SHADOW_LAYER =
  /^(inset )?(-?\d+(\.\d+)?(px)?)( -?\d+(\.\d+)?(px)?){1,3} (rgb\(\d{1,3} \d{1,3} \d{1,3}( \/ (0|1|0?\.\d+))?\)|oklab\([^()]+\)|var\(--[a-z0-9-]+\))$/;

function splitTopLevel(value) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const char of value) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += char;
  }
  parts.push(current.trim());
  return parts;
}

test('emits only well-formed shadow values in both themes of the generated tokens.css', async () => {
  const css = await readFile(generatedCss, 'utf8');
  const shadows = [...css.matchAll(/--(shadow-[a-z0-9-]+): ([^;]+);/g)];
  assert.equal(shadows.length, 12, 'expected 7 light and 5 dark shadow declarations');
  for (const [, name, value] of shadows) {
    if (value === 'none') continue;
    if (value.startsWith('drop-shadow(')) {
      assert.match(value, /^drop-shadow\(-?\d+(px)? -?\d+px \d+px rgb\([\d ./]+\)\)$/, name);
      continue;
    }
    for (const layer of splitTopLevel(value))
      assert.match(layer, SHADOW_LAYER, `${name}: ${layer}`);
  }
  const dark = css.slice(css.indexOf('html.dark {'));
  assert.match(dark, /--shadow-popover: 0 0 0 1px rgb\(255 255 255 \/ 0\.1\), inset /);
  assert.match(dark, /--shadow-drop-icon: drop-shadow\(0 10px 20px rgb\(0 0 0 \/ 0\.5\)\);/);
});
