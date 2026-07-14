import type { Algorithm, Coord } from '../../types'
import { getNeighbors, key, sameCoord } from '../grid'

/**
 * Bidirectional BFS — expands level-by-level from both ends, always growing the
 * smaller frontier. Optimal on unweighted grids; explores far fewer nodes.
 */
export const bibfs: Algorithm = (grid, start, end, opts) => {
  if (sameCoord(start, end)) return { visitedInOrder: [start], shortestPath: [start], cost: 0 }

  const visitedInOrder: Coord[] = []
  const parentsS = new Map<string, Coord>()
  const parentsE = new Map<string, Coord>()
  const distS = new Map<string, number>([[key(start), 0]])
  const distE = new Map<string, number>([[key(end), 0]])
  let frontierS: Coord[] = [start]
  let frontierE: Coord[] = [end]

  let best = Infinity
  let meet: Coord | null = null

  const expandLevel = (
    frontier: Coord[],
    dist: Map<string, number>,
    parents: Map<string, Coord>,
    otherDist: Map<string, number>,
  ): Coord[] => {
    const next: Coord[] = []
    for (const cur of frontier) {
      visitedInOrder.push(cur)
      const d = dist.get(key(cur))!
      for (const nb of getNeighbors(grid, cur, opts.diagonal)) {
        const nk = key(nb)
        if (!dist.has(nk)) {
          dist.set(nk, d + 1)
          parents.set(nk, cur)
          next.push(nb)
        }
        const other = otherDist.get(nk)
        if (other !== undefined) {
          const total = dist.get(nk)! + other
          if (total < best) {
            best = total
            meet = nb
          }
        }
      }
    }
    return next
  }

  while (frontierS.length > 0 && frontierE.length > 0 && !meet) {
    if (frontierS.length <= frontierE.length) {
      frontierS = expandLevel(frontierS, distS, parentsS, distE)
    } else {
      frontierE = expandLevel(frontierE, distE, parentsE, distS)
    }
  }

  if (!meet) return { visitedInOrder, shortestPath: [], cost: -1 }

  // Stitch the two half-paths together at the meeting node.
  const toStart: Coord[] = []
  for (let cur: Coord | undefined = meet; cur; cur = parentsS.get(key(cur))) toStart.push(cur)
  const path = toStart.reverse()
  for (let cur = parentsE.get(key(meet)); cur; cur = parentsE.get(key(cur))) path.push(cur)
  return { visitedInOrder, shortestPath: path, cost: path.length - 1 }
}
