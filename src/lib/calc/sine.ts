import { formatAngle, formatNumber, formatQuantity } from '../format'
import { degToRad, radToDeg, SQRT2, TWO_OVER_PI } from '../math'
import { nearlyEqual } from '../parse'
import { fail, succeed, type CalcResult, type CalcStep } from '../types'

export type SineInput = {
  frequency?: number
  period?: number
  omega?: number
  voltagePeak?: number
  voltageRms?: number
  currentPeak?: number
  currentRms?: number
  phi0Deg?: number
  time?: number
  voltagePhaseDeg?: number
  currentPhaseDeg?: number
}

export type SineValues = {
  frequency?: number
  period?: number
  omega?: number
  voltagePeak?: number
  voltageRms?: number
  voltagePeakToPeak?: number
  voltageAverage?: number
  currentPeak?: number
  currentRms?: number
  currentPeakToPeak?: number
  currentAverage?: number
  phi0Deg?: number
  phi0Rad?: number
  time?: number
  instantaneousPhaseRad?: number
  instantaneousPhaseDeg?: number
  instantaneousVoltage?: number
  voltagePhaseDeg?: number
  currentPhaseDeg?: number
  phaseShiftDeg?: number
  phaseShiftRad?: number
}

function positive(name: string, value: number | undefined, errors: string[]): void {
  if (value !== undefined && !(value > 0)) {
    errors.push(`${name} moet groter zijn dan 0.`)
  }
}

export function frequencyFromPeriod(period: number): number {
  return 1 / period
}

export function periodFromFrequency(frequency: number): number {
  return 1 / frequency
}

export function omegaFromFrequency(frequency: number): number {
  return 2 * Math.PI * frequency
}

export function frequencyFromOmega(omega: number): number {
  return omega / (2 * Math.PI)
}

export function peakFromRms(rms: number): number {
  return SQRT2 * rms
}

export function rmsFromPeak(peak: number): number {
  return peak / SQRT2
}

export function peakToPeakFromPeak(peak: number): number {
  return 2 * peak
}

export function averageFromPeak(peak: number): number {
  return TWO_OVER_PI * peak
}

export function instantaneousPhase(phi0Rad: number, omega: number, time: number): number {
  return phi0Rad + omega * time
}

export function instantaneousVoltage(peak: number, phaseRad: number): number {
  return peak * Math.sin(phaseRad)
}

export function phaseShiftDeg(voltagePhaseDeg: number, currentPhaseDeg: number): number {
  return voltagePhaseDeg - currentPhaseDeg
}

