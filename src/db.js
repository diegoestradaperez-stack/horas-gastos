import Dexie from 'dexie'

export const db = new Dexie('horas-gastos')

db.version(1).stores({
  // Jornadas de trabajo: date = 'YYYY-MM-DD' del día de entrada
  workdays: '++id, date',
  // Gastos
  expenses: '++id, date',
  // Configuración clave/valor (periodStart, etc.)
  settings: 'key',
  // Estado del timer en vivo (registro único id=1); sobrevive cierres de la app
  timer: 'id',
})

export async function getSetting(key) {
  const row = await db.settings.get(key)
  return row?.value
}

export async function setSetting(key, value) {
  await db.settings.put({ key, value })
}
