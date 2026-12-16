import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(appDir, 'public', 'fonts');
await mkdir(target, { recursive: true });

const files = [
  [
    '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
    'inter-latin-wght-normal.woff2',
  ],
  [
    '@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2',
    'inter-latin-ext-wght-normal.woff2',
  ],
  [
    '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
    'jetbrains-mono-latin-wght-normal.woff2',
  ],
  [
    '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-ext-wght-normal.woff2',
    'jetbrains-mono-latin-ext-wght-normal.woff2',
  ],
  ['@fontsource-variable/inter/LICENSE', 'Inter-OFL.txt'],
  ['@fontsource-variable/jetbrains-mono/LICENSE', 'JetBrains-Mono-OFL.txt'],
];

for (const [source, name] of files) {
  await copyFile(resolve(appDir, 'node_modules', source), resolve(target, name));
}
console.log(`Synced ${files.length} local font assets.`);

// Auftrag 021: the Lucide icons are inlined into every page, so their license travels with the
// build (public/licenses/, listed in public/licenses/third-party-notices.txt).
const licenses = resolve(appDir, 'public', 'licenses');
await mkdir(licenses, { recursive: true });
await copyFile(
  resolve(appDir, 'node_modules', '@lucide/astro/LICENSE'),
  resolve(licenses, 'Lucide-LICENSE.txt'),
);
console.log('Synced the Lucide license.');
