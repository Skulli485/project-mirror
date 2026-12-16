// Auftrag 014 – S3: synthetic homepage content stays self-authored and internally consistent.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as content from '../../src/components/sections/content.ts';

const flatten = (value) =>
  typeof value === 'string'
    ? [value]
    : Array.isArray(value)
      ? value.flatMap(flatten)
      : value && typeof value === 'object'
        ? Object.values(value).flatMap(flatten)
        : [];
const allText = flatten(content).join('\n');

test('contains no third-party product, brand or reference-site names', () => {
  const forbidden =
    /\b(linear|asana|jira|trello|plane|notion|claude|chatgpt|gemini|codex|copilot|openai|anthropic|railway|coolify|github|gitlab|product hunt|itsaplan|it's a plan|mastra)\b/i;
  assert.equal(allText.match(forbidden), null);
});

test('marks all people, teams and handles as fictional sample data', () => {
  assert.match(content.founderQuote.role, /fictional/);
  assert.match(content.userQuote.handle, /fictional/);
});

test('keeps goal numbers consistent between stats, state bar and health chip', () => {
  const total = content.goalDemo.byState.reduce((sum, [, count]) => sum + count, 0);
  const done = content.goalDemo.byState.find(([label]) => label === 'Done')[1];
  assert.equal(total, 22);
  assert.equal(content.goalDemo.stats[0].value, String(done));
  assert.equal(content.goalDemo.stats[0].unit, `of ${total}`);
});

test('lists releases newest first with valid dates and exactly one latest marker', () => {
  const times = content.releases.map((release) => Date.parse(`${release.date} UTC`));
  times.forEach((time) => assert.ok(Number.isFinite(time)));
  assert.deepEqual(
    [...times].sort((a, b) => b - a),
    times,
  );
  assert.equal(content.releases.filter((release) => release.latest).length, 1);
  assert.equal(content.releases[0].latest, true);
});

test('provides the measured item counts for slips, deploy rows, reviews and footer columns', () => {
  assert.equal(content.workOrders.length, 6);
  assert.equal(new Set(content.workOrders.map((order) => order.id)).size, 6);
  assert.equal(content.deployOptions.length, 5);
  assert.equal(content.deployOptions.filter((option) => option.badge === 'Recommended').length, 1);
  assert.equal(content.reviews.length, 3);
  assert.equal(content.footerColumns.length, 5);
  assert.equal(content.agentModes.length, 2);
  content.agentModes.forEach((mode) => assert.equal(mode.rows.length, 6));
});
