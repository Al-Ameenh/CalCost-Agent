import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import FoodsTable from './FoodsTable'

export default function FoodTracker() {
  const {
    profile, foods, logs, addLog, deleteLog,
  } = useApp()
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [foodName, setFoodName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [custom, setCustom] = useState(false)
  const [cal, setCal] = useState('')
  const [pro, setPro] = useState('')
  const [cost, setCost] = useState('')

  const dayLogs = logs.filter((l) => l.date === date)
  const totCal = dayLogs.reduce((a, l) => a + l.calories, 0)
  const totPro = dayLogs.reduce((a, l) => a + l.protein, 0)
  const totCost = dayLogs.reduce((a, l) => a + l.cost, 0)
  const targets = profile
    ? { calories: profile.daily_calorie_goal ?? 2000, protein: profile.daily_protein_goal ?? 100 }
    : { calories: 2000, protein: 100 }

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    const food = custom
      ? { id: '', name: foodName, calories_per_unit: Number(cal) || 0, protein_per_unit: Number(pro) || 0, cost_per_unit: Number(cost) || 0 }
      : foods.find((f) => f.name.toLowerCase() === foodName.toLowerCase())
    if (!food) return
    const qty = Number(quantity) || 1
    await addLog({
      food_id: food.id, name: food.name, quantity: qty,
      calories: food.calories_per_unit * qty, protein: food.protein_per_unit * qty,
      cost: food.cost_per_unit * qty, date,
    })
    setFoodName(''); setQuantity('1'); setCustom(false); setCal(''); setPro(''); setCost('')
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-900">Food tracker</h2>
        <label className="label flex items-center gap-2">
          Date <input className="input ml-2 w-32" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="p-3 rounded-lg bg-slate-50">
          <p className="text-xs text-slate-500">Calories</p>
          <p className="font-bold text-slate-900">{Math.round(totCal)} / {targets.calories}</p>
        </div>
        <div className="p-3 rounded-lg bg-slate-50">
          <p className="text-xs text-slate-500">Protein</p>
          <p className="font-bold text-slate-900">{totPro.toFixed(1)} g / {targets.protein}</p>
        </div>
        <div className="p-3 rounded-lg bg-slate-50">
          <p className="text-xs text-slate-500">Cost</p>
          <p className="font-bold text-slate-900">${totCost.toFixed(2)}</p>
        </div>
      </div>

      <form onSubmit={add} className="card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end mb-6">
        <div className="sm:col-span-2">
          <label className="label">Food</label>
          <input className="input" value={foodName} onChange={(e) => setFoodName(e.target.value)} placeholder="Pick from list or type custom name" />
        </div>
        <div>
          <label className="label">Qty</label>
          <input className="input" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
        {custom ? (
          <>
            <div>
              <label className="label">Calories/unit</label>
              <input className="input" type="number" value={cal} onChange={(e) => setCal(e.target.value)} />
            </div>
            <div>
              <label className="label">Protein g/unit</label>
              <input className="input" type="number" value={pro} onChange={(e) => setPro(e.target.value)} />
            </div>
            <div>
              <label className="label">Cost $/unit</label>
              <input className="input" type="number" value={cost} onChange={(e) => setCost(e.target.value)} />
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setCustom((v) => !v)}
            className="btn-ghost w-full"
          >
            {custom ? 'Choose from list' : 'Enter custom food'}
          </button>
        )}
        <button type="submit" className="btn w-full">Add entry</button>
      </form>

      <FoodsTable foods={foods} onUse={(f) => { setFoodName(f.name); setCustom(false) }} />
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="table">
          <thead>
            <tr>
              <th className="w-40">Entry</th>
              <th className="w-20">Qty</th>
              <th className="w-20">Cal</th>
              <th className="w-24">Protein</th>
              <th className="w-20">Cost</th>
              <th className="w-16"></th>
            </tr>
          </thead>
          <tbody>
            {dayLogs.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-4 text-slate-400 text-sm">No entries for {date}.</td></tr>
            ) : (
              dayLogs.map((l) => (
                <tr key={l.id}>
                  <td>{l.name}</td>
                  <td>{l.quantity}</td>
                  <td>{Math.round(l.calories)}</td>
                  <td>{l.protein.toFixed(1)} g</td>
                  <td>${l.cost.toFixed(2)}</td>
                  <td>
                    <button onClick={() => void deleteLog?.(l.id)} className="text-slate-400 hover:text-danger">
                      <span className="text-[12px]">🗑️</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}