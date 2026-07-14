import { describe, expect, it } from 'vitest'
import type { Coord, NodeData } from '../../types'
import { createGrid, pathCost, sameCoord } from '../grid'
import { decodeLayout, encodeLayout } from '../url'
import { recursiveDivision } from '../maze/recursiveDivision'
import { ALGORITHMS } from './index'
import { bfs } from './bfs'
import { dfs } from './dfs'
import { dijkstra } from './dijkstra'
import { astar } from './astar'
import { greedy } from './greedy'
import { bibfs } from './bibfs'

const OPTS = { diagonal: false }

function makeGrid(
  rows: number,
  cols: number,
  walls: Coord[] = [],
  weights: Coord[] = [],
): NodeData[][] {
  const grid = createGrid(rows, cols)
  for (const [r, c] of walls) grid[r][c].type = 'wall'
  for (const [r, c] of weights) grid[r][c].type = 'weight'
  return grid
}

function validatePath(
  grid: NodeData[][],
  path: Coord[],
  start: Coord,
  end: Coord,
  diagonal = false,
) {
  expect(path.length).toBeGreaterThan(0)
  expect(sameCoord(path[0], start)).toBe(true)
  expect(sameCoord(path[path.length - 1], end)).toBe(true)
  for (let i = 1; i < path.length; i++) {
    const dr = Math.abs(path[i][0] - path[i - 1][0])
    const dc = Math.abs(path[i][1] - path[i - 1][1])
    if (diagonal) expect(Math.max(dr, dc)).toBe(1)
    else expect(dr + dc).toBe(1)
    expect(grid[path[i][0]][path[i][1]].type).not.toBe('wall')
  }
}

describe('open grid', () => {
  const grid = makeGrid(10, 10)
  const start: Coord = [0, 0]
  const end: Coord = [9, 9]
  const shortest = 18 // manhattan distance

  for (const [name, fn] of [
    ['bfs', bfs],
    ['dijkstra', dijkstra],
    ['astar', astar],
    ['bibfs', bibfs],
  ] as const) {
    it(`${name} finds a shortest path`, () => {
      const { shortestPath, cost } = fn(grid, start, end, OPTS)
      validatePath(grid, shortestPath, start, end)
      expect(shortestPath.length - 1).toBe(shortest)
      expect(cost).toBe(shortest)
    })
  }

  it('dfs and greedy find valid (possibly longer) paths', () => {
    for (const fn of [dfs, greedy]) {
      const { shortestPath } = fn(grid, start, end, OPTS)
      validatePath(grid, shortestPath, start, end)
      expect(shortestPath.length - 1).toBeGreaterThanOrEqual(shortest)
    }
  })

  it('a* visits no more nodes than dijkstra', () => {
    expect(astar(grid, start, end, OPTS).visitedInOrder.length).toBeLessThanOrEqual(
      dijkstra(grid, start, end, OPTS).visitedInOrder.length,
    )
  })
})

describe('walls', () => {
  it('routes around a wall with one gap', () => {
    // Vertical wall at col 5, gap at row 9.
    const walls: Coord[] = []
    for (let r = 0; r < 9; r++) walls.push([r, 5])
    const grid = makeGrid(10, 10, walls)
    const start: Coord = [0, 0]
    const end: Coord = [0, 9]
    const expected = bfs(grid, start, end, OPTS).cost
    expect(expected).toBeGreaterThan(9) // forced detour
    for (const fn of [dijkstra, astar, bibfs]) {
      expect(fn(grid, start, end, OPTS).cost).toBe(expected)
    }
  })

  it('returns empty path when end is unreachable', () => {
    const walls: Coord[] = [
      [0, 1],
      [1, 0],
      [1, 1],
    ]
    const grid = makeGrid(10, 10, walls)
    for (const fn of [bfs, dfs, dijkstra, astar, greedy, bibfs]) {
      const { shortestPath, cost } = fn(grid, [0, 0], [9, 9], OPTS)
      expect(shortestPath).toEqual([])
      expect(cost).toBe(-1)
    }
  })
})

