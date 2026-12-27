import { useEffect, useState } from 'react'
import { FormulariumPage } from './pages/FormulariumPage'
import { HomePage } from './pages/HomePage'
import { ImpedancePage } from './pages/ImpedancePage'
import { PowerPage } from './pages/PowerPage'
import { SinePage } from './pages/SinePage'
import { ThreePhasePage } from './pages/ThreePhasePage'
import './App.css'

const ROUTES = [
  { id: 'home', label: 'Overzicht', shortLabel: 'Start' },
  { id: 'sinus', label: 'Sinus', shortLabel: 'Sinus' },
  { id: 'rlc', label: 'RLC', shortLabel: 'RLC' },
  { id: 'vermogen', label: 'Vermogen', shortLabel: 'Vermogen' },
  { id: 'driefasen', label: 'Driefasen', shortLabel: '3-fase' },
  { id: 'formularium', label: 'Formularium', shortLabel: 'Formules' },
] as const

type RouteId = (typeof ROUTES)[number]['id']

function readRoute(): RouteId {
  const hash = window.location.hash.replace('#/', '').replace('#', '')
  return ROUTES.some((route) => route.id === hash) ? (hash as RouteId) : 'home'
}

export default function App() {
  const [route, setRoute] = useState<RouteId>(readRoute)

  useEffect(() => {
    const onHash = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const open = (next: string) => {
    window.location.hash = next === 'home' ? '#/' : `#/${next}`
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => open('home')}>
          <span className="brand-mark" aria-hidden="true" />
          <span>
            <strong>Elektriciteit AC &amp; EMS-rekentool</strong>
            <small>Formularium, rekenstappen en diagrammen</small>
          </span>
        </button>
        <nav className="topnav" aria-label="Hoofdnavigatie">
          {ROUTES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={route === item.id ? 'is-active' : ''}
              onClick={() => open(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {route === 'home' ? <HomePage onOpen={open} /> : null}
        {route === 'sinus' ? <SinePage /> : null}
        {route === 'rlc' ? <ImpedancePage /> : null}
        {route === 'vermogen' ? <PowerPage /> : null}
        {route === 'driefasen' ? <ThreePhasePage /> : null}
        {route === 'formularium' ? <FormulariumPage /> : null}
      </main>
      <nav className="bottomnav" aria-label="Mobiele navigatie">
        {ROUTES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={route === item.id ? 'is-active' : ''}
            onClick={() => open(item.id)}
          >
            {item.shortLabel}
          </button>
        ))}
      </nav>
    </div>
  )
}
