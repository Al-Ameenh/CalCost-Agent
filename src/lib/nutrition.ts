import type { ActivityLevel, Profile } from '../types'

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

// Mifflin-St Jeor equation. All figures are estimates; label them as such in the UI.
export function bmr(profile: Pick<Profile, 'age' | 'weight' | 'height' | 'gender'>): number {
  const base = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age
  if (profile.gender === 'male') return base + 5
  if (profile.gender === 'female') return base - 161
  return base - 78 // midpoint for 'other'
}

export function tdee(profile: Profile): number {
  return bmr(profile) * ACTIVITY_MULTIPLIERS[profile.activity_level]
}

// General adult guideline: ~1.6 g of protein per kg of body weight.
export function defaultProteinGoal(profile: Profile): number {
  return Math.max(1, Math.round(profile.weight * 1.6))
}

export function defaultCalorieGoal(profile: Profile): number {
  return Math.max(1000, Math.round(tdee(profile)))
}