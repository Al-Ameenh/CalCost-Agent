import { useApp } from '../contexts/AppContext'
import { RotateCw } from 'lucide-react'

const TYPE_LABELS: Record<string, string> = {
  budget: 'Budget', nutrition: 'Nutrition', inventory: 'Inventory',
  price: 'Price change', plan: 'Plan',
}

export default function AgentCenter() {
  const { decisions } = useApp()

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-900">Agent insights</h2>
        <p className="ml-auto text-xs text-slate-500 font-mono">
          Analysis re-runs automatically when you log food, edit inventory, or change prices.
        </p>
      </div>

      <div className="card p-5">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 mb-4">
          <h3 className="font-semibold text-slate-900">What the agent detected</h3>
          <button className="btn-ghost" title="Re-run analysis">
            <RotateCw size={16} strokeWidth={2} />
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-3">
          CalCost is not a chatbot: it calculates your intake, spending and stock levels, then flags problems with reasons.
        </p>
        {decisions.length === 0 ? (
          <p className="text-sm text-slate-500">No issues detected. Log meals and keep your inventory up to date.</p>
        ) : (
          <div className="space-y-3">
            {decisions.map((d) => (
              <div key={d.id} className="p-3 rounded-lg border flex gap-3">
                <span className={`badge ${d.severity === 'critical' ? 'badge-danger' : d.severity === 'warning' ? 'badge-warn' : 'badge-ok'}`}>
                  {TYPE_LABELS[d.type]} · {d.severity}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">{d.title}</p>
                  <p className="text-sm text-slate-600">{d.reason}</p>
                  {d.action && <p className="text-xs text-brand-dark mt-1 font-medium">&rarr; {d.action}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 mb-2">Budget watchdog</h3>
          <p className="text-sm text-slate-500">
            Flags overspend vs your daily/monthly budget and suggests cheaper protein swaps.
          </p>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 mb-2">Nutrition watchdog</h3>
          <p className="text-sm text-slate-500">
            Compares today's logged calories/protein vs your profile targets.
          </p>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-slate-900 mb-2">Inventory & prices</h3>
          <p className="text-sm text-slate-500">
            Detects out-of-stock items and plan price drift, with substitutions.
          </p>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-slate-900 mb-3">Why plans change</h3>
        <p className="text-sm text-slate-500 mb-3">
          The agent regenerates your meal plan when you log food, run out of an ingredient, change a price, or exceed your budget. Each plan line explains why a food was chosen (protein per dollar, inventory use, or calorie top-up).
        </p>
        <p className="text-xs text-slate-400">All food data are estimates; verify against packaging labels.</p>
      </div>
    </div>
  )
}