import { formatAngle, formatNumber, formatQuantity } from '../format'
import { degToRad, SQRT3 } from '../math'
import { fail, succeed, type CalcResult, type CalcStep } from '../types'

export type Connection = 'star' | 'delta'

export type ThreePhaseInput = {
  connection: Connection
  lineVoltage?: number
  phaseVoltage?: number
  lineCurrent?: number
  phaseCurrent?: number
  phaseDeg?: number
  balanced?: boolean
  phaseCurrents?: [number, number, number]
  phaseAnglesDeg?: [number, number, number]
}

export type ThreePhaseValues = {
  connection: Connection
  lineVoltage: number
  phaseVoltage: number
  lineCurrent: number
  phaseCurrent: number
  phaseDeg: number
  apparentPower: number
  activePower: number
  reactivePower: number
  powerFactor: number
  phaseApparent: [number, number, number]
  phaseActive: [number, number, number]
  phaseReactive: [number, number, number]
}

export function starLineVoltage(phaseVoltage: number): number {
  return SQRT3 * phaseVoltage
}

export function starPhaseVoltage(lineVoltage: number): number {
  return lineVoltage / SQRT3
}

export function deltaLineCurrent(phaseCurrent: number): number {
  return SQRT3 * phaseCurrent
}

export function deltaPhaseCurrent(lineCurrent: number): number {
  return lineCurrent / SQRT3
}

export function threePhaseApparent(lineVoltage: number, lineCurrent: number): number {
  return SQRT3 * lineVoltage * lineCurrent
}

