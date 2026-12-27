import { formatAngle, formatNumber, formatQuantity } from '../format'
import { degToRad, radToDeg } from '../math'
import { fail, succeed, type CalcResult, type CalcStep } from '../types'

export type PowerInput = {
  voltage?: number
  current?: number
  phaseDeg?: number
  activePower?: number
  reactivePower?: number
  apparentPower?: number
  powerFactor?: number
}

export type PowerValues = {
  voltage?: number
  current?: number
  phaseDeg: number
  activePower: number
  reactivePower: number
  apparentPower: number
  powerFactor: number
  activeCurrent?: number
  reactiveCurrent?: number
}

export type CompensationInput = {
  activePower: number
  voltage: number
  frequency: number
  cosPhi1: number
  cosPhi2: number
}

export type CompensationValues = {
  phi1Deg: number
  phi2Deg: number
  tanPhi1: number
  tanPhi2: number
  reactivePower1: number
  reactivePower2: number
  capacitorReactivePower: number
  capacitance: number
}

export type ComponentPowerInput = {
  resistance?: number
  inductiveReactance?: number
  capacitiveReactance?: number
  resistorVoltage?: number
  resistorCurrent?: number
  inductorVoltage?: number
  inductorCurrent?: number
  capacitorVoltage?: number
  capacitorCurrent?: number
}

export type ComponentPowerValues = {
  resistorPower?: number
  inductorReactivePower?: number
  capacitorReactivePower?: number
}

function inRangePowerFactor(value: number): boolean {
  return value > 0 && value <= 1
}

export function apparentPower(voltage: number, current: number): number {
  return voltage * current
}

export function activePower(voltage: number, current: number, phaseRad: number): number {
  return voltage * current * Math.cos(phaseRad)
}

export function reactivePower(voltage: number, current: number, phaseRad: number): number {
  return voltage * current * Math.sin(phaseRad)
}

export function powerFactor(active: number, apparent: number): number {
  return active / apparent
}

export function compensationCapacitance(
  activePowerW: number,
  tanPhi1: number,
  tanPhi2: number,
  voltage: number,
  frequency: number,
): number {
  return (activePowerW * (tanPhi1 - tanPhi2)) / (voltage ** 2 * 2 * Math.PI * frequency)
}

