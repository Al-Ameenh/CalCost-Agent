import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { ACTIVITY_MULTIPLIERS, defaultProteinGoal } from '../lib/nutrition'
import { maintenanceCalories } from '../lib/agent'
import type { ActivityLevel, Gender } from '../types'

const LEVELS: [string, string][] = [
  ['sedentary', 'Sedentary'], ['light', 'Light (1-3 days/wk)'],
  ['moderate', 'Moderate (3-5 days/wk)'], ['active', 'Active (6-7 days/wk)'],
  ['very_active', 'Very active'],
]

export default function Profile() {
  const { profile, saveProfile } = useApp()
  const [form, setForm] = useState({
    age: profile?.age ?? '', weight: profile?.weight ?? '', height: profile?.height ?? '',
    gender: profile?.gender ?? 'other', activity_level: profile?.activity_level ?? 'moderate',
    daily_calorie_goal: profile?.daily_calorie_goal ?? '',
    daily_protein_goal: profile?.daily_protein_goal ?? '',
    daily_budget: profile?.daily_budget ?? '', monthly_budget: profile?.monthly_budget ?? '',
  })
  const [message, setMessage] = useState('')

  const tdee = profile ? maintenanceCalories(profile) : 0
  const estimated = {
    bmr: profile ? tdee / (ACTIVITY_MULTIPLIERS[profile.activity_level] as number) : 0,
    protein: profile ? defaultProteinGoal(profile) : 0,
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await saveProfile({
        age: Number(form.age) || undefined, weight: Number(form.weight) || undefined,
        height: Number(form.height) || undefined, gender: form.gender,
        activity_level: form.activity_level,
        daily_calorie_goal: form.daily_calorie_goal ? Number(form.daily_calorie_goal) : null,
        daily_protein_goal: form.daily_protein_goal ? Number(form.daily_protein_goal) : null,
        daily_budget: Number(form.daily_budget) || undefined,
        monthly_budget: Number(form.monthly_budget) || undefined,
      })
      setMessage('Profile saved — targets and budgets updated.')
      setTimeout(() => setMessage(''), 3000)
    } catch (err: any) {
      setMessage(err?.message ?? 'Save failed')
    }
  }

  const input = (label: string, key: keyof typeof form, type = 'text') => (
    <div className="col-span-1 md:col-span-2">
      <label className="label">{label}</label>
      <input className="input" type={type} value={String(form[key])} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  )

  return (
    <div className="max-w-2xl">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Profile</h2>

      <div className="card p-6">
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {input('Age (years)', 'age', 'number')}
          {input('Weight (kg)', 'weight', 'number')}
          {input('Height (cm)', 'height', 'number')}
          <div className="col-span-1 md:col-span-2">
            <label className="label">Gender</label>
            <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other / prefer not to say</option>
            </select>
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="label">Activity level</label>
            <select className="input" value={form.activity_level} onChange={(e) => setForm({ ...form, activity_level: e.target.value as ActivityLevel })}>
              {LEVELS.map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
            </select>
          </div>
          {input('Daily calorie goal (kcal, empty = estimated)', 'daily_calorie_goal', 'number')}
          {input('Daily protein goal (g, empty = estimated)', 'daily_protein_goal', 'number')}
          {input('Daily food budget ($)', 'daily_budget', 'number')}
          {input('Monthly food budget ($)', 'monthly_budget', 'number')}
          <div className="md:col-span-2"><button type="submit" className="btn">Save profile</button></div>
        </form>
      </div>

      {profile && (
        <div className="card p-6 mt-4">
          <h3 className="font-semibold text-slate-900 mb-3">Estimated targets (Mifflin-St Jeor; all figures are estimates)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">BMR (resting)</p>
              <p className="font-bold text-slate-900">{Math.round(estimated.bmr)} kcal/day</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">TDEE (maintenance)</p>
              <p className="font-bold text-slate-900">{Math.round(tdee)} kcal/day</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">Suggested protein</p>
              <p className="font-bold text-slate-900">{estimated.protein} g/day</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Empty calorie/protein goals fall back to your TDEE and ~1.6 g protein per kg body weight.
          </p>
        </div>
      )}

      {message && (
        <div className={`mt-4 p-3 rounded-lg text-sm ${
          message.includes('failed') ? 'bg-danger-light text-danger' : 'bg-brand-light text-brand-dark'
        }`}>{message}</div>
      )}
    </div>
  )
}