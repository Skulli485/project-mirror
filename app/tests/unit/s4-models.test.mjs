// Auftrag 015 – S4: pure state and geometry for Manage tabs, carousel and local consent.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MANAGE_TAB_DURATION_MS,
  MANAGE_TAB_IDS,
  createInitialManageState,
  manageProgress,
  manageReducer,
} from '../../src/scripts/manage-model.ts';
import { carouselBounds, carouselStep, carouselTarget } from '../../src/scripts/carousel-model.ts';
import {
  CONSENT_STORAGE_KEY,
  parseConsent,
  serializeConsent,
} from '../../src/scripts/consent-model.ts';

const run = (state, ...events) => events.reduce(manageReducer, state);
const visible = (reduced = false) =>
  manageReducer(createInitialManageState(reduced), { type: 'VIEWPORT_CHANGE', inViewport: true });

test('manage tabs wait offscreen, then cycle Goals → Cycles → Dashboards → Roles → Goals', () => {
  const initial = createInitialManageState(false);
  assert.equal(initial.activeTab, 'goals');
  assert.equal(initial.autoplayStatus, 'paused-offscreen');
  assert.equal(run(initial, { type: 'TICK', deltaMs: 10_000 }).activeTab, 'goals');
  let state = visible();
  assert.equal(state.autoplayStatus, 'running');
  const seen = [state.activeTab];
  for (let index = 0; index < 4; index += 1) {
    state = run(state, { type: 'TICK', deltaMs: MANAGE_TAB_DURATION_MS });
    seen.push(state.activeTab);
  }
  assert.deepEqual(seen, [...MANAGE_TAB_IDS, 'goals']);
});

test('manage autoplay keeps the remaining time across an offscreen pause', () => {
  let state = run(visible(), { type: 'TICK', deltaMs: 4100 });
  state = run(
    state,
    { type: 'VIEWPORT_CHANGE', inViewport: false },
    { type: 'TICK', deltaMs: 9000 },
  );
  assert.equal(state.activeTab, 'goals');
  assert.equal(state.autoplayStatus, 'paused-offscreen');
  state = run(
    state,
    { type: 'VIEWPORT_CHANGE', inViewport: true },
    { type: 'TICK', deltaMs: 2399 },
  );
  assert.equal(state.activeTab, 'goals');
  state = run(state, { type: 'TICK', deltaMs: 1 });
  assert.equal(state.activeTab, 'cycles');
  assert.equal(manageProgress(state), 0);
});

test('a user selection switches at once and stops autoplay; the toggle resumes from zero', () => {
  let state = run(
    visible(),
    { type: 'TICK', deltaMs: 3000 },
    { type: 'SELECT_TAB_USER', tab: 'roles' },
  );
  assert.equal(state.activeTab, 'roles');
  assert.equal(state.autoplayStatus, 'stopped-by-user');
  assert.equal(manageProgress(state), 0);
  assert.equal(run(state, { type: 'TICK', deltaMs: 60_000 }).activeTab, 'roles');
  state = run(state, { type: 'TOGGLE_AUTOPLAY' });
  assert.equal(state.autoplayStatus, 'running');
  assert.equal(run(state, { type: 'TICK', deltaMs: MANAGE_TAB_DURATION_MS }).activeTab, 'goals');
  assert.equal(run(state, { type: 'SELECT_TAB_USER', tab: 'nope' }), state);
});

test('an explicit pause survives tab selection and visibility changes', () => {
  let state = run(visible(), { type: 'TOGGLE_AUTOPLAY' });
  assert.equal(state.autoplayStatus, 'paused-by-user');
  state = run(
    state,
    { type: 'SELECT_TAB_USER', tab: 'cycles' },
    { type: 'VIEWPORT_CHANGE', inViewport: false },
    { type: 'VIEWPORT_CHANGE', inViewport: true },
    { type: 'VISIBILITY_CHANGE', visible: false },
    { type: 'VISIBILITY_CHANGE', visible: true },
    { type: 'TICK', deltaMs: 20_000 },
  );
  assert.equal(state.activeTab, 'cycles');
  assert.equal(state.autoplayStatus, 'paused-by-user');
});

test('reduced motion disables manage autoplay but keeps manual selection', () => {
  let state = visible(true);
  assert.equal(state.autoplayStatus, 'disabled');
  state = run(state, { type: 'TOGGLE_AUTOPLAY' }, { type: 'TICK', deltaMs: 20_000 });
  assert.equal(state.activeTab, 'goals');
  state = run(state, { type: 'SELECT_TAB_USER', tab: 'dashboards' });
  assert.equal(state.activeTab, 'dashboards');
  assert.equal(state.autoplayStatus, 'disabled');
  state = run(visible(), { type: 'REDUCED_MOTION_CHANGE', reduced: true });
  assert.equal(state.autoplayStatus, 'disabled');
  state = run(state, { type: 'REDUCED_MOTION_CHANGE', reduced: false });
  assert.equal(state.autoplayStatus, 'running');
});

test('carousel steps by the measured 1160 px at 1440 px and by whole cards elsewhere', () => {
  const base = { scrollLeft: 0, scrollWidth: 3700, gap: 20 };
  assert.equal(carouselStep({ ...base, clientWidth: 1440, itemWidth: 560 }), 1160);
  assert.equal(carouselStep({ ...base, clientWidth: 1920, itemWidth: 560 }), 1740);
  assert.equal(carouselStep({ ...base, clientWidth: 390, itemWidth: 350 }), 370);
  assert.equal(carouselStep({ ...base, clientWidth: 300, itemWidth: 560 }), 580);
});

test('carousel targets clamp to the scroll range and report both edges', () => {
  const metrics = { scrollLeft: 0, scrollWidth: 3700, clientWidth: 1440, itemWidth: 560, gap: 20 };
  assert.deepEqual(carouselBounds(metrics), { atStart: true, atEnd: false });
  assert.equal(carouselTarget(metrics, -1), 0);
  assert.equal(carouselTarget(metrics, 1), 1160);
  const end = { ...metrics, scrollLeft: 2259 };
  assert.deepEqual(carouselBounds(end), { atStart: false, atEnd: true });
  assert.equal(carouselTarget(end, 1), 2260);
  assert.deepEqual(carouselBounds({ ...metrics, scrollWidth: 1440 }), {
    atStart: true,
    atEnd: true,
  });
});

test('consent records are local, versioned and reject malformed values', () => {
  assert.equal(CONSENT_STORAGE_KEY, 'mirror-consent');
  const raw = serializeConsent('declined', new Date('2026-12-15T10:00:00Z'));
  assert.deepEqual(parseConsent(raw), {
    version: 1,
    choice: 'declined',
    savedAt: '2026-12-15T10:00:00.000Z',
  });
  for (const bad of [null, '', '{', '"accepted"', '{"version":1,"choice":"maybe","savedAt":"x"}'])
    assert.equal(parseConsent(bad), null);
  assert.equal(parseConsent('{"version":2,"choice":"accepted","savedAt":"2026-12-15"}'), null);
});
