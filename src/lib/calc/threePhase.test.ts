import { describe, expect, it } from 'vitest'
import {
  computeThreePhase,
  deltaLineCurrent,
  starLineVoltage,
  threePhaseApparent,
} from './threePhase'

describe('driefasennetten', () => {
  it('zet ster- en driehoekgrootheden om', () => {
    expect(starLineVoltage(230)).toBeCloseTo(230 * Math.sqrt(3), 10)
    expect(deltaLineCurrent(10)).toBeCloseTo(10 * Math.sqrt(3), 10)
    expect(threePhaseApparent(400, 10)).toBeCloseTo(Math.sqrt(3) * 400 * 10, 8)
  })

  it('rekent een gelijkmatig sterrennet uit', () => {
    const result = computeThreePhase({
      connection: 'star',
      phaseVoltage: 230,
      lineCurrent: 16,
      phaseDeg: 25,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.lineVoltage).toBeCloseTo(230 * Math.sqrt(3), 8)
    expect(result.values.phaseCurrent).toBeCloseTo(16, 10)
    expect(result.values.apparentPower).toBeCloseTo(Math.sqrt(3) * result.values.lineVoltage * 16, 6)
    expect(result.steps.some((step) => step.formula.includes('UL = √3'))).toBe(true)
  })

  it('rekent een gelijkmatig driehoeksnet uit', () => {
    const result = computeThreePhase({
      connection: 'delta',
      lineVoltage: 400,
      phaseCurrent: 10,
      phaseDeg: 0,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.phaseVoltage).toBe(400)
    expect(result.values.lineCurrent).toBeCloseTo(10 * Math.sqrt(3), 8)
    expect(result.values.powerFactor).toBeCloseTo(1, 10)
  })

  it('telt ongelijke fasevermogens op', () => {
    const result = computeThreePhase({
      connection: 'star',
      phaseVoltage: 230,
      balanced: false,
      phaseCurrents: [10, 8, 12],
      phaseAnglesDeg: [0, 20, -15],
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.apparentPower).toBeCloseTo(230 * (10 + 8 + 12), 8)
  })
})
