import { useCallback, useEffect, useRef, useState } from 'react'
import type { GridAction } from '../context/GridContext'
import type { AlgorithmResult, Coord, Speed } from '../types'
import type { Dispatch } from 'react'

export const SPEED_DELAY: Record<Speed, number> = {
  slow: 36,
  medium: 12,
  fast: 3,
}

export interface AnimatorStats {
  visitedCount: number
  pathLength: number
  cost: number
  computeMs: number
  found: boolean
}

interface Playback {
  visited: Coord[]
  path: Coord[]
  index: number
  phase: 'visited' | 'path'
  carry: number
  lastTime: number
}

/**
 * Drives the search animation with requestAnimationFrame.
 * Processes `elapsed / delay` nodes per frame, so speed is frame-rate independent.
 * Supports pause / resume / single-step.
 */
export function useAnimator(dispatch: Dispatch<GridAction>, speedRef: React.RefObject<Speed>) {
  const playbackRef = useRef<Playback | null>(null)
  const rafRef = useRef<number>(0)
  const [stats, setStats] = useState<AnimatorStats | null>(null)

  const cancelRaf = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
  }, [])

  /** Advance `count` nodes; returns false when playback is finished. */
  const advance = useCallback(
    (count: number): boolean => {
      const pb = playbackRef.current
      if (!pb) return false
      while (count > 0) {
        if (pb.phase === 'visited') {
          const batch = pb.visited.slice(pb.index, pb.index + count)
          if (batch.length > 0) {
            dispatch({ type: 'MARK_VISITED', coords: batch })
            pb.index += batch.length
            count -= batch.length
            setStats((s) => (s ? { ...s, visitedCount: pb.index } : s))
          }
          if (pb.index >= pb.visited.length) {
            pb.phase = 'path'
            pb.index = 0
            if (pb.path.length === 0) return false
          }
        } else {
          const batch = pb.path.slice(pb.index, pb.index + count)
          if (batch.length > 0) {
            dispatch({ type: 'MARK_PATH', coords: batch })
            pb.index += batch.length
            count -= batch.length
          }
          if (pb.index >= pb.path.length) return false
        }
      }
      return true
    },
    [dispatch],
  )

  const finish = useCallback(() => {
    playbackRef.current = null
    cancelRaf()
    dispatch({ type: 'SET_STATUS', status: 'done' })
  }, [cancelRaf, dispatch])

  const startLoop = useCallback(() => {
    const loop = (time: number) => {
      const pb = playbackRef.current
      if (!pb) return
      // Path animation plays a bit slower for drama.
      const delay = SPEED_DELAY[speedRef.current] * (pb.phase === 'path' ? 2.5 : 1)
      const elapsed = time - pb.lastTime
      pb.lastTime = time
      pb.carry += elapsed / Math.max(delay, 0.5)
      const count = Math.floor(pb.carry)
      pb.carry -= count
      if (count > 0 && !advance(count)) {
        finish()
        return
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
  }, [advance, finish, speedRef])

  const run = useCallback(
    (result: AlgorithmResult, computeMs: number) => {
      cancelRaf()
      playbackRef.current = {
        visited: result.visitedInOrder,
        path: result.shortestPath,
        index: 0,
        phase: 'visited',
        carry: 0,
        lastTime: performance.now(),
      }
      setStats({
        visitedCount: 0,
        pathLength: Math.max(result.shortestPath.length - 1, 0),
        cost: result.cost,
        computeMs,
        found: result.shortestPath.length > 0,
      })
      dispatch({ type: 'SET_STATUS', status: 'running' })
      startLoop()
    },
    [cancelRaf, dispatch, startLoop],
  )

  const pause = useCallback(() => {
    if (!playbackRef.current) return
    cancelRaf()
    dispatch({ type: 'SET_STATUS', status: 'paused' })
  }, [cancelRaf, dispatch])

  const resume = useCallback(() => {
    const pb = playbackRef.current
    if (!pb) return
    pb.lastTime = performance.now()
    pb.carry = 0
    dispatch({ type: 'SET_STATUS', status: 'running' })
    startLoop()
  }, [dispatch, startLoop])

  /** Step mode: advance exactly one node while paused. */
  const step = useCallback(() => {
    if (!playbackRef.current) return
    if (!advance(1)) finish()
  }, [advance, finish])

  const cancel = useCallback(() => {
    playbackRef.current = null
    cancelRaf()
    setStats(null)
  }, [cancelRaf])

  useEffect(() => cancelRaf, [cancelRaf])

  return { run, pause, resume, step, cancel, stats }
}
