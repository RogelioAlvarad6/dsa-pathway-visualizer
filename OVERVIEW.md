# Pathfinding Visualizer — Roadmap

## Stack

| Layer            | Choice                                      |
| ---------------- | ------------------------------------------- |
| Framework        | React + TypeScript                          |
| Styling          | Tailwind CSS                                |
| State Management | `useReducer` + Context                      |
| Animations       | CSS transitions + `requestAnimationFrame`   |
| Deployment       | GitHub Pages or Vercel (static, no backend) |

---

## What It Is

An interactive grid where users place a start node, end node, and walls — then
watch shortest-path algorithms animate their search step by step.

## Algorithms to Implement

| Algorithm         | Guarantees Shortest Path? | Notes                                        |
| ----------------- | ------------------------- | -------------------------------------------- |
| BFS               | Yes (unweighted)          | Good baseline, implement first               |
| DFS               | No                        | Easy contrast to BFS                         |
| Dijkstra's        | Yes (weighted)            | Core algorithm, most recognizable            |
| A\*               | Yes (weighted)            | Best-in-class, impressive to demo            |
| Greedy Best-First | No                        | Fast but suboptimal — good teaching contrast |

## Core Concepts Demonstrated

- Graph traversal (grid as adjacency graph)
- Priority queues (for Dijkstra's / A\*)
- Heuristic functions (Manhattan distance for A\*)
- Visited set tracking
- Path reconstruction via parent pointers

---

## Roadmap

### Phase 0 — Project Setup · ~0.5 days

- [ ] Vite + React + TypeScript scaffold
- [ ] Tailwind CSS configured
- [ ] ESLint + Prettier
- [ ] Basic component skeleton: `App`, `Grid`, `Navbar`, `ControlPanel`
- [ ] GitHub repo initialized

---

### Phase 1 — Grid Foundation · ~2 days

#### Milestone 1.1 — Grid Rendering

- [ ] Define `Node` type:
  ```ts
  type NodeType = 'empty' | 'start' | 'end' | 'wall' | 'visited' | 'path';
  type Node = {
    row: number;
    col: number;
    type: NodeType;
    distance: number;
    heuristic: number;
    parent: [number, number] | null;
    isVisited: boolean;
  };
  ```
- [ ] Render configurable N×M grid (default 20×50)
- [ ] Each cell is a styled div driven purely by `NodeType`

#### Milestone 1.2 — Interactivity

- [ ] Click to place **start node** (first click)
- [ ] Click to place **end node** (second click)
- [ ] Click + drag to draw **walls**
- [ ] Right-click or toggle to erase walls
- [ ] Reset grid button (clears visited/path, keeps walls)
- [ ] Clear all button (full reset)

---

### Phase 2 — Algorithm Engine · ~3 days

> All algorithms operate on a **snapshot copy** of the grid and return two arrays:
> `visitedInOrder: Node[]` and `shortestPath: Node[]`
> The UI then animates these arrays — algorithms themselves are pure functions with no side effects.

#### Milestone 2.1 — BFS

- [ ] Implement BFS — returns visited order + reconstructed path
- [ ] Wire up to a "Run" button
- [ ] Animate visited nodes with a delay (`setTimeout` loop over `visitedInOrder`)
- [ ] Animate path nodes after visited animation completes

#### Milestone 2.2 — DFS

- [ ] Implement DFS (iterative, not recursive — avoids stack overflow on large grids)
- [ ] Add to algorithm selector

#### Milestone 2.3 — Dijkstra's

- [ ] Implement min-heap priority queue (or use a sorted array for simplicity first)
- [ ] All edges weight = 1 for now (unweighted grid)
- [ ] Add to algorithm selector

#### Milestone 2.4 — A\*

- [ ] Add Manhattan distance heuristic: `|row1 - row2| + |col1 - col2|`
- [ ] Implement A\* using open/closed sets
- [ ] Add to algorithm selector

#### Milestone 2.5 — Greedy Best-First (Optional)

- [ ] Same structure as A\* but ignores `g(n)` cost
- [ ] Useful to visually contrast with A\*

---

### Phase 3 — Animation Controls · ~1.5 days

- [ ] **Speed control:** slow / medium / fast slider (maps to animation delay ms)
- [ ] **Pause / Resume** — cancel current `setTimeout` chain and resume from index
- [ ] **Step mode** — advance one node at a time on button press
- [ ] Disable grid interaction while animation is running
- [ ] Visual stats panel during/after animation:
  - Nodes visited
  - Path length
  - Time elapsed (wall clock)

---

### Phase 4 — Maze Generation · ~1.5 days

> Adds replayability and makes demos more impressive.

- [ ] **Recursive Division** maze generation algorithm
- [ ] **Random walls** (simple random fill at ~30% density)
- [ ] Animate maze generation before running pathfinding (optional toggle)

---

### Phase 5 — Polish & Deploy · ~1 day

- [ ] Algorithm info panel: name, time complexity, space complexity, "guarantees shortest path?"
- [ ] Responsive layout (usable on tablet)
- [ ] Keyboard shortcuts: `Space` to run, `R` to reset, `C` to clear
- [ ] Deploy to GitHub Pages or Vercel
- [ ] README with GIF demo, algorithm descriptions, and live link

---

### Phase 6 — Extras (Optional)

- [ ] Weighted nodes (add "weight tiles" that cost more to traverse — makes Dijkstra's vs BFS visually distinct)
- [ ] Diagonal movement toggle
- [ ] Bidirectional BFS
- [ ] Save/load grid layouts via URL encoding

---

**Total estimated time:** ~2 weeks
