import { ALGORITHM_LIST } from '../lib/algorithms'
import type { AlgorithmKey, GridStatus, Speed } from '../types'

interface Props {
  algorithm: AlgorithmKey
  onAlgorithmChange: (key: AlgorithmKey) => void
  speed: Speed
  onSpeedChange: (s: Speed) => void
  status: GridStatus
  canRun: boolean
  onRun: () => void
  onPause: () => void
  onResume: () => void
  onStep: () => void
}

const SPEEDS: Speed[] = ['slow', 'medium', 'fast']

export function Navbar(props: Props) {
  const { algorithm, onAlgorithmChange, speed, onSpeedChange, status, canRun } = props

  return (
    <nav className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
      <h1 className="mr-2 text-lg font-bold tracking-tight">
        Pathfinding <span className="text-sky-400">Visualizer</span>
      </h1>

      <select
        aria-label="algorithm"
        className="rounded-md bg-slate-700 px-3 py-1.5 text-sm outline-none hover:bg-slate-600"
        value={algorithm}
        disabled={status === 'running' || status === 'paused'}
        onChange={(e) => onAlgorithmChange(e.target.value as AlgorithmKey)}
      >
        {ALGORITHM_LIST.map((a) => (
          <option key={a.key} value={a.key}>
            {a.name}
          </option>
        ))}
      </select>

      {status === 'running' ? (
        <button
          className="rounded-md bg-amber-500 px-4 py-1.5 text-sm font-semibold hover:bg-amber-400"
          onClick={props.onPause}
        >
          ⏸ Pause
        </button>
      ) : status === 'paused' ? (
        <>
          <button
            className="rounded-md bg-emerald-500 px-4 py-1.5 text-sm font-semibold hover:bg-emerald-400"
            onClick={props.onResume}
          >
            ▶ Resume
          </button>
          <button
            className="rounded-md bg-sky-500 px-3 py-1.5 text-sm font-semibold hover:bg-sky-400"
            onClick={props.onStep}
            title="Advance one node"
          >
            ⏭ Step
          </button>
        </>
      ) : (
        <button
          className={`rounded-md px-4 py-1.5 text-sm font-semibold ${
            canRun
              ? 'bg-emerald-500 hover:bg-emerald-400'
              : 'cursor-not-allowed bg-slate-600 text-slate-400'
          }`}
          onClick={props.onRun}
          disabled={!canRun}
          title={canRun ? 'Run (Space)' : 'Place a start and end node first'}
        >
          ▶ Run
        </button>
      )}

      <div className="ml-auto flex items-center gap-2 text-sm">
        <span className="text-slate-300">Speed</span>
        <input
          aria-label="speed"
          type="range"
          min={0}
          max={2}
          step={1}
          value={SPEEDS.indexOf(speed)}
          onChange={(e) => onSpeedChange(SPEEDS[Number(e.target.value)])}
          className="w-24 accent-sky-400"
        />
        <span className="w-14 capitalize text-slate-300">{speed}</span>
      </div>
    </nav>
  )
}
