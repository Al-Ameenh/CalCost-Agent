import type { Food } from '../types'

const now = new Date().toISOString()

// Seed food database. Values are average estimates (USDA-like) and are clearly
// labelled in the UI. Prices are illustrative average retail prices in USD.
export const SEED_FOODS: Omit<Food, 'id' | 'created_at' | 'user_id'>[] = [
  { name: 'Rice, cooked', category: 'Grains', calories_per_unit: 206, protein_per_unit: 4.3, cost_per_unit: 0.20, unit: 'cup', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Chicken breast', category: 'Protein', calories_per_unit: 165, protein_per_unit: 31, cost_per_unit: 1.20, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Eggs', category: 'Protein', calories_per_unit: 78, protein_per_unit: 6, cost_per_unit: 0.25, unit: 'piece', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Rolled oats', category: 'Grains', calories_per_unit: 389, protein_per_unit: 17, cost_per_unit: 0.15, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Banana', category: 'Produce', calories_per_unit: 105, protein_per_unit: 1.3, cost_per_unit: 0.20, unit: 'piece', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Bread', category: 'Grains', calories_per_unit: 80, protein_per_unit: 4, cost_per_unit: 0.15, unit: 'slice', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Milk', category: 'Dairy', calories_per_unit: 149, protein_per_unit: 8, cost_per_unit: 0.30, unit: 'cup', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Black beans, cooked', category: 'Protein', calories_per_unit: 132, protein_per_unit: 9, cost_per_unit: 0.25, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Potato', category: 'Produce', calories_per_unit: 161, protein_per_unit: 4, cost_per_unit: 0.10, unit: 'piece', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Peanut butter', category: 'Protein', calories_per_unit: 94, protein_per_unit: 4, cost_per_unit: 0.12, unit: 'tbsp', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Canned tuna', category: 'Protein', calories_per_unit: 116, protein_per_unit: 26, cost_per_unit: 0.80, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Broccoli', category: 'Produce', calories_per_unit: 55, protein_per_unit: 3.7, cost_per_unit: 0.30, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Apple', category: 'Produce', calories_per_unit: 95, protein_per_unit: 0.5, cost_per_unit: 0.25, unit: 'piece', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Pasta, dry', category: 'Grains', calories_per_unit: 371, protein_per_unit: 13, cost_per_unit: 0.15, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Cheddar cheese', category: 'Dairy', calories_per_unit: 113, protein_per_unit: 7, cost_per_unit: 0.40, unit: 'slice', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Greek yogurt', category: 'Dairy', calories_per_unit: 130, protein_per_unit: 23, cost_per_unit: 0.85, unit: 'cup', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Lentils, cooked', category: 'Protein', calories_per_unit: 116, protein_per_unit: 9, cost_per_unit: 0.18, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
  { name: 'Carrots', category: 'Produce', calories_per_unit: 41, protein_per_unit: 0.9, cost_per_unit: 0.12, unit: '100g', is_estimate: true, source: 'CalCost estimate (USDA-like average)' },
]

export function seedFoods(userId: string | null): Food[] {
  return SEED_FOODS.map((f, i) => ({
    ...f,
    id: `seed-${i + 1}`,
    user_id: userId,
    created_at: now,
  }))
}