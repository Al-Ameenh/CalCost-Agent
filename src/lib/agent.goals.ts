import type { Profile } from '../types'
import { defaultCalorieGoal, defaultProteinGoal, tdee } from './nutrition'

export function dailyTargets(profile: Profile): { calories: number; protein: number } {
  return {
    calories: profile.daily_calorie_goal ?? defaultCalorieGoal(profile),
    protein: profile.daily_protein_goal ?? defaultProteinGoal(profile),
  }
}

export function maintenanceCalories(profile: Profile): number {
  return tdee(profile)
}