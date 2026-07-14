import type { Coord } from '../../types'

/**
 * Recursive division maze: surround the grid with a border, then recursively
 * split chambers with walls that each have one passage.
 * Returns wall coordinates in build order (for animation).
 */
export function recursiveDivision(rows: number, cols: number): Coord[] {
  const walls: Coord[] = []
  const isWall = new Set<string>()
  const add = (r: number, c: number) => {
    const k = `${r},${c}`
    if (!isWall.has(k)) {
      isWall.add(k)
      walls.push([r, c])
    }
  }

  // Border
  for (let c = 0; c < cols; c++) add(0, c)
  for (let r = 1; r < rows; r++) add(r, cols - 1)
  for (let c = cols - 2; c >= 0; c--) add(rows - 1, c)
  for (let r = rows - 2; r >= 1; r--) add(r, 0)

  const randEven = (min: number, max: number) => {
    const n = Math.floor(min + Math.random() * (max - min + 1))
    return n - (n % 2 === 0 ? 0 : 1)
  }
  const randOdd = (min: number, max: number) => {
    const n = Math.floor(min + Math.random() * (max - min + 1))
    return n - (n % 2 === 0 ? 1 : 0)
  }

  const divide = (top: number, bottom: number, left: number, right: number) => {
    const height = bottom - top
    const width = right - left
    if (height < 2 || width < 2) return

    const horizontal = height > width ? true : width > height ? false : Math.random() < 0.5

    if (horizontal) {
      const wallRow = randEven(top + 1, bottom - 1)
      const passage = randOdd(left, right)
      for (let c = left; c <= right; c++) if (c !== passage) add(wallRow, c)
      divide(top, wallRow - 1, left, right)
      divide(wallRow + 1, bottom, left, right)
    } else {
      const wallCol = randEven(left + 1, right - 1)
      const passage = randOdd(top, bottom)
      for (let r = top; r <= bottom; r++) if (r !== passage) add(r, wallCol)
      divide(top, bottom, left, wallCol - 1)
      divide(top, bottom, wallCol + 1, right)
    }
  }

  divide(1, rows - 2, 1, cols - 2)
  return walls
}
