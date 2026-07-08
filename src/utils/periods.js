import { parseDate, toDateStr, addDays, DAY_MS } from './time.js'

// Índice del período bisemanal al que pertenece una fecha, relativo al ancla.
// Funciona también para fechas anteriores al ancla (índices negativos).
export function periodIndexFor(dateStr, anchorStr) {
  const diffDays = Math.round((parseDate(dateStr) - parseDate(anchorStr)) / DAY_MS)
  return Math.floor(diffDays / 14)
}

// Rango [start, end] (inclusive) del período con índice idx
export function periodRange(idx, anchorStr) {
  const start = addDays(anchorStr, idx * 14)
  const end = addDays(start, 13)
  return { start, end }
}
