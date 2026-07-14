import type { Algorithm, Coord } from '../../types'
import { costOf, getNeighbors, key, reconstructPath, sameCoord } from '../grid'
import { MinHeap } from '../heap'
import { pickHeuristic } from './heuristics'

/** A* — Dijkstra guided by an admissible heuristic. Optimal and fast. */
export const astar: Algorithm = (grid, start, end, opts) => {
  const h = pickHeuristic(opts.diagonal)
  const visitedInOrder: Coord[] = []
  const parents = new Map<string, Coord>()
  const g = new Map<string, number>([[key(start), 0]])
  const closed = new Set<string>()
  // [f, h, coord] — tie-break on smaller h so exploration hugs the goal.
  const open = new MinHeap<[number, number, Coord]>((a, b) => a[0] - b[0] || a[1] - b[1])
  open.push([h(start, end), h(start, end), start])

  while (open.size > 0) {
    const [, , cur] = open.pop()!
    const k = key(cur)
    if (closed.has(k)) continue
    closed.add(k)
    visitedInOrder.push(cur)
    if (sameCoord(cur, end)) {
      return {
        visitedInOrder,
        shortestPath: reconstructPath(parents, start, end),
        cost: g.get(k)!,
      }
    }
    for (const nb of getNeighbors(grid, cur, opts.diagonal)) {
      const nk = key(nb)
      if (closed.has(nk)) continue
      const ng = g.get(k)! + costOf(grid, nb)
      if (ng < (g.get(nk) ?? Infinity)) {
        g.set(nk, ng)
        parents.set(nk, cur)
        const nh = h(nb, end)
        open.push([ng + nh, nh, nb])
      }
    }
  }
  return { visitedInOrder, shortestPath: [], cost: -1 }
}
