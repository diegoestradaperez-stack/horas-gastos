import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { periodIndexFor, periodRange } from '../utils/periods.js'
import {
  todayStr,
  fmtDur,
  fmtDec,
  fmtTime,
  fmtDateShort,
  fmtMoney,
  netSeconds,
} from '../utils/time.js'
import TimerCard from './TimerCard.jsx'
import WorkdayForm from './WorkdayForm.jsx'

// Carga diferida: jsPDF y SheetJS pesan ~1MB; solo se descargan al generar un reporte
const generatePdf = async (data) => (await import('../report/pdf.js')).generatePdf(data)
const generateXlsx = async (data) => (await import('../report/xlsx.js')).generateXlsx(data)

export default function HomeView({ anchor }) {
  const [offset, setOffset] = useState(0) // 0 = período actual, -1 = anterior…
  const [editing, setEditing] = useState(null) // workday en edición
  const [showForm, setShowForm] = useState(false)

  const currentIdx = periodIndexFor(todayStr(), anchor)
  const idx = currentIdx + offset
  const { start, end } = periodRange(idx, anchor)

  const workdays = useLiveQuery(
    () =>
      db.workdays
        .where('date')
        .between(start, end, true, true)
        .toArray((rows) => rows.sort((a, b) => b.startTs - a.startTs)),
    [start, end]
  )
  const expenses = useLiveQuery(
    () =>
      db.expenses
        .where('date')
        .between(start, end, true, true)
        .toArray((rows) => rows.sort((a, b) => (a.date < b.date ? 1 : -1))),
    [start, end]
  )

  if (!workdays || !expenses) return null

  const totalNet = workdays.reduce((s, w) => s + netSeconds(w), 0)
  const totalBreak = workdays.reduce((s, w) => s + w.breakSeconds, 0)
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0)

  const reportData = { range: { start, end }, workdays: [...workdays].reverse(), expenses: [...expenses].reverse(), totals: { totalNet, totalBreak, totalExpenses } }

  return (
    <div className="stack">
      <TimerCard />

      <div className="period-nav">
        <button className="btn btn-nav" onClick={() => setOffset(offset - 1)} aria-label="Período anterior">
          ‹
        </button>
        <div className="period-title">
          <div className="period-label">{offset === 0 ? 'Período actual' : offset === -1 ? 'Período anterior' : `Hace ${-offset} períodos`}</div>
          <div className="period-range">
            {fmtDateShort(start)} – {fmtDateShort(end)}
          </div>
        </div>
        <button
          className="btn btn-nav"
          onClick={() => setOffset(offset + 1)}
          disabled={offset >= 0}
          aria-label="Período siguiente"
        >
          ›
        </button>
      </div>

      <div className="totals">
        <div className="total-box highlight">
          <div className="total-value">{fmtDur(totalNet)}</div>
          <div className="total-sub">{fmtDec(totalNet)} h</div>
          <div className="total-label">Horas trabajadas</div>
        </div>
        <div className="total-box">
          <div className="total-value">{fmtMoney(totalExpenses)}</div>
          <div className="total-sub">{expenses.length} {expenses.length === 1 ? 'gasto' : 'gastos'}</div>
          <div className="total-label">Gastos</div>
        </div>
        <div className="total-box">
          <div className="total-value">{workdays.length}</div>
          <div className="total-label">Días trabajados</div>
        </div>
        <div className="total-box">
          <div className="total-value">{fmtDur(totalBreak)}</div>
          <div className="total-label">Breaks</div>
        </div>
      </div>

      <div className="report-actions">
        <button
          className="btn btn-secondary"
          disabled={workdays.length === 0 && expenses.length === 0}
          onClick={() => generatePdf(reportData)}
        >
          Reporte PDF
        </button>
        <button
          className="btn btn-secondary"
          disabled={workdays.length === 0 && expenses.length === 0}
          onClick={() => generateXlsx(reportData)}
        >
          Excel
        </button>
      </div>

      <div className="section-header">
        <h2>Horas</h2>
        <button className="btn btn-small" onClick={() => setShowForm(true)}>
          + Añadir horas
        </button>
      </div>

      {workdays.length === 0 && <p className="muted empty">Sin horas en este período.</p>}
      <ul className="list">
        {workdays.map((w) => (
          <li key={w.id}>
            <button className="row" onClick={() => setEditing(w)}>
              <div className="row-main">
                <div className="row-title cap">{fmtDateShort(w.date)}</div>
                <div className="row-sub">
                  {fmtTime(w.startTs)} → {fmtTime(w.endTs)}
                  {w.breakSeconds > 0 && ` · break ${fmtDur(w.breakSeconds)}`}
                  {w.note && ` · ${w.note}`}
                </div>
              </div>
              <div className="row-value">{fmtDur(netSeconds(w))}</div>
            </button>
          </li>
        ))}
      </ul>

      {expenses.length > 0 && (
        <>
          <div className="section-header">
            <h2>Gastos del período</h2>
          </div>
          <ul className="list">
            {expenses.map((e) => (
              <li key={e.id}>
                <div className="row row-static">
                  <div className="row-main">
                    <div className="row-title">{e.description}</div>
                    <div className="row-sub">
                      {fmtDateShort(e.date)}
                      {e.category && ` · ${e.category}`}
                    </div>
                  </div>
                  <div className="row-value">{fmtMoney(e.amount)}</div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {(showForm || editing) && (
        <WorkdayForm
          workday={editing}
          onClose={() => {
            setShowForm(false)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
