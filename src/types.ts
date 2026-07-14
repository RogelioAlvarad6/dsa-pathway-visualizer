export type NodeType = 'empty' | 'start' | 'end' | 'wall' | 'weight'

export type Coord = readonly [number, number]

export interface NodeData {
  row: number
  col: number
  type: NodeType
  isVisited: boolean
  isPath: boolean
}

/** Cost to enter a weight tile (normal tiles cost 1). */
export const WEIGHT_COST = 5

export type Tool = 'wall' | 'weight' | 'erase'

export type Speed = 'slow' | 'medium' | 'fast'

export type GridStatus = 'idle' | 'running' | 'paused' | 'done'

export interface AlgorithmOptions {
  diagonal: boolean
}

export interface AlgorithmResult {
  visitedInOrder: Coord[]
  shortestPath: Coord[]
  /** Total cost of the path (sum of entry costs), -1 if unreachable. */
  cost: number
}

export type Algorithm = (
  grid: NodeData[][],
  start: Coord,
  end: Coord,
  opts: AlgorithmOptions,
) => AlgorithmResult

export type AlgorithmKey = 'bfs' | 'dfs' | 'dijkstra' | 'astar' | 'greedy' | 'bibfs'

export type MazeKey = 'recursiveDivision' | 'randomWalls'
