export const DAY_MS = 86400000

// 'YYYY-MM-DD' -> Date en hora local (evita el desfase UTC de new Date(str))
export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayStr() {
  return toDateStr(new Date())
}

export function addDays(dateStr, days) {
  const d = parseDate(dateStr)
  d.setDate(d.getDate() + days)
  return toDateStr(d)
}

// Timestamp -> '8:05 AM'
export function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString('es-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

// Timestamp -> 'HH:MM' para inputs type="time"
export function toTimeInput(ts) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// Segundos -> '8h 30m'
export function fmtDur(seconds) {
  const s = Math.max(0, Math.round(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${h}h ${m}m`
}

// Segundos -> '8.50' (horas decimales)
export function fmtDec(seconds) {
  return (Math.max(0, seconds) / 3600).toFixed(2)
}

// Segundos -> 'HH:MM:SS' para el cronómetro en vivo
export function fmtClock(seconds) {
  const s = Math.max(0, Math.floor(seconds))
  const h = String(Math.floor(s / 3600)).padStart(2, '0')
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const sec = String(s % 60).padStart(2, '0')
  return `${h}:${m}:${sec}`
}

// 'YYYY-MM-DD' -> 'lun 6 jul'
export function fmtDateShort(dateStr) {
  return parseDate(dateStr).toLocaleDateString('es', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

// 'YYYY-MM-DD' -> '6 de julio de 2026'
export function fmtDateLong(dateStr) {
  return parseDate(dateStr).toLocaleDateString('es', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function fmtMoney(amount) {
  return `$${Number(amount).toFixed(2)}`
}

// Horas netas de una jornada guardada, en segundos
export function netSeconds(workday) {
  return (workday.endTs - workday.startTs) / 1000 - workday.breakSeconds
}
