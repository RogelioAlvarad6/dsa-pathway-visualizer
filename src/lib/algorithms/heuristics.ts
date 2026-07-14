import type { Coord } from '../../types'

/** Manhattan distance — admissible for 4-directional movement. */
export const manhattan = (a: Coord, b: Coord): number =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])

/** Chebyshev distance — admissible when diagonal moves cost 1. */
export const chebyshev = (a: Coord, b: Coord): number =>
  Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))

export const pickHeuristic = (diagonal: boolean) => (diagonal ? chebyshev : manhattan)
