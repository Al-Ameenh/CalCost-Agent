import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { generateMealPlan } from '../lib/agent'
import { Box, RotateCw } from 'lucide-react'
import MealPlanView from './MealPlanView'
import type { MealPlan } from '../types'

export default function MealPlanner() {
  const { profile, foods, logs, inventory, plans, savePlan, planStale } = useApp()
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [plan, setPlan] = useState<MealPlan | null>(null)
  const [generating, setGenerating] = useState(false)

  const existing = plans.find((p) => p.date === date)

  const generate = async () => {
    if (!profile) return
    setGenerating(true)
    const created = generateMealPlan(
      { profile, foods, logs, inventory, today: date },
      date,
    )
    if (created) {
      await savePlan(created)
      setPlan(created)
    }
    setGenerating(false)
  }

  if (!profile) {
    return (
      <div className="card p-10 text-center">
        <h2 className="text-lg font-semibold text-slate-900 mb-2">Meal planner</h2>
        <p className="text-sm text-slate-500 mb-4">Set up your profile first so CalCost can plan within your budget and nutrition targets.</p>
        <button className="btn" onClick={() => (window.location.hash = '#profile')}>Go to Profile</button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-slate-900">Meal planner</h2>
          <span className={`text-xs font-mono px-2 py-0.5 rounded ${planStale ? 'text-amber-700 bg-amber-100' : 'text-slate-500 bg-slate-100'}`}>
            {planStale ? 'Plan may be out of date' : 'Plan up to date'}
          </span>
        </div>
        <label className="label flex items-center gap-2">
          Date <input className="input ml-2 w-32" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>

      {existing && !plan && (
        <div className="card p-4 bg-brand-light border-brand/40">
          <p className="text-sm text-brand-dark">A plan already exists for {date}. View it below, or regenerate to re-optimise with current prices and inventory.</p>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={generate}
          disabled={generating}
          className="btn flex-1"
        >
          {generating ? <RotateCw size={16} strokeWidth={2} className="mr-2 animate-spin" /> : <Box size={16} className="mr-2" />} Generate plan
        </button>
        <button
          onClick={() => { setPlan(existing ?? null) }}
          disabled={!existing}
          className="btn-outline flex-1"
        >
          View saved plan
        </button>
      </div>

      {plan && <MealPlanView plan={plan} />}
    </div>
  )
}