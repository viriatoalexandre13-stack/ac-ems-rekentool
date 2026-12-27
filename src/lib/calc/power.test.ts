import { describe, expect, it } from 'vitest'
import {
  activePower,
  apparentPower,
  combineSourcePowers,
  compensationCapacitance,
  computeCompensation,
  computeComponentPower,
  computePower,
  powerFactor,
  reactivePower,
} from './power'

describe('AC-vermogen', () => {
  it('berekent S, P, Q en AF', () => {
    const phi = Math.PI / 6
    expect(apparentPower(230, 10)).toBe(2300)
    expect(activePower(230, 10, phi)).toBeCloseTo(2300 * Math.cos(phi), 10)
    expect(reactivePower(230, 10, phi)).toBeCloseTo(2300 * Math.sin(phi), 10)
    expect(powerFactor(1991.858, 2300)).toBeCloseTo(0.866, 3)
  })

  it('bouwt de vermogensdriehoek uit U, I en φ', () => {
    const result = computePower({ voltage: 230, current: 10, phaseDeg: 30 })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.apparentPower).toBeCloseTo(2300, 10)
    expect(result.values.powerFactor).toBeCloseTo(Math.cos(Math.PI / 6), 10)
    expect(result.steps.some((step) => step.formula.includes('AF = P / S'))).toBe(true)
  })

  it('berekent de compensatiecondensator volgens het formularium', () => {
    const result = computeCompensation({
      activePower: 5000,
      voltage: 230,
      frequency: 50,
      cosPhi1: 0.7,
      cosPhi2: 0.95,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const tan1 = Math.tan(Math.acos(0.7))
    const tan2 = Math.tan(Math.acos(0.95))
    const expected = compensationCapacitance(5000, tan1, tan2, 230, 50)
    expect(result.values.capacitance).toBeCloseTo(expected, 12)
    expect(result.steps.at(-1)?.formula).toContain('C = P')
  })

  it('berekent componentvermogens met het juiste teken voor QC', () => {
    const result = computeComponentPower({
      resistance: 10,
      resistorVoltage: 100,
      capacitiveReactance: 20,
      capacitorVoltage: 80,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.resistorPower).toBeCloseTo(1000, 10)
    expect(result.values.capacitorReactivePower).toBeCloseTo(-320, 10)
  })

  it('telt bronvermogens op', () => {
    const result = combineSourcePowers([100, 50], [40, -10])
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.activePower).toBe(150)
    expect(result.values.reactivePower).toBe(30)
    expect(result.values.apparentPower).toBeCloseTo(Math.hypot(150, 30), 10)
  })
})
