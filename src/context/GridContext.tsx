/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from 'react'
import { createGrid } from '../lib/grid'
import type { Layout } from '../lib/url'
import type { Coord, GridStatus, NodeData, Tool } from '../types'

export const DEFAULT_ROWS = 21
export const DEFAULT_COLS = 51

export interface GridState {
  rows: number
  cols: number
  grid: NodeData[][]
  start: Coord | null
  end: Coord | null
  status: GridStatus
}

export type GridAction =
  | { type: 'PAINT'; coord: Coord; tool: Tool; isClick: boolean }
  | { type: 'MARK_VISITED'; coords: Coord[] }
  | { type: 'MARK_PATH'; coords: Coord[] }
  | { type: 'ADD_WALLS'; coords: Coord[] }
  | { type: 'RESET_SEARCH' }
  | { type: 'CLEAR_ALL' }
  | { type: 'SET_STATUS'; status: GridStatus }
  | { type: 'LOAD_LAYOUT'; layout: Layout }

function initialState(): GridState {
  return {
    rows: DEFAULT_ROWS,
    cols: DEFAULT_COLS,
    grid: createGrid(DEFAULT_ROWS, DEFAULT_COLS),
    start: null,
    end: null,
    status: 'idle',
  }
}

/** Immutably update a set of nodes, cloning only the rows that change. */
function updateNodes(
  grid: NodeData[][],
  coords: readonly Coord[],
  fn: (node: NodeData) => NodeData,
): NodeData[][] {
  const touchedRows = new Set(coords.map(([r]) => r))
  const next = grid.map((row, r) => (touchedRows.has(r) ? [...row] : row))
  for (const [r, c] of coords) next[r][c] = fn(next[r][c])
  return next
}

function clearSearch(grid: NodeData[][]): NodeData[][] {
  return grid.map((row) =>
    row.some((n) => n.isVisited || n.isPath)
      ? row.map((n) => (n.isVisited || n.isPath ? { ...n, isVisited: false, isPath: false } : n))
      : row,
  )
}

function reducer(state: GridState, action: GridAction): GridState {
  switch (action.type) {
    case 'PAINT': {
      if (state.status === 'running') return state
      const [r, c] = action.coord
      const node = state.grid[r][c]
      const { tool, isClick } = action

      // First two clicks place start and end.
      if (isClick && !state.start && node.type === 'empty') {
        return {
          ...state,
          grid: updateNodes(state.grid, [action.coord], (n) => ({ ...n, type: 'start' })),
          start: action.coord,
        }
      }
      if (isClick && !state.end && node.type === 'empty') {
        return {
          ...state,
          grid: updateNodes(state.grid, [action.coord], (n) => ({ ...n, type: 'end' })),
          end: action.coord,
        }
      }

      if (tool === 'erase' || node.type === 'wall' || node.type === 'weight') {
        // Erase tool, or clicking an existing wall/weight with the same tool toggles it off.
        if (node.type === 'wall' || node.type === 'weight') {
          const erase =
            tool === 'erase' ||
            (isClick &&
              ((tool === 'wall' && node.type === 'wall') ||
                (tool === 'weight' && node.type === 'weight')))
          if (erase) {
            return {
              ...state,
              grid: updateNodes(state.grid, [action.coord], (n) => ({ ...n, type: 'empty' })),
            }
          }
        }
        if (tool === 'erase') {
          if (node.type === 'start') {
            return {
              ...state,
              start: null,
              grid: updateNodes(state.grid, [action.coord], (n) => ({ ...n, type: 'empty' })),
            }
          }
          if (node.type === 'end') {
            return {
              ...state,
              end: null,
              grid: updateNodes(state.grid, [action.coord], (n) => ({ ...n, type: 'empty' })),
            }
          }
          return state
        }
      }

      if (node.type !== 'empty') return state
      const newType = tool === 'weight' ? 'weight' : 'wall'
      return {
        ...state,
        grid: updateNodes(state.grid, [action.coord], (n) => ({ ...n, type: newType })),
      }
    }

    case 'MARK_VISITED':
      return {
        ...state,
        grid: updateNodes(state.grid, action.coords, (n) => ({ ...n, isVisited: true })),
      }

    case 'MARK_PATH':
      return {
        ...state,
        grid: updateNodes(state.grid, action.coords, (n) => ({ ...n, isPath: true })),
      }

    case 'ADD_WALLS': {
      const paintable = action.coords.filter(([r, c]) => {
        const t = state.grid[r][c].type
        return t === 'empty' || t === 'weight'
      })
      return {
        ...state,
        grid: updateNodes(state.grid, paintable, (n) => ({
          ...n,
          type: 'wall',
          isVisited: false,
          isPath: false,
        })),
      }
    }

    case 'RESET_SEARCH':
      return { ...state, status: 'idle', grid: clearSearch(state.grid) }

    case 'CLEAR_ALL':
      return initialState()

    case 'SET_STATUS':
      return { ...state, status: action.status }

    case 'LOAD_LAYOUT': {
      const { rows, cols, start, end, grid } = action.layout
      return { rows, cols, grid, start, end, status: 'idle' }
    }

    default:
      return state
  }
}

const GridStateContext = createContext<GridState | null>(null)
const GridDispatchContext = createContext<Dispatch<GridAction> | null>(null)

export function GridProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  return (
    <GridStateContext.Provider value={state}>
      <GridDispatchContext.Provider value={dispatch}>{children}</GridDispatchContext.Provider>
    </GridStateContext.Provider>
  )
}

export function useGridState(): GridState {
  const ctx = useContext(GridStateContext)
  if (!ctx) throw new Error('useGridState must be used within GridProvider')
  return ctx
}

export function useGridDispatch(): Dispatch<GridAction> {
  const ctx = useContext(GridDispatchContext)
  if (!ctx) throw new Error('useGridDispatch must be used within GridProvider')
  return ctx
}
