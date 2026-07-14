import { useCallback } from 'react'
import { useGridDispatch, useGridState } from '../context/GridContext'
import type { Tool } from '../types'
import { NodeCell } from './NodeCell'

interface Props {
  tool: Tool
}

export function Grid({ tool }: Props) {
  const { grid, cols, status } = useGridState()
  const dispatch = useGridDispatch()
  const locked = status === 'running'

  const onDown = useCallback(
    (row: number, col: number) => {
      dispatch({ type: 'PAINT', coord: [row, col], tool, isClick: true })
    },
    [dispatch, tool],
  )
  const onEnter = useCallback(
    (row: number, col: number) => {
      dispatch({ type: 'PAINT', coord: [row, col], tool, isClick: false })
    },
    [dispatch, tool],
  )
  const onErase = useCallback(
    (row: number, col: number) => {
      dispatch({ type: 'PAINT', coord: [row, col], tool: 'erase', isClick: false })
    },
    [dispatch],
  )

  return (
    <div
      role="grid"
      aria-label="pathfinding grid"
      className={`select-none rounded-lg border border-slate-300 bg-white shadow-sm ${
        locked ? 'pointer-events-none opacity-95' : ''
      }`}
      style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {grid.map((row) =>
        row.map((node) => (
          <NodeCell
            key={`${node.row}-${node.col}`}
            node={node}
            onDown={onDown}
            onEnter={onEnter}
            onErase={onErase}
          />
        )),
      )}
    </div>
  )
}
