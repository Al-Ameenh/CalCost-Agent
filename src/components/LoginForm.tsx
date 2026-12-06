import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { Mail, AlertCircle, ChevronRight } from 'lucide-react'

export function LoginForm({ onSignedIn }: { onSignedIn: () => void }) {
  const { signUp, signIn, mode } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      if (isSignUp) await signUp(email, password)
      else await signIn(email, password)
      onSignedIn()
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="card p-8 mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
              <Mail size={20} strokeWidth={2} />
            </div>
            <span className="font-semibold text-slate-900">CalCost</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-1">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            {isSignUp ? 'Join CalCost to manage your food budget and nutrition.' : 'Sign in to your CalCost account'}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-danger-light text-danger text-sm flex items-start gap-3">
              <AlertCircle size={18} strokeWidth={2} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handle} className="space-y-3">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                autoCapitalize="none"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className={`btn w-full ${sending ? 'opacity-80' : ''}`}
            >
              {sending ? 'Signing in…' : (isSignUp ? 'Create account' : 'Sign in')}
              <ChevronRight size={16} className="ml-2" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => setIsSignUp((v) => !v)}
              className="text-brand font-medium hover:underline"
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>

          <p className="mt-4 text-xs text-slate-400 text-center">
            Mode: <span className="font-mono">{mode}</span> &mdash; no payment required
          </p>
        </div>
      </div>
    </div>
  )
}