import assert from "node:assert/strict";
import test from "node:test";
import { adjustHitPoints } from "../src/models/character-sheets/hit-points.ts";

test("damage consumes temporary HP before current HP and stops at zero", () => {
  const hp = { current: 4, temporary: 3 };
  assert.deepEqual(adjustHitPoints(hp, -1, 10), { current: 4, temporary: 2 });
  assert.deepEqual(adjustHitPoints(hp, -5, 10), { current: 2, temporary: 0 });
  assert.deepEqual(adjustHitPoints(hp, -10, 10), { current: 0, temporary: 0 });
});

test("healing respects maximum HP and preserves temporary HP", () => {
  const hp = { current: 8, temporary: 3 };
  assert.deepEqual(adjustHitPoints(hp, 1, 10), { current: 9, temporary: 3 });
  assert.deepEqual(adjustHitPoints(hp, 5, 10), { current: 10, temporary: 3 });
});
