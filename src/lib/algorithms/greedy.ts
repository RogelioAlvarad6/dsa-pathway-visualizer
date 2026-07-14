import type { Algorithm, Coord } from '../../types'
import { getNeighbors, key, pathCost, reconstructPath, sameCoord } from '../grid'
import { MinHeap } from '../heap'
import { pickHeuristic } from './heuristics'

/** Greedy best-first — chases the heuristic only. Fast, not optimal. */
export const greedy: Algorithm = (grid, start, end, opts) => {
  const h = pickHeuristic(opts.diagonal)
  const visitedInOrder: Coord[] = []
  const parents = new Map<string, Coord>()
  const seen = new Set<string>([key(start)])
  const open = new MinHeap<[number, Coord]>((a, b) => a[0] - b[0])
  open.push([h(start, end), start])

  while (open.size > 0) {
    const [, cur] = open.pop()!
    visitedInOrder.push(cur)
    if (sameCoord(cur, end)) {
      const shortestPath = reconstructPath(parents, start, end)
      return { visitedInOrder, shortestPath, cost: pathCost(grid, shortestPath) }
    }
    for (const nb of getNeighbors(grid, cur, opts.diagonal)) {
      const nk = key(nb)
      if (seen.has(nk)) continue
      seen.add(nk)
      parents.set(nk, cur)
      open.push([h(nb, end), nb])
    }
  }
  return { visitedInOrder, shortestPath: [], cost: -1 }
}
