import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type {
  Food, FoodLog, InventoryItem, MealPlan, Profile,
} from '../types'
import type { StorageAdapter, AppUser } from './storage'
import { nowISO, todayISO } from './storage'

export function supabaseUrl(): string | undefined {
  return import.meta.env.VITE_SUPABASE_URL
}
export function supabaseAnonKey(): string | undefined {
  return import.meta.env.VITE_SUPABASE_ANON_KEY
}
export function hasSupabaseConfig(): boolean {
  const url = supabaseUrl()
  const key = supabaseAnonKey()
  return !!url && !!key && !url.includes('your-project') && !key.includes('your-anon-key')
}

export class SupabaseStorageAdapter implements StorageAdapter {
  mode = 'supabase' as const
  private sb: SupabaseClient

  constructor(url: string, key: string) {
    this.sb = createClient(url, key)
  }

  private async uid(): Promise<string | null> {
    const { data } = await this.sb.auth.getUser()
    return data.user?.id ?? null
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.sb.auth.signUp({ email, password })
    return {
      user: data.user ? { id: data.user.id, email: data.user.email ?? email } : null,
      error: error?.message ?? null,
    }
  }
  async signIn(email: string, password: string) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email, password })
    return {
      user: data.user ? { id: data.user.id, email: data.user.email ?? email } : null,
      error: error?.message ?? null,
    }
  }
  async signOut(): Promise<void> {
    await this.sb.auth.signOut()
  }
  async getSession() {
    const { data } = await this.sb.auth.getSession()
    const s = data.session
    return {
      user: s?.user ? { id: s.user.id, email: s.user.email ?? '' } : null,
    }
  }
  onAuthStateChange(cb: (user: AppUser | null) => void) {
    const { data } = this.sb.auth.onAuthStateChange((_event, session) => {
      cb(session?.user ? { id: session.user.id, email: session.user.email ?? '' } : null)
    })
    return data.subscription.unsubscribe
  }
  async getProfile(): Promise<Profile | null> {
    const id = await this.uid()
    if (!id) return null
    const { data } = await this.sb
      .from('profiles')
      .select('*')
      .eq('user_id', id)
      .maybeSingle()
    return (data as Profile | null) ?? null
  }
  async saveProfile(p: Partial<Profile> & { user_id?: string }): Promise<Profile> {
    const id = await this.uid()
    if (!id) throw new Error('Not signed in')
    const existing = await this.getProfile()
    const row = {
      user_id: id,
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
      ...(existing ?? {}),
      ...p,
    }
    if (existing) {
      const { data } = await this.sb
        .from('profiles')
        .update(row)
        .eq('user_id', id)
        .select()
        .single()
      return data as Profile
    }
    const { data } = await this.sb.from('profiles').insert(row).select().single()
    return data as Profile
  }
  async listFoods(): Promise<Food[]> {
    const { data } = await this.sb
      .from('foods')
      .select('*')
      .order('name', { ascending: true })
    return (data as Food[] | null) ?? []
  }
  async saveFood(f: Partial<Food> & { user_id?: string }): Promise<Food> {
    const id = await this.uid()
    if (!id) throw new Error('Not signed in')
    const row = {
      user_id: id,
      name: '',
      category: 'Other',
      calories_per_unit: 0,
      protein_per_unit: 0,
      cost_per_unit: 0,
      unit: '100g',
      is_estimate: true,
      source: 'User entry',
      created_at: nowISO(),
      ...f,
    }
    const { data } = await this.sb.from('foods').insert(row).select().single()
    return data as Food
  }
  async deleteFood(id: string): Promise<void> {
    await this.sb.from('foods').delete().eq('id', id)
  }
  async listLogs(date?: string): Promise<FoodLog[]> {
    let q = this.sb.from('food_logs').select('*').order('created_at', { ascending: false })
    if (date) q = q.eq('date', date)
    const { data } = await q
    return (data as FoodLog[] | null) ?? []
  }
  async addLog(l: Omit<FoodLog, 'id' | 'created_at'> & { user_id?: string }): Promise<FoodLog> {
    const id = await this.uid()
    if (!id) throw new Error('Not signed in')
    const row = {
      ...l,
      user_id: id,
      created_at: nowISO(),
    }
    const { data } = await this.sb.from('food_logs').insert(row).select().single()
    return data as FoodLog
  }
  async deleteLog(id: string): Promise<void> {
    await this.sb.from('food_logs').delete().eq('id', id)
  }
  async listInventory(): Promise<InventoryItem[]> {
    const { data } = await this.sb.from('inventory').select('*')
    return (data as InventoryItem[] | null) ?? []
  }
  async saveInventoryItem(i: Partial<InventoryItem> & { user_id?: string }): Promise<InventoryItem> {
    const id = await this.uid()
    if (!id) throw new Error('Not signed in')
    const row = {
      user_id: id,
      food_id: '',
      name: '',
      quantity: 0,
      unit: '100g',
      updated_at: nowISO(),
      ...i,
    }
    if (i.id) {
      const { data } = await this.sb
        .from('inventory')
        .update(row)
        .eq('id', i.id)
        .select()
        .single()
      return data as InventoryItem
    }
    const { data } = await this.sb
      .from('inventory')
      .upsert(row, { onConflict: 'user_id,food_id' })
      .select()
      .single()
    return data as InventoryItem
  }
  async deleteInventoryItem(id: string): Promise<void> {
    await this.sb.from('inventory').delete().eq('id', id)
  }
  async listPlans(): Promise<MealPlan[]> {
    const { data } = await this.sb
      .from('meal_plans')
      .select('*')
      .order('date', { ascending: false })
    return (data as MealPlan[] | null) ?? []
  }
  async savePlan(p: Partial<MealPlan> & { user_id?: string }): Promise<MealPlan> {
    const id = await this.uid()
    if (!id) throw new Error('Not signed in')
    const row = {
      user_id: id,
      date: todayISO(),
      meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
      totals: { calories: 0, protein: 0, cost: 0 },
      reasons: [],
      generated_at: nowISO(),
      ...p,
    }
    const { data } = await this.sb
      .from('meal_plans')
      .upsert(row, { onConflict: 'user_id,date' })
      .select()
      .single()
    return data as MealPlan
  }
  async deletePlan(id: string): Promise<void> {
    await this.sb.from('meal_plans').delete().eq('id', id)
  }
}
