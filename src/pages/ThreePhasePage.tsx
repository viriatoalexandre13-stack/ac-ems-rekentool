import { useMemo, useState } from 'react'
import { NumberField } from '../components/NumberField'
import { hasInvalidNumber, readNumber } from '../lib/parse'
import { ResultPanel } from '../components/ResultPanel'
import { computeThreePhase, type Connection } from '../lib/calc/threePhase'
import { formatAngle, formatNumber, formatQuantity } from '../lib/format'

export function ThreePhasePage() {
  const [connection, setConnection] = useState<Connection>('star')
  const [lineVoltage, setLineVoltage] = useState('400')
  const [phaseVoltage, setPhaseVoltage] = useState('')
  const [lineCurrent, setLineCurrent] = useState('16')
  const [phaseCurrent, setPhaseCurrent] = useState('')
  const [phase, setPhase] = useState('25')

  const invalid = hasInvalidNumber([lineVoltage, phaseVoltage, lineCurrent, phaseCurrent, phase])
  const result = useMemo(() => {
    if (invalid) return null
    return computeThreePhase({
      connection,
      lineVoltage: readNumber(lineVoltage),
      phaseVoltage: readNumber(phaseVoltage),
      lineCurrent: readNumber(lineCurrent),
      phaseCurrent: readNumber(phaseCurrent),
      phaseDeg: readNumber(phase) ?? 0,
      balanced: true,
    })
  }, [connection, lineVoltage, phaseVoltage, lineCurrent, phaseCurrent, phase, invalid])

  const values = result?.ok ? result.values : undefined

  return (
    <div className="calc-layout">
      <section className="panel">
        <h1>Driefasennetten</h1>
        <p className="lead">Ster Y of driehoek Δ bij gelijkmatige belasting. Vul lijn- of fasegrootheden in.</p>
        <div className="segmented">
          <button type="button" className={connection === 'star' ? 'is-active' : ''} onClick={() => setConnection('star')}>
            Ster Y
          </button>
          <button type="button" className={connection === 'delta' ? 'is-active' : ''} onClick={() => setConnection('delta')}>
            Driehoek Δ
          </button>
        </div>
        <div className="form-grid">
          <NumberField id="ul" label="Lijnspanning UL" unit="V" value={lineVoltage} onChange={setLineVoltage} />
          <NumberField id="uf" label="Fasespanning Uf" unit="V" value={phaseVoltage} onChange={setPhaseVoltage} />
          <NumberField id="il" label="Lijnstroom IL" unit="A" value={lineCurrent} onChange={setLineCurrent} />
          <NumberField id="if" label="Fasestroom If" unit="A" value={phaseCurrent} onChange={setPhaseCurrent} />
          <NumberField id="phi3" label="Fasehoek φ" unit="°" value={phase} onChange={setPhase} />
        </div>
      </section>
      <ResultPanel
        title="Resultaat"
        errors={invalid ? ['Verbeter de ongeldige invoer.'] : result && !result.ok ? result.errors : undefined}
        items={
          values
            ? [
                { label: 'Lijnspanning UL', value: formatQuantity(values.lineVoltage, 'V') },
                { label: 'Fasespanning Uf', value: formatQuantity(values.phaseVoltage, 'V') },
                { label: 'Lijnstroom IL', value: formatQuantity(values.lineCurrent, 'A') },
                { label: 'Fasestroom If', value: formatQuantity(values.phaseCurrent, 'A') },
                { label: 'Schijnbaar vermogen Stot', value: formatQuantity(values.apparentPower, 'VA') },
                { label: 'Actief vermogen Ptot', value: formatQuantity(values.activePower, 'W') },
                { label: 'Reactief vermogen Qtot', value: formatQuantity(values.reactivePower, 'var') },
                { label: 'Arbeidsfactor AF', value: formatNumber(values.powerFactor, 4) },
                { label: 'Fasehoek φ', value: formatAngle(values.phaseDeg) },
              ]
            : []
        }
        steps={result?.ok ? result.steps : []}
      />
    </div>
  )
}
