import type { Algorithm, Coord } from '../../types'
import { costOf, getNeighbors, key, reconstructPath, sameCoord } from '../grid'
import { MinHeap } from '../heap'

/** Dijkstra's algorithm — shortest path on weighted grids. */
export const dijkstra: Algorithm = (grid, start, end, opts) => {
  const visitedInOrder: Coord[] = []
  const parents = new Map<string, Coord>()
  const dist = new Map<string, number>([[key(start), 0]])
  const settled = new Set<string>()
  const heap = new MinHeap<[number, Coord]>((a, b) => a[0] - b[0])
  heap.push([0, start])

  while (heap.size > 0) {
    const [d, cur] = heap.pop()!
    const k = key(cur)
    if (settled.has(k)) continue
    settled.add(k)
    visitedInOrder.push(cur)
    if (sameCoord(cur, end)) {
      return { visitedInOrder, shortestPath: reconstructPath(parents, start, end), cost: d }
    }
    for (const nb of getNeighbors(grid, cur, opts.diagonal)) {
      const nk = key(nb)
      if (settled.has(nk)) continue
      const nd = d + costOf(grid, nb)
      if (nd < (dist.get(nk) ?? Infinity)) {
        dist.set(nk, nd)
        parents.set(nk, cur)
        heap.push([nd, nb])
      }
    }
  }
  return { visitedInOrder, shortestPath: [], cost: -1 }
}
