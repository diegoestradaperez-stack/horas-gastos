import { useEffect, useReducer } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db.js'
import { fmtClock, fmtDur, fmtTime, toDateStr } from '../utils/time.js'

// Segundos de break acumulados (los abiertos cuentan hasta `now`)
function breakSeconds(timer, now) {
  return timer.breaks.reduce((sum, b) => sum + ((b.end ?? now) - b.start), 0) / 1000
}

export default function TimerCard() {
  // null = sin timer activo; undefined = query aún cargando
  const timer = useLiveQuery(async () => (await db.timer.get(1)) ?? null)
  const [, tick] = useReducer((x) => x + 1, 0)

  const running = timer && timer.status !== 'idle'

  // Solo refresca la UI; el tiempo real se calcula desde timestamps guardados,
  // así el timer sobrevive aunque la app se cierre o la pantalla se apague.
  useEffect(() => {
    if (!running) return
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [running])

  if (timer === undefined) return null

  async function start() {
    await db.timer.put({ id: 1, status: 'working', startTs: Date.now(), breaks: [] })
  }

  async function startBreak() {
    await db.timer.update(1, {
      status: 'break',
      breaks: [...timer.breaks, { start: Date.now(), end: null }],
    })
  }

  async function endBreak() {
    const breaks = timer.breaks.map((b, i) =>
      i === timer.breaks.length - 1 && b.end === null ? { ...b, end: Date.now() } : b
    )
    await db.timer.update(1, { status: 'working', breaks })
  }

  async function finish() {
    if (!window.confirm('¿Terminar la jornada y guardarla?')) return
    const now = Date.now()
    // Si termina durante un break, el break se cierra al momento de terminar
    const breaks = timer.breaks.map((b) => (b.end === null ? { ...b, end: now } : b))
    const totalBreak = Math.round(
      breaks.reduce((sum, b) => sum + (b.end - b.start), 0) / 1000
    )
    await db.workdays.add({
      date: toDateStr(new Date(timer.startTs)),
      startTs: timer.startTs,
      endTs: now,
      breakSeconds: totalBreak,
      note: '',
      source: 'timer',
    })
    await db.timer.delete(1)
  }

  if (!running) {
    return (
      <div className="card timer-card">
        <button className="btn btn-primary btn-giant" onClick={start}>
          Start
        </button>
        <p className="muted timer-hint">Toca para empezar a medir tu tiempo</p>
      </div>
    )
  }

  const now = Date.now()
  const breakSecs = breakSeconds(timer, now)
  const netSecs = (now - timer.startTs) / 1000 - breakSecs
  const onBreak = timer.status === 'break'

  return (
    <div className={`card timer-card ${onBreak ? 'on-break' : 'working'}`}>
      <div className="timer-status">
        <span className={`status-dot ${onBreak ? 'dot-break' : 'dot-work'}`} />
        {onBreak ? 'En break' : 'Trabajando'}
        <span className="muted"> · desde las {fmtTime(timer.startTs)}</span>
      </div>
      <div className="timer-clock">{fmtClock(netSecs)}</div>
      {breakSecs > 0 && (
        <div className="muted timer-break">Break acumulado: {fmtDur(breakSecs)}</div>
      )}
      <div className="timer-actions">
        {onBreak ? (
          <button className="btn btn-warn btn-big" onClick={endBreak}>
            Reanudar
          </button>
        ) : (
          <button className="btn btn-warn btn-big" onClick={startBreak}>
            Break
          </button>
        )}
        <button className="btn btn-danger btn-big" onClick={finish}>
          Terminar
        </button>
      </div>
    </div>
  )
}
