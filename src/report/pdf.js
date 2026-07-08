import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  fmtTime,
  fmtDur,
  fmtDec,
  fmtDateShort,
  fmtDateLong,
  fmtMoney,
  netSeconds,
} from '../utils/time.js'

const ORANGE = [234, 88, 12]

export function generatePdf({ range, workdays, expenses, totals }) {
  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...ORANGE)
  doc.text('National Communications', 14, 20)
  doc.setTextColor(0)
  doc.setFontSize(13)
  doc.text('Reporte Bisemanal de Horas y Gastos', 14, 28)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(90)
  doc.text(`Período: ${fmtDateLong(range.start)} — ${fmtDateLong(range.end)}`, 14, 35)
  doc.setTextColor(0)

  let y = 45

  // Tabla de jornadas
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('Horas trabajadas', 14, y)
  autoTable(doc, {
    startY: y + 3,
    head: [['Fecha', 'Entrada', 'Salida', 'Break', 'Horas netas', 'Decimal']],
    body: workdays.map((w) => [
      fmtDateShort(w.date),
      fmtTime(w.startTs),
      fmtTime(w.endTs),
      fmtDur(w.breakSeconds),
      fmtDur(netSeconds(w)),
      fmtDec(netSeconds(w)),
    ]),
    foot: [[
      'TOTAL', '', '',
      fmtDur(totals.totalBreak),
      fmtDur(totals.totalNet),
      fmtDec(totals.totalNet),
    ]],
    headStyles: { fillColor: ORANGE },
    footStyles: { fillColor: [240, 240, 240], textColor: 20, fontStyle: 'bold' },
    styles: { fontSize: 9 },
    theme: 'striped',
  })
  y = doc.lastAutoTable.finalY + 12

  // Tabla de gastos
  if (y > 250) {
    doc.addPage()
    y = 20
  }
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('Gastos', 14, y)
  autoTable(doc, {
    startY: y + 3,
    head: [['Fecha', 'Descripción', 'Categoría', 'Monto']],
    body: expenses.length
      ? expenses.map((e) => [
          fmtDateShort(e.date),
          e.description,
          e.category || '—',
          fmtMoney(e.amount),
        ])
      : [['—', 'Sin gastos en este período', '—', '—']],
    foot: [['TOTAL', '', '', fmtMoney(totals.totalExpenses)]],
    headStyles: { fillColor: ORANGE },
    footStyles: { fillColor: [240, 240, 240], textColor: 20, fontStyle: 'bold' },
    styles: { fontSize: 9 },
    columnStyles: { 3: { halign: 'right' } },
    theme: 'striped',
  })
  y = doc.lastAutoTable.finalY + 14

  // Resumen final
  if (y > 265) {
    doc.addPage()
    y = 20
  }
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text(
    `Total horas: ${fmtDur(totals.totalNet)} (${fmtDec(totals.totalNet)} h)   ·   Total gastos: ${fmtMoney(totals.totalExpenses)}`,
    14,
    y
  )

  doc.save(`reporte_${range.start}_${range.end}.pdf`)
}
