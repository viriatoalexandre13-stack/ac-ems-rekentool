import type { CalcStep } from '../lib/types'

type ResultItem = {
  label: string
  value: string
}

type ResultPanelProps = {
  title: string
  items: ResultItem[]
  steps: CalcStep[]
  errors?: string[]
}

export function ResultPanel({ title, items, steps, errors }: ResultPanelProps) {
  if (errors && errors.length > 0) {
    return (
      <section className="panel result-panel">
        <h2>{title}</h2>
        <ul className="error-list">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section className="panel result-panel">
      <h2>{title}</h2>
      {items.length > 0 ? (
        <dl className="result-grid">
          {items.map((item) => (
            <div key={item.label} className="result-card">
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="muted">Vul waarden in om de berekening live te zien.</p>
      )}
      {steps.length > 0 ? (
        <ol className="steps">
          {steps.map((step) => (
            <li key={`${step.title}-${step.formula}`}>
              <strong>{step.title}</strong>
              <code>{step.formula}</code>
              <span>{step.substitution}</span>
              <em>{step.result}</em>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  )
}
