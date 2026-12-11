# Lights Out

A browser version of the classic Lights Out puzzle: pressing a light flips it and its four neighbours, and the goal is to switch every light off.

## Features

- Board sizes from 3 × 3 to 7 × 7
- Every generated puzzle is guaranteed solvable
- Built-in solver (Gaussian elimination over GF(2)) powers the **Hint** button and shows how many presses remain in the shortest solution
- Undo, restart and new game, plus keyboard shortcuts (`N` new, `H` hint, `Ctrl/Cmd+Z` undo)
- Move counter and per-size best score saved in your browser
- Accessible buttons with ARIA labels and a polite live status region

## How to run

No build step and no dependencies. Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Run the logic tests (Node 18+):

```bash
node --test tests/lights.test.js
```

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page layout |
| `style.css` | Glowing dark theme |
| `lights.js` | Pure game logic and solver (works in browser and Node) |
| `app.js` | UI wiring and event handling |
| `tests/lights.test.js` | Unit tests for the logic and solver |

## Tech

Vanilla HTML, CSS and JavaScript; Node's built-in test runner for tests.
