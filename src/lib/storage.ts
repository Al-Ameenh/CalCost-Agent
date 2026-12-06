import type { Food, FoodLog, InventoryItem, MealPlan, Profile } from '../types'

export type AppUser = { id: string; email: string }

export interface StorageAdapter {
  mode: 'supabase' | 'local'
  signUp: (email: string, password: string) => Promise<{ user: AppUser | null; error: string | null }>
  signIn: (email: string, password: string) => Promise<{ user: AppUser | null; error: string | null }>
  signOut: () => Promise<void>
  getSession: () => Promise<{ user: AppUser | null }>
  onAuthStateChange: (cb: (user: AppUser | null) => void) => () => void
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

export function nowISO(): string {
  return new Date().toISOString()
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}