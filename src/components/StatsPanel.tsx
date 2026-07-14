import type { AnimatorStats } from '../hooks/useAnimator'

export function StatsPanel({ stats }: { stats: AnimatorStats | null }) {
  if (!stats) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Stats</h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <dt className="text-slate-500">Nodes visited</dt>
        <dd className="text-right font-mono font-semibold text-sky-700">{stats.visitedCount}</dd>
        <dt className="text-slate-500">Path length</dt>
        <dd className="text-right font-mono font-semibold text-yellow-600">
          {stats.found ? stats.pathLength : '—'}
        </dd>
        <dt className="text-slate-500">Path cost</dt>
        <dd className="text-right font-mono font-semibold text-yellow-600">
          {stats.found ? stats.cost : '—'}
        </dd>
        <dt className="text-slate-500">Compute time</dt>
        <dd className="text-right font-mono font-semibold text-slate-700">
          {stats.computeMs.toFixed(1)} ms
        </dd>
      </dl>
      {!stats.found && (
        <p className="mt-2 text-xs font-medium text-rose-600">
          No path exists — the end is walled off.
        </p>
      )}
    </div>
  )
}
