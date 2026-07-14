import { memo } from 'react'
import type { NodeData } from '../types'

interface Props {
  node: NodeData
  onDown: (row: number, col: number) => void
  onEnter: (row: number, col: number) => void
  onErase: (row: number, col: number) => void
}

function cellClass(node: NodeData): string {
  if (node.type === 'start') return 'bg-emerald-500 cell-pop'
  if (node.type === 'end') return 'bg-rose-500 cell-pop'
  if (node.type === 'wall') return 'bg-slate-800 cell-pop'
  if (node.isPath) return 'cell-path'
  if (node.isVisited) return node.type === 'weight' ? 'cell-visited-weight' : 'cell-visited'
  if (node.type === 'weight') return 'bg-amber-300'
  return 'bg-white hover:bg-slate-100'
}

export const NodeCell = memo(function NodeCell({ node, onDown, onEnter, onErase }: Props) {
  return (
    <div
      role="gridcell"
      aria-label={`${node.type} r${node.row} c${node.col}`}
      className={`aspect-square border-[0.5px] border-slate-200 ${cellClass(node)}`}
      onMouseDown={(e) => {
        e.preventDefault()
        if (e.button === 2) onErase(node.row, node.col)
        else onDown(node.row, node.col)
      }}
      onMouseEnter={(e) => {
        if (e.buttons === 2) onErase(node.row, node.col)
        else if (e.buttons === 1) onEnter(node.row, node.col)
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {node.type === 'weight' && (
        <div className="flex h-full w-full items-center justify-center">
          <div className="h-1/3 w-1/3 rounded-full bg-amber-700/70" />
        </div>
      )}
      {node.type === 'start' && (
        <div className="flex h-full w-full items-center justify-center text-[0.6rem] font-bold text-white">
          ▶
        </div>
      )}
      {node.type === 'end' && (
        <div className="flex h-full w-full items-center justify-center text-[0.6rem] font-bold text-white">
          ◉
        </div>
      )}
    </div>
  )
})
