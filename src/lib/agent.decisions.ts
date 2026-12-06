import type {
  AgentDecision,
  Food,
  FoodLog,
  InventoryItem,
  MealPlan,
  PlanItem,
  Profile,
} from '../types'
import { dailyTargets } from './agent.goals'
import { findSubstitute } from './agent.substitutes'

function sum<T>(arr: T[], f: (x: T) => number): number {
  return arr.reduce((a, b) => a + f(b), 0)
}

function money(n: number): number {
  return Math.round(n * 100) / 100
}

function uid(): string {
  return `agent_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export type AgentCtx = {
  profile: Profile | null
  foods: Food[]
  logs: FoodLog[]
  inventory: InventoryItem[]
  plans: MealPlan[]
  today: string
}

export function runAgent(ctx: AgentCtx): AgentDecision[] {
  const d: Omit<AgentDecision, 'created_at'>[] = []
  const today = ctx.today
  const p = ctx.profile
  if (!p) return []

  const targets = dailyTargets(p)
  const todayLogs = ctx.logs.filter((l) => l.date === today)
  const monthStart = today.slice(0, 7) + '-01'
  const monthLogs = ctx.logs.filter((l) => l.date >= monthStart && l.date <= today)

  const todayCal = sum(todayLogs, (l) => l.calories)
  const todayPro = sum(todayLogs, (l) => l.protein)
  const todayCost = sum(todayLogs, (l) => l.cost)
  const monthCost = sum(monthLogs, (l) => l.cost)

  if (todayCost > p.daily_budget) {
    d.push({
      id: uid(),
      type: 'budget',
      severity: 'critical',
      title: 'Over daily budget',
      reason: `Spent $${todayCost.toFixed(2)} vs $${p.daily_budget} daily budget (+$${money(todayCost - p.daily_budget).toFixed(2)}).`,
      action: 'Choose lower-cost meals today; use the Meal Planner for substitutions.',
    })
  } else if (todayCost > p.daily_budget * 0.9) {
    d.push({
      id: uid(),
      type: 'budget',
      severity: 'warning',
      title: 'Daily budget nearly full',
      reason: `$${todayCost.toFixed(2)} of $${p.daily_budget} spent today.`,
    })
  }

  if (monthCost > p.monthly_budget) {
    d.push({
      id: uid(),
      type: 'budget',
      severity: 'critical',
      title: 'Over monthly budget',
      reason: `Month-to-date $${monthCost.toFixed(2)} vs $${p.monthly_budget} budget (+$${money(monthCost - p.monthly_budget).toFixed(2)}).`,
      action: 'Switch to cheapest proteins (beans, lentils, eggs) this month.',
    })
  } else if (monthCost > p.monthly_budget * 0.8) {
    d.push({
      id: uid(),
      type: 'budget',
      severity: 'warning',
      title: 'Monthly budget nearly full',
      reason: `$${monthCost.toFixed(2)} of $${p.monthly_budget} spent this month.`,
    })
  }

  if (todayCal < targets.calories * 0.8) {
    d.push({
      id: uid(),
      type: 'nutrition',
      severity: 'critical',
      title: 'Under-eating calories today',
      reason: `${Math.round(todayCal)} kcal vs ${targets.calories} kcal goal (-${Math.round(targets.calories - todayCal)}).`,
      action: 'Add affordable calories (oats, peanut butter, rice).',
    })
  } else if (todayCal > targets.calories * 1.2) {
    d.push({
      id: uid(),
      type: 'nutrition',
      severity: 'warning',
      title: 'Over calorie goal today',
      reason: `${Math.round(todayCal)} kcal vs ${targets.calories} kcal goal (+${Math.round(todayCal - targets.calories)}).`,
    })
  }

  if (todayPro < targets.protein * 0.8) {
    d.push({
      id: uid(),
      type: 'nutrition',
      severity: 'warning',
      title: 'Protein below target',
      reason: `${Math.round(todayPro)} g vs ~${targets.protein} g target.`,
      action: 'Add eggs, tuna, beans or chicken to tomorrow\'s plan.',
    })
  }

  const out = ctx.inventory.filter((i) => i.quantity <= 0)
  const low = ctx.inventory.filter((i) => i.quantity > 0 && i.quantity < 2)
  for (const item of out) {
    d.push({
      id: uid(),
      type: 'inventory',
      severity: 'critical',
      title: `Out of stock: ${item.name}`,
      reason: `0 ${item.unit} of ${item.name} in inventory; excluded from plans until restocked.`,
      action: 'Restock or remove this ingredient.',
      relatedId: item.id,
    })
  }
  for (const item of low) {
    d.push({
      id: uid(),
      type: 'inventory',
      severity: 'warning',
      title: `Running low: ${item.name}`,
      reason: `Only ${item.quantity} ${item.unit} of ${item.name} left.`,
      action: 'Restock before the next plan is generated.',
      relatedId: item.id,
    })
  }

  const latestPlan = [...ctx.plans].sort((a, b) => b.generated_at.localeCompare(a.generated_at))[0]
  if (latestPlan) {
    let drifted = false
    let note = ''
    for (const slot of Object.values(latestPlan.meals) as PlanItem[][]) {
      for (const item of slot) {
        const food = ctx.foods.find((f) => f.id === item.food_id)
        if (!food) continue
        if (food.cost_per_unit > item.cost / Math.max(item.quantity, 1) * 1.05) {
          drifted = true
          const sub = findSubstitute(food, ctx.foods, ctx.inventory)
          if (sub) note = ` Try ${sub.name} instead (${money(sub.cost_per_unit)}/${sub.unit}).`
        }
      }
    }
    if (drifted) {
      d.push({
        id: uid(),
        type: 'price',
        severity: 'warning',
        title: 'Food prices changed since your plan',
        reason: `Ingredients in your ${latestPlan.date} plan now cost more.${note}`,
        action: 'Regenerate the plan to re-optimise for current prices.',
        relatedId: latestPlan.id,
      })
    }
  }

  if (!ctx.plans.some((pl) => pl.date === today) && todayLogs.length === 0) {
    d.push({
      id: uid(),
      type: 'plan',
      severity: 'info',
      title: 'No meal plan for today yet',
      reason: 'A plan helps you stay within budget and hit nutrition targets.',
      action: 'Generate a plan in the Meal Planner.',
    })
  }

  return d.sort(
    (a, b) =>
      ({ critical: 3, warning: 2, info: 1 }[b.severity] ?? 0) -
      ({ critical: 3, warning: 2, info: 1 }[a.severity] ?? 0),
  ).map((decision) => ({ ...decision, created_at: new Date().toISOString() }))
}