import { useMemo, useState } from 'react'
import { NumberField } from '../components/NumberField'
import { hasInvalidNumber, readNumber } from '../lib/parse'
import { ResultPanel } from '../components/ResultPanel'
import { PowerTriangle } from '../components/diagrams/PowerTriangle'
import { computeCompensation, computePower } from '../lib/calc/power'
import { formatAngle, formatNumber, formatQuantity } from '../lib/format'

export function PowerPage() {
  const [voltage, setVoltage] = useState('230')
  const [current, setCurrent] = useState('10')
  const [phase, setPhase] = useState('30')
  const [power, setPower] = useState('5000')
  const [compVoltage, setCompVoltage] = useState('230')
  const [frequency, setFrequency] = useState('50')
  const [cos1, setCos1] = useState('0,70')
  const [cos2, setCos2] = useState('0,95')

  const powerInvalid = hasInvalidNumber([voltage, current, phase])
  const compInvalid = hasInvalidNumber([power, compVoltage, frequency, cos1, cos2])

  const powerResult = useMemo(() => {
    if (powerInvalid) return null
    return computePower({
      voltage: readNumber(voltage),
      current: readNumber(current),
      phaseDeg: readNumber(phase),
    })
  }, [voltage, current, phase, powerInvalid])

  const compensation = useMemo(() => {
    if (compInvalid) return null
    const p = readNumber(power)
    const u = readNumber(compVoltage)
    const f = readNumber(frequency)
    const c1 = readNumber(cos1)
    const c2 = readNumber(cos2)
    if ([p, u, f, c1, c2].some((value) => value === undefined)) return null
    return computeCompensation({
      activePower: p!,
      voltage: u!,
      frequency: f!,
      cosPhi1: c1!,
      cosPhi2: c2!,
    })
  }, [power, compVoltage, frequency, cos1, cos2, compInvalid])

  const values = powerResult?.ok ? powerResult.values : undefined

  return (
    <div className="stack">
      <div className="calc-layout">
        <section className="panel">
          <h1>AC-vermogen &amp; arbeidsfactor</h1>
          <p className="lead">P, Q, S en AF volgen uit U, I en φ volgens het formularium.</p>
          <div className="form-grid">
            <NumberField id="p-u" label="Spanning U" unit="V" value={voltage} onChange={setVoltage} optional={false} />
            <NumberField id="p-i" label="Stroom I" unit="A" value={current} onChange={setCurrent} optional={false} />
            <NumberField id="p-phi" label="Fasehoek φ" unit="°" value={phase} onChange={setPhase} optional={false} />
          </div>
          {values ? (
            <PowerTriangle
              activePower={values.activePower}
              reactivePower={values.reactivePower}
              apparentPower={values.apparentPower}
              phaseDeg={values.phaseDeg}
            />
          ) : null}
        </section>
        <ResultPanel
          title="Vermogens"
          errors={powerInvalid ? ['Verbeter de ongeldige invoer.'] : powerResult && !powerResult.ok ? powerResult.errors : undefined}
          items={
            values
              ? [
                  { label: 'Schijnbaar vermogen S', value: formatQuantity(values.apparentPower, 'VA') },
                  { label: 'Actief vermogen P', value: formatQuantity(values.activePower, 'W') },
                  { label: 'Reactief vermogen Q', value: formatQuantity(values.reactivePower, 'var') },
                  { label: 'Arbeidsfactor AF', value: formatNumber(values.powerFactor, 4) },
                  { label: 'Fasehoek φ', value: formatAngle(values.phaseDeg) },
                  values.activeCurrent !== undefined ? { label: 'Actieve stroom IP', value: formatQuantity(values.activeCurrent, 'A') } : null,
                  values.reactiveCurrent !== undefined ? { label: 'Reactieve stroom IQ', value: formatQuantity(values.reactiveCurrent, 'A') } : null,
                ].filter((item): item is { label: string; value: string } => item !== null)
              : []
          }
          steps={powerResult?.ok ? powerResult.steps : []}
        />
      </div>

      <div className="calc-layout">
        <section className="panel">
          <h2>Arbeidsfactorverbetering</h2>
          <p className="lead">De condensator volgt C = P · (tg φ1 − tg φ2) / (U² · 2π · f).</p>
          <div className="form-grid">
            <NumberField id="c-p" label="Actief vermogen P" unit="W" value={power} onChange={setPower} optional={false} />
            <NumberField id="c-u" label="Spanning U" unit="V" value={compVoltage} onChange={setCompVoltage} optional={false} />
            <NumberField id="c-f" label="Frequentie f" unit="Hz" value={frequency} onChange={setFrequency} optional={false} />
            <NumberField id="c-1" label="Huidige cos φ1" unit="—" value={cos1} onChange={setCos1} optional={false} />
            <NumberField id="c-2" label="Gewenste cos φ2" unit="—" value={cos2} onChange={setCos2} optional={false} />
          </div>
        </section>
        <ResultPanel
          title="Compensatie"
          errors={compInvalid ? ['Verbeter de ongeldige invoer.'] : compensation && !compensation.ok ? compensation.errors : undefined}
          items={
            compensation?.ok
              ? [
                  { label: 'φ1', value: formatAngle(compensation.values.phi1Deg) },
                  { label: 'φ2', value: formatAngle(compensation.values.phi2Deg) },
                  { label: 'Q1', value: formatQuantity(compensation.values.reactivePower1, 'var') },
                  { label: 'Q2', value: formatQuantity(compensation.values.reactivePower2, 'var') },
                  { label: 'Qc van de condensator', value: formatQuantity(compensation.values.capacitorReactivePower, 'var') },
                  { label: 'Capaciteit C', value: formatQuantity(compensation.values.capacitance, 'F', 8) },
                  { label: 'Capaciteit C in µF', value: formatQuantity(compensation.values.capacitance * 1e6, 'µF') },
                ]
              : []
          }
          steps={compensation?.ok ? compensation.steps : []}
        />
      </div>
    </div>
  )
}