export function computePower(input: PowerInput): CalcResult<PowerValues> {
  const errors: string[] = []
  if (input.voltage !== undefined && !(input.voltage > 0)) {
    errors.push('Spanning U moet groter zijn dan 0.')
  }
  if (input.current !== undefined && !(input.current > 0)) {
    errors.push('Stroom I moet groter zijn dan 0.')
  }
  if (input.powerFactor !== undefined && !inRangePowerFactor(Math.abs(input.powerFactor))) {
    errors.push('Arbeidsfactor cos φ moet tussen 0 en 1 liggen (exclusief 0).')
  }
  if (input.apparentPower !== undefined && !(input.apparentPower > 0)) {
    errors.push('Schijnbaar vermogen S moet groter zijn dan 0.')
  }
  if (errors.length > 0) {
    return fail(errors)
  }

  const steps: CalcStep[] = []
  let voltage = input.voltage
  let current = input.current
  let phaseDeg = input.phaseDeg
  let active = input.activePower
  let reactive = input.reactivePower
  let apparent = input.apparentPower
  let factor = input.powerFactor

  if (factor !== undefined && phaseDeg === undefined) {
    const signed = factor < 0 ? -1 : 1
    phaseDeg = signed * radToDeg(Math.acos(Math.abs(factor)))
    steps.push({
      title: 'Fasehoek uit arbeidsfactor',
      formula: 'AF = cos(φ)  ⇒  φ = arccos(AF)',
      substitution: `φ = arccos(${formatNumber(factor, 6)})`,
      result: formatAngle(phaseDeg),
    })
  }

  if (voltage !== undefined && current !== undefined) {
    apparent = apparentPower(voltage, current)
    steps.push({
      title: 'Schijnbaar vermogen',
      formula: 'S = U · I',
      substitution: `S = ${formatNumber(voltage, 6)} · ${formatNumber(current, 6)}`,
      result: formatQuantity(apparent, 'VA'),
    })

    if (phaseDeg !== undefined) {
      const phaseRad = degToRad(phaseDeg)
      active = activePower(voltage, current, phaseRad)
      reactive = reactivePower(voltage, current, phaseRad)
      factor = Math.cos(phaseRad)
      steps.push({
        title: 'Actief vermogen',
        formula: 'P = U · I · cos(φ)',
        substitution: `P = ${formatNumber(voltage, 6)} · ${formatNumber(current, 6)} · cos(${formatNumber(phaseDeg, 6)}°)`,
        result: formatQuantity(active, 'W'),
      })
      steps.push({
        title: 'Reactief vermogen',
        formula: 'Q = U · I · sin(φ)',
        substitution: `Q = ${formatNumber(voltage, 6)} · ${formatNumber(current, 6)} · sin(${formatNumber(phaseDeg, 6)}°)`,
        result: formatQuantity(reactive, 'var'),
      })
    }
  }

  if (active !== undefined && reactive !== undefined && apparent === undefined) {
    apparent = Math.hypot(active, reactive)
    steps.push({
      title: 'Schijnbaar vermogen uit P en Q',
      formula: 'S = √(P² + Q²)',
      substitution: `S = √(${formatNumber(active, 6)}² + ${formatNumber(reactive, 6)}²)`,
      result: formatQuantity(apparent, 'VA'),
    })
  }

  if (apparent !== undefined && active !== undefined && reactive === undefined) {
    const qAbs = Math.sqrt(Math.max(0, apparent ** 2 - active ** 2))
    reactive = phaseDeg !== undefined && phaseDeg < 0 ? -qAbs : qAbs
    steps.push({
      title: 'Reactief vermogen uit S en P',
      formula: 'Q = √(S² − P²)',
      substitution: `Q = √(${formatNumber(apparent, 6)}² − ${formatNumber(active, 6)}²)`,
      result: formatQuantity(reactive, 'var'),
    })
  }

  if (apparent !== undefined && factor !== undefined && active === undefined) {
    active = apparent * factor
    steps.push({
      title: 'Actief vermogen uit S en arbeidsfactor',
      formula: 'P = S · cos(φ)',
      substitution: `P = ${formatNumber(apparent, 6)} · ${formatNumber(factor, 6)}`,
      result: formatQuantity(active, 'W'),
    })
  }

  if (active !== undefined && apparent !== undefined) {
    factor = powerFactor(active, apparent)
    steps.push({
      title: 'Arbeidsfactor',
      formula: 'AF = P / S = cos(φ)',
      substitution: `AF = ${formatNumber(active, 6)} / ${formatNumber(apparent, 6)}`,
      result: formatNumber(factor, 4),
    })
    if (phaseDeg === undefined) {
      const q = reactive ?? 0
      phaseDeg = radToDeg(Math.atan2(q, active))
    }
  }

  if (active === undefined || reactive === undefined || apparent === undefined || phaseDeg === undefined || factor === undefined) {
    return fail([
      'Vul een bruikbare combinatie in: U, I en φ; of P en Q; of S en cos φ; of U, I en cos φ.',
    ])
  }

  const values: PowerValues = {
    voltage,
    current,
    phaseDeg,
    activePower: active,
    reactivePower: reactive,
    apparentPower: apparent,
    powerFactor: factor,
  }

  if (current !== undefined) {
    const phaseRad = degToRad(phaseDeg)
    values.activeCurrent = current * Math.cos(phaseRad)
    values.reactiveCurrent = current * Math.sin(phaseRad)
    steps.push({
      title: 'Actieve en reactieve stroom',
      formula: 'IP = I · cos(φ) ,  IQ = I · sin(φ) ,  I² = IP² + IQ²',
      substitution: `IP = ${formatNumber(current, 6)} · cos(${formatNumber(phaseDeg, 6)}°) ; IQ = ${formatNumber(current, 6)} · sin(${formatNumber(phaseDeg, 6)}°)`,
      result: `IP = ${formatQuantity(values.activeCurrent, 'A')}, IQ = ${formatQuantity(values.reactiveCurrent, 'A')}`,
    })
  }

  return succeed(values, steps)
}

