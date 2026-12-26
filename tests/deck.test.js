import test from "node:test";
import assert from "node:assert/strict";
import { DECK, DECK_META } from "../src/deck.js";
import { CALLS } from "../src/engine.js";

test("deck is the GRID aggregate deck with 24 situations", () => {
  assert.equal(DECK_META.source, "grid-aggregate");
  assert.equal(DECK.length, 24);
});

test("every situation is a valid anonymised aggregate bucket", () => {
  for (const s of DECK) {
    assert.ok(CALLS.includes(s.correctCall), s.headline);
    assert.ok(s.aliveUs >= 1 && s.aliveUs <= 5);
    assert.ok(s.aliveThem >= 1 && s.aliveThem <= 5);
    assert.ok(s.sample >= 90, `sample ${s.sample}`);
    assert.ok(s.baseRate >= 0 && s.baseRate <= 100);
    assert.ok(s.scoreLabel && s.economy && s.outcome);
  }
});

test("deck includes first-blood situations with spike not planted", () => {
  const fb = DECK.filter((s) => s.headline.startsWith("First blood"));
  assert.equal(fb.length, 8);
  for (const s of fb) assert.equal(s.spike, "Not planted");
});
