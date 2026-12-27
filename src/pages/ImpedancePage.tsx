import { useMemo, useState } from 'react'
import { NumberField } from '../components/NumberField'
import { hasInvalidNumber, readNumber } from '../lib/parse'
import { ResultPanel } from '../components/ResultPanel'
import { ImpedanceTriangle } from '../components/diagrams/ImpedanceTriangle'
import { PhasorDiagram } from '../components/diagrams/PhasorDiagram'
import { computeRlc, type RlcTopology } from '../lib/calc/impedance'
import { formatAngle, formatQuantity } from '../lib/format'

export function ImpedancePage() {
  const [topology, setTopology] = useState<RlcTopology>('series')
  const [frequency, setFrequency] = useState('50')
  const [resistance, setResistance] = useState('10')
  const [inductance, setInductance] = useState('0,1')
  const [capacitance, setCapacitance] = useState('0,00005')
  const [voltage, setVoltage] = useState('230')

  const fields = [frequency, resistance, inductance, capacitance, voltage]
  const invalid = hasInvalidNumber(fields)
  const result = useMemo(() => {
    if (invalid) return null
    const f = readNumber(frequency)
    if (f === undefined) return null
    return computeRlc({
      topology,
      frequency: f,
      resistance: readNumber(resistance),
      inductance: readNumber(inductance),
      capacitance: readNumber(capacitance),
      voltage: readNumber(voltage),
    })
  }, [topology, frequency, resistance, inductance, capacitance, voltage, invalid])

  const values = result?.ok ? result.values : undefined
  const reactance = values
    ? topology === 'series'
      ? values.inductiveReactance - values.capacitiveReactance
      : values.impedance * Math.sin((values.phaseDeg * Math.PI) / 180)
    : 0

  return (
    <div className="calc-layout">
      <section className="panel">
        <h1>Reactantie, impedantie &amp; RLC-kringen</h1>
        <p className="lead">Kies serie of parallel. Laat L of C leeg als dat element ontbreekt.</p>
        <div className="segmented" role="tablist" aria-label="Schakeling">
          <button type="button" className={topology === 'series' ? 'is-active' : ''} onClick={() => setTopology('series')}>
            Serie
          </button>
          <button type="button" className={topology === 'parallel' ? 'is-active' : ''} onClick={() => setTopology('parallel')}>
            Parallel
          </button>
        </div>
        <div className="form-grid">
          <NumberField id="rlc-f" label="Frequentie f" unit="Hz" value={frequency} onChange={setFrequency} optional={false} />
          <NumberField id="rlc-r" label="Weerstand R" unit="Ω" value={resistance} onChange={setResistance} />
          <NumberField id="rlc-l" label="Zelfinductie L" unit="H" value={inductance} onChange={setInductance} />
          <NumberField id="rlc-c" label="Capaciteit C" unit="F" value={capacitance} onChange={setCapacitance} hint="50 µF = 0,00005 F" />
          <NumberField id="rlc-u" label="Spanning U" unit="V" value={voltage} onChange={setVoltage} />
        </div>
        {values ? (
          <div className="diagram-grid">
            <ImpedanceTriangle
              resistance={values.resistance}
              reactance={reactance}
              impedance={values.impedance}
              phaseDeg={values.phaseDeg}
            />
            <PhasorDiagram phaseDeg={values.phaseDeg} />
          </div>
        ) : null}
      </section>
      <ResultPanel
        title="Resultaat"
        errors={invalid ? ['Verbeter de ongeldige invoer.'] : result && !result.ok ? result.errors : undefined}
        items={
          values
            ? [
                { label: 'XL', value: values.inductance > 0 ? formatQuantity(values.inductiveReactance, 'Ω') : '—' },
                { label: 'XC', value: values.capacitance > 0 ? formatQuantity(values.capacitiveReactance, 'Ω') : '—' },
                { label: 'Impedantie Z', value: formatQuantity(values.impedance, 'Ω') },
                { label: 'Fasehoek φ', value: formatAngle(values.phaseDeg) },
                { label: 'Karakter', value: values.nature },
                values.resonanceHz !== undefined ? { label: 'Resonantie f0', value: formatQuantity(values.resonanceHz, 'Hz') } : null,
                values.current !== undefined ? { label: 'Stroom I', value: formatQuantity(values.current, 'A') } : null,
                values.resistorVoltage !== undefined ? { label: 'UR', value: formatQuantity(values.resistorVoltage, 'V') } : null,
                values.inductorVoltage !== undefined ? { label: 'UL', value: formatQuantity(values.inductorVoltage, 'V') } : null,
                values.capacitorVoltage !== undefined ? { label: 'UC', value: formatQuantity(values.capacitorVoltage, 'V') } : null,
                values.resistorCurrent !== undefined ? { label: 'IR', value: formatQuantity(values.resistorCurrent, 'A') } : null,
                values.inductorCurrent !== undefined ? { label: 'IL', value: formatQuantity(values.inductorCurrent, 'A') } : null,
                values.capacitorCurrent !== undefined ? { label: 'IC', value: formatQuantity(values.capacitorCurrent, 'A') } : null,
              ].filter((item): item is { label: string; value: string } => item !== null)
            : []
        }
        steps={result?.ok ? result.steps : []}
      />
    </div>
  )
}
