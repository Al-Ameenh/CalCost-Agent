import { useApp } from '../contexts/AppContext'
import { AlertCircle } from 'lucide-react'

export default function AgentInsights() {
  const { decisions } = useApp()

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle size={18} strokeWidth={2} />
        <h3 className="font-semibold text-slate-900">Agent insights</h3>
      </div>
      {decisions.length === 0 ? (
        <p className="text-sm text-slate-500">
          All clear — keep logging meals and the agent will watch your budget and nutrition.
        </p>
      ) : (
        <ul className="space-y-3">
          {decisions.slice(0, 5).map((d) => (
            <li key={d.id} className={`flex gap-3 p-3 rounded-lg border ${
              d.severity === 'critical'
                ? 'border-danger/20 bg-danger-light'
                : d.severity === 'warning'
                  ? 'border-amber-100 bg-amber-50'
                  : 'border-brand-light bg-brand-light'
            }`}>
              <div className="flex-shrink-0 mt-1">
                {d.severity === 'critical' && <div className="w-2 h-2 rounded-full bg-danger" />}
                {d.severity === 'warning' && <div className="w-2 h-2 rounded-full bg-amber-500" />}
                {d.severity === 'info' && <div className="w-2 h-2 rounded-full bg-brand" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{d.title}</p>
                <p className="text-xs text-slate-600">{d.reason}</p>
                {d.action && (
                  <p className="text-xs text-brand-dark mt-1 font-medium">&rarr; {d.action}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}