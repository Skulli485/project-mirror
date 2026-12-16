import assert from 'node:assert/strict';
import test from 'node:test';
import { absoluteUrl, parseSiteUrl } from '../../src/data/site.ts';

// Auftrag 021 (DL-081/DL-092): one configurable production address; nothing is invented.

test('keeps URLs root-relative while no production address is configured', () => {
  assert.equal(parseSiteUrl(undefined), undefined);
  assert.equal(parseSiteUrl('  '), undefined);
  assert.equal(absoluteUrl('/social-card.png', undefined), '/social-card.png');
});

test('builds absolute URLs from a configured https origin', () => {
  const root = parseSiteUrl('https://mirror.test');
  assert.equal(root, 'https://mirror.test/');
  assert.equal(absoluteUrl('/changelog/v0.9.0', root), 'https://mirror.test/changelog/v0.9.0');
  assert.equal(absoluteUrl('/social-card.png', root), 'https://mirror.test/social-card.png');
});

test('rejects addresses that are not plain https', () => {
  assert.throws(() => parseSiteUrl('http://mirror.test'));
  assert.throws(() => parseSiteUrl('https://mirror.test/?a=1'));
  // Root-relative links would break below a sub-path.
  assert.throws(() => parseSiteUrl('https://mirror.test/demo'));
  assert.throws(() => parseSiteUrl('not a url'));
});
