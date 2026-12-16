import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CATEGORY_NAMES = [
  'color',
  'font',
  'typography',
  'space',
  'size',
  'radius',
  'shadow',
  'motion',
  'breakpoint',
  'z',
];

const META_KEYS = new Set(['status', 'source', 'measured', 'provenance', 'note', 'unit']);

function isTokenLeaf(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    ('$value' in value || 'light' in value || 'value' in value || 'status' in value)
  );
}

function cssName(parts) {
  return parts
    .join('-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function cssValue(value) {
  if (Array.isArray(value)) return value.join(', ');
  return String(value).replace(/var\(([^)|]+)(?:\|[^)]*)?\)/g, (_, reference) => {
    return `var(--${cssName(reference.trim().split('.'))})`;
  });
}

export function flattenTokenLeaves(tokens) {
  const leaves = [];

  function walk(value, path) {
    if (!value || typeof value !== 'object') return;
    if (isTokenLeaf(value)) {
      leaves.push({ path: path.join('.'), parts: path, token: value });
      return;
    }

    for (const [key, child] of Object.entries(value)) {
      if (key.startsWith('$') || META_KEYS.has(key)) continue;
      walk(child, [...path, key]);
    }
  }

  for (const category of CATEGORY_NAMES) walk(tokens[category], [category]);
  return leaves;
}

/**
 * Auftrag 016 (DL-064): reject values that cannot be valid CSS before they reach tokens.css.
 * The token source once carried an abbreviated prose note ("… (dunkle Ebenen, siehe …)") as a
 * dark value; browsers silently drop such declarations. Checks are deliberately structural
 * (no ellipsis, no prose markers, balanced parentheses, no stray semicolons or braces) so that
 * every legitimate CSS value in the source still passes.
 */
export function invalidCssValueReason(value) {
  const text = String(value);
  if (text.trim() === '') return 'empty value';
  if (text.includes('…') || text.includes('...')) return 'contains an ellipsis (abbreviated value)';
  if (/[;{}[\]]/.test(text)) return 'contains ; { } [ or ]';
  if (/\b(siehe|see|TODO|TBD)\b/i.test(text)) return 'contains a prose note';
  let depth = 0;
  for (const char of text) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (depth < 0) return 'unbalanced parentheses';
  }
  if (depth !== 0) return 'unbalanced parentheses';
  return null;
}

function declaration(name, value) {
  const css = cssValue(value);
  const reason = invalidCssValueReason(css);
  if (reason) throw new Error(`Invalid token value for --${name}: ${reason} (${css})`);
  return `  --${name}: ${css};`;
}

/**
 * Applies the documented implementation corrections (scripts/token-corrections.json) to a copy
 * of the token source. Each correction replaces one theme facet of an existing token.
 */
export function applyTokenCorrections(tokens, corrections = []) {
  const copy = structuredClone(tokens);
  for (const { token: path, theme, value } of corrections) {
    const leaf = path.split('.').reduce((node, key) => node?.[key], copy);
    if (!leaf || typeof leaf !== 'object' || !isTokenLeaf(leaf)) {
      throw new Error(`Token correction targets an unknown token: ${path}`);
    }
    if (theme !== 'light' && theme !== 'dark') {
      throw new Error(`Token correction for ${path} needs theme "light" or "dark"`);
    }
    if (!('light' in leaf)) {
      leaf.light = leaf.$value ?? leaf.value;
      delete leaf.$value;
      delete leaf.value;
    }
    leaf[theme] = value;
  }
  return copy;
}

function declarationsFor(leaves, theme) {
  const declarations = [];

  for (const { parts, token } of leaves) {
    const baseName = cssName(parts);
    if ('light' in token || 'dark' in token) {
      const value = token[theme] ?? token.light ?? token.dark;
      declarations.push(declaration(baseName, value));
      continue;
    }

    if ('$value' in token || 'value' in token) {
      declarations.push(declaration(baseName, token.$value ?? token.value));
      continue;
    }

    for (const [key, value] of Object.entries(token)) {
      if (META_KEYS.has(key) || key.startsWith('$')) continue;
      if (value === null || typeof value === 'object') continue;
      declarations.push(declaration(cssName([...parts, key]), value));
    }
  }

  return declarations;
}

export function buildTokenCss(tokens, corrections = []) {
  const leaves = flattenTokenLeaves(applyTokenCorrections(tokens, corrections));
  const light = declarationsFor(leaves, 'light');
  const dark = declarationsFor(leaves, 'dark').filter((line, index) => line !== light[index]);

  return [
    '/* Generated from app/design/design-tokens.json with the documented corrections in',
    '   app/scripts/token-corrections.json. Do not edit. */',
    ':root {',
    ...light,
    '}',
    '',
    'html.dark {',
    ...dark,
    '}',
    '',
  ].join('\n');
}

async function main() {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const appDir = resolve(scriptDir, '..');
  const sourcePath = resolve(appDir, 'design', 'design-tokens.json');
  const outputPath = resolve(appDir, 'src', 'styles', 'tokens.css');
  const correctionsPath = resolve(scriptDir, 'token-corrections.json');
  const tokens = JSON.parse(await readFile(sourcePath, 'utf8'));
  const { corrections } = JSON.parse(await readFile(correctionsPath, 'utf8'));
  const css = buildTokenCss(tokens, corrections);

  if (process.argv.includes('--check')) {
    const current = await readFile(outputPath, 'utf8').catch(() => '');
    if (current !== css) {
      console.error('tokens.css is missing or stale. Run npm run tokens.');
      process.exitCode = 1;
    }
    return;
  }

  await writeFile(outputPath, css, 'utf8');
  console.log(`Generated ${flattenTokenLeaves(tokens).length} semantic tokens.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
