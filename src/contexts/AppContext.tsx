import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { hasSupabaseConfig, supabaseAnonKey, supabaseUrl, SupabaseStorageAdapter } from '../lib/storage.supabase'
import { LocalStorageAdapter } from '../lib/storage.local'
import { todayISO } from '../lib/storage'
import type { AppUser, StorageAdapter } from '../lib/storage'
import type { Food, FoodLog, InventoryItem, MealPlan, Profile } from '../types'
import { runAgent } from '../lib/agent'

interface CtxVal {
  storage: StorageAdapter | null
  mode: 'supabase' | 'local' | 'loading'
  user: AppUser | null
  profile: Profile | null
  foods: Food[]
  logs: FoodLog[]
  inventory: InventoryItem[]
  plans: MealPlan[]
  decisions: import('../types').AgentDecision[]
  loading: boolean
  planStale: boolean
  signUp: (e: string, p: string) => Promise<void>
  signIn: (e: string, p: string) => Promise<void>
  signOut: () => Promise<void>
  saveProfile: (p: Partial<Profile>) => Promise<void>
  saveFood: (f: Partial<Omit<Food, 'id' | 'created_at' | 'user_id'>>) => Promise<void>
  deleteFood: (id: string) => Promise<void>
  addLog: (l: Omit<FoodLog, 'id' | 'created_at' | 'user_id'> & { date?: string }) => Promise<void>
  deleteLog: (id: string) => Promise<void>
  saveInventoryItem: (i: Partial<Omit<InventoryItem, 'updated_at' | 'user_id'>>) => Promise<void>
  deleteInventoryItem: (id: string) => Promise<void>
  savePlan: (p: Partial<Omit<MealPlan, 'id' | 'user_id' | 'generated_at'>>) => Promise<void>
  deletePlan: (id: string) => Promise<void>
}

const AppContext = createContext<CtxVal | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [storage, setStorage] = useState<StorageAdapter | null>(null)
  const [user, setUser] = useState<AppUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [foods, setFoods] = useState<Food[]>([])
  const [logs, setLogs] = useState<FoodLog[]>([])
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [plans, setPlans] = useState<MealPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [planStale, setPlanStale] = useState(true)

  useEffect(() => {
    let mounted = true
    let unsub: (() => void) | null = null
    ;(async () => {
      const st = hasSupabaseConfig()
        ? new SupabaseStorageAdapter(supabaseUrl()!, supabaseAnonKey()!)
        : new LocalStorageAdapter()
      setStorage(st)
      unsub = st.onAuthStateChange((u) => {
        setUser(u)
        u ? loadAll(st) : resetData()
      })
      const session = await st.getSession()
      if (mounted) {
        setUser(session.user)
        if (session.user) await loadAll(st)
        setLoading(false)
      }
    })()
    return () => { mounted = false; unsub?.() }
  }, [])

  const resetData = () => {
    setProfile(null); setFoods([]); setLogs([]); setInventory([]); setPlans([])
  }
  const loadAll = async (adapter: StorageAdapter | null = storage) => {
    if (!adapter) return
    const [prof, fds, lg, inv, pl] = await Promise.all([
      adapter.getProfile(), adapter.listFoods(), adapter.listLogs(), adapter.listInventory(), adapter.listPlans(),
    ])
    setProfile(prof); setFoods(fds); setLogs(lg); setInventory(inv); setPlans(pl)
  }

  const signUp = async (email: string, password: string) => {
    if (!storage) return
    const res = await storage.signUp(email, password)
    if (res.error) throw new Error(res.error)
    if (res.user) { setUser(res.user); await loadAll() }
  }
  const signIn = async (email: string, password: string) => {
    if (!storage) return
    const res = await storage.signIn(email, password)
    if (res.error) throw new Error(res.error)
    if (res.user) { setUser(res.user); await loadAll() }
  }
  const signOut = async () => {
    if (!storage) return
    await storage.signOut()
    setUser(null); resetData()
  }
  const saveProfile = async (p: Partial<Profile>) => {
    if (!storage || !user) return
    const st = storage
    const s = await st.saveProfile({ ...p, user_id: user.id })
    setProfile(s)
  }
  const saveFood = async (f: Partial<Omit<Food, 'id' | 'created_at' | 'user_id'>>) => {
    if (!storage || !user) return
    const st = storage
    await st.saveFood({ ...f, user_id: user.id })
    setFoods(await st.listFoods())
  }
  const deleteFood = async (id: string) => {
    if (!storage) return
    await storage.deleteFood(id)
    setFoods(await storage.listFoods())
  }
  const addLog = async (l: Omit<FoodLog, 'id' | 'created_at' | 'user_id'> & { date?: string }) => {
    if (!storage || !user) return
    const st = storage
    const date = l.date ?? todayISO()
    await st.addLog({ ...l, user_id: user.id, date })
    setLogs(await st.listLogs(date))
    setPlanStale(true)
  }
  const deleteLog = async (id: string) => {
    if (!storage) return
    await storage.deleteLog(id)
    setLogs(await storage.listLogs())
    setPlanStale(true)
  }
  const saveInventoryItem = async (i: Partial<Omit<InventoryItem, 'id' | 'updated_at' | 'user_id'>>) => {
    if (!storage || !user) return
    const st = storage
    await st.saveInventoryItem({ ...i, user_id: user.id })
    setInventory(await st.listInventory())
  }
  const deleteInventoryItem = async (id: string) => {
    if (!storage) return
    await storage.deleteInventoryItem(id)
    setInventory(await storage.listInventory())
    setPlanStale(true)
  }
  const savePlan = async (p: Partial<Omit<MealPlan, 'id' | 'user_id' | 'generated_at'>>) => {
    if (!storage || !user) return
    const st = storage
    await st.savePlan({ ...p, user_id: user.id })
    setPlans(await st.listPlans())
    setPlanStale(false)
  }
  const deletePlan = async (id: string) => {
    if (!storage) return
    await storage.deletePlan(id)
    setPlans(await storage.listPlans())
  }

  const decisions = runAgent({ profile, foods, logs, inventory, plans, today: todayISO() })

  return (
    <AppContext.Provider
      value={{
        storage,
        mode: storage?.mode ?? 'loading',
        user,
        profile,
        foods,
        logs,
        inventory,
        plans,
        decisions: profile ? decisions : [],
        loading,
        planStale,
        signUp,
        signIn,
        signOut,
        saveProfile,
        saveFood,
        deleteFood,
        addLog,
        deleteLog,
        saveInventoryItem,
        deleteInventoryItem,
        savePlan,
        deletePlan,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}