import test from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, parseBoard, addScore, topRows } from "../src/board.js";

test("escapeHtml escapes ampersands, angle brackets and both quotes", () => {
  assert.equal(escapeHtml(`<a title="x" data-value='y'>&`), "&lt;a title=&quot;x&quot; data-value=&#39;y&#39;&gt;&amp;");
  assert.equal(escapeHtml(42), "42");
  assert.equal(escapeHtml("&lt;"), "&amp;lt;");
});

test("parseBoard returns an empty array for missing, invalid or non-array JSON", () => {
  for (const value of [null, "", "{", "null", "{}", '"text"', "42"]) {
    assert.deepEqual(parseBoard(value), []);
  }
});

test("parseBoard filters malformed entries without altering valid entries or order", () => {
  const first = { name: "Coach", score: 0, extra: true };
  const second = { name: "Player", score: 150 };
  const stored = [null, {}, [], { name: "Missing" }, { score: 10 },
    { name: 7, score: 10 }, { name: "Bad", score: "10" },
    { name: "Bad", score: null }, first, second];
  assert.deepEqual(parseBoard(JSON.stringify(stored)), [first, second]);
  assert.deepEqual(parseBoard('[{"name":"Bad","score":1e999}]'), []);
});

test("addScore inserts in descending score order and retains at most ten entries", () => {
  const rows = Array.from({ length: 10 }, (_, i) => ({ name: `Player ${i}`, score: i * 10 }));
  const original = rows.slice();
  const added = { name: "New", score: 55 };
  const result = addScore(rows, added);
  assert.equal(result.length, 10);
  assert.deepEqual(result.map((row) => row.score), [90, 80, 70, 60, 55, 50, 40, 30, 20, 10]);
  assert.equal(result[4], added);
  assert.deepEqual(rows, original);
  assert.deepEqual(addScore([], added), [added]);
});

test("addScore preserves existing entries before a new score tied with them", () => {
  const rows = [{ name: "First", score: 100 }, { name: "Second", score: 100 }];
  assert.deepEqual(addScore(rows, { name: "New", score: 100 }).map((row) => row.name), ["First", "Second", "New"]);
});

test("topRows returns the requested prefix without mutating its input", () => {
  const rows = [{ name: "First", score: 1 }, { name: "Second", score: 10 }, { name: "Third", score: 5 }];
  const original = rows.slice();
  assert.deepEqual(topRows(rows, 2), original.slice(0, 2));
  assert.deepEqual(topRows(rows, 0), []);
  assert.deepEqual(topRows(rows, 10), original);
  assert.notEqual(topRows(rows, 10), rows);
  assert.deepEqual(rows, original);
});