import { useState } from 'react'
import { db } from '../db.js'
import { parseDate, todayStr, toDateStr, toTimeInput } from '../utils/time.js'

function tsFrom(dateStr, timeStr) {
  const [h, m] = timeStr.split(':').map(Number)
  const d = parseDate(dateStr)
  d.setHours(h, m, 0, 0)
  return d.getTime()
}

// Alta/edición manual de una jornada. `workday` null = nueva.
export default function WorkdayForm({ workday, onClose }) {
  const [date, setDate] = useState(workday ? workday.date : todayStr())
  const [start, setStart] = useState(workday ? toTimeInput(workday.startTs) : '08:00')
  const [end, setEnd] = useState(workday ? toTimeInput(workday.endTs) : '17:00')
  const [breakMin, setBreakMin] = useState(
    workday ? String(Math.round(workday.breakSeconds / 60)) : '30'
  )
  const [note, setNote] = useState(workday?.note ?? '')

  async function save(e) {
    e.preventDefault()
    const startTs = tsFrom(date, start)
    let endTs = tsFrom(date, end)
    // Salida menor o igual a la entrada => la jornada terminó al día siguiente
    if (endTs <= startTs) endTs += 86400000
    const breakSeconds = Math.max(0, Number(breakMin) || 0) * 60
    if (endTs - startTs <= breakSeconds * 1000) {
      alert('El break no puede ser mayor o igual que la jornada completa.')
      return
    }
    const data = {
      date: toDateStr(parseDate(date)),
      startTs,
      endTs,
      breakSeconds,
      note: note.trim(),
      source: workday?.source ?? 'manual',
    }
    if (workday) await db.workdays.update(workday.id, data)
    else await db.workdays.add(data)
    onClose()
  }

  async function remove() {
    if (!window.confirm('¿Borrar esta jornada? Esta acción no se puede deshacer.')) return
    await db.workdays.delete(workday.id)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{workday ? 'Editar horas' : 'Añadir horas'}</h2>
        <form onSubmit={save}>
          <label className="field">
            <span>Fecha</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Entrada</span>
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} required />
            </label>
            <label className="field">
              <span>Salida</span>
              <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} required />
            </label>
          </div>
          <label className="field">
            <span>Break (minutos)</span>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={breakMin}
              onChange={(e) => setBreakMin(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Nota (opcional)</span>
            <input
              type="text"
              value={note}
              placeholder="Ej. proyecto, lugar…"
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <div className="modal-actions">
            {workday && (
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
