import type { Coord } from '../../types'

/** Random fill at the given density (default 30%). */
export function randomWalls(rows: number, cols: number, density = 0.3): Coord[] {
  const walls: Coord[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() < density) walls.push([r, c])
    }
  }
  // Shuffle so the animation sprinkles instead of sweeping.
  for (let i = walls.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[walls[i], walls[j]] = [walls[j], walls[i]]
  }
  return walls
}
