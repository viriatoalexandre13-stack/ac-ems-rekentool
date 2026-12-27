import { describe, expect, it } from 'vitest'
import {
  capacitiveReactance,
  computeReactance,
  computeRlc,
  inductiveReactance,
  parallelImpedance,
  resonanceFrequency,
  seriesImpedance,
} from './impedance'

describe('reactantie en RLC', () => {
  it('berekent XL en XC bij 50 Hz', () => {
    expect(inductiveReactance(50, 0.1)).toBeCloseTo(2 * Math.PI * 50 * 0.1, 10)
    expect(capacitiveReactance(50, 10e-6)).toBeCloseTo(1 / (2 * Math.PI * 50 * 10e-6), 8)
  })

  it('berekent serie-impedantie en resonantie', () => {
    const xl = 20
    const xc = 5
    expect(seriesImpedance(10, xl, xc)).toBeCloseTo(Math.hypot(10, 15), 12)
    expect(resonanceFrequency(0.1, 10e-6)).toBeCloseTo(1 / (2 * Math.PI * Math.sqrt(0.1 * 10e-6)), 8)
  })

  it('berekent parallel-impedantie volgens 1/Z', () => {
    const z = parallelImpedance(10, 20, 5)
    const expected = 1 / Math.hypot(1 / 10, 1 / 20 - 1 / 5)
    expect(z).toBeCloseTo(expected, 10)
  })

  it('levert stappen voor een serie-RLC-kring', () => {
    const result = computeRlc({
      topology: 'series',
      frequency: 50,
      resistance: 10,
      inductance: 0.1,
      capacitance: 100e-6,
      voltage: 230,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.impedance).toBeGreaterThan(10)
    expect(result.values.current).toBeCloseTo(230 / result.values.impedance, 10)
    expect(result.values.resonanceHz).toBeGreaterThan(0)
    expect(result.steps.some((step) => step.formula.startsWith('Z = √'))).toBe(true)
  })

  it('weigert een frequentie van 0', () => {
    expect(computeReactance({ frequency: 0, inductance: 0.1 }).ok).toBe(false)
  })
})
