import assert from 'node:assert/strict';
import test from 'node:test';
import { spriteDefs, spriteIds } from '../../src/illustrations/mira-rig.ts';
import { releaseTrain, socialBot } from '../../src/illustrations/scenes.ts';
import { vignettes } from '../../src/illustrations/vignettes.ts';

// Auftrag 017-B – S6: generator output of the Mira artwork. Display sizes from
// reference/analysis/ASSET_INVENTORY.md (A-IMG-01…10, MEASURED).
const MEASURED = {
  'A-IMG-01': [43, 58],
  'A-IMG-02': [153, 71],
  'A-IMG-03': [56, 39],
  'A-IMG-04': [152, 120],
  'A-IMG-05': [86, 100],
  'A-IMG-06': [117, 51],
  'A-IMG-07': [48, 42],
  'A-IMG-08': [99, 96],
  'A-IMG-09': [47, 56],
  'A-IMG-10': [49, 42],
};

const bodies = () => [
  ...Object.values(vignettes).map((vignette) => [vignette.asset, vignette.body]),
  ['A-CNV-12', releaseTrain().body],
  ['A-CNV-13', socialBot().body],
];

test('produces one vignette per measured asset at the measured display size', () => {
  const sizes = Object.fromEntries(
    Object.values(vignettes).map((vignette) => [vignette.asset, [vignette.width, vignette.height]]),
  );
  assert.deepEqual(sizes, MEASURED);
});

test('keeps ids out of the artwork so repeated instances cannot collide', () => {
  for (const [asset, body] of bodies()) {
    assert.doesNotMatch(body, /\sid="/, asset);
  }
  const defined = [...spriteDefs.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(defined).size, defined.length);
  assert.deepEqual([...defined].sort(), [...spriteIds].sort());
});

test('references only shapes defined in the shared sprite', () => {
  for (const [asset, body] of bodies()) {
    for (const [, id] of body.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(spriteIds.includes(id), `${asset} → #${id}`);
    }
    for (const [, id] of body.matchAll(/url\(#([^)]+)\)/g)) {
      assert.ok(spriteIds.includes(id), `${asset} → url(#${id})`);
    }
  }
});

test('emits finite numbers only', () => {
  for (const [asset, body] of [...bodies(), ['sprite', spriteDefs]]) {
    assert.doesNotMatch(body, /NaN|Infinity|undefined/, asset);
  }
});
