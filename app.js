/* Lights Out — UI layer. Depends on lights.js (window.LightsOut). */
(function () {
  "use strict";
  const L = window.LightsOut;

  const gridEl = document.getElementById("grid");
  const movesEl = document.getElementById("moves");
  const litEl = document.getElementById("lit");
  const bestEl = document.getElementById("best");
  const sizeEl = document.getElementById("size");
  const statusEl = document.getElementById("status");
  const newBtn = document.getElementById("new-game");
  const resetBtn = document.getElementById("reset");
  const undoBtn = document.getElementById("undo");
  const hintBtn = document.getElementById("hint");

  const state = { n: 5, start: [], board: [], history: [], moves: 0, done: false, hint: -1 };

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function storageSet(key, val) {
    try { localStorage.setItem(key, val); } catch (_) { /* storage unavailable */ }
  }
  const bestKey = () => "lights-out-best-" + state.n;

  function newGame() {
    state.n = parseInt(sizeEl.value, 10);
    state.start = L.randomPuzzle(state.n);
    restart();
  }

  function restart() {
    state.board = state.start.slice();
    state.history = [];
    state.moves = 0;
    state.done = false;
    state.hint = -1;
    buildGrid();
    render();
    setStatus("Turn every light off.");
  }

  function buildGrid() {
    gridEl.innerHTML = "";
    gridEl.style.setProperty("--n", state.n);
    for (let i = 0; i < state.n * state.n; i++) {
      const b = document.createElement("button");
      b.className = "cell";
      b.dataset.idx = i;
      b.setAttribute("aria-label", "Row " + (Math.floor(i / state.n) + 1) + ", column " + ((i % state.n) + 1));
      gridEl.appendChild(b);
    }
  }

  function render() {
    const cells = gridEl.children;
    for (let i = 0; i < cells.length; i++) {
      const on = state.board[i] === 1;
      cells[i].classList.toggle("on", on);
      cells[i].classList.toggle("hint", i === state.hint);
      cells[i].setAttribute("aria-pressed", on ? "true" : "false");
      cells[i].disabled = state.done;
    }
    movesEl.textContent = state.moves;
    litEl.textContent = L.countLit(state.board);
    const best = storageGet(bestKey());
    bestEl.textContent = best ? best : "–";
    undoBtn.disabled = state.history.length === 0 || state.done;
    hintBtn.disabled = state.done;
  }

  function setStatus(msg, win) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("win", !!win);
  }

  function pressCell(idx) {
    if (state.done) return;
    state.history.push(state.board);
    state.board = L.press(state.board, state.n, idx);
    state.moves++;
    state.hint = -1;
    if (L.isSolved(state.board)) {
      state.done = true;
      const prev = parseInt(storageGet(bestKey()) || "0", 10);
      const record = !prev || state.moves < prev;
      if (record) storageSet(bestKey(), String(state.moves));
      setStatus("Lights out! Solved in " + state.moves + " moves" + (record ? " — new best!" : "."), true);
    } else {
      setStatus("Turn every light off.");
    }
    render();
  }

  function undo() {
    if (!state.history.length || state.done) return;
    state.board = state.history.pop();
    state.moves++; // undo counts as a move, keeps scoring honest
    state.hint = -1;
    render();
  }

  function hint() {
    const plan = L.solve(state.board, state.n);
    if (!plan || !plan.length) return;
    state.hint = plan[Math.floor(Math.random() * plan.length)];
    setStatus(plan.length + " press" + (plan.length === 1 ? "" : "es") + " left in the shortest solution.");
    render();
  }

  gridEl.addEventListener("click", (e) => {
    const cell = e.target.closest(".cell");
    if (cell) pressCell(parseInt(cell.dataset.idx, 10));
  });
  newBtn.addEventListener("click", newGame);
  resetBtn.addEventListener("click", restart);
  undoBtn.addEventListener("click", undo);
  hintBtn.addEventListener("click", hint);
  sizeEl.addEventListener("change", newGame);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); undo(); }
    else if (e.key === "n" && !e.ctrlKey && !e.metaKey) newGame();
    else if (e.key === "h") hint();
  });

  newGame();
})();
