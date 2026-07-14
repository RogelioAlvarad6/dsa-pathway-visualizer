import type { Algorithm, Coord } from '../../types'
import { getNeighbors, key, reconstructPath, sameCoord } from '../grid'

/** Iterative depth-first search — finds *a* path, not necessarily the shortest. */
export const dfs: Algorithm = (grid, start, end, opts) => {
  const visitedInOrder: Coord[] = []
  const parents = new Map<string, Coord>()
  const seen = new Set<string>()
  const stack: Coord[] = [start]

  while (stack.length > 0) {
    const cur = stack.pop()!
    const k = key(cur)
    if (seen.has(k)) continue
    seen.add(k)
    visitedInOrder.push(cur)
    if (sameCoord(cur, end)) {
      const shortestPath = reconstructPath(parents, start, end)
      return { visitedInOrder, shortestPath, cost: shortestPath.length - 1 }
    }
    const neighbors = getNeighbors(grid, cur, opts.diagonal)
    // Reverse so exploration follows natural (up, right, down, left) order.
    for (let i = neighbors.length - 1; i >= 0; i--) {
      const nb = neighbors[i]
      const nk = key(nb)
      if (!seen.has(nk)) {
        if (!parents.has(nk)) parents.set(nk, cur)
        else parents.set(nk, cur) // latest discovery wins for DFS
        stack.push(nb)
      }
    }
  }
  return { visitedInOrder, shortestPath: [], cost: -1 }
}