export function computeSine(input: SineInput): CalcResult<SineValues> {
  const errors: string[] = []
  positive('Frequentie f', input.frequency, errors)
  positive('Periode T', input.period, errors)
  positive('Hoeksnelheid ω', input.omega, errors)
  positive('Topwaarde Um', input.voltagePeak, errors)
  positive('Effectieve spanning U', input.voltageRms, errors)
  positive('Topwaarde Im', input.currentPeak, errors)
  positive('Effectieve stroom I', input.currentRms, errors)

  if (input.time !== undefined && !Number.isFinite(input.time)) {
    errors.push('Tijd t moet een geldig getal zijn.')
  }

  const timeSources = [input.frequency, input.period, input.omega].filter(
    (value) => value !== undefined,
  )
  if (timeSources.length === 0 && (input.phi0Deg !== undefined || input.time !== undefined)) {
    errors.push('Geef f, T of ω op om de ogenblikkelijke fase te berekenen.')
  }

  if (errors.length > 0) {
    return fail(errors)
  }

  const steps: CalcStep[] = []
  const values: SineValues = {}

  let frequency = input.frequency
  if (frequency === undefined && input.period !== undefined) {
    frequency = frequencyFromPeriod(input.period)
    steps.push({
      title: 'Frequentie uit periode',
      formula: 'f = 1 / T',
      substitution: `f = 1 / ${formatNumber(input.period, 6)}`,
      result: formatQuantity(frequency, 'Hz'),
    })
  }
  if (frequency === undefined && input.omega !== undefined) {
    frequency = frequencyFromOmega(input.omega)
    steps.push({
      title: 'Frequentie uit hoeksnelheid',
      formula: 'f = ω / (2π)',
      substitution: `f = ${formatNumber(input.omega, 6)} / (2π)`,
      result: formatQuantity(frequency, 'Hz'),
    })
  }

  if (frequency !== undefined && input.period !== undefined) {
    const expected = periodFromFrequency(frequency)
    if (!nearlyEqual(expected, input.period, 1e-6, 1e-12)) {
      return fail(['f en T horen bij elkaar via f = 1/T. Pas één van beide aan.'])
    }
  }
  if (frequency !== undefined && input.omega !== undefined) {
    const expected = omegaFromFrequency(frequency)
    if (!nearlyEqual(expected, input.omega, 1e-6, 1e-9)) {
      return fail(['f en ω horen bij elkaar via ω = 2π · f. Pas één van beide aan.'])
    }
  }

  if (frequency !== undefined) {
    values.frequency = frequency
    const period = periodFromFrequency(frequency)
    const omega = omegaFromFrequency(frequency)
    values.period = period
    values.omega = omega

    if (input.frequency !== undefined) {
      steps.push({
        title: 'Periode',
        formula: 'T = 1 / f',
        substitution: `T = 1 / ${formatNumber(frequency, 6)}`,
        result: formatQuantity(period, 's'),
      })
    } else if (input.period !== undefined) {
      steps.push({
        title: 'Periode',
        formula: 'T = 1 / f',
        substitution: `T = ${formatNumber(input.period, 6)} s (gegeven)`,
        result: formatQuantity(period, 's'),
      })
    }

    steps.push({
      title: 'Hoeksnelheid',
      formula: 'ω = 2π · f',
      substitution: `ω = 2π · ${formatNumber(frequency, 6)}`,
      result: formatQuantity(omega, 'rad/s'),
    })
  }

  let voltagePeak = input.voltagePeak
  if (voltagePeak === undefined && input.voltageRms !== undefined) {
    voltagePeak = peakFromRms(input.voltageRms)
    steps.push({
      title: 'Topspanning uit effectieve spanning',
      formula: 'Um = √2 · U',
      substitution: `Um = √2 · ${formatNumber(input.voltageRms, 6)}`,
      result: formatQuantity(voltagePeak, 'V'),
    })
  }
  if (voltagePeak !== undefined && input.voltageRms !== undefined) {
    const expected = rmsFromPeak(voltagePeak)
    if (!nearlyEqual(expected, input.voltageRms, 1e-6, 1e-9)) {
      return fail(['Um en U horen bij elkaar via Um = √2 · U. Pas één van beide aan.'])
    }
  }
  if (voltagePeak !== undefined) {
    const voltageRms = rmsFromPeak(voltagePeak)
    const voltagePeakToPeak = peakToPeakFromPeak(voltagePeak)
    const voltageAverage = averageFromPeak(voltagePeak)
    values.voltagePeak = voltagePeak
    values.voltageRms = voltageRms
    values.voltagePeakToPeak = voltagePeakToPeak
    values.voltageAverage = voltageAverage

    if (input.voltagePeak !== undefined) {
      steps.push({
        title: 'Effectieve spanning',
        formula: 'U = Um / √2',
        substitution: `U = ${formatNumber(voltagePeak, 6)} / √2`,
        result: formatQuantity(voltageRms, 'V'),
      })
    }
    steps.push({
      title: 'Top-tot-topspanning',
      formula: 'Utt = 2 · Um',
      substitution: `Utt = 2 · ${formatNumber(voltagePeak, 6)}`,
      result: formatQuantity(voltagePeakToPeak, 'V'),
    })
    steps.push({
      title: 'Gemiddelde spanning na gelijkrichting',
      formula: 'Ug = (2 / π) · Um',
      substitution: `Ug = (2 / π) · ${formatNumber(voltagePeak, 6)}`,
      result: formatQuantity(voltageAverage, 'V'),
    })
  }

  let currentPeak = input.currentPeak
  if (currentPeak === undefined && input.currentRms !== undefined) {
    currentPeak = peakFromRms(input.currentRms)
    steps.push({
      title: 'Topstroom uit effectieve stroom',
      formula: 'Im = √2 · I',
      substitution: `Im = √2 · ${formatNumber(input.currentRms, 6)}`,
      result: formatQuantity(currentPeak, 'A'),
    })
  }
  if (currentPeak !== undefined && input.currentRms !== undefined) {
    const expected = rmsFromPeak(currentPeak)
    if (!nearlyEqual(expected, input.currentRms, 1e-6, 1e-9)) {
      return fail(['Im en I horen bij elkaar via Im = √2 · I. Pas één van beide aan.'])
    }
  }
  if (currentPeak !== undefined) {
    const currentRms = rmsFromPeak(currentPeak)
    const currentPeakToPeak = peakToPeakFromPeak(currentPeak)
    const currentAverage = averageFromPeak(currentPeak)
    values.currentPeak = currentPeak
    values.currentRms = currentRms
    values.currentPeakToPeak = currentPeakToPeak
    values.currentAverage = currentAverage

    if (input.currentPeak !== undefined) {
      steps.push({
        title: 'Effectieve stroom',
        formula: 'I = Im / √2',
        substitution: `I = ${formatNumber(currentPeak, 6)} / √2`,
        result: formatQuantity(currentRms, 'A'),
      })
    }
    steps.push({
      title: 'Top-tot-topstroom',
      formula: 'Itt = 2 · Im',
      substitution: `Itt = 2 · ${formatNumber(currentPeak, 6)}`,
      result: formatQuantity(currentPeakToPeak, 'A'),
    })
    steps.push({
      title: 'Gemiddelde stroom na gelijkrichting',
      formula: 'Ig = (2 / π) · Im',
      substitution: `Ig = (2 / π) · ${formatNumber(currentPeak, 6)}`,
      result: formatQuantity(currentAverage, 'A'),
    })
  }

  if (input.phi0Deg !== undefined) {
    const phi0Rad = degToRad(input.phi0Deg)
    values.phi0Deg = input.phi0Deg
    values.phi0Rad = phi0Rad
    steps.push({
      title: 'Beginfase in radialen',
      formula: 'α(rad) = α(°) · π / 180',
      substitution: `φ0 = ${formatNumber(input.phi0Deg, 6)} · π / 180`,
      result: `${formatNumber(phi0Rad, 4)} rad`,
    })
  }

  if (input.time !== undefined) {
    values.time = input.time
  }

  if (values.omega !== undefined && input.time !== undefined) {
    const phi0Rad = values.phi0Rad ?? 0
    const phaseRad = instantaneousPhase(phi0Rad, values.omega, input.time)
    const phaseDeg = radToDeg(phaseRad)
    values.instantaneousPhaseRad = phaseRad
    values.instantaneousPhaseDeg = phaseDeg
    steps.push({
      title: 'Ogenblikkelijke fase',
      formula: 'φt = φ0 + ω · t',
      substitution: `φt = ${formatNumber(phi0Rad, 6)} + ${formatNumber(values.omega, 6)} · ${formatNumber(input.time, 6)}`,
      result: `${formatNumber(phaseRad, 4)} rad = ${formatAngle(phaseDeg)}`,
    })

    if (voltagePeak !== undefined) {
      const ut = instantaneousVoltage(voltagePeak, phaseRad)
      values.instantaneousVoltage = ut
      steps.push({
        title: 'Ogenblikkelijke spanning',
        formula: 'ut = Um · sin(φt)',
        substitution: `ut = ${formatNumber(voltagePeak, 6)} · sin(${formatNumber(phaseRad, 6)})`,
        result: formatQuantity(ut, 'V'),
      })
    }
  }

  if (input.voltagePhaseDeg !== undefined) {
    values.voltagePhaseDeg = input.voltagePhaseDeg
  }
  if (input.currentPhaseDeg !== undefined) {
    values.currentPhaseDeg = input.currentPhaseDeg
  }
  if (input.voltagePhaseDeg !== undefined && input.currentPhaseDeg !== undefined) {
    const shift = phaseShiftDeg(input.voltagePhaseDeg, input.currentPhaseDeg)
    values.phaseShiftDeg = shift
    values.phaseShiftRad = degToRad(shift)
    steps.push({
      title: 'Faseverschuiving',
      formula: 'φ = φu − φi',
      substitution: `φ = ${formatNumber(input.voltagePhaseDeg, 6)}° − ${formatNumber(input.currentPhaseDeg, 6)}°`,
      result: `${formatAngle(shift)} = ${formatNumber(values.phaseShiftRad, 4)} rad`,
    })
  }

  if (steps.length === 0) {
    return fail(['Vul minstens één grootheid in: f, T, ω, Um, U, Im of I.'])
  }

  return succeed(values, steps)
}
