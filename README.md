# Pathfinding Visualizer

An interactive grid where you place a start node, an end node, and walls — then watch
shortest-path algorithms animate their search step by step.

Built with **React + TypeScript + Vite + Tailwind CSS**. State is managed with
`useReducer` + Context; animations run on `requestAnimationFrame` with CSS transitions.

<!-- Add a GIF demo here: ![demo](docs/demo.gif) -->
<!-- Add your live link here: **[Live demo →](https://your-username.github.io/dsa-pathway-visualizer/)** -->

## How to Use

1. **Click** an empty cell to place the **start** node (▶), click again for the **end** node (◉).
2. **Drag** to draw walls. Switch to the **Weight** tool to place weight tiles (cost 5).
3. **Right-click** (or the Erase tool) removes anything.
4. Pick an algorithm and hit **Run** — or generate a maze first.

| Shortcut | Action                 |
| -------- | ---------------------- |
| `Space`  | Run / Pause / Resume   |
| `R`      | Reset search (keep walls) |
| `C`      | Clear everything       |

**Share layouts:** the *Share layout* button copies a URL that encodes your grid —
anyone opening it gets the exact same walls, weights, start, and end.

## Algorithms

| Algorithm          | Shortest path?              | Weighted? | Idea                                            |
| ------------------ | --------------------------- | --------- | ----------------------------------------------- |
| BFS                | Yes (unweighted)            | No        | Explore in rings, layer by layer                |
| DFS                | No                          | No        | Dive deep, backtrack — often hilariously wrong  |
| Dijkstra's         | Yes                         | Yes       | Always settle the cheapest node next (min-heap) |
| A\*                | Yes (admissible heuristic)  | Yes       | Dijkstra + distance-to-goal estimate            |
| Greedy Best-First  | No                          | No        | Chase the heuristic only — fast but gullible    |
| Bidirectional BFS  | Yes (unweighted)            | No        | BFS from both ends, meet in the middle          |

Heuristics: **Manhattan distance** for 4-directional movement, **Chebyshev** when
diagonal movement is enabled (keeps A\* admissible with unit-cost diagonals).

### Architecture

Algorithms are **pure functions** — they take a grid snapshot and return
`{ visitedInOrder, shortestPath, cost }` with zero side effects. The animator
(`useAnimator`) replays those arrays onto the grid via reducer dispatches, batching
nodes per animation frame so playback speed is frame-rate independent. That split makes
every algorithm unit-testable without touching the DOM.

## Features

- 5 pathfinding algorithms + bidirectional BFS
- Speed control, pause/resume, and single-step mode
- Live stats: nodes visited, path length, path cost, compute time
- Maze generation: recursive division & random walls (optionally animated)
- Weight tiles — watch Dijkstra/A\* detour where BFS plows straight through
- Diagonal movement toggle
- Shareable grid layouts via URL
- Algorithm info panel with complexity + optimality
- Keyboard shortcuts, responsive layout

## Development

```bash
npm install
npm run dev        # local dev server
npm test           # vitest — algorithm correctness suite
npm run lint       # eslint
npm run build      # type-check + production build (dist/)
```

### Deploying

Static site, no backend. Either:

- **Vercel:** import the repo, framework preset "Vite", done.
- **GitHub Pages:** `npm run build`, publish `dist/` (the Vite `base` is already
  relative, so it works from a subpath).

## Project Structure

```
src/
├── types.ts                  # shared types (NodeData, AlgorithmResult, …)
├── context/GridContext.tsx   # useReducer + Context grid state
├── hooks/useAnimator.ts      # rAF playback engine (speed / pause / step)
├── lib/
│   ├── grid.ts               # grid helpers, neighbors, path reconstruction
│   ├── heap.ts               # binary min-heap
│   ├── url.ts                # layout ⇆ URL hash encoding (RLE + base64url)
│   ├── algorithms/           # bfs, dfs, dijkstra, astar, greedy, bibfs
│   └── maze/                 # recursiveDivision, randomWalls
└── components/               # Navbar, Grid, NodeCell, ControlPanel, Stats, Info
```