export function computeCompensation(input: CompensationInput): CalcResult<CompensationValues> {
  const errors: string[] = []
  if (!(input.activePower > 0)) {
    errors.push('Actief vermogen P moet groter zijn dan 0.')
  }
  if (!(input.voltage > 0)) {
    errors.push('Spanning U moet groter zijn dan 0.')
  }
  if (!(input.frequency > 0)) {
    errors.push('Frequentie f moet groter zijn dan 0.')
  }
  if (!inRangePowerFactor(input.cosPhi1) || !inRangePowerFactor(input.cosPhi2)) {
    errors.push('Beide arbeidsfactoren moeten tussen 0 en 1 liggen (exclusief 0).')
  }
  if (input.cosPhi2 <= input.cosPhi1) {
    errors.push('De gewenste arbeidsfactor cos φ2 moet groter zijn dan de huidige cos φ1.')
  }
  if (errors.length > 0) {
    return fail(errors)
  }

  const phi1 = Math.acos(input.cosPhi1)
  const phi2 = Math.acos(input.cosPhi2)
  const tanPhi1 = Math.tan(phi1)
  const tanPhi2 = Math.tan(phi2)
  const q1 = input.activePower * tanPhi1
  const q2 = input.activePower * tanPhi2
  const qc = q1 - q2
  const capacitance = compensationCapacitance(
    input.activePower,
    tanPhi1,
    tanPhi2,
    input.voltage,
    input.frequency,
  )

  const steps: CalcStep[] = [
    {
      title: 'Fasehoeken',
      formula: 'φ1 = arccos(cos φ1) ,  φ2 = arccos(cos φ2)',
      substitution: `φ1 = arccos(${formatNumber(input.cosPhi1, 6)}) ,  φ2 = arccos(${formatNumber(input.cosPhi2, 6)})`,
      result: `φ1 = ${formatAngle(radToDeg(phi1))}, φ2 = ${formatAngle(radToDeg(phi2))}`,
    },
    {
      title: 'Tangens van de fasehoeken',
      formula: 'tg(φ) = Q / P',
      substitution: `tg(φ1) = ${formatNumber(tanPhi1, 6)} ,  tg(φ2) = ${formatNumber(tanPhi2, 6)}`,
      result: `tg φ1 = ${formatNumber(tanPhi1, 4)}, tg φ2 = ${formatNumber(tanPhi2, 4)}`,
    },
    {
      title: 'Reactief vermogen voor en na compensatie',
      formula: 'Q = P · tg(φ)',
      substitution: `Q1 = ${formatNumber(input.activePower, 6)} · ${formatNumber(tanPhi1, 6)} ; Q2 = ${formatNumber(input.activePower, 6)} · ${formatNumber(tanPhi2, 6)}`,
      result: `Q1 = ${formatQuantity(q1, 'var')}, Q2 = ${formatQuantity(q2, 'var')}`,
    },
    {
      title: 'Condensatorcapaciteit',
      formula: 'C = P · (tg φ1 − tg φ2) / (U² · 2π · f)',
      substitution: `C = ${formatNumber(input.activePower, 6)} · (${formatNumber(tanPhi1, 6)} − ${formatNumber(tanPhi2, 6)}) / (${formatNumber(input.voltage, 6)}² · 2π · ${formatNumber(input.frequency, 6)})`,
      result: formatQuantity(capacitance, 'F'),
    },
  ]

  return succeed(
    {
      phi1Deg: radToDeg(phi1),
      phi2Deg: radToDeg(phi2),
      tanPhi1,
      tanPhi2,
      reactivePower1: q1,
      reactivePower2: q2,
      capacitorReactivePower: qc,
      capacitance,
    },
    steps,
  )
}

