import test from 'node:test';
import assert from 'node:assert/strict';
import { safeDestination } from './destination.js';
test('preserves local destinations and blocks open redirects', () => {
  assert.equal(safeDestination('/sora?x=1#part'), '/sora?x=1#part');
  for (const dest of ['https://evil.test', '//evil.test', '/\\evil.test', '/login', '']) assert.equal(safeDestination(dest), '/');
});
