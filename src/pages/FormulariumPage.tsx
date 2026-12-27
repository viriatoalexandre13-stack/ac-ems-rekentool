import { useMemo, useState } from 'react'
import { Formula } from '../components/Formula'
import { FORMULA_CATEGORIES, searchFormularium } from '../lib/formularium'

export function FormulariumPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Alle')
  const entries = useMemo(() => searchFormularium(query, category), [query, category])

  return (
    <div className="stack">
      <section className="panel">
        <h1>Doorzoekbaar formularium</h1>
        <p className="lead">
          Alle formules uit het Formularium Elektriciteit AC, gegroepeerd per categorie, met symbolen en eenheden.
        </p>
        <div className="toolbar">
          <label className="search">
            <span>Zoeken</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Bijvoorbeeld impedantie, f0, cos φ of UL"
            />
          </label>
          <label className="search">
            <span>Categorie</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option>Alle</option>
              {FORMULA_CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="muted">{entries.length} formules gevonden</p>
      </section>
      <section className="formula-list">
        {entries.map((entry) => (
          <article key={entry.id} className="panel formula-card">
            <p className="eyebrow">{entry.category}</p>
            <h2>{entry.name}</h2>
            <Formula latex={entry.latex} display />
            <p className="plain-formula">{entry.plain}</p>
            {entry.note ? <p className="muted">{entry.note}</p> : null}
            <table>
              <thead>
                <tr>
                  <th>Symbool</th>
                  <th>Betekenis</th>
                  <th>Eenheid</th>
                </tr>
              </thead>
              <tbody>
                {entry.symbols.map((symbol) => (
                  <tr key={`${entry.id}-${symbol.symbol}`}>
                    <td>{symbol.symbol}</td>
                    <td>{symbol.meaning}</td>
                    <td>{symbol.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        ))}
      </section>
    </div>
  )
}
