import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import {
  Menu, X, Home, Utensils, CreditCard, Box, Activity, User,
  ShieldAlert, LogOut,
} from 'lucide-react'

type Page = 'dashboard' | 'tracker' | 'budget' | 'planner' | 'inventory' | 'agent' | 'profile'

const NAV: { key: Page; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: Home },
  { key: 'tracker', label: 'Food Tracker', icon: Utensils },
  { key: 'budget', label: 'Budget Manager', icon: CreditCard },
  { key: 'planner', label: 'Meal Planner', icon: Box },
  { key: 'inventory', label: 'Inventory', icon: Activity },
  { key: 'agent', label: 'Agent Insights', icon: ShieldAlert },
  { key: 'profile', label: 'Profile', icon: User },
]

export function Layout({
  children,
  page,
  setPage,
}: { children: React.ReactNode; page: Page; setPage: (p: Page) => void }) {
  const { user, signOut, mode } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} role="navigation" aria-label="Main">
        <div className="p-4 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
            <ShieldAlert size={20} strokeWidth={2} />
          </div>
          <span className="font-semibold text-white tracking-tight">CalCost</span>
        </div>
        <nav className="flex-1 px-3 space-y-1" aria-label="Main navigation">
          {NAV.map((n) => (
            <button
              key={n.key}
              onClick={() => { setPage(n.key); setSidebarOpen(false) }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                page === n.key
                  ? 'bg-brand text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <n.icon size={18} />
              {n.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-800">
          <p className="text-xs text-slate-400 mb-3">Mode: {mode}</p>
          <button
            onClick={async () => { await signOut(); setSidebarOpen(false) }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative layout-body">
        <button
          className="md:hidden p-2 mr-4 z-20"
          onClick={() => setSidebarOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900">CalCost</span>
            <span className={`text-xs font-medium rounded-full px-2 py-0.5 ${
              mode === 'local'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-brand-light text-brand-dark'
            }`}>
              {mode === 'local' ? 'Demo mode' : 'Synced'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-slate-600">{user?.email ?? 'Guest'}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  )
}