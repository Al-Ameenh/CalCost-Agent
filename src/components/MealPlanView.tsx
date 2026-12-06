import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { findSubstitute, recomputePlanCost } from '../lib/agent'
import type { MealPlan, MealSlot, PlanItem } from '../types'

const SLOTS: { key: 'breakfast' | 'lunch' | 'dinner' | 'snack'; label: string }[] = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
]

interface Props {
  plan: MealPlan
}

export default function MealPlanView({ plan }: Props) {
  const { profile, foods, inventory, savePlan } = useApp()
  const targets = profile
    ? {
        calories: profile.daily_calorie_goal ?? 2000,
        protein: profile.daily_protein_goal ?? 100,
        budget: profile.daily_budget,
      }
    : { calories: 2000, protein: 100, budget: 15 }
  const [openSub, setOpenSub] = useState<string | null>(null)

  const applySub = async (slot: MealSlot, i: number) => {
    const old = plan.meals[slot][i]
    const source = foods.find((food) => food.id === old.food_id)
    if (!source) return
    const sub = findSubstitute(source, foods, inventory)
    if (!sub) return
    const meals = { ...plan.meals, [slot]: [...plan.meals[slot]] }
    const item = { ...old }
    item.food_id = sub.id
    item.name = sub.name
    item.quantity = old.quantity
    item.calories = Math.round(sub.calories_per_unit * old.quantity)
    item.protein = Math.round((sub.protein_per_unit * old.quantity) * 10) / 10
    item.cost = Math.round(sub.cost_per_unit * old.quantity * 100) / 100
    item.why = `Substitute for ${old.name} — cheaper per unit`
    meals[slot][i] = item
    const flat = Object.values(meals).flat()
    const totals = {
      calories: flat.reduce((a, x) => a + x.calories, 0),
      protein: Math.round(flat.reduce((a, x) => a + x.protein, 0) * 10) / 10,
      cost: recomputePlanCost({ ...plan, meals }, foods),
    }
    const next = {
      ...plan,
      meals,
      totals,
      reasons: [...plan.reasons, `You swapped ${old.name} for ${sub.name} to save money.`],
    }
    await savePlan(next)
    setOpenSub(null)
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {SLOTS.map((s) => {
        const items = plan.meals[s.key]
        return (
          <div key={s.key} className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-slate-400">{s.label}</span>
              <span className="ml-auto text-xs text-slate-400">{items.length} items</span>
            </div>
            {items.length === 0 ? (
              <p className="text-xs text-slate-400 text-center">—</p>
            ) : (
              <ul className="space-y-2">
                {items.map((item: PlanItem, i: number) => {
                  const source = foods.find((food) => food.id === item.food_id)
                  const sub = source ? findSubstitute(source, foods, inventory) : null
                  return (
                    <li key={i} className="flex items-start gap-2 p-2 rounded-lg border border-slate-100 bg-slate-50">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.quantity} · {item.calories} kcal · {item.protein} g protein ·
                          ${item.cost.toFixed(2)}
                        </p>
                        <p className="text-xs text-slate-400">{item.why}</p>
                      </div>
                      {sub && openSub !== `${s.key}-${i}` ? (
                        <button
                          onClick={() => applySub(s.key, i)}
                          className="text-[10px] text-brand underline decoration-brand/40 hover:decoration-brand px-2 py-1"
                        >
                          Swap → {sub.name} (${sub.cost_per_unit.toFixed(2)}/{sub.unit})
                        </button>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-900 mb-3">Totals & why this plan</h3>
        <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs text-slate-500">Calories</p>
            <p className="font-bold text-slate-900">
              {plan.totals.calories} / {targets.calories}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs text-slate-500">Protein</p>
            <p className="font-bold text-slate-900">
              {plan.totals.protein} g / {targets.protein}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs text-slate-500">Estimated cost</p>
            <p className="font-bold text-slate-900">
              ${plan.totals.cost.toFixed(2)} / ${targets.budget}
            </p>
          </div>
        </div>
        <ul className="space-y-1 text-xs text-slate-600">
          {plan.reasons.map((r: string) => (
            <li key={r} className="flex gap-2">
              <span className="text-[10px] text-slate-400">•</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-400 mt-3">
          Generated {new Date(plan.generated_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}.
        </p>
      </div>
    </div>
  )
}