import { useCallback, useEffect, useRef, useState } from 'react'
import { ControlPanel } from './components/ControlPanel'
import { Grid } from './components/Grid'
import { InfoPanel } from './components/InfoPanel'
import { Navbar } from './components/Navbar'
import { StatsPanel } from './components/StatsPanel'
import { GridProvider, useGridDispatch, useGridState } from './context/GridContext'
import { useAnimator } from './hooks/useAnimator'
import { ALGORITHMS } from './lib/algorithms'
import { recursiveDivision } from './lib/maze/recursiveDivision'
import { randomWalls } from './lib/maze/randomWalls'
import { decodeLayout, encodeLayout } from './lib/url'
import type { AlgorithmKey, Coord, MazeKey, Speed, Tool } from './types'

function Visualizer() {
  const state = useGridState()
  const dispatch = useGridDispatch()

  const [algorithm, setAlgorithm] = useState<AlgorithmKey>('bfs')
  const [tool, setTool] = useState<Tool>('wall')
  const [speed, setSpeed] = useState<Speed>('medium')
  const [diagonal, setDiagonal] = useState(false)
  const [animateMaze, setAnimateMaze] = useState(true)
  const [shareCopied, setShareCopied] = useState(false)

  const speedRef = useRef<Speed>(speed)
  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  const animator = useAnimator(dispatch, speedRef)
  const mazeRaf = useRef(0)

  const canRun = Boolean(state.start && state.end) && state.status !== 'running'

  // Load a shared layout from the URL hash on first mount.
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (!hash) return
    const layout = decodeLayout(hash)
    if (layout) dispatch({ type: 'LOAD_LAYOUT', layout })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleRun = useCallback(() => {
    if (!state.start || !state.end || state.status === 'running') return
    dispatch({ type: 'RESET_SEARCH' })
    const t0 = performance.now()
    const result = ALGORITHMS[algorithm].fn(state.grid, state.start, state.end, { diagonal })
    const computeMs = performance.now() - t0
    animator.run(result, computeMs)
  }, [algorithm, animator, diagonal, dispatch, state.end, state.grid, state.start, state.status])

  const handleReset = useCallback(() => {
    animator.cancel()
    dispatch({ type: 'RESET_SEARCH' })
  }, [animator, dispatch])

  const handleClear = useCallback(() => {
    animator.cancel()
    cancelAnimationFrame(mazeRaf.current)
    dispatch({ type: 'CLEAR_ALL' })
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [animator, dispatch])

  const handleGenerateMaze = useCallback(
    (kind: MazeKey) => {
      animator.cancel()
      dispatch({ type: 'RESET_SEARCH' })
      const walls: Coord[] =
        kind === 'recursiveDivision'
          ? recursiveDivision(state.rows, state.cols)
          : randomWalls(state.rows, state.cols)

      if (!animateMaze) {
        dispatch({ type: 'ADD_WALLS', coords: walls })
        return
      }
      dispatch({ type: 'SET_STATUS', status: 'running' })
      let i = 0
      const BATCH = 6
      const tick = () => {
        const batch = walls.slice(i, i + BATCH)
        i += BATCH
        if (batch.length > 0) dispatch({ type: 'ADD_WALLS', coords: batch })
        if (i < walls.length) {
          mazeRaf.current = requestAnimationFrame(tick)
        } else {
          dispatch({ type: 'SET_STATUS', status: 'idle' })
        }
      }
      mazeRaf.current = requestAnimationFrame(tick)
    },
    [animateMaze, animator, dispatch, state.cols, state.rows],
  )

  const handleShare = useCallback(() => {
    const encoded = encodeLayout({
      rows: state.rows,
      cols: state.cols,
      start: state.start,
      end: state.end,
      grid: state.grid,
    })
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#${encoded}`
    history.replaceState(null, '', `#${encoded}`)
    navigator.clipboard?.writeText(url).catch(() => {})
    setShareCopied(true)
    window.setTimeout(() => setShareCopied(false), 1500)
  }, [state.cols, state.end, state.grid, state.rows, state.start])

  // Keyboard shortcuts: Space = run / pause / resume, R = reset, C = clear.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(target.tagName)) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (state.status === 'running') animator.pause()
        else if (state.status === 'paused') animator.resume()
        else handleRun()
      } else if (e.key === 'r' || e.key === 'R') {
        if (state.status !== 'running') handleReset()
      } else if (e.key === 'c' || e.key === 'C') {
        if (state.status !== 'running') handleClear()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [animator, handleClear, handleReset, handleRun, state.status])

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar
        algorithm={algorithm}
        onAlgorithmChange={setAlgorithm}
        speed={speed}
        onSpeedChange={setSpeed}
        status={state.status}
        canRun={canRun}
        onRun={handleRun}
        onPause={animator.pause}
        onResume={animator.resume}
        onStep={animator.step}
      />
      <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 p-4 lg:flex-row">
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-72">
          <ControlPanel
            tool={tool}
            onToolChange={setTool}
            diagonal={diagonal}
            onDiagonalChange={setDiagonal}
            animateMaze={animateMaze}
            onAnimateMazeChange={setAnimateMaze}
            onGenerateMaze={handleGenerateMaze}
            onReset={handleReset}
            onClear={handleClear}
            onShare={handleShare}
            shareCopied={shareCopied}
            status={state.status}
          />
          <InfoPanel algorithm={algorithm} />
          <StatsPanel stats={animator.stats} />
        </aside>
        <section className="min-w-0 flex-1">
          <Grid tool={tool} />
        </section>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <GridProvider>
      <Visualizer />
    </GridProvider>
  )
}
