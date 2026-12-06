export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type Gender = 'male' | 'female' | 'other'
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export type DecisionType = 'budget' | 'nutrition' | 'inventory' | 'price' | 'plan'
export type DecisionSeverity = 'info' | 'warning' | 'critical'

export type Profile = {
  id: string
  user_id: string
  age: number
  weight: number // kg
  height: number // cm
  gender: Gender
  activity_level: ActivityLevel
  daily_calorie_goal: number | null
  daily_protein_goal: number | null
  daily_budget: number
  monthly_budget: number
  currency: string
  created_at: string
  updated_at: string
}

export type Food = {
  id: string
  user_id: string | null // null = shared/global food
  name: string
  category: string
  calories_per_unit: number
  protein_per_unit: number
  cost_per_unit: number
  unit: string // e.g. '100g', 'piece', 'cup'
  is_estimate: boolean
  source: string
  created_at: string
}

export type FoodLog = {
  id: string
  user_id: string
  food_id: string
  name: string // snapshot at time of logging
  quantity: number // in food units
  calories: number
  protein: number
  cost: number
  date: string // YYYY-MM-DD
  created_at: string
}

export type InventoryItem = {
  id: string
  user_id: string
  food_id: string
  name: string // snapshot
  quantity: number
  unit: string
  updated_at: string
}

export type PlanItem = {
  food_id: string
  name: string
  quantity: number
  calories: number
  protein: number
  cost: number
  why: string
}

export type MealPlan = {
  id: string
  user_id: string
  date: string
  meals: Record<MealSlot, PlanItem[]>
  totals: { calories: number; protein: number; cost: number }
  reasons: string[]
  generated_at: string
}

export type AgentDecision = {
  id: string
  type: DecisionType
  severity: DecisionSeverity
  title: string
  reason: string
  action?: string
  relatedId?: string
  created_at: string
}

export type DailySummary = {
  date: string
  calories: number
  protein: number
  cost: number
  calorieGoal: number | null
  proteinGoal: number | null
  budget: number
}

export interface StorageAdapter {
  mode: 'supabase' | 'local'
  signUp: (email: string, password: string) => Promise<{ user: { id: string; email: string } | null; error: string | null }>
  signIn: (email: string, password: string) => Promise<{ user: { id: string; email: string } | null; error: string | null }>
  signOut: () => Promise<void>
  getSession: () => Promise<{ user: { id: string; email: string } | null }>
  onAuthStateChange: (cb: (user: { id: string; email: string } | null) => void) => () => void
  getProfile: () => Promise<Profile | null>
  saveProfile: (p: Partial<Profile> & { user_id?: string }) => Promise<Profile>
  listFoods: () => Promise<Food[]>
  saveFood: (f: Partial<Food> & { user_id?: string }) => Promise<Food>
  deleteFood: (id: string) => Promise<void>
  listLogs: (date?: string) => Promise<FoodLog[]>
  addLog: (l: Omit<FoodLog, 'id' | 'created_at'> & { user_id?: string }) => Promise<FoodLog>
  deleteLog: (id: string) => Promise<void>
  listInventory: () => Promise<InventoryItem[]>
  saveInventoryItem: (i: Partial<InventoryItem> & { user_id?: string }) => Promise<InventoryItem>
  deleteInventoryItem: (id: string) => Promise<void>
  listPlans: () => Promise<MealPlan[]>
  savePlan: (p: Partial<MealPlan> & { user_id?: string }) => Promise<MealPlan>
  deletePlan: (id: string) => Promise<void>
}

export const EMPTY_PROFILE: Partial<Profile> = {
  age: 0, weight: 0, height: 0, gender: 'other', activity_level: 'moderate',
  daily_calorie_goal: null, daily_protein_goal: null,
  daily_budget: 15, monthly_budget: 450, currency: 'USD',
}