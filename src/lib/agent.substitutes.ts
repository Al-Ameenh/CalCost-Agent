import type { Food, InventoryItem, MealPlan, PlanItem } from '../types'
import { money } from './agent.planner'

function stockMap(inventory: InventoryItem[]) {
  return new Map(inventory.map((i) => [i.food_id, i.quantity]))
}

export function findSubstitute(
  food: Food,
  foods: Food[],
  inventory: InventoryItem[],
): Food | null {
  const stock = stockMap(inventory)
  const cands = foods.filter(
    (f) =>
      f.id !== food.id &&
      f.category === food.category &&
      f.cost_per_unit < food.cost_per_unit &&
      f.calories_per_unit > food.calories_per_unit * 0.6 &&
      f.calories_per_unit < food.calories_per_unit * 1.6,
  )
  cands.sort(
    (a, b) =>
      b.protein_per_unit / Math.max(b.cost_per_unit, 0.01) -
      a.protein_per_unit / Math.max(a.cost_per_unit, 0.01) ||
      (stock.get(b.id) ?? 0) - (stock.get(a.id) ?? 0),
  )
  return cands[0] ?? null
}

export function recomputePlanCost(plan: MealPlan, foods: Food[]): number {
  const byId = new Map(foods.map((f) => [f.id, f]))
  let cost = 0
  for (const slot of Object.values(plan.meals) as PlanItem[][]) {
    for (const item of slot) {
      const f = byId.get(item.food_id)
      const unitCost = f ? f.cost_per_unit : item.cost / Math.max(item.quantity, 1)
      cost += unitCost * item.quantity
    }
  }
  return money(cost)
}