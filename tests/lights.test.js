// Run with: node --test tests/lights.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../lights.js");

test("pressing a corner flips three cells", () => {
  const b = L.press(L.createBoard(5), 5, 0);
  assert.equal(L.countLit(b), 3);
  assert.deepEqual([b[0], b[1], b[5]], [1, 1, 1]);
});

test("pressing a centre cell flips five cells", () => {
  assert.equal(L.countLit(L.press(L.createBoard(5), 5, 12)), 5);
});

test("pressing the same cell twice restores the board", () => {
  const start = L.createBoard(4);
  assert.deepEqual(L.press(L.press(start, 4, 6), 4, 6), start);
});

test("press does not mutate its input", () => {
  const start = L.createBoard(3);
  L.press(start, 3, 4);
  assert.equal(L.countLit(start), 0);
});

test("random puzzles are never already solved", () => {
  const rng = L.makeRng(42);
  for (let i = 0; i < 50; i++) assert.equal(L.isSolved(L.randomPuzzle(3, rng)), false);
});

test("solver solves random puzzles of every size", () => {
  const rng = L.makeRng(7);
  for (const n of [3, 4, 5, 6, 7]) {
    for (let k = 0; k < 20; k++) {
      let b = L.randomPuzzle(n, rng);
      const moves = L.solve(b, n);
      assert.ok(Array.isArray(moves));
      for (const m of moves) b = L.press(b, n, m);
      assert.ok(L.isSolved(b), `n=${n} not solved`);
    }
  }
});

test("solver finds the single press for a one-move puzzle", () => {
  const b = L.press(L.createBoard(5), 5, 12);
  assert.deepEqual(L.solve(b, 5), [12]);
});

test("solver reports unsolvable 5x5 boards", () => {
  // A lone lit corner is a known unsolvable 5x5 configuration.
  const b = L.createBoard(5);
  b[0] = 1;
  assert.equal(L.solve(b, 5), null);
});
