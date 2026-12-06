import type { Food } from '../types'

interface Props {
  foods: Food[]
  onUse: (f: Food) => void
}

export default function FoodsTable({ foods, onUse }: Props) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 mb-6">
      <table className="table">
        <thead>
          <tr>
            <th className="w-40">Food (per unit)</th>
            <th className="w-24">Cat.</th>
            <th className="w-20">Cal</th>
            <th className="w-24">Protein</th>
            <th className="w-20">Cost</th>
            <th className="w-24">Unit</th>
            <th className="w-20"></th>
          </tr>
        </thead>
        <tbody>
          {foods.slice(0, 60).map((f) => (
            <tr key={f.id}>
              <td>{f.name}{f.is_estimate ? ' <span className="text-xs text-slate-400 font-mono ml-1">(est.)</span>' : ''}</td>
              <td><span className="badge badge-est">{f.category}</span></td>
              <td>{f.calories_per_unit}</td>
              <td>{f.protein_per_unit} g</td>
              <td>${f.cost_per_unit.toFixed(2)}</td>
              <td>{f.unit}</td>
              <td>
                <button
                  onClick={() => onUse(f)}
                  className="text-brand text-xs underline decoration-brand/40 hover:decoration-brand"
                >
                  Use
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}