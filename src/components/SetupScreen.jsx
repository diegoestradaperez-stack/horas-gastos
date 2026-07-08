import { useState } from 'react'
import { setSetting } from '../db.js'
import { todayStr } from '../utils/time.js'

export default function SetupScreen() {
  const [date, setDate] = useState(todayStr())

  async function save(e) {
    e.preventDefault()
    if (!date) return
    await setSetting('periodStart', date)
  }

  return (
    <div className="setup">
      <h1>National Communications</h1>
      <p>
        Registro de horas y gastos, organizado en{' '}
        <strong>períodos de 2 semanas</strong>.
      </p>
      <form onSubmit={save} className="card">
        <label className="field">
          <span>¿Qué día empezó tu período de pago actual?</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>
        <p className="muted">
          A partir de esa fecha se calculan automáticamente todos los períodos.
          Puedes cambiarla luego en Ajustes.
        </p>
        <button type="submit" className="btn btn-primary btn-big">
          Comenzar
        </button>
      </form>
    </div>
  )
}
