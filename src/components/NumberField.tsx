import { parseLocaleNumber } from '../lib/parse'

type NumberFieldProps = {
  id: string
  label: string
  unit: string
  value: string
  onChange: (value: string) => void
  hint?: string
  optional?: boolean
}

export function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  hint,
  optional = true,
}: NumberFieldProps) {
  const parsed = value.trim() === '' ? null : parseLocaleNumber(value)
  const invalid = value.trim() !== '' && parsed === null

  return (
    <label className="field" htmlFor={id}>
      <span className="field-label">
        {label}
        {optional ? <em>optioneel</em> : null}
      </span>
      <span className={`field-control ${invalid ? 'is-invalid' : ''}`}>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid}
        />
        <span className="field-unit">{unit}</span>
      </span>
      {hint ? <span className="field-hint">{hint}</span> : null}
      {invalid ? <span className="field-error">Voer een geldig getal in, bijvoorbeeld 230 of 0,02.</span> : null}
    </label>
  )
}
