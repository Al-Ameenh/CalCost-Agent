import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { Plus, Trash2 } from 'lucide-react'

export default function QuickLog() {
  const {
    foods, addLog, deleteLog, logs,
  } = useApp()
  const today = new Date().toISOString().slice(0, 10)
  const [foodName, setFoodName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [custom, setCustom] = useState(false)
  const [cal, setCal] = useState('')
  const [pro, setPro] = useState('')
  const [cost, setCost] = useState('')

  const todayLogs = logs.filter((l) => l.date === today)

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const food = custom
      ? {
          id: '',
          name: foodName,
          calories_per_unit: Number(cal) || 0,
          protein_per_unit: Number(pro) || 0,
          cost_per_unit: Number(cost) || 0,
          unit: 'serving',
        }
      : foods.find((f) => f.name.toLowerCase() === foodName.toLowerCase())
    if (!food) return
    const qty = Number(quantity) || 1
    await addLog({
      food_id: food.id,
      name: food.name,
      quantity: qty,
      calories: food.calories_per_unit * qty,
      protein: food.protein_per_unit * qty,
      cost: food.cost_per_unit * qty,
      date: today,
    })
    setFoodName('')
    setQuantity('1')
    setCustom(false)
    setCal('')
    setPro('')
    setCost('')
  }

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Plus size={18} strokeWidth={2} />
        <h3 className="font-semibold text-slate-900">Quick log today</h3>
      </div>
      <form onSubmit={handleQuickAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="sm:col-span-2">
          <label className="label">Food</label>
          <input
            className="input"
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
            placeholder="e.g. chicken breast, or custom name"
          />
        </div>
        <div>
          <label className="label">Qty</label>
          <input className="input" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
        {custom ? (
          <>
            <div>
              <label className="label">Calories</label>
              <input className="input" type="number" value={cal} onChange={(e) => setCal(e.target.value)} />
            </div>
            <div>
              <label className="label">Protein (g)</label>
              <input className="input" type="number" value={pro} onChange={(e) => setPro(e.target.value)} />
            </div>
            <div>
              <label className="label">Cost ($)</label>
              <input className="input" type="number" value={cost} onChange={(e) => setCost(e.target.value)} />
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setCustom((v) => !v)}
            className="btn-ghost w-full"
          >
            {custom ? 'Pick from list' : 'Enter custom food'}
          </button>
        )}
        <button type="submit" className="btn w-full">
          Log it
        </button>
      </form>

      {todayLogs.length > 0 && (
        <div className="mt-5 border-t pt-4">
          <h4 className="text-sm font-semibold text-slate-900 mb-2">Today's entries</h4>
          <table className="table">
            <thead>
              <tr>
                <th>Food</th>
                <th className="w-20">Qty</th>
                <th className="w-20">Cal</th>
                <th className="w-24">Protein</th>
                <th className="w-20">Cost</th>
                <th className="w-16"></th>
              </tr>
            </thead>
            <tbody>
              {todayLogs.map((l) => (
                <tr key={l.id}>
                  <td>{l.name}</td>
                  <td>{l.quantity}</td>
                  <td>{Math.round(l.calories)}</td>
                  <td>{l.protein.toFixed(1)} g</td>
                  <td>${l.cost.toFixed(2)}</td>
                  <td>
                    <button
                      onClick={() => void deleteLog?.(l.id)}
                      className="text-slate-400 hover:text-danger"
                    >
                      <Trash2 size={16} strokeWidth={2} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}