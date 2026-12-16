import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialHeroState, heroReducer, viewDuration } from '../../src/scripts/hero-model.ts';

test('starts in the middle collaborate mode on board', () => {
  const state = createInitialHeroState(false);
  assert.equal(state.mode, 'collaborate');
  assert.equal(state.activeView, 'board');
  assert.equal(state.autoplayStatus, 'running');
});

test('maps each mode to its deterministic start view', () => {
  let state = createInitialHeroState(false);
  state = heroReducer(state, { type: 'SELECT_MODE', mode: 'automate' });
  assert.equal(state.activeView, 'delegation');
  state = heroReducer(state, { type: 'SELECT_MODE', mode: 'plan' });
  assert.equal(state.activeView, 'board');
});

test('uses the special calendar interval', () => {
  assert.equal(viewDuration('board'), 6500);
  assert.equal(viewDuration('calendar'), 9500);
});

test('advances through the active mode and wraps', () => {
  let state = { ...createInitialHeroState(false), mode: 'plan', activeView: 'calendar' };
  state = heroReducer(state, { type: 'TICK', deltaMs: 9500 });
  assert.equal(state.activeView, 'board');
});

test('preserves elapsed time while offscreen and resumes it', () => {
  let state = heroReducer(createInitialHeroState(false), { type: 'TICK', deltaMs: 4000 });
  state = heroReducer(state, { type: 'VIEWPORT_CHANGE', inViewport: false });
  assert.equal(state.autoplayStatus, 'paused-offscreen');
  assert.equal(heroReducer(state, { type: 'TICK', deltaMs: 5000 }).elapsedMs, 4000);
  state = heroReducer(state, { type: 'VIEWPORT_CHANGE', inViewport: true });
  state = heroReducer(state, { type: 'TICK', deltaMs: 2500 });
  assert.equal(state.activeView, 'table');
});

test('pauses in a background tab without losing remaining time', () => {
  let state = heroReducer(createInitialHeroState(false), { type: 'TICK', deltaMs: 2100 });
  state = heroReducer(state, { type: 'VISIBILITY_CHANGE', visible: false });
  assert.equal(state.autoplayStatus, 'paused-hidden');
  assert.equal(state.elapsedMs, 2100);
  state = heroReducer(state, { type: 'VISIBILITY_CHANGE', visible: true });
  assert.equal(state.autoplayStatus, 'running');
});

test('manual tab selection permanently stops automatic changes', () => {
  let state = heroReducer(createInitialHeroState(false), {
    type: 'SELECT_VIEW_USER',
    view: 'timeline',
  });
  assert.equal(state.autoplayStatus, 'stopped-by-user');
  state = heroReducer(state, { type: 'TICK', deltaMs: 20000 });
  assert.equal(state.activeView, 'timeline');
});

test('rejects a view that is unavailable in the selected mode', () => {
  const state = { ...createInitialHeroState(false), mode: 'plan' };
  assert.equal(heroReducer(state, { type: 'SELECT_VIEW_USER', view: 'workflows' }), state);
});

test('reduced motion disables autoplay and keeps manual changes working', () => {
  let state = createInitialHeroState(true);
  assert.equal(state.autoplayStatus, 'disabled');
  state = heroReducer(state, { type: 'SELECT_VIEW_USER', view: 'calendar' });
  assert.equal(state.activeView, 'calendar');
  assert.equal(state.autoplayStatus, 'stopped-by-user');
});

test('pause control can resume a stopped preview', () => {
  let state = heroReducer(createInitialHeroState(false), {
    type: 'SELECT_VIEW_USER',
    view: 'table',
  });
  state = heroReducer(state, { type: 'TOGGLE_AUTOPLAY' });
  assert.equal(state.autoplayStatus, 'running');
  assert.equal(state.elapsedMs, 0);
});

test('013-F: an explicit user pause survives mode changes and blocks ticks', () => {
  let state = heroReducer(createInitialHeroState(false), { type: 'TOGGLE_AUTOPLAY' });
  assert.equal(state.autoplayStatus, 'paused-by-user');
  state = heroReducer(state, { type: 'SELECT_MODE', mode: 'automate' });
  assert.equal(state.autoplayStatus, 'paused-by-user');
  assert.equal(state.activeView, 'delegation');
  const ticked = heroReducer(state, { type: 'TICK', deltaMs: 7000 });
  assert.equal(ticked, state);
});

test('013-F: a mode change after a manual tab stop restarts autoplay at the mode start view', () => {
  let state = heroReducer(createInitialHeroState(false), {
    type: 'SELECT_VIEW_USER',
    view: 'timeline',
  });
  assert.equal(state.autoplayStatus, 'stopped-by-user');
  state = heroReducer(state, { type: 'SELECT_MODE', mode: 'plan' });
  assert.equal(state.autoplayStatus, 'running');
  assert.equal(state.activeView, 'board');
  assert.equal(state.elapsedMs, 0);
});
