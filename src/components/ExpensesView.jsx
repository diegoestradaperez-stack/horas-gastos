import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { todayStr, fmtDateShort, fmtMoney } from '../utils/time.js'

const CATEGORIES = ['', 'Gasolina', 'Comida', 'Materiales', 'Otro']

function ExpenseForm({ expense, onClose }) {
  const [date, setDate] = useState(expense ? expense.date : todayStr())
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
  const [description, setDescription] = useState(expense?.description ?? '')
  const [category, setCategory] = useState(expense?.category ?? '')

  async function save(e) {
    e.preventDefault()
    const value = Number(amount)
    if (!value || value <= 0) {
      alert('Ingresa un monto válido.')
      return
    }
    const data = {
      date,
      amount: Math.round(value * 100) / 100,
      description: description.trim() || 'Gasto',
      category,
    }
    if (expense) await db.expenses.update(expense.id, data)
    else await db.expenses.add(data)
    onClose()
  }

  async function remove() {
    if (!window.confirm('¿Borrar este gasto? Esta acción no se puede deshacer.')) return
    await db.expenses.delete(expense.id)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{expense ? 'Editar gasto' : 'Añadir gasto'}</h2>
        <form onSubmit={save}>
          <label className="field">
            <span>Fecha</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label className="field">
            <span>Monto ($)</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Descripción</span>
            <input
              type="text"
              value={description}
              placeholder="Ej. gasolina para el viaje"
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Categoría (opcional)</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c || 'Sin categoría'}
                </option>
              ))}
            </select>
          </label>
          <div className="modal-actions">
            {expense && (
              <button type="button" className="btn btn-danger" onClick={remove}>
                Borrar
              </button>
            )}
            <button type="button" className="btn" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ExpensesView() {
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const expenses = useLiveQuery(() =>
    db.expenses.toArray((rows) =>
      rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id))
    )
  )

  if (!expenses) return null

  return (
    <div className="stack">
      <button className="btn btn-primary btn-big" onClick={() => setShowForm(true)}>
        + Añadir gasto
      </button>

      {expenses.length === 0 && (
        <p className="muted empty">Todavía no hay gastos registrados.</p>
      )}
      <ul className="list">
        {expenses.map((e) => (
          <li key={e.id}>
            <button className="row" onClick={() => setEditing(e)}>
              <div className="row-main">
                <div className="row-title">{e.description}</div>
                <div className="row-sub">
                  {fmtDateShort(e.date)}
                  {e.category && ` · ${e.category}`}
                </div>
              </div>
              <div className="row-value">{fmtMoney(e.amount)}</div>
            </button>
          </li>
        ))}
      </ul>

      {(showForm || editing) && (
        <ExpenseForm
          expense={editing}
          onClose={() => {
            setShowForm(false)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
