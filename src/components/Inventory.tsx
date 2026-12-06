import { useState } from 'react'
import { useApp } from '../contexts/AppContext'
import { Trash2 } from 'lucide-react'

export default function Inventory() {
  const {
    inventory, saveInventoryItem, deleteInventoryItem,
  } = useApp()
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [unit, setUnit] = useState('100g')
  const [editing, setEditing] = useState<string | null>(null)

  const units = ['piece', 'cup', '100g', 'serving', 'kg', 'lb']

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editing) {
      const item = inventory.find((i) => i.id === editing)
      await saveInventoryItem({ id: editing, name: item?.name ?? name, quantity: Number(quantity) || 0, unit })
      setEditing(null)
    } else {
      await saveInventoryItem({ name, quantity: Number(quantity) || 0, unit })
    }
    setName(''); setQuantity('1')
  }

  const adjust = async (id: string, delta: number) => {
    const item = inventory.find((i) => i.id === id)
    if (!item) return
    await saveInventoryItem({ id, name: item.name, quantity: Math.max(0, item.quantity + delta), unit: item.unit })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-900">Food inventory</h2>
        <span className="ml-auto text-xs text-slate-500 font-mono">
          {inventory.filter((i) => i.quantity <= 0).length} out of stock
        </span>
      </div>

      <form onSubmit={save} className="card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end mb-6">
        <div>
          <label className="label">Ingredient</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. eggs" />
        </div>
        <div>
          <label className="label">Quantity</label>
          <input className="input" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
        <div>
          <label className="label">Unit</label>
          <select className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
            {units.map((u) => (<option key={u} value={u}>{u}</option>))}
          </select>
        </div>
        <button type="submit" className="btn w-full">
          {editing ? 'Save changes' : 'Add'}
        </button>
        {editing && (
          <button type="button" onClick={() => setEditing(null)} className="btn-ghost w-full">Cancel</button>
        )}
      </form>

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="table">
          <thead>
            <tr>
              <th className="w-40">Ingredient</th>
              <th className="w-24">Qty</th>
              <th className="w-20">Unit</th>
              <th className="w-32">Status</th>
              <th className="w-20"></th>
              <th className="w-20"></th>
            </tr>
          </thead>
          <tbody>
            {inventory.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-4 text-slate-400 text-sm">No ingredients tracked yet. The planner uses them for free.</td></tr>
            ) : (
              inventory.map((item) => (
                <tr key={item.id} className={item.quantity <= 0 ? 'bg-danger/20' : ''}>
                  <td>
                    {editing === item.id ? (
                      <input className="input" value={name || item.name} onChange={(e) => setName(e.target.value)} autoFocus />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td>
                    {editing === item.id ? (
                      <input className="input" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                    ) : (
                      <div className="flex items-center gap-2">
                        <button onClick={() => adjust(item.id, -1)} className="btn-ghost p-1">−</button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <button onClick={() => adjust(item.id, 1)} className="btn-ghost p-1">+</button>
                      </div>
                    )}
                  </td>
                  <td>{item.unit}</td>
                  <td>
                    <span className={`badge ${item.quantity <= 0 ? 'badge-danger' : item.quantity < 2 ? 'badge-warn' : 'badge-ok'}`}>
                      {item.quantity <= 0 ? 'Out of stock' : item.quantity < 2 ? 'Low' : 'OK'}
                    </span>
                  </td>
                  <td>
                    {editing === item.id ? (
                      <button onClick={save} className="text-brand text-xs underline">Save</button>
                    ) : (
                      <button
                        onClick={() => { setName(item.name); setQuantity(String(item.quantity)); setUnit(item.unit); setEditing(item.id) }}
                        className="text-brand text-xs underline"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                  <td>
                    <button
                      onClick={() => void deleteInventoryItem(item.id)}
                      className="text-slate-400 hover:text-danger"
                    >
                      <Trash2 size={16} strokeWidth={2} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500">
        Tip: cook something? Reduce its quantity here with −. The planner prioritises what you already have ($0 cost in plans).
      </p>
    </div>
  )
}