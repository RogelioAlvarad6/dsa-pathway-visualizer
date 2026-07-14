import type { Coord, NodeData } from '../types'
import { createGrid } from './grid'

export interface Layout {
  rows: number
  cols: number
  start: Coord | null
  end: Coord | null
  grid: NodeData[][]
}

/**
 * Encode the layout as `rows.cols.sr,sc.er,ec.<rle>` where <rle> is a
 * run-length encoding of cell types (e=empty, w=wall, g=weight), then
 * base64url-encode the whole thing for the URL hash.
 */
export function encodeLayout(layout: Layout): string {
  const { rows, cols, start, end, grid } = layout
  let cells = ''
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = grid[r][c].type
      cells += t === 'wall' ? 'w' : t === 'weight' ? 'g' : 'e'
    }
  }
  let rle = ''
  let i = 0
  while (i < cells.length) {
    let j = i
    while (j < cells.length && cells[j] === cells[i]) j++
    rle += `${j - i}${cells[i]}`
    i = j
  }
  const s = start ? `${start[0]},${start[1]}` : '-'
  const e = end ? `${end[0]},${end[1]}` : '-'
  const raw = `${rows}.${cols}.${s}.${e}.${rle}`
  return btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeLayout(encoded: string): Layout | null {
  try {
    const raw = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'))
    const [rowsS, colsS, startS, endS, rle] = raw.split('.')
    const rows = parseInt(rowsS, 10)
    const cols = parseInt(colsS, 10)
    if (!Number.isFinite(rows) || !Number.isFinite(cols) || rows < 2 || cols < 2) return null
    if (rows > 200 || cols > 200) return null

    const parseCoord = (s: string): Coord | null => {
      if (s === '-') return null
      const [r, c] = s.split(',').map((n) => parseInt(n, 10))
      if (!Number.isFinite(r) || !Number.isFinite(c)) return null
      if (r < 0 || c < 0 || r >= rows || c >= cols) return null
      return [r, c]
    }

    const grid = createGrid(rows, cols)
    let idx = 0
    for (const m of rle.matchAll(/(\d+)([ewg])/g)) {
      const count = parseInt(m[1], 10)
      const ch = m[2]
      for (let k = 0; k < count; k++, idx++) {
        if (idx >= rows * cols) return null
        const r = Math.floor(idx / cols)
        const c = idx % cols
        if (ch === 'w') grid[r][c].type = 'wall'
        else if (ch === 'g') grid[r][c].type = 'weight'
      }
    }
    if (idx !== rows * cols) return null

    const start = parseCoord(startS)
    const end = parseCoord(endS)
    if (start) grid[start[0]][start[1]].type = 'start'
    if (end) grid[end[0]][end[1]].type = 'end'
    return { rows, cols, start, end, grid }
  } catch {
    return null
  }
}
