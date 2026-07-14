import type { Algorithm, Coord } from '../../types'
import { getNeighbors, key, reconstructPath, sameCoord } from '../grid'

/** Breadth-first search — shortest path on unweighted grids. */
export const bfs: Algorithm = (grid, start, end, opts) => {
  const visitedInOrder: Coord[] = []
  const parents = new Map<string, Coord>()
  const seen = new Set<string>([key(start)])
  const queue: Coord[] = [start]
  let head = 0

  while (head < queue.length) {
    const cur = queue[head++]
    visitedInOrder.push(cur)
    if (sameCoord(cur, end)) {
      const shortestPath = reconstructPath(parents, start, end)
      return { visitedInOrder, shortestPath, cost: shortestPath.length - 1 }
    }
    for (const nb of getNeighbors(grid, cur, opts.diagonal)) {
      const k = key(nb)
      if (seen.has(k)) continue
      seen.add(k)
      parents.set(k, cur)
      queue.push(nb)
    }
  }
  return { visitedInOrder, shortestPath: [], cost: -1 }
}
