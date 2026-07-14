import type { GridStatus, MazeKey, Tool } from '../types'

interface Props {
  tool: Tool
  onToolChange: (t: Tool) => void
  diagonal: boolean
  onDiagonalChange: (v: boolean) => void
  animateMaze: boolean
  onAnimateMazeChange: (v: boolean) => void
  onGenerateMaze: (kind: MazeKey) => void
  onReset: () => void
  onClear: () => void
  onShare: () => void
  shareCopied: boolean
  status: GridStatus
}

const TOOLS: { key: Tool; label: string; hint: string }[] = [
  { key: 'wall', label: '🧱 Wall', hint: 'Drag to draw walls' },
  { key: 'weight', label: '⚓ Weight', hint: 'Costs 5 to cross (Dijkstra / A*)' },
  { key: 'erase', label: '🧹 Erase', hint: 'Remove walls & weights (or right-click)' },
]

export function ControlPanel(props: Props) {
  const busy = props.status === 'running' || props.status === 'paused'

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Draw tool
        </h2>
        <div className="flex gap-1.5">
          {TOOLS.map((t) => (
            <button
              key={t.key}
              title={t.hint}
              onClick={() => props.onToolChange(t.key)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${
                props.tool === t.key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Maze</h2>
        <div className="flex flex-wrap gap-1.5">
          <button
            disabled={busy}
            onClick={() => props.onGenerateMaze('recursiveDivision')}
            className="rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            Recursive Division
          </button>
          <button
            disabled={busy}
            onClick={() => props.onGenerateMaze('randomWalls')}
            className="rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            Random Walls
          </button>
        </div>
        <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={props.animateMaze}
            onChange={(e) => props.onAnimateMazeChange(e.target.checked)}
            className="accent-indigo-600"
          />
          Animate generation
        </label>
      </div>

      <div>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Options
        </h2>
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={props.diagonal}
            onChange={(e) => props.onDiagonalChange(e.target.checked)}
            className="accent-sky-600"
          />
          Diagonal movement
        </label>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={props.onReset}
          disabled={props.status === 'running'}
          title="Clear visited/path, keep walls (R)"
          className="rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-40"
        >
          ↺ Reset search
        </button>
        <button
          onClick={props.onClear}
          disabled={props.status === 'running'}
          title="Full reset (C)"
          className="rounded-md bg-rose-100 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-200 disabled:opacity-40"
        >
          ✕ Clear all
        </button>
        <button
          onClick={props.onShare}
          title="Copy a link that restores this layout"
          className="rounded-md bg-sky-100 px-2.5 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-200"
        >
          {props.shareCopied ? '✓ Copied!' : '🔗 Share layout'}
        </button>
      </div>

      <div className="border-t border-slate-100 pt-3">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Legend
        </h2>
        <div className="grid grid-cols-2 gap-1.5 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-sm bg-emerald-500" /> Start
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-sm bg-rose-500" /> End
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-sm bg-slate-800" /> Wall
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-sm bg-amber-300" /> Weight
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-sm bg-sky-300" /> Visited
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-sm bg-yellow-400" /> Path
          </span>
        </div>
        <p className="mt-2 text-[0.65rem] leading-relaxed text-slate-400">
          Click once for start, again for end, then drag to draw. Right-click erases. Space runs · R
          resets · C clears.
        </p>
      </div>
    </div>
  )
}
