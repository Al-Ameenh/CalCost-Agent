import type {
  Food, FoodLog, InventoryItem, MealPlan, Profile,
} from '../types'
import type {
  StorageAdapter, AppUser,
} from './storage'
import { nowISO, todayISO } from './storage'
import { seedFoods } from './foods'

const DEMO_USER_ID = 'demo-user-0000'
const DEMO_USER: AppUser = { id: DEMO_USER_ID, email: 'demo@calcost.local' }

function key(table: string): string {
  return `calcost_local:${DEMO_USER_ID}:${table}`
}

function getStore<T>(table: string, def: T[]): T[] {
  try {
    const raw = localStorage.getItem(key(table))
    return raw ? JSON.parse(raw) : def
  } catch {
    return def
  }
}

function setStore<T>(table: string, value: T[]): void {
  localStorage.setItem(key(table), JSON.stringify(value))
}

function makeId(): string {
  return `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export class LocalStorageAdapter implements StorageAdapter {
  mode = 'local' as const
  private seeded = false

  async signUp(): Promise<{ user: AppUser | null; error: string | null }> {
    return { user: DEMO_USER, error: null }
  }
  async signIn(): Promise<{ user: AppUser | null; error: string | null }> {
    return { user: DEMO_USER, error: null }
  }
  async signOut(): Promise<void> {
    return
  }
  async getSession(): Promise<{ user: AppUser | null }> {
    return { user: DEMO_USER }
  }
  onAuthStateChange(): () => void {
    return () => undefined
  }

  private ensureSeeded(): void {
    if (this.seeded) return
    this.seeded = true
    const foods = getStore<Food>('foods', [])
    if (foods.length === 0) {
      setStore('foods', seedFoods(null))
    }
  }

  async getProfile(): Promise<Profile | null> {
    const ps = getStore<Profile>('profiles', [])
    return ps[0] ?? null
  }
  async saveProfile(p: Partial<Profile> & { user_id?: string }): Promise<Profile> {
    this.ensureSeeded()
    const ps = getStore<Profile>('profiles', [])
    const profile: Profile = {
      id: ps[0]?.id || makeId(),
      user_id: DEMO_USER_ID,
      age: 0,
      weight: 0,
      height: 0,
      gender: 'other',
      activity_level: 'moderate',
      daily_calorie_goal: null,
      daily_protein_goal: null,
      daily_budget: 15,
      monthly_budget: 450,
      currency: 'USD',
      created_at: nowISO(),
      updated_at: nowISO(),
      ...p,
    }
    profile.updated_at = nowISO()
    setStore('profiles', [profile])
    return profile
  }
  async listFoods(): Promise<Food[]> {
    this.ensureSeeded()
    return getStore<Food>('foods', [])
  }
  async saveFood(f: Partial<Food> & { user_id?: string }): Promise<Food> {
    const foods = getStore<Food>('foods', [])
    const food: Food = {
      id: makeId(), user_id: null, name: '', category: 'Other',
      calories_per_unit: 0, protein_per_unit: 0, cost_per_unit: 0,
      unit: '100g', is_estimate: true, source: 'User entry', created_at: nowISO(),
      ...f,
    }
    foods.push(food)
    setStore('foods', foods)
    return food
  }
  async deleteFood(id: string): Promise<void> {
    const foods = getStore<Food>('foods', [])
    setStore('foods', foods.filter((f) => f.id !== id))
  }
  async listLogs(date?: string): Promise<FoodLog[]> {
    const logs = getStore<FoodLog>('logs', [])
    return date ? logs.filter((l) => l.date === date) : logs
  }
  async addLog(l: Omit<FoodLog, 'id' | 'created_at'> & { user_id?: string }): Promise<FoodLog> {
    const logs = getStore<FoodLog>('logs', [])
    const log: FoodLog = {
      id: makeId(),
      ...l,
      user_id: DEMO_USER_ID,
      created_at: nowISO(),
    }
    logs.push(log)
    setStore('logs', logs)
    return log
  }
  async deleteLog(id: string): Promise<void> {
    const logs = getStore<FoodLog>('logs', [])
    setStore('logs', logs.filter((l) => l.id !== id))
  }
  async listInventory(): Promise<InventoryItem[]> {
    return getStore<InventoryItem>('inventory', [])
  }
  async saveInventoryItem(i: Partial<InventoryItem> & { user_id?: string }): Promise<InventoryItem> {
    const items = getStore<InventoryItem>('inventory', [])
    const existingIndex = i.id ? items.findIndex((item) => item.id === i.id) : -1
    const existing = existingIndex >= 0 ? items[existingIndex] : undefined
    const item: InventoryItem = {
      id: i.id ?? existing?.id ?? makeId(),
      food_id: '', name: '', quantity: 0, unit: '100g',
      ...existing,
      ...i,
      user_id: DEMO_USER_ID,
      updated_at: nowISO(),
    }
    if (existingIndex >= 0) items[existingIndex] = item
    else items.push(item)
    setStore('inventory', items)
    return item
  }
  async deleteInventoryItem(id: string): Promise<void> {
    const items = getStore<InventoryItem>('inventory', [])
    setStore('inventory', items.filter((i) => i.id !== id))
  }
  async listPlans(): Promise<MealPlan[]> {
    return getStore<MealPlan>('plans', [])
  }
  async savePlan(p: Partial<MealPlan> & { user_id?: string }): Promise<MealPlan> {
    const plans = getStore<MealPlan>('plans', [])
    const plan: MealPlan = {
      id: makeId(), user_id: DEMO_USER_ID, date: todayISO(),
      meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
      totals: { calories: 0, protein: 0, cost: 0 },
      reasons: [], generated_at: nowISO(),
      ...p,
    }
    plans.push(plan)
    setStore('plans', plans)
    return plan
  }
  async deletePlan(id: string): Promise<void> {
    const plans = getStore<MealPlan>('plans', [])
    setStore('plans', plans.filter((p) => p.id !== id))
  }
}