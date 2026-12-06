import type { Food, FoodLog, InventoryItem, Profile } from '../types'
import { dailyTargets } from './agent.goals'

function sum<T>(arr: T[], f: (x: T) => number): number {
  return arr.reduce((a, b) => a + f(b), 0)
}

function money(n: number): number {
  return Math.round(n * 100) / 100
}

interface Candidate {
  f: Food
  qty: number
  maxQty: number
  costPerUnit: number
}

export function selectFoods(
  ctx: { profile: Profile | null; foods: Food[]; logs: FoodLog[]; inventory: InventoryItem[] },
  date: string,
) {
  const p = ctx.profile
  if (!p) return null
  const targets = dailyTargets(p)
  const inv = new Map(ctx.inventory.map((i) => [i.food_id, i]))

  const year = Number(date.slice(0, 4))
  const month = Number(date.slice(5, 7))
  const daysInMonth = new Date(year, month, 0).getDate()
  const dayOfMonth = Number(date.slice(8, 10))
  const remainingDays = Math.max(1, daysInMonth - dayOfMonth + 1)

  const monthSpent = sum(
    ctx.logs.filter((l) => l.date.slice(0, 7) === date.slice(0, 7)),
    (l) => l.cost,
  )
  const monthlyShare = Math.max(0, (p.monthly_budget - monthSpent) / remainingDays)
  const budget = Math.min(p.daily_budget, monthlyShare)

  const entries: Candidate[] = ctx.foods.map((f) => {
    const stock = inv.get(f.id)
    return {
      f,
      qty: 0,
      maxQty: stock ? Math.max(0, Math.floor(stock.quantity)) : Infinity,
      costPerUnit: stock && stock.quantity > 0 ? 0 : f.cost_per_unit,
    }
  })

  let calories = 0
  let protein = 0
  let cost = 0
  const affordable = (e: Candidate) =>
    e.qty < e.maxQty && cost + e.costPerUnit <= budget + 0.0001

  const best = (phase: 'inventory' | 'market'): Candidate | null => {
    let bestE: Candidate | null = null
    let bestScore = -1
    for (const e of entries) {
      if (!affordable(e)) continue
      if (phase === 'inventory' && e.costPerUnit > 0) continue
      if (phase === 'market' && e.costPerUnit <= 0) continue
      const score =
        e.f.protein_per_unit / Math.max(e.f.cost_per_unit, 0.01) +
        (phase === 'inventory' ? 50 : 0)
      if (score > bestScore) {
        bestScore = score
        bestE = e
      }
    }
    return bestE
  }

  let phase: 'inventory' | 'market' = 'inventory'
  let safety = 0
  while (safety++ < 600) {
    const done = calories >= targets.calories * 0.9 && protein >= targets.protein
    if (done) break
    if (phase === 'inventory' && !best('inventory')) phase = 'market'
    const e = best(phase)
    if (!e) break
    e.qty += 1
    calories += e.f.calories_per_unit
    protein += e.f.protein_per_unit
    cost += e.costPerUnit
  }

  const proteinCands = [...entries].filter((e) => affordable(e))
  proteinCands.sort(
    (a, b) =>
      b.f.protein_per_unit / Math.max(b.f.cost_per_unit, 0.01) -
      a.f.protein_per_unit / Math.max(a.f.cost_per_unit, 0.01),
  )
  let pi = 0
  while (protein < targets.protein && pi < proteinCands.length) {
    const e = proteinCands[pi]
    if (!affordable(e)) { pi += 1; continue }
    e.qty += 1
    calories += e.f.calories_per_unit
    protein += e.f.protein_per_unit
    cost += e.costPerUnit
  }

  return {
    targets,
    budget,
    selected: entries.filter((e) => e.qty > 0),
    calories,
    protein,
    cost,
    inv,
  }
}

export { money }