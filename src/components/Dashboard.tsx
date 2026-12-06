import { format } from 'date-fns'
import { useApp } from '../contexts/AppContext'
import QuickLog from './QuickLog'
import AgentInsights from './AgentInsights'

export function Dashboard() {
  const { profile, logs } = useApp()
  const today = new Date().toISOString().slice(0, 10)
  const targets = profile
    ? {
        calories: profile.daily_calorie_goal ?? 2000,
        protein: profile.daily_protein_goal ?? 100,
        budget: profile.daily_budget,
      }
    : { calories: 2000, protein: 100, budget: 15 }

  const todayLogs = logs.filter((l) => l.date === today)
  const totCal = todayLogs.reduce((a, l) => a + l.calories, 0)
  const totPro = todayLogs.reduce((a, l) => a + l.protein, 0)
  const totCost = todayLogs.reduce((a, l) => a + l.cost, 0)
  const pct = (v: number, goal: number) => Math.min(100, Math.round((v / goal) * 100))
  const monthSpent = logs.reduce(
    (a, l) => a + (l.date.slice(0, 7) === today.slice(0, 7) ? l.cost : 0),
    0,
  )

  if (!profile) {
    return (
      <div className="card p-10 text-center">
        <h2 className="text-xl font-semibold text-slate-900 mb-2">Welcome to CalCost</h2>
        <p className="text-sm text-slate-500 mb-6">
          Set up your profile (age, weight, height, goals, budget) to get started.
        </p>
        <button className="btn" onClick={() => (window.location.hash = '#profile')}>
          Go to Profile
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">
        Dashboard <span className="text-sm font-normal text-slate-500">{format(new Date(today), 'EEEE, MMM d')}</span>
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-brand-light text-brand">
              <span className="text-[14px]">🔥</span>
            </div>
            <div>
              <p className="text-xs text-slate-500">Calories today</p>
              <p className="font-bold text-slate-900">{totCal} / {targets.calories}</p>
            </div>
          </div>
          <div className="mt-3">
            <div className="progress-track">
              <div className={`progress-bar ${totCal > targets.calories * 1.1 ? 'danger' : ''}`} style={{ width: `${pct(totCal, targets.calories)}%` }} />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">{pct(totCal, targets.calories)}% of goal</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-brand-light text-brand">
              <span className="text-[14px]">🥚</span>
            </div>
            <div>
              <p className="text-xs text-slate-500">Protein today</p>
              <p className="font-bold text-slate-900">{totPro.toFixed(0)} g / {targets.protein} g</p>
            </div>
          </div>
          <div className="mt-3">
            <div className="progress-track">
              <div className={`progress-bar ${totPro < targets.protein * 0.8 ? 'danger' : ''}`} style={{ width: `${pct(totPro, targets.protein)}%` }} />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">{pct(totPro, targets.protein)}% of goal</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 justify-between">
            <div>
              <p className="text-xs text-slate-500">Spent today</p>
              <p className="font-bold text-slate-900">${totCost.toFixed(2)}</p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-600">
              <span className="text-[14px]">💵</span>
            </div>
          </div>
          <div className="mt-3">
            <div className="progress-track">
              <div className="progress-bar" style={{ width: `${pct(totCost, targets.budget)}%` }} />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">of ${targets.budget} daily budget</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3 justify-between">
            <div>
              <p className="text-xs text-slate-500">Monthly remaining</p>
              <p className="font-bold text-slate-900">${(profile.monthly_budget - monthSpent).toFixed(2)}</p>
            </div>
            <div className="p-2 rounded-lg bg-brand-light text-brand">
              <span className="text-[14px]">📅</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">Budget resets on the 1st</p>
        </div>
      </div>

      <AgentInsights />
      <QuickLog />
    </div>
  )
}