export function computeComponentPower(input: ComponentPowerInput): CalcResult<ComponentPowerValues> {
  const steps: CalcStep[] = []
  const values: ComponentPowerValues = {}

  if (input.resistance !== undefined && !(input.resistance > 0)) {
    return fail(['Weerstand R moet groter zijn dan 0.'])
  }
  if (input.inductiveReactance !== undefined && !(input.inductiveReactance > 0)) {
    return fail(['XL moet groter zijn dan 0.'])
  }
  if (input.capacitiveReactance !== undefined && !(input.capacitiveReactance > 0)) {
    return fail(['XC moet groter zijn dan 0.'])
  }

  if (input.resistorVoltage !== undefined && input.resistance !== undefined) {
    values.resistorPower = input.resistorVoltage ** 2 / input.resistance
    steps.push({
      title: 'Vermogen in de weerstand',
      formula: 'PR = UR · IR = UR² / R = IR² · R',
      substitution: `PR = ${formatNumber(input.resistorVoltage, 6)}² / ${formatNumber(input.resistance, 6)}`,
      result: formatQuantity(values.resistorPower, 'W'),
    })
  } else if (input.resistorCurrent !== undefined && input.resistance !== undefined) {
    values.resistorPower = input.resistorCurrent ** 2 * input.resistance
    steps.push({
      title: 'Vermogen in de weerstand',
      formula: 'PR = IR² · R',
      substitution: `PR = ${formatNumber(input.resistorCurrent, 6)}² · ${formatNumber(input.resistance, 6)}`,
      result: formatQuantity(values.resistorPower, 'W'),
    })
  }

  if (input.inductorVoltage !== undefined && input.inductiveReactance !== undefined) {
    values.inductorReactivePower = input.inductorVoltage ** 2 / input.inductiveReactance
    steps.push({
      title: 'Reactief vermogen van de spoel',
      formula: 'QL = SL = UL · IL = UL² / XL = IL² · XL',
      substitution: `QL = ${formatNumber(input.inductorVoltage, 6)}² / ${formatNumber(input.inductiveReactance, 6)}`,
      result: formatQuantity(values.inductorReactivePower, 'var'),
    })
  } else if (input.inductorCurrent !== undefined && input.inductiveReactance !== undefined) {
    values.inductorReactivePower = input.inductorCurrent ** 2 * input.inductiveReactance
    steps.push({
      title: 'Reactief vermogen van de spoel',
      formula: 'QL = IL² · XL',
      substitution: `QL = ${formatNumber(input.inductorCurrent, 6)}² · ${formatNumber(input.inductiveReactance, 6)}`,
      result: formatQuantity(values.inductorReactivePower, 'var'),
    })
  }

  if (input.capacitorVoltage !== undefined && input.capacitiveReactance !== undefined) {
    values.capacitorReactivePower = -(input.capacitorVoltage ** 2) / input.capacitiveReactance
    steps.push({
      title: 'Reactief vermogen van de condensator',
      formula: 'QC = − UC · IC = − UC² / XC = − IC² · XC',
      substitution: `QC = − ${formatNumber(input.capacitorVoltage, 6)}² / ${formatNumber(input.capacitiveReactance, 6)}`,
      result: formatQuantity(values.capacitorReactivePower, 'var'),
    })
  } else if (input.capacitorCurrent !== undefined && input.capacitiveReactance !== undefined) {
    values.capacitorReactivePower = -(input.capacitorCurrent ** 2) * input.capacitiveReactance
    steps.push({
      title: 'Reactief vermogen van de condensator',
      formula: 'QC = − IC² · XC',
      substitution: `QC = − ${formatNumber(input.capacitorCurrent, 6)}² · ${formatNumber(input.capacitiveReactance, 6)}`,
      result: formatQuantity(values.capacitorReactivePower, 'var'),
    })
  }

  if (steps.length === 0) {
    return fail(['Geef minstens één combinatie van R, XL of XC met de bijhorende spanning of stroom.'])
  }

  return succeed(values, steps)
}

export function combineSourcePowers(activePowers: number[], reactivePowers: number[]): CalcResult<{
  activePower: number
  reactivePower: number
  apparentPower: number
}> {
  if (activePowers.length === 0 || activePowers.length !== reactivePowers.length) {
    return fail(['Geef evenveel P- als Q-waarden op.'])
  }
  const active = activePowers.reduce((sum, value) => sum + value, 0)
  const reactive = reactivePowers.reduce((sum, value) => sum + value, 0)
  const apparent = Math.hypot(active, reactive)
  return succeed(
    { activePower: active, reactivePower: reactive, apparentPower: apparent },
    [
      {
        title: 'Bronvermogens',
        formula: 'Pbron = P1 + P2 + P3 + … ,  Qbron = Q1 + Q2 + Q3 + … ,  Sbron = √(Pbron² + Qbron²)',
        substitution: `Pbron = ${activePowers.map((value) => formatNumber(value, 4)).join(' + ')} ; Qbron = ${reactivePowers.map((value) => formatNumber(value, 4)).join(' + ')}`,
        result: `P = ${formatQuantity(active, 'W')}, Q = ${formatQuantity(reactive, 'var')}, S = ${formatQuantity(apparent, 'VA')}`,
      },
    ],
  )
}
