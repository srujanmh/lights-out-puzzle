/*
 * Lights Out — core game logic.
 * Pure functions, no DOM. Works in the browser (window.LightsOut)
 * and in Node (module.exports) so it can be unit-tested.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LightsOut = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /** Indices affected by pressing cell `idx` on an n×n board. */
  function neighbours(n, idx) {
    const r = Math.floor(idx / n);
    const c = idx % n;
    const out = [idx];
    if (r > 0) out.push(idx - n);
    if (r < n - 1) out.push(idx + n);
    if (c > 0) out.push(idx - 1);
    if (c < n - 1) out.push(idx + 1);
    return out;
  }

  /** A board with every light off. */
  function createBoard(n) {
    if (!Number.isInteger(n) || n < 2) throw new Error("size must be an integer >= 2");
    return new Array(n * n).fill(0);
  }

  /** Press a cell: returns a NEW board with the cell and its neighbours flipped. */
  function press(board, n, idx) {
    if (idx < 0 || idx >= n * n) throw new RangeError("cell out of range");
    const next = board.slice();
    for (const i of neighbours(n, idx)) next[i] ^= 1;
    return next;
  }

  function isSolved(board) {
    return board.every((v) => v === 0);
  }

  function countLit(board) {
    return board.reduce((a, b) => a + b, 0);
  }

  /** Small seeded PRNG (mulberry32) so puzzles can be reproduced. */
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Generate a puzzle that is guaranteed solvable: start from an empty
   * board and apply random presses. Never returns an already-solved board.
   */
  function randomPuzzle(n, rng = Math.random, presses = n * n) {
    let board;
    do {
      board = createBoard(n);
      for (let k = 0; k < presses; k++) {
        if (rng() < 0.5) board = press(board, n, Math.floor(rng() * n * n));
      }
    } while (isSolved(board));
    return board;
  }

  /**
   * Solve via Gaussian elimination over GF(2).
   * Returns the list of cell indices to press (each at most once, and the
   * fewest possible when the free-variable space is small), or null if the
   * board has no solution.
   */
  function solve(board, n) {
    const size = n * n;
    // Augmented matrix: row i says "sum of presses affecting i == board[i]".
    const m = [];
    for (let i = 0; i < size; i++) {
      const row = new Array(size + 1).fill(0);
      for (const j of neighbours(n, i)) row[j] = 1; // symmetric relation
      row[size] = board[i] & 1;
      m.push(row);
    }

    const pivotCol = [];
    let r = 0;
    for (let c = 0; c < size && r < size; c++) {
      let p = r;
      while (p < size && m[p][c] === 0) p++;
      if (p === size) continue;
      [m[r], m[p]] = [m[p], m[r]];
      for (let i = 0; i < size; i++) {
        if (i !== r && m[i][c] === 1) {
          for (let k = c; k <= size; k++) m[i][k] ^= m[r][k];
        }
      }
      pivotCol.push(c);
      r++;
    }

    // Inconsistent row => unsolvable.
    for (let i = r; i < size; i++) if (m[i][size] === 1) return null;

    const isPivot = new Array(size).fill(false);
    pivotCol.forEach((c) => (isPivot[c] = true));
    const free = [];
    for (let c = 0; c < size; c++) if (!isPivot[c]) free.push(c);

    const build = (mask) => {
      const x = new Array(size).fill(0);
      free.forEach((c, k) => (x[c] = (mask >> k) & 1));
      pivotCol.forEach((c, row) => {
        let v = m[row][size];
        for (const f of free) if (m[row][f] && x[f]) v ^= 1;
        x[c] = v;
      });
      return x;
    };

    let best = null;
    const combos = free.length <= 12 ? 1 << free.length : 1;
    for (let mask = 0; mask < combos; mask++) {
      const x = build(mask);
      if (!best || countLit(x) < countLit(best)) best = x;
    }
    const moves = [];
    best.forEach((v, i) => v && moves.push(i));
    return moves;
  }

  return { neighbours, createBoard, press, isSolved, countLit, makeRng, randomPuzzle, solve };
});
