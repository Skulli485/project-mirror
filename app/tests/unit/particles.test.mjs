import assert from 'node:assert/strict';
import test from 'node:test';
import { particleCount } from '../../src/scripts/controllers/hero-particles.ts';

// Auftrag 018 – S7: density of the hero particle field (CANVAS_RECONSTRUCTION_PLAN §6, [DESIGN]):
// ≈ 1 particle per 9 000 px², at most 80 below 768 px and 160 above.
test('scales the particle field with the canvas area within the planned caps', () => {
  assert.equal(particleCount(1440, 900), 144);
  assert.equal(particleCount(1920, 900), 160);
  assert.equal(particleCount(390, 900), 39);
  assert.ok(particleCount(767, 2000) <= 80);
  assert.ok(particleCount(10, 10) >= 12);
});
