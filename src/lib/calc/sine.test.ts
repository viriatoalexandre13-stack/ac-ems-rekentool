import { describe, expect, it } from 'vitest'
import {
  averageFromPeak,
  computeSine,
  frequencyFromPeriod,
  omegaFromFrequency,
  peakFromRms,
  peakToPeakFromPeak,
  periodFromFrequency,
  phaseShiftDeg,
  rmsFromPeak,
} from './sine'

describe('sinussignaal', () => {
  it('zet frequentie om naar periode en hoeksnelheid', () => {
    expect(periodFromFrequency(50)).toBeCloseTo(0.02, 12)
    expect(frequencyFromPeriod(0.02)).toBeCloseTo(50, 12)
    expect(omegaFromFrequency(50)).toBeCloseTo(2 * Math.PI * 50, 10)
  })

  it('zet effectieve waarde om naar topwaarde', () => {
    expect(peakFromRms(230)).toBeCloseTo(230 * Math.SQRT2, 10)
    expect(rmsFromPeak(325.2691193458119)).toBeCloseTo(230, 8)
    expect(peakToPeakFromPeak(10)).toBe(20)
    expect(averageFromPeak(Math.PI)).toBeCloseTo(2, 12)
  })

  it('berekent faseverschuiving als φu − φi', () => {
    expect(phaseShiftDeg(0, -30)).toBe(30)
  })

  it('rekent een volledig 50 Hz-netsignaal uit', () => {
    const result = computeSine({
      frequency: 50,
      voltageRms: 230,
      currentRms: 10,
      phi0Deg: 0,
      time: 0.005,
      voltagePhaseDeg: 0,
      currentPhaseDeg: -30,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.values.period).toBeCloseTo(0.02, 12)
    expect(result.values.voltagePeak).toBeCloseTo(230 * Math.SQRT2, 8)
    expect(result.values.instantaneousVoltage).toBeCloseTo(230 * Math.SQRT2, 6)
    expect(result.values.phaseShiftDeg).toBe(30)
    expect(result.steps.some((step) => step.formula.includes('ω = 2π'))).toBe(true)
  })

  it('weigert inconsistente f en T', () => {
    const result = computeSine({ frequency: 50, period: 1 })
    expect(result.ok).toBe(false)
  })

  it('weigert niet-positieve frequentie', () => {
    const result = computeSine({ frequency: 0 })
    expect(result.ok).toBe(false)
  })
})
