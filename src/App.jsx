import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db.js'
import SetupScreen from './components/SetupScreen.jsx'
import HomeView from './components/HomeView.jsx'
import ExpensesView from './components/ExpensesView.jsx'
import SettingsView from './components/SettingsView.jsx'
import { ClockIcon, DollarIcon, GearIcon } from './components/Icons.jsx'

const TABS = [
  { id: 'home', label: 'Inicio', Icon: ClockIcon },
  { id: 'expenses', label: 'Gastos', Icon: DollarIcon },
  { id: 'settings', label: 'Ajustes', Icon: GearIcon },
]

export default function App() {
  const [tab, setTab] = useState('home')
  const periodStart = useLiveQuery(async () => {
    const row = await db.settings.get('periodStart')
    return row ? row.value : null
  })

  // undefined = cargando; null = primera vez (falta configurar)
  if (periodStart === undefined) return null
  if (periodStart === null) return <SetupScreen />

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">National Communications</div>
        <div className="brand-sub">Registro de horas y gastos</div>
      </header>
      <main className="content">
        {tab === 'home' && <HomeView anchor={periodStart} />}
        {tab === 'expenses' && <ExpensesView />}
        {tab === 'settings' && <SettingsView anchor={periodStart} />}
      </main>
      <nav className="tabbar">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`tab ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <span className="tab-icon">
              <Icon />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
