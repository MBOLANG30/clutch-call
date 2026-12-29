import test from "node:test";
import assert from "node:assert/strict";
import { scoreCall, coachTitle, shuffleDeck, pickSession, gradeSession, maxScore, bestStreak } from "../src/engine.js";

const sit = { correctCall: "Hold" };

test("correct call scores base + time bonus", () => {
  assert.equal(scoreCall(sit, "Hold", 8), 150);
  assert.equal(scoreCall(sit, "Hold", 0), 100);
  assert.equal(scoreCall(sit, "Hold", 4), 125);
});
test("wrong call and timeout score 0", () => {
  assert.equal(scoreCall(sit, "Push", 8), 0);
  assert.equal(scoreCall(sit, null, 0), 0);
});
test("coach title thresholds", () => {
  assert.equal(coachTitle(0), "Rookie");
  assert.equal(coachTitle(maxScore() * 0.4), "Analyst");
  assert.equal(coachTitle(maxScore() * 0.65), "Assistant Coach");
  assert.equal(coachTitle(maxScore() * 0.85), "Head Coach");
});
test("shuffle does not mutate input", () => {
  const deck = [1, 2, 3, 4, 5];
  const out = shuffleDeck(deck, () => 0);
  assert.deepEqual(deck, [1, 2, 3, 4, 5]);
  assert.deepEqual(out.slice().sort(), deck);
});
test("session picks 8 unique situations", () => {
  const deck = Array.from({ length: 20 }, (_, i) => ({ id: i }));
  const s = pickSession(deck);
  assert.equal(s.length, 8);
  assert.equal(new Set(s.map((x) => x.id)).size, 8);
});
test("gradeSession totals and titles", () => {
  const g = gradeSession([{ points: 150 }, { points: 0 }]);
  assert.equal(g.total, 150);
  assert.equal(g.correct, 1);
});
test("bestStreak is zero for an empty session", () => {
  assert.equal(bestStreak([]), 0);
});
test("bestStreak is zero when there are no correct calls", () => {
  assert.equal(bestStreak([{ points: 0 }, { points: -1 }]), 0);
});
test("bestStreak counts all consecutive correct calls", () => {
  assert.equal(bestStreak([{ points: 100 }, { points: 125 }, { points: 150 }]), 3);
});
test("bestStreak finds a streak in the middle", () => {
  assert.equal(bestStreak([{ points: 100 }, { points: 0 }, { points: 125 }, { points: 150 }, { points: 0 }]), 2);
});
test("bestStreak finds a streak at the end", () => {
  assert.equal(bestStreak([{ points: 0 }, { points: 100 }, { points: 125 }, { points: 150 }]), 3);
});
