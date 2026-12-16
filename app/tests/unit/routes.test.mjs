import assert from 'node:assert/strict';
import test from 'node:test';
import { footerTargetIds, headerGroups, navTarget, navTargets } from '../../src/data/routes.ts';
import { footerColumns } from '../../src/components/sections/content.ts';

// Auftrag 019 §3 – the central route table: all 55 navigation targets, consistent statuses.

test('lists all 55 navigation targets once', () => {
  assert.equal(navTargets.length, 55);
  assert.equal(new Set(navTargets.map((target) => target.id)).size, 55);
});

test('derives the status from the local route and keeps external and protected targets unlinked', () => {
  for (const target of navTargets) {
    assert.equal(target.status, target.route === null ? 'not-available' : 'implemented', target.id);
    if (target.kind === 'external' || target.kind === 'protected') {
      assert.equal(target.route, null, target.id);
    }
    if (target.route !== null) assert.match(target.route, /^\//, target.id);
  }
});

test('maps every footer link and header item to a target of the table', () => {
  for (const column of footerColumns) {
    const ids = footerTargetIds[column.title];
    assert.ok(ids, column.title);
    assert.equal(ids.length, column.links.length, column.title);
    for (const id of ids) assert.ok(navTarget(id), id);
  }
  for (const group of headerGroups) {
    for (const [id] of group.items) assert.ok(navTarget(id), id);
  }
});

// Auftrag 020 – DL-091 (observed release paths with dots) and the P-035 form surface (DL-089).
test('uses dotted release paths and registers the interface-only form page', async () => {
  const { releaseList, releaseRoute } = await import('../../src/data/releases.ts');
  const { pageRegistry } = await import('../../src/data/pages.ts');
  for (const entry of releaseList) {
    assert.match(releaseRoute(entry), /^\/changelog\/v\d+\.\d+\.\d+$/);
    assert.equal(entry.slug, entry.version);
  }
  const routes = pageRegistry.map((page) => page.route);
  assert.equal(new Set(routes).size, routes.length, 'no duplicate pages');
  const form = pageRegistry.find((page) => page.route === '/integrations/submit');
  assert.equal(form?.template, 'T-FORM');
});
