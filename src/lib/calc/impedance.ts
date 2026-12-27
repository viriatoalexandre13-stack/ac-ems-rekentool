import { formatAngle, formatNumber, formatQuantity } from '../format'
import { radToDeg } from '../math'
import { fail, succeed, type CalcResult, type CalcStep } from '../types'

export type ReactanceInput = {
  frequency: number
  inductance?: number
  capacitance?: number
}

export type ReactanceValues = {
  frequency: number
  omega: number
  inductiveReactance?: number
  capacitiveReactance?: number
}

export type RlcTopology = 'series' | 'parallel'

export type RlcInput = {
  topology: RlcTopology
  frequency: number
  resistance?: number
  inductance?: number
  capacitance?: number
  voltage?: number
}

export type RlcValues = {
  topology: RlcTopology
  frequency: number
  omega: number
  resistance: number
  inductance: number
  capacitance: number
  inductiveReactance: number
  capacitiveReactance: number
  impedance: number
  phaseDeg: number
  phaseRad: number
  resonanceHz?: number
  current?: number
  voltage?: number
  resistorVoltage?: number
  inductorVoltage?: number
  capacitorVoltage?: number
  resistorCurrent?: number
  inductorCurrent?: number
  capacitorCurrent?: number
  activePower?: number
  reactivePower?: number
  apparentPower?: number
  nature: 'ohms' | 'inductief' | 'capacitief' | 'resonantie'
}

export function inductiveReactance(frequency: number, inductance: number): number {
  return 2 * Math.PI * frequency * inductance
}

export function capacitiveReactance(frequency: number, capacitance: number): number {
  return 1 / (2 * Math.PI * frequency * capacitance)
}

export function resonanceFrequency(inductance: number, capacitance: number): number {
  return 1 / (2 * Math.PI * Math.sqrt(inductance * capacitance))
}

export function seriesImpedance(resistance: number, xl: number, xc: number): number {
  return Math.hypot(resistance, xl - xc)
}

export function parallelImpedance(resistance: number, xl: number, xc: number): number {
  const g = resistance > 0 ? 1 / resistance : 0
  const bL = xl > 0 ? 1 / xl : 0
  const bC = xc > 0 ? 1 / xc : 0
  const y = Math.hypot(g, bL - bC)
  if (y === 0) {
    return Number.POSITIVE_INFINITY
  }
  return 1 / y
}

export function seriesPhaseRad(resistance: number, xl: number, xc: number): number {
  return Math.atan2(xl - xc, resistance)
}

export function parallelPhaseRad(resistance: number, xl: number, xc: number): number {
  const g = resistance > 0 ? 1 / resistance : 0
  const b = (xl > 0 ? 1 / xl : 0) - (xc > 0 ? 1 / xc : 0)
  return Math.atan2(b, g)
}

function natureFromPhase(phaseDeg: number, xl: number, xc: number): RlcValues['nature'] {
  if (Math.abs(xl - xc) < 1e-12 && xl > 0 && xc > 0) {
    return 'resonantie'
  }
  if (Math.abs(phaseDeg) < 1e-9) {
    return 'ohms'
  }
  return phaseDeg > 0 ? 'inductief' : 'capacitief'
}

export function computeReactance(input: ReactanceInput): CalcResult<ReactanceValues> {
  const errors: string[] = []
  if (!(input.frequency > 0)) {
    errors.push('Frequentie f moet groter zijn dan 0.')
  }
  if (input.inductance !== undefined && !(input.inductance > 0)) {
    errors.push('Zelfinductie L moet groter zijn dan 0.')
  }
  if (input.capacitance !== undefined && !(input.capacitance > 0)) {
    errors.push('Capaciteit C moet groter zijn dan 0.')
  }
  if (input.inductance === undefined && input.capacitance === undefined) {
    errors.push('Geef L en/of C op om XL en XC te berekenen.')
  }
  if (errors.length > 0) {
    return fail(errors)
  }

  const omega = 2 * Math.PI * input.frequency
  const steps: CalcStep[] = [
    {
      title: 'Hoeksnelheid',
      formula: 'ω = 2π · f',
      substitution: `ω = 2π · ${formatNumber(input.frequency, 6)}`,
      result: formatQuantity(omega, 'rad/s'),
    },
  ]
  const values: ReactanceValues = { frequency: input.frequency, omega }

  if (input.inductance !== undefined) {
    const xl = inductiveReactance(input.frequency, input.inductance)
    values.inductiveReactance = xl
    steps.push({
      title: 'Inductieve reactantie',
      formula: 'XL = ωL = 2π · f · L',
      substitution: `XL = 2π · ${formatNumber(input.frequency, 6)} · ${formatNumber(input.inductance, 6)}`,
      result: formatQuantity(xl, 'Ω'),
    })
  }

  if (input.capacitance !== undefined) {
    const xc = capacitiveReactance(input.frequency, input.capacitance)
    values.capacitiveReactance = xc
    steps.push({
      title: 'Capacitieve reactantie',
      formula: 'XC = 1 / (ω · C) = 1 / (2π · f · C)',
      substitution: `XC = 1 / (2π · ${formatNumber(input.frequency, 6)} · ${formatNumber(input.capacitance, 6)})`,
      result: formatQuantity(xc, 'Ω'),
    })
  }

  return succeed(values, steps)
}