describe('weights', () => {
  it('dijkstra and a* route around expensive tiles', () => {
    // Two weight tiles block the direct route — detouring via row 0 is cheaper.
    const grid = makeGrid(
      3,
      4,
      [],
      [
        [1, 1],
        [1, 2],
      ],
    )
    const start: Coord = [1, 0]
    const end: Coord = [1, 3]
    const dj = dijkstra(grid, start, end, OPTS)
    const as = astar(grid, start, end, OPTS)
    expect(dj.cost).toBe(as.cost)
    expect(dj.cost).toBe(pathCost(grid, dj.shortestPath))
    // BFS ignores weights: its path is shorter in steps but costs more.
    const bf = bfs(grid, start, end, OPTS)
    expect(pathCost(grid, bf.shortestPath)).toBeGreaterThan(dj.cost)
  })
})

describe('diagonal movement', () => {
  it('shortens paths when enabled', () => {
    const grid = makeGrid(10, 10)
    const straight = bfs(grid, [0, 0], [9, 9], { diagonal: false }).cost
    const diag = bfs(grid, [0, 0], [9, 9], { diagonal: true }).cost
    expect(diag).toBe(9) // chebyshev distance
    expect(diag).toBeLessThan(straight)
    for (const fn of [dijkstra, astar, bibfs]) {
      expect(fn(grid, [0, 0], [9, 9], { diagonal: true }).cost).toBe(9)
    }
  })
})

describe('randomized cross-check', () => {
  it('optimal algorithms agree with BFS on 50 random grids', () => {
    for (let trial = 0; trial < 50; trial++) {
      const rows = 12
      const cols = 16
      const walls: Coord[] = []
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) if (Math.random() < 0.3) walls.push([r, c])
      const grid = makeGrid(rows, cols, walls)
      const start: Coord = [0, 0]
      const end: Coord = [rows - 1, cols - 1]
      grid[0][0].type = 'empty'
      grid[rows - 1][cols - 1].type = 'empty'
      const expected = bfs(grid, start, end, OPTS).cost
      for (const [name, fn] of [
        ['dijkstra', dijkstra],
        ['astar', astar],
        ['bibfs', bibfs],
      ] as const) {
        const got = fn(grid, start, end, OPTS)
        expect(got.cost, `${name} trial ${trial}`).toBe(expected)
        if (expected !== -1) validatePath(grid, got.shortestPath, start, end)
      }
    }
  })
})

describe('visitedInOrder starts at start node', () => {
  it('every algorithm begins exploration at the start', () => {
    const grid = makeGrid(5, 5)
    for (const info of Object.values(ALGORITHMS)) {
      const { visitedInOrder } = info.fn(grid, [2, 2], [4, 4], OPTS)
      expect(sameCoord(visitedInOrder[0], [2, 2])).toBe(true)
    }
  })
})

describe('maze generation', () => {
  it('recursive division leaves interior cells reachable', () => {
    const rows = 21
    const cols = 31
    const walls = recursiveDivision(rows, cols)
    const grid = makeGrid(rows, cols, walls)
    // Any two open cells should be connected (mazes have passages everywhere).
    const open: Coord[] = []
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) if (grid[r][c].type === 'empty') open.push([r, c])
    expect(open.length).toBeGreaterThan(0)
    const from = open[0]
    const reached = bfs(grid, from, [-1, -1] as unknown as Coord, OPTS).visitedInOrder.length
    expect(reached).toBe(open.length)
  })
})

describe('url encoding', () => {
  it('round-trips a layout', () => {
    const grid = makeGrid(
      8,
      12,
      [
        [3, 3],
        [4, 4],
      ],
      [[5, 5]],
    )
    grid[0][0].type = 'start'
    grid[7][11].type = 'end'
    const layout = { rows: 8, cols: 12, start: [0, 0] as Coord, end: [7, 11] as Coord, grid }
    const decoded = decodeLayout(encodeLayout(layout))
    expect(decoded).not.toBeNull()
    expect(decoded!.rows).toBe(8)
    expect(decoded!.cols).toBe(12)
    expect(decoded!.start).toEqual([0, 0])
    expect(decoded!.end).toEqual([7, 11])
    expect(decoded!.grid[3][3].type).toBe('wall')
    expect(decoded!.grid[5][5].type).toBe('weight')
    expect(decoded!.grid[0][0].type).toBe('start')
  })

  it('rejects garbage', () => {
    expect(decodeLayout('not-base64!!!')).toBeNull()
    expect(decodeLayout(btoa('nonsense'))).toBeNull()
  })
})
