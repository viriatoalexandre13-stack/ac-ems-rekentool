export function parseLocaleNumber(raw: string): number | null {
  const normalized = raw.trim().replace(/\s/g, '').replace(',', '.')
  if (normalized === '' || normalized === '-' || normalized === '.' || normalized === '-.') {
    return null
  }
  if (!/^-?\d*\.?\d+(e[+-]?\d+)?$/i.test(normalized)) {
    return null
  }
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

export function nearlyEqual(a: number, b: number, rel = 1e-9, abs = 1e-12): boolean {
  return Math.abs(a - b) <= Math.max(abs, rel * Math.max(Math.abs(a), Math.abs(b)))
}

export function readNumber(value: string): number | undefined {
  if (value.trim() === '') {
    return undefined
  }
  return parseLocaleNumber(value) ?? Number.NaN
}

export function hasInvalidNumber(values: string[]): boolean {
  return values.some((value) => value.trim() !== '' && parseLocaleNumber(value) === null)
}
