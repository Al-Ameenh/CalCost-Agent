import { useState, useEffect } from 'react'
import { useApp, AppProvider } from './contexts/AppContext'
import { hasSupabaseConfig } from './lib/storage.supabase'
import { Layout } from './components/Layout'
import { LoginForm } from './components/LoginForm'
import { Dashboard } from './components/Dashboard'
import Profile from './components/Profile'
import FoodTracker from './components/FoodTracker'
import BudgetManager from './components/BudgetManager'
import Inventory from './components/Inventory'
import MealPlanner from './components/MealPlanner'
import AgentCenter from './components/AgentCenter'

type Page = 'dashboard' | 'tracker' | 'budget' | 'planner' | 'inventory' | 'agent' | 'profile'

const PAGES: Record<string, Page> = {
  '': 'dashboard', '/': 'dashboard', dashboard: 'dashboard',
  tracker: 'tracker', budget: 'budget', planner: 'planner',
  inventory: 'inventory', agent: 'agent', profile: 'profile',
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}

function AppContent() {
  const [page, setPage] = useState<Page>('dashboard')
  const { user, loading } = useApp()

  useEffect(() => {
    const onHashChange = () => {
      const key = location.hash.replace(/^#\/?/, '').toLowerCase()
      setPage(PAGES[key] ?? 'dashboard')
    }
    onHashChange()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const PageComponent = () => {
    switch (page) {
      case 'tracker': return <FoodTracker />
      case 'budget': return <BudgetManager />
      case 'planner': return <MealPlanner />
      case 'inventory': return <Inventory />
      case 'agent': return <AgentCenter />
      case 'profile': return <Profile />
      default: return <Dashboard />
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <span className="text-sm text-slate-500">Loading CalCost…</span>
      </div>
    )
  }

  return (
    <>
      {!user ? (
        <div className="flex h-screen items-center justify-center bg-slate-50">
          <LoginForm onSignedIn={() => setPage('dashboard')} />
        </div>
      ) : (
        <div className="flex h-screen flex-col bg-slate-50">
          {!hasSupabaseConfig() && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-800 flex items-center justify-between">
              <span>Demo mode — data is saved in your browser (localStorage). Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to sync with Supabase.</span>
            </div>
          )}
          <Layout page={page} setPage={setPage}>
            <PageComponent />
          </Layout>
        </div>
      )}
    </>
  )
}