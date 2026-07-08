import * as XLSX from 'xlsx'
import {
  fmtTime,
  fmtDur,
  fmtDec,
  fmtDateShort,
  netSeconds,
} from '../utils/time.js'

export function generateXlsx({ range, workdays, expenses, totals }) {
  const wb = XLSX.utils.book_new()

  // Hoja de horas
  const hoursRows = [
    ['Fecha', 'Entrada', 'Salida', 'Break', 'Horas netas', 'Horas (decimal)', 'Nota'],
    ...workdays.map((w) => [
      fmtDateShort(w.date),
      fmtTime(w.startTs),
      fmtTime(w.endTs),
      fmtDur(w.breakSeconds),
      fmtDur(netSeconds(w)),
      Number(fmtDec(netSeconds(w))),
      w.note || '',
    ]),
    [],
    ['TOTAL', '', '', fmtDur(totals.totalBreak), fmtDur(totals.totalNet), Number(fmtDec(totals.totalNet)), ''],
  ]
  const wsHours = XLSX.utils.aoa_to_sheet(hoursRows)
  wsHours['!cols'] = [{ wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 24 }]
  XLSX.utils.book_append_sheet(wb, wsHours, 'Horas')

  // Hoja de gastos
  const expenseRows = [
    ['Fecha', 'Descripción', 'Categoría', 'Monto ($)'],
    ...expenses.map((e) => [
      fmtDateShort(e.date),
      e.description,
      e.category || '',
      Number(e.amount),
    ]),
    [],
    ['TOTAL', '', '', Number(totals.totalExpenses.toFixed(2))],
  ]
  const wsExpenses = XLSX.utils.aoa_to_sheet(expenseRows)
  wsExpenses['!cols'] = [{ wch: 12 }, { wch: 32 }, { wch: 14 }, { wch: 12 }]
  XLSX.utils.book_append_sheet(wb, wsExpenses, 'Gastos')

  XLSX.writeFile(wb, `reporte_${range.start}_${range.end}.xlsx`)
}
