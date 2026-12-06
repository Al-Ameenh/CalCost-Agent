import type { Food, FoodLog, InventoryItem, MealPlan, MealSlot, PlanItem, Profile } from '../types'
import { selectFoods, money } from './agent.planner'
import { uid } from './agent.uid'

const BREAKFAST_CATS = new Set(['Grains', 'Dairy', 'Produce'])

export function generateMealPlan(
  ctx: { profile: Profile | null; foods: Food[]; logs: FoodLog[]; inventory: InventoryItem[]; today: string },
  date: string,
): MealPlan | null {
  const p = ctx.profile
  if (!p) return null
  const r = selectFoods(ctx, date)
  if (!r) return null
  const { targets, budget, selected, calories, protein, cost, inv } = r
  if (selected.length === 0) return null

  const meals: Record<MealSlot, PlanItem[]> = {
    breakfast: [], lunch: [], dinner: [], snack: [],
  }
  const slotCals: Record<MealSlot, number> = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 }

  for (const e of selected) {
    const compatible: MealSlot[] =
      e.f.category === 'Protein' || e.f.category === 'Grains' || e.f.category === 'Produce'
        ? ['breakfast', 'lunch', 'dinner', 'snack']
        : ['breakfast', 'snack']
    const pref: MealSlot[] =
      e.f.category === 'Protein'
        ? ['lunch', 'dinner', 'breakfast', 'snack']
        : BREAKFAST_CATS.has(e.f.category)
          ? ['breakfast', 'snack', 'lunch', 'dinner']
          : ['snack', 'breakfast', 'lunch', 'dinner']

    let chosen: MealSlot = pref[0]
    for (const s of pref) {
      if (compatible.includes(s) && slotCals[s] < slotCals[chosen]) chosen = s
    }
    if (!compatible.includes(chosen)) {
      chosen = pref.find((s) => compatible.includes(s)) ?? chosen
    }

    const stock = inv.get(e.f.id)
    const paidQty = Math.max(0, e.qty - (stock ? Math.min(e.qty, stock.quantity) : 0))
    const itemCost = money(paidQty * e.f.cost_per_unit)

    let why = ''
    if (stock && stock.quantity > 0) {
      why = `Uses ${e.f.name} from inventory (free today)`
    } else {
      const perDollar = e.f.protein_per_unit / Math.max(e.f.cost_per_unit, 0.01)
      why = `${e.f.name}: ${perDollar.toFixed(1)} g protein per $1`
    }

    meals[chosen].push({
      food_id: e.f.id, name: e.f.name, quantity: e.qty,
      calories: Math.round(e.f.calories_per_unit * e.qty),
      protein: Math.round((e.f.protein_per_unit * e.qty) * 10) / 10,
      cost: itemCost, why,
    })
    slotCals[chosen] += e.f.calories_per_unit * e.qty
  }

  const planReasons: string[] = []
  planReasons.push(`Estimated ${Math.round(calories)} kcal / ${Math.round(protein * 10) / 10} g protein (targets: ${targets.calories} kcal, ${targets.protein} g).`)
  planReasons.push(`Estimated cost $${money(cost).toFixed(2)} / $${money(budget).toFixed(2)} daily budget.`)
  const invUsed = selected.filter((e) => (inv.get(e.f.id)?.quantity ?? 0) > 0)
  if (invUsed.length) {
    planReasons.push(`Uses inventory: ${invUsed.map((e) => e.f.name).join(', ')} (already paid for).`)
  }
  if (cost > budget * 0.95) {
    planReasons.push('Budget is tight — prices are estimates; check receipts.')
  }
  planReasons.push('All nutrition and price figures are estimates; verify with labels.')

  return {
    id: uid(), user_id: p.user_id, date, meals,
    totals: { calories: Math.round(calories), protein: Math.round(protein * 10) / 10, cost: money(cost) },
    reasons: planReasons, generated_at: new Date().toISOString(),
  }
}