export function computeThreePhase(input: ThreePhaseInput): CalcResult<ThreePhaseValues> {
  const errors: string[] = []
  if (input.lineVoltage !== undefined && !(input.lineVoltage > 0)) {
    errors.push('Lijnspanning UL moet groter zijn dan 0.')
  }
  if (input.phaseVoltage !== undefined && !(input.phaseVoltage > 0)) {
    errors.push('Fasespanning Uf moet groter zijn dan 0.')
  }
  if (input.lineCurrent !== undefined && !(input.lineCurrent > 0)) {
    errors.push('Lijnstroom IL moet groter zijn dan 0.')
  }
  if (input.phaseCurrent !== undefined && !(input.phaseCurrent > 0)) {
    errors.push('Fasestroom If moet groter zijn dan 0.')
  }
  if (input.phaseCurrents?.some((value) => !(value > 0))) {
    errors.push('Elke fasestroom moet groter zijn dan 0.')
  }
  if (errors.length > 0) {
    return fail(errors)
  }

  const steps: CalcStep[] = []
  let lineVoltage = input.lineVoltage
  let phaseVoltage = input.phaseVoltage
  let lineCurrent = input.lineCurrent
  let phaseCurrent = input.phaseCurrent
  const balanced = input.balanced ?? true
  const phaseDeg = input.phaseDeg ?? 0

  if (input.connection === 'star') {
    if (phaseVoltage === undefined && lineVoltage !== undefined) {
      phaseVoltage = starPhaseVoltage(lineVoltage)
      steps.push({
        title: 'Fasespanning in ster',
        formula: 'UL = √3 · Uf  ⇒  Uf = UL / √3',
        substitution: `Uf = ${formatNumber(lineVoltage, 6)} / √3`,
        result: formatQuantity(phaseVoltage, 'V'),
      })
    } else if (lineVoltage === undefined && phaseVoltage !== undefined) {
      lineVoltage = starLineVoltage(phaseVoltage)
      steps.push({
        title: 'Lijnspanning in ster',
        formula: 'UL = √3 · Uf',
        substitution: `UL = √3 · ${formatNumber(phaseVoltage, 6)}`,
        result: formatQuantity(lineVoltage, 'V'),
      })
    }
    if (phaseCurrent === undefined && lineCurrent !== undefined) {
      phaseCurrent = lineCurrent
      steps.push({
        title: 'Fasestroom in ster',
        formula: 'IL = If',
        substitution: `If = ${formatNumber(lineCurrent, 6)}`,
        result: formatQuantity(phaseCurrent, 'A'),
      })
    } else if (lineCurrent === undefined && phaseCurrent !== undefined) {
      lineCurrent = phaseCurrent
      steps.push({
        title: 'Lijnstroom in ster',
        formula: 'IL = If',
        substitution: `IL = ${formatNumber(phaseCurrent, 6)}`,
        result: formatQuantity(lineCurrent, 'A'),
      })
    }
  } else {
    if (phaseVoltage === undefined && lineVoltage !== undefined) {
      phaseVoltage = lineVoltage
      steps.push({
        title: 'Fasespanning in driehoek',
        formula: 'UL = Uf',
        substitution: `Uf = ${formatNumber(lineVoltage, 6)}`,
        result: formatQuantity(phaseVoltage, 'V'),
      })
    } else if (lineVoltage === undefined && phaseVoltage !== undefined) {
      lineVoltage = phaseVoltage
      steps.push({
        title: 'Lijnspanning in driehoek',
        formula: 'UL = Uf',
        substitution: `UL = ${formatNumber(phaseVoltage, 6)}`,
        result: formatQuantity(lineVoltage, 'V'),
      })
    }
    if (balanced) {
      if (phaseCurrent === undefined && lineCurrent !== undefined) {
        phaseCurrent = deltaPhaseCurrent(lineCurrent)
        steps.push({
          title: 'Fasestroom in driehoek',
          formula: 'IL = √3 · If  ⇒  If = IL / √3',
          substitution: `If = ${formatNumber(lineCurrent, 6)} / √3`,
          result: formatQuantity(phaseCurrent, 'A'),
        })
      } else if (lineCurrent === undefined && phaseCurrent !== undefined) {
        lineCurrent = deltaLineCurrent(phaseCurrent)
        steps.push({
          title: 'Lijnstroom in driehoek',
          formula: 'IL = √3 · If   (gelijkmatige belasting)',
          substitution: `IL = √3 · ${formatNumber(phaseCurrent, 6)}`,
          result: formatQuantity(lineCurrent, 'A'),
        })
      }
    }
  }

  if (lineVoltage === undefined || phaseVoltage === undefined) {
    return fail(['Geef de lijnspanning UL of de fasespanning Uf op.'])
  }

  if (input.lineVoltage !== undefined && input.phaseVoltage !== undefined) {
    const expectedPhase =
      input.connection === 'star' ? starPhaseVoltage(input.lineVoltage) : input.lineVoltage
    if (Math.abs(expectedPhase - input.phaseVoltage) > 1e-6 * Math.max(1, expectedPhase)) {
      return fail(['UL en Uf horen bij elkaar volgens de gekozen schakeling. Pas één van beide aan.'])
    }
  }

  const currents = input.phaseCurrents
  const angles = input.phaseAnglesDeg ?? [phaseDeg, phaseDeg, phaseDeg]

  if (!balanced && currents) {
    const phaseApparent: [number, number, number] = [
      phaseVoltage * currents[0],
      phaseVoltage * currents[1],
      phaseVoltage * currents[2],
    ]
    const phaseActive: [number, number, number] = [
      phaseVoltage * currents[0] * Math.cos(degToRad(angles[0])),
      phaseVoltage * currents[1] * Math.cos(degToRad(angles[1])),
      phaseVoltage * currents[2] * Math.cos(degToRad(angles[2])),
    ]
    const phaseReactive: [number, number, number] = [
      phaseVoltage * currents[0] * Math.sin(degToRad(angles[0])),
      phaseVoltage * currents[1] * Math.sin(degToRad(angles[1])),
      phaseVoltage * currents[2] * Math.sin(degToRad(angles[2])),
    ]
    const apparentPower = phaseApparent[0] + phaseApparent[1] + phaseApparent[2]
    const activePower = phaseActive[0] + phaseActive[1] + phaseActive[2]
    const reactivePower = phaseReactive[0] + phaseReactive[1] + phaseReactive[2]
    const equivalentPhaseCurrent = (currents[0] + currents[1] + currents[2]) / 3
    const equivalentLineCurrent =
      input.connection === 'star' ? equivalentPhaseCurrent : lineCurrent ?? equivalentPhaseCurrent

    steps.push({
      title: 'Vermogen per fase',
      formula: 'S1 = Uf · If1 ,  P1 = Uf · If1 · cos(φ1) ,  Q1 = Uf · If1 · sin(φ1)',
      substitution: `Uf = ${formatNumber(phaseVoltage, 6)} V`,
      result: `S1 = ${formatQuantity(phaseApparent[0], 'VA')}, S2 = ${formatQuantity(phaseApparent[1], 'VA')}, S3 = ${formatQuantity(phaseApparent[2], 'VA')}`,
    })
    steps.push({
      title: 'Totale vermogens',
      formula: 'Stot = S1 + S2 + S3 ,  Ptot = P1 + P2 + P3 ,  Qtot = Q1 + Q2 + Q3',
      substitution: `Ptot = ${formatNumber(phaseActive[0], 4)} + ${formatNumber(phaseActive[1], 4)} + ${formatNumber(phaseActive[2], 4)}`,
      result: `S = ${formatQuantity(apparentPower, 'VA')}, P = ${formatQuantity(activePower, 'W')}, Q = ${formatQuantity(reactivePower, 'var')}`,
    })

    const powerFactor = apparentPower === 0 ? 0 : activePower / apparentPower
    steps.push({
      title: 'Arbeidsfactor',
      formula: 'AF = Ptot / Stot',
      substitution: `AF = ${formatNumber(activePower, 6)} / ${formatNumber(apparentPower, 6)}`,
      result: formatNumber(powerFactor, 4),
    })

    return succeed(
      {
        connection: input.connection,
        lineVoltage,
        phaseVoltage,
        lineCurrent: equivalentLineCurrent,
        phaseCurrent: equivalentPhaseCurrent,
        phaseDeg,
        apparentPower,
        activePower,
        reactivePower,
        powerFactor,
        phaseApparent,
        phaseActive,
        phaseReactive,
      },
      steps,
    )
  }

  if (lineCurrent === undefined || phaseCurrent === undefined) {
    return fail(['Geef de lijnstroom IL of de fasestroom If op.'])
  }

  const apparentPower = threePhaseApparent(lineVoltage, lineCurrent)
  const activePower = apparentPower * Math.cos(degToRad(phaseDeg))
  const reactivePower = apparentPower * Math.sin(degToRad(phaseDeg))
  const powerFactor = Math.cos(degToRad(phaseDeg))
  const phaseApparentValue = phaseVoltage * phaseCurrent

  steps.push({
    title: 'Schijnbaar vermogen',
    formula: 'Stot = √3 · UL · IL',
    substitution: `Stot = √3 · ${formatNumber(lineVoltage, 6)} · ${formatNumber(lineCurrent, 6)}`,
    result: formatQuantity(apparentPower, 'VA'),
  })
  steps.push({
    title: 'Actief vermogen',
    formula: 'Ptot = √3 · UL · IL · cos(φ)',
    substitution: `Ptot = √3 · ${formatNumber(lineVoltage, 6)} · ${formatNumber(lineCurrent, 6)} · cos(${formatNumber(phaseDeg, 6)}°)`,
    result: formatQuantity(activePower, 'W'),
  })
  steps.push({
    title: 'Reactief vermogen',
    formula: 'Qtot = √3 · UL · IL · sin(φ)',
    substitution: `Qtot = √3 · ${formatNumber(lineVoltage, 6)} · ${formatNumber(lineCurrent, 6)} · sin(${formatNumber(phaseDeg, 6)}°)`,
    result: formatQuantity(reactivePower, 'var'),
  })
  steps.push({
    title: 'Arbeidsfactor',
    formula: 'AF = Ptot / Stot',
    substitution: `AF = ${formatNumber(activePower, 6)} / ${formatNumber(apparentPower, 6)}`,
    result: `${formatNumber(powerFactor, 4)}  (φ = ${formatAngle(phaseDeg)})`,
  })
  steps.push({
    title: 'Vermogen per fase bij gelijkmatige belasting',
    formula: 'S1 = Uf · If1 ,  Stot = S1 + S2 + S3',
    substitution: `S1 = ${formatNumber(phaseVoltage, 6)} · ${formatNumber(phaseCurrent, 6)}`,
    result: formatQuantity(phaseApparentValue, 'VA'),
  })

  return succeed(
    {
      connection: input.connection,
      lineVoltage,
      phaseVoltage,
      lineCurrent,
      phaseCurrent,
      phaseDeg,
      apparentPower,
      activePower,
      reactivePower,
      powerFactor,
      phaseApparent: [phaseApparentValue, phaseApparentValue, phaseApparentValue],
      phaseActive: [activePower / 3, activePower / 3, activePower / 3],
      phaseReactive: [reactivePower / 3, reactivePower / 3, reactivePower / 3],
    },
    steps,
  )
}
