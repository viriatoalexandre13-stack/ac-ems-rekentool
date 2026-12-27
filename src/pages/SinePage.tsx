import { useMemo, useState } from 'react'
import { NumberField } from '../components/NumberField'
import { hasInvalidNumber, readNumber } from '../lib/parse'
import { ResultPanel } from '../components/ResultPanel'
import { SineWave } from '../components/diagrams/SineWave'
import { computeSine } from '../lib/calc/sine'
import { formatAngle, formatQuantity } from '../lib/format'

const EMPTY = {
  frequency: '50',
  period: '',
  omega: '',
  voltagePeak: '',
  voltageRms: '230',
  currentPeak: '',
  currentRms: '10',
  phi0Deg: '0',
  time: '0,005',
  voltagePhaseDeg: '0',
  currentPhaseDeg: '-30',
}

export function SinePage() {
  const [form, setForm] = useState(EMPTY)
  const set = (key: keyof typeof EMPTY) => (value: string) => setForm((current) => ({ ...current, [key]: value }))

  const invalid = hasInvalidNumber(Object.values(form))
  const result = useMemo(() => {
    if (invalid) {
      return null
    }
    return computeSine({
      frequency: readNumber(form.frequency),
      period: readNumber(form.period),
      omega: readNumber(form.omega),
      voltagePeak: readNumber(form.voltagePeak),
      voltageRms: readNumber(form.voltageRms),
      currentPeak: readNumber(form.currentPeak),
      currentRms: readNumber(form.currentRms),
      phi0Deg: readNumber(form.phi0Deg),
      time: readNumber(form.time),
      voltagePhaseDeg: readNumber(form.voltagePhaseDeg),
      currentPhaseDeg: readNumber(form.currentPhaseDeg),
    })
  }, [form, invalid])

  const values = result?.ok ? result.values : undefined

  return (
    <div className="calc-layout">
      <section className="panel">
        <h1>Sinussignaal &amp; wisselspanning</h1>
        <p className="lead">
          Vul één tijdgrootheid in. Voor spanning en stroom volstaat de topwaarde of de effectieve waarde.
        </p>
        <div className="form-grid">
          <NumberField id="f" label="Frequentie f" unit="Hz" value={form.frequency} onChange={set('frequency')} />
          <NumberField id="T" label="Periode T" unit="s" value={form.period} onChange={set('period')} />
          <NumberField id="omega" label="Hoeksnelheid ω" unit="rad/s" value={form.omega} onChange={set('omega')} />
          <NumberField id="Um" label="Topspanning Um" unit="V" value={form.voltagePeak} onChange={set('voltagePeak')} />
          <NumberField id="U" label="Effectieve spanning U" unit="V" value={form.voltageRms} onChange={set('voltageRms')} hint="U = Ueff" />
          <NumberField id="Im" label="Topstroom Im" unit="A" value={form.currentPeak} onChange={set('currentPeak')} />
          <NumberField id="I" label="Effectieve stroom I" unit="A" value={form.currentRms} onChange={set('currentRms')} hint="I = Ieff" />
          <NumberField id="phi0" label="Beginfase φ0" unit="°" value={form.phi0Deg} onChange={set('phi0Deg')} />
          <NumberField id="t" label="Tijd t" unit="s" value={form.time} onChange={set('time')} />
          <NumberField id="phiu" label="Fase van de spanning φu" unit="°" value={form.voltagePhaseDeg} onChange={set('voltagePhaseDeg')} />
          <NumberField id="phii" label="Fase van de stroom φi" unit="°" value={form.currentPhaseDeg} onChange={set('currentPhaseDeg')} />
        </div>
        <div className="button-row">
          <button type="button" className="ghost" onClick={() => setForm(EMPTY)}>
            Voorbeeld 230 V / 50 Hz
          </button>
        </div>
        {values ? (
          <SineWave
            peak={values.voltagePeak}
            rms={values.voltageRms}
            period={values.period}
            phi0Deg={values.phi0Deg}
          />
        ) : null}
      </section>
      <ResultPanel
        title="Resultaat"
        errors={invalid ? ['Verbeter de ongeldige invoer.'] : result && !result.ok ? result.errors : undefined}
        items={
          values
            ? [
                values.frequency !== undefined ? { label: 'Frequentie f', value: formatQuantity(values.frequency, 'Hz') } : null,
                values.period !== undefined ? { label: 'Periode T', value: formatQuantity(values.period, 's', 6) } : null,
                values.omega !== undefined ? { label: 'Hoeksnelheid ω', value: formatQuantity(values.omega, 'rad/s') } : null,
                values.voltagePeak !== undefined ? { label: 'Topspanning Um', value: formatQuantity(values.voltagePeak, 'V') } : null,
                values.voltageRms !== undefined ? { label: 'Effectieve spanning U', value: formatQuantity(values.voltageRms, 'V') } : null,
                values.voltagePeakToPeak !== undefined ? { label: 'Top-tot-top Utt', value: formatQuantity(values.voltagePeakToPeak, 'V') } : null,
                values.voltageAverage !== undefined ? { label: 'Gemiddelde Ug', value: formatQuantity(values.voltageAverage, 'V') } : null,
                values.currentPeak !== undefined ? { label: 'Topstroom Im', value: formatQuantity(values.currentPeak, 'A') } : null,
                values.currentRms !== undefined ? { label: 'Effectieve stroom I', value: formatQuantity(values.currentRms, 'A') } : null,
                values.instantaneousVoltage !== undefined ? { label: 'Ogenblikkelijke spanning ut', value: formatQuantity(values.instantaneousVoltage, 'V') } : null,
                values.phaseShiftDeg !== undefined ? { label: 'Faseverschuiving φ', value: formatAngle(values.phaseShiftDeg) } : null,
              ].filter((item): item is { label: string; value: string } => item !== null)
            : []
        }
        steps={result?.ok ? result.steps : []}
      />
    </div>
  )
}
