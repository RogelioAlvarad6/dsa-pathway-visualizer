import { ALGORITHMS } from '../lib/algorithms'
import type { AlgorithmKey } from '../types'

export function InfoPanel({ algorithm }: { algorithm: AlgorithmKey }) {
  const info = ALGORITHMS[algorithm]
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-1 text-sm font-bold text-slate-800">{info.name}</h2>
      <p className="mb-3 text-xs leading-relaxed text-slate-600">{info.description}</p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
        <dt className="text-slate-500">Time</dt>
        <dd className="text-right font-mono text-slate-700">{info.time}</dd>
        <dt className="text-slate-500">Space</dt>
        <dd className="text-right font-mono text-slate-700">{info.space}</dd>
        <dt className="text-slate-500">Shortest path?</dt>
        <dd
          className={`text-right font-semibold ${
            info.optimal.startsWith('Yes') ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {info.optimal}
        </dd>
        <dt className="text-slate-500">Uses weights?</dt>
        <dd
          className={`text-right font-semibold ${info.weighted ? 'text-emerald-600' : 'text-slate-400'}`}
        >
          {info.weighted ? 'Yes' : 'No'}
        </dd>
      </dl>
    </div>
  )
}