function validateRlc(input: RlcInput): string[] {
  const errors: string[] = []
  if (!(input.frequency > 0)) {
    errors.push('Frequentie f moet groter zijn dan 0.')
  }
  if (input.resistance !== undefined && input.resistance < 0) {
    errors.push('Weerstand R mag niet negatief zijn.')
  }
  if (input.inductance !== undefined && !(input.inductance > 0)) {
    errors.push('Zelfinductie L moet groter zijn dan 0.')
  }
  if (input.capacitance !== undefined && !(input.capacitance > 0)) {
    errors.push('Capaciteit C moet groter zijn dan 0.')
  }
  if (input.voltage !== undefined && !(input.voltage > 0)) {
    errors.push('Spanning U moet groter zijn dan 0.')
  }
  if (
    input.resistance === undefined &&
    input.inductance === undefined &&
    input.capacitance === undefined
  ) {
    errors.push('Geef minstens R, L of C op.')
  }
  if (input.topology === 'series' && (input.resistance ?? 0) === 0 && !input.inductance && !input.capacitance) {
    errors.push('Een seriekring heeft minstens één element nodig.')
  }
  return errors
}

export function computeRlc(input: RlcInput): CalcResult<RlcValues> {
  const errors = validateRlc(input)
  if (errors.length > 0) {
    return fail(errors)
  }

  const resistance = input.resistance ?? 0
  const inductance = input.inductance ?? 0
  const capacitance = input.capacitance ?? 0
  const omega = 2 * Math.PI * input.frequency
  const xl = inductance > 0 ? inductiveReactance(input.frequency, inductance) : 0
  const xc = capacitance > 0 ? capacitiveReactance(input.frequency, capacitance) : 0

  const steps: CalcStep[] = [
    {
      title: 'Hoeksnelheid',
      formula: 'ω = 2π · f',
      substitution: `ω = 2π · ${formatNumber(input.frequency, 6)}`,
      result: formatQuantity(omega, 'rad/s'),
    },
  ]

  if (inductance > 0) {
    steps.push({
      title: 'Inductieve reactantie',
      formula: 'XL = 2π · f · L',
      substitution: `XL = 2π · ${formatNumber(input.frequency, 6)} · ${formatNumber(inductance, 6)}`,
      result: formatQuantity(xl, 'Ω'),
    })
  }
  if (capacitance > 0) {
    steps.push({
      title: 'Capacitieve reactantie',
      formula: 'XC = 1 / (2π · f · C)',
      substitution: `XC = 1 / (2π · ${formatNumber(input.frequency, 6)} · ${formatNumber(capacitance, 6)})`,
      result: formatQuantity(xc, 'Ω'),
    })
  }

  let impedance: number
  let phaseRad: number

  if (input.topology === 'series') {
    impedance = seriesImpedance(resistance, xl, xc)
    phaseRad = seriesPhaseRad(resistance, xl, xc)
    if (!(impedance > 0)) {
      return fail(['De serie-impedantie is 0 Ω. Controleer R, L en C.'])
    }
    steps.push({
      title: 'Serie-impedantie',
      formula: 'Z = √(R² + (XL − XC)²)',
      substitution: `Z = √(${formatNumber(resistance, 6)}² + (${formatNumber(xl, 6)} − ${formatNumber(xc, 6)})²)`,
      result: formatQuantity(impedance, 'Ω'),
    })
    steps.push({
      title: 'Fasehoek van de serieschakeling',
      formula: 'sin(φ) = (XL − XC) / Z ,  cos(φ) = R / Z ,  tg(φ) = (XL − XC) / R',
      substitution: `sin(φ) = (${formatNumber(xl, 6)} − ${formatNumber(xc, 6)}) / ${formatNumber(impedance, 6)}`,
      result: formatAngle(radToDeg(phaseRad)),
    })
  } else {
    if (resistance === 0 && inductance === 0 && capacitance === 0) {
      return fail(['Een parallelkring heeft minstens één element nodig.'])
    }
    impedance = parallelImpedance(resistance, xl, xc)
    phaseRad = parallelPhaseRad(resistance, xl, xc)
    if (!Number.isFinite(impedance) || !(impedance > 0)) {
      return fail(['De parallel-impedantie is onbepaald. Controleer R, L en C.'])
    }
    steps.push({
      title: 'Parallel-impedantie',
      formula: '1/Z = √((1/R)² + (1/XL − 1/XC)²)',
      substitution: `1/Z = √((1/${formatNumber(resistance || Number.POSITIVE_INFINITY, 6)})² + (1/${formatNumber(xl || Number.POSITIVE_INFINITY, 6)} − 1/${formatNumber(xc || Number.POSITIVE_INFINITY, 6)})²)`,
      result: formatQuantity(impedance, 'Ω'),
    })
    steps.push({
      title: 'Fasehoek van de parallelschakeling',
      formula: 'sin(φ) = Z/XL − Z/XC ,  cos(φ) = Z / R ,  tg(φ) = R/XL − R/XC',
      substitution: `Z = ${formatNumber(impedance, 6)} Ω, R = ${formatNumber(resistance, 6)} Ω`,
      result: formatAngle(radToDeg(phaseRad)),
    })
  }

  const phaseDeg = radToDeg(phaseRad)
  const values: RlcValues = {
    topology: input.topology,
    frequency: input.frequency,
    omega,
    resistance,
    inductance,
    capacitance,
    inductiveReactance: xl,
    capacitiveReactance: xc,
    impedance,
    phaseDeg,
    phaseRad,
    nature: natureFromPhase(phaseDeg, xl, xc),
  }

  if (inductance > 0 && capacitance > 0) {
    const f0 = resonanceFrequency(inductance, capacitance)
    values.resonanceHz = f0
    steps.push({
      title: 'Resonantiefrequentie',
      formula: 'f0 = 1 / (2π · √(L · C))',
      substitution: `f0 = 1 / (2π · √(${formatNumber(inductance, 6)} · ${formatNumber(capacitance, 6)}))`,
      result: formatQuantity(f0, 'Hz'),
    })
  }

  if (input.voltage !== undefined) {
    const current = input.voltage / impedance
    values.voltage = input.voltage
    values.current = current
    values.apparentPower = input.voltage * current
    values.activePower = input.voltage * current * Math.cos(phaseRad)
    values.reactivePower = input.voltage * current * Math.sin(phaseRad)

    steps.push({
      title: 'Stroom uit spanning en impedantie',
      formula: 'Z = UZ / IZ  ⇒  I = U / Z',
      substitution: `I = ${formatNumber(input.voltage, 6)} / ${formatNumber(impedance, 6)}`,
      result: formatQuantity(current, 'A'),
    })

    if (input.topology === 'series') {
      const ur = current * resistance
      const ul = current * xl
      const uc = current * xc
      values.resistorVoltage = ur
      values.inductorVoltage = ul
      values.capacitorVoltage = uc
      steps.push({
        title: 'Deelspanningen in serie',
        formula: 'U = √(UR² + (UL − UC)²) ,  UR = I · R ,  UL = I · XL ,  UC = I · XC',
        substitution: `UR = ${formatNumber(current, 6)} · ${formatNumber(resistance, 6)} ; UL = ${formatNumber(current, 6)} · ${formatNumber(xl, 6)} ; UC = ${formatNumber(current, 6)} · ${formatNumber(xc, 6)}`,
        result: `UR = ${formatQuantity(ur, 'V')}, UL = ${formatQuantity(ul, 'V')}, UC = ${formatQuantity(uc, 'V')}`,
      })
    } else {
      const ir = resistance > 0 ? input.voltage / resistance : 0
      const il = xl > 0 ? input.voltage / xl : 0
      const ic = xc > 0 ? input.voltage / xc : 0
      values.resistorCurrent = ir
      values.inductorCurrent = il
      values.capacitorCurrent = ic
      steps.push({
        title: 'Deelstromen in parallel',
        formula: 'I = √(IR² + (IL − IC)²) ,  IR = U / R ,  IL = U / XL ,  IC = U / XC',
        substitution: `IR = ${formatNumber(input.voltage, 6)} / ${formatNumber(resistance || Number.POSITIVE_INFINITY, 6)} ; IL = ${formatNumber(input.voltage, 6)} / ${formatNumber(xl || Number.POSITIVE_INFINITY, 6)} ; IC = ${formatNumber(input.voltage, 6)} / ${formatNumber(xc || Number.POSITIVE_INFINITY, 6)}`,
        result: `IR = ${formatQuantity(ir, 'A')}, IL = ${formatQuantity(il, 'A')}, IC = ${formatQuantity(ic, 'A')}`,
      })
    }

    steps.push({
      title: 'Vermogen van de kring',
      formula: 'S = U · I ,  P = U · I · cos(φ) ,  Q = U · I · sin(φ)',
      substitution: `S = ${formatNumber(input.voltage, 6)} · ${formatNumber(current, 6)}`,
      result: `S = ${formatQuantity(values.apparentPower, 'VA')}, P = ${formatQuantity(values.activePower, 'W')}, Q = ${formatQuantity(values.reactivePower, 'var')}`,
    })
  }

  return succeed(values, steps)
}
