import type { Coord, NodeData } from '../types'
import { WEIGHT_COST } from '../types'

export function createGrid(rows: number, cols: number): NodeData[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      type: 'empty' as const,
      isVisited: false,
      isPath: false,
    })),
  )
}

export const key = (c: Coord): string => `${c[0]},${c[1]}`

export const sameCoord = (a: Coord, b: Coord): boolean => a[0] === b[0] && a[1] === b[1]

const ORTHO: ReadonlyArray<Coord> = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
]
const DIAG: ReadonlyArray<Coord> = [
  [-1, 1],
  [1, 1],
  [1, -1],
  [-1, -1],
]

/** Walkable neighbors (walls excluded). */
export function getNeighbors(grid: NodeData[][], cur: Coord, diagonal: boolean): Coord[] {
  const dirs = diagonal ? [...ORTHO, ...DIAG] : ORTHO
  const out: Coord[] = []
  for (const [dr, dc] of dirs) {
    const r = cur[0] + dr
    const c = cur[1] + dc
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) continue
    if (grid[r][c].type === 'wall') continue
    out.push([r, c])
  }
  return out
}

/** Cost of stepping onto a node. */
export const costOf = (grid: NodeData[][], c: Coord): number =>
  grid[c[0]][c[1]].type === 'weight' ? WEIGHT_COST : 1

/** Walk parent pointers back from `end`. Returns [] if end was never reached. */
export function reconstructPath(parents: Map<string, Coord>, start: Coord, end: Coord): Coord[] {
  if (!parents.has(key(end)) && !sameCoord(start, end)) return []
  const path: Coord[] = [end]
  let cur = end
  while (!sameCoord(cur, start)) {
    const p = parents.get(key(cur))
    if (!p) return []
    path.push(p)
    cur = p
  }
  return path.reverse()
}

/** Sum of entry costs along a path (excludes the start node). */
export function pathCost(grid: NodeData[][], path: Coord[]): number {
  let total = 0
  for (let i = 1; i < path.length; i++) total += costOf(grid, path[i])
  return total
}
