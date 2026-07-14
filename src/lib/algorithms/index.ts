import type { Algorithm, AlgorithmKey } from '../../types'
import { astar } from './astar'
import { bfs } from './bfs'
import { bibfs } from './bibfs'
import { dfs } from './dfs'
import { dijkstra } from './dijkstra'
import { greedy } from './greedy'

export interface AlgorithmInfo {
  key: AlgorithmKey
  name: string
  fn: Algorithm
  time: string
  space: string
  optimal: string
  weighted: boolean
  description: string
}

export const ALGORITHMS: Record<AlgorithmKey, AlgorithmInfo> = {
  bfs: {
    key: 'bfs',
    name: 'Breadth-First Search',
    fn: bfs,
    time: 'O(V + E)',
    space: 'O(V)',
    optimal: 'Yes (unweighted)',
    weighted: false,
    description:
      'Explores outward in rings, one layer at a time. Guarantees the shortest path when every step costs the same — but ignores weights.',
  },
  dfs: {
    key: 'dfs',
    name: 'Depth-First Search',
    fn: dfs,
    time: 'O(V + E)',
    space: 'O(V)',
    optimal: 'No',
    weighted: false,
    description:
      'Dives down one branch as far as possible before backtracking. Finds a path, but often a comically long one — a great contrast to BFS.',
  },
  dijkstra: {
    key: 'dijkstra',
    name: "Dijkstra's Algorithm",
    fn: dijkstra,
    time: 'O((V + E) log V)',
    space: 'O(V)',
    optimal: 'Yes',
    weighted: true,
    description:
      'Always settles the cheapest unvisited node next using a min-heap. The classic guaranteed-shortest-path algorithm for weighted graphs.',
  },
  astar: {
    key: 'astar',
    name: 'A* Search',
    fn: astar,
    time: 'O((V + E) log V)',
    space: 'O(V)',
    optimal: 'Yes (admissible heuristic)',
    weighted: true,
    description:
      'Dijkstra with a sense of direction: ranks nodes by cost-so-far plus a distance estimate to the goal. Same guarantee, far fewer nodes explored.',
  },
  greedy: {
    key: 'greedy',
    name: 'Greedy Best-First',
    fn: greedy,
    time: 'O((V + E) log V)',
    space: 'O(V)',
    optimal: 'No',
    weighted: false,
    description:
      'Chases the heuristic alone, ignoring cost so far. Blazes toward the goal but can be lured into dead ends and suboptimal paths.',
  },
  bibfs: {
    key: 'bibfs',
    name: 'Bidirectional BFS',
    fn: bibfs,
    time: 'O(b^(d/2))',
    space: 'O(b^(d/2))',
    optimal: 'Yes (unweighted)',
    weighted: false,
    description:
      'Runs BFS from both ends at once and stops where the frontiers meet — typically exploring far fewer nodes than one-sided BFS.',
  },
}

export const ALGORITHM_LIST = Object.values(ALGORITHMS)
