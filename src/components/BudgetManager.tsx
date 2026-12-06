import { useApp } from '../contexts/AppContext'
import { format, subDays } from 'date-fns'
import { DollarSign, Wallet, Clock, TrendingDown } from 'lucide-react'

export default function BudgetManager() {
  const { profile, logs } = useApp()
  const today = new Date().toISOString().slice(0, 10)
  const month = today.slice(0, 7)
  const monthLogs = logs.filter((l) => l.date.slice(0, 7) === month)
  const monthlySpent = monthLogs.reduce((a, l) => a + l.cost, 0)
  const budget = profile?.monthly_budget ?? 0
  const remaining = budget - monthlySpent
  const daysInMonth = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate()
  const dayOfMonth = Number(today.slice(8, 10))
  const daysLeft = Math.max(1, daysInMonth - dayOfMonth + 1)
  const dailyAvg = monthlySpent / Math.max(1, dayOfMonth)
  const projected = dailyAvg * daysInMonth

  // daily spend last 14 days
  const last14 = Array.from({ length: 14 }, (_, i) => subDays(new Date(today), i)).reverse()
  const byDate = new Map(monthLogs.map((l) => [l.date, l.cost] as const))
  const series = last14.map((d) => {
    const ds = d.toISOString().slice(0, 10)
    return { date: ds, cost: byDate.get(ds) ?? 0 }
  })
  const maxCost = Math.max(...series.map((s) => s.cost), 1)

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-900">Budget manager</h2>
        <span className="ml-auto text-xs text-slate-500 font-mono">{month}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3 justify-between">
            <div>
              <p className="text-xs text-slate-500">Spent this month</p>
              <p className="font-bold text-slate-900">${monthlySpent.toFixed(2)}</p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-600"><DollarSign size={20} /></div>
          </div>
          <p className="text-xs text-slate-500 mt-1">{Math.round((monthlySpent / budget) * 100)}% of monthly budget</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 justify-between">
            <div>
              <p className="text-xs text-slate-500">Remaining</p>
              <p className={`font-bold text-slate-900 ${remaining < 0 ? 'text-danger' : ''}`}>${remaining.toFixed(2)}</p>
            </div>
            <div className="p-2 rounded-lg bg-brand-light text-brand"><Wallet size={20} /></div>
          </div>
          <p className="text-xs text-slate-500 mt-1">${(remaining / daysLeft).toFixed(2)} / day left</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 justify-between">
            <div>
              <p className="text-xs text-slate-500">Daily average</p>
              <p className="font-bold text-slate-900">${dailyAvg.toFixed(2)}</p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-600"><Clock size={20} /></div>
          </div>
          <p className="text-xs text-slate-500 mt-1">Projected: ${projected.toFixed(2)}</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 justify-between">
            <div>
              <p className="text-xs text-slate-500">Projection vs budget</p>
              <p className={`font-bold text-slate-900 ${projected > budget ? 'text-danger' : 'text-brand-dark'}`}>${projected.toFixed(2)}</p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-600"><TrendingDown size={20} /></div>
          </div>
          <p className="text-xs text-slate-500 mt-1">{projected > budget ? 'On track to exceed budget' : 'Within budget pace'}</p>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-slate-900 mb-3">Daily spend — last 14 days</h3>
        <div className="space-y-2">
          {series.map((s) => {
            const pct = Math.round((s.cost / maxCost) * 100)
            const label = format(new Date(s.date), 'MMM d')
            return (
              <div key={s.date} className="flex items-center gap-3 text-sm">
                <span className="w-16 text-slate-500">{label}</span>
                <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${s.cost > (profile?.daily_budget ?? 15) ? 'bg-danger' : 'bg-brand'}`} style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
                <span className="w-14 text-right font-mono text-xs">${s.cost.toFixed(2)}</span>
              </div>
            )
          })}
        </div>
        <p className="text-xs text-slate-500 mt-3">Bars scaled to the highest day. Red = above your daily budget.</p>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-slate-900 mb-3">This month's expenses</h3>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="table">
            <thead>
              <tr><th>Date</th><th className="w-40">Food</th><th className="w-20">Qty</th><th className="w-20">Cal</th><th className="w-20">Cost</th></tr>
            </thead>
            <tbody>
              {monthLogs.slice(0, 100).map((l) => (
                <tr key={l.id}>
                  <td>{format(new Date(l.date), 'MMM d')}</td>
                  <td>{l.name}</td>
                  <td>{l.quantity}</td>
                  <td>{Math.round(l.calories)}</td>
                  <td>${l.cost.toFixed(2)}</td>
                </tr>
              ))}
              {monthLogs.length === 0 && (
                <tr><td colSpan={5} className="text-center py-4 text-slate-400 text-sm">No expenses this month.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}