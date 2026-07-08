import { useRef, useState } from 'react'
import { db, setSetting } from '../db.js'

async function exportBackup() {
  const [settings, workdays, expenses] = await Promise.all([
    db.settings.toArray(),
    db.workdays.toArray(),
    db.expenses.toArray(),
  ])
  const backup = {
    app: 'horas-gastos',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    workdays,
    expenses,
  }
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `respaldo-horas-gastos-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export default function SettingsView({ anchor }) {
  const [periodStart, setPeriodStart] = useState(anchor)
  const [status, setStatus] = useState('')
  const fileRef = useRef(null)

  async function savePeriodStart() {
    await setSetting('periodStart', periodStart)
    setStatus('Fecha de período guardada.')
  }

  async function importBackup(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    let data
    try {
      data = JSON.parse(await file.text())
    } catch {
      alert('El archivo no es un JSON válido.')
      return
    }
    if (data.app !== 'horas-gastos' || !Array.isArray(data.workdays) || !Array.isArray(data.expenses)) {
      alert('El archivo no parece ser un respaldo de esta app.')
      return
    }
    const ok = window.confirm(
      `Este respaldo tiene ${data.workdays.length} jornadas y ${data.expenses.length} gastos.\n\nImportar REEMPLAZARÁ toda la data actual. ¿Continuar?`
    )
    if (!ok) return
    await db.transaction('rw', db.settings, db.workdays, db.expenses, async () => {
      await Promise.all([db.settings.clear(), db.workdays.clear(), db.expenses.clear()])
      await Promise.all([
        db.settings.bulkPut(data.settings ?? []),
        db.workdays.bulkPut(data.workdays),
        db.expenses.bulkPut(data.expenses),
      ])
    })
    setStatus('Respaldo importado correctamente.')
  }

  return (
    <div className="stack">
      <div className="card">
        <h2>Período de pago</h2>
        <label className="field">
          <span>Fecha de inicio de un período</span>
          <input
            type="date"
            value={periodStart}
            onChange={(e) => setPeriodStart(e.target.value)}
          />
        </label>
        <p className="muted">
          Los períodos de 2 semanas se calculan a partir de esta fecha. Cambiarla
          reorganiza cómo se agrupan las jornadas y gastos (no borra nada).
        </p>
        <button className="btn btn-primary" onClick={savePeriodStart}>
          Guardar fecha
        </button>
      </div>

      <div className="card">
        <h2>Respaldo de data</h2>
        <div className="warning">
          Importante: toda tu data vive <strong>solo en este dispositivo y navegador</strong>. Si
          borras el navegador o pierdes el teléfono, se pierde. Exporta un respaldo
          regularmente y guárdalo en un lugar seguro (correo, nube, etc.).
        </div>
        <div className="backup-actions">
          <button className="btn btn-secondary btn-big" onClick={exportBackup}>
            Exportar respaldo
          </button>
          <button
            className="btn btn-big"
            onClick={() => fileRef.current?.click()}
          >
            Importar respaldo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={importBackup}
          />
        </div>
      </div>

      {status && <p className="status-ok">{status}</p>}

      <p className="muted center">
        National Communications · Horas y Gastos · v1.0 · funciona 100% offline
      </p>
    </div>
  )
}
