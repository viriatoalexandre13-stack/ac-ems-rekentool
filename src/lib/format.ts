const SMALL = 1e-3
const LARGE = 1e6

export function formatNumber(value: number, digits = 4): string {
  if (!Number.isFinite(value)) {
    return '—'
  }
  if (Object.is(value, -0) || Math.abs(value) < 1e-15) {
    return '0'
  }

  const abs = Math.abs(value)
  if (abs >= LARGE || abs < SMALL) {
    return value
      .toExponential(Math.min(digits, 4))
      .replace('.', ',')
      .replace('e+', '·10^')
      .replace('e-', '·10^-')
      .replace('e', '·10^')
  }

  return value.toLocaleString('nl-BE', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  })
}

export function formatQuantity(value: number, unit: string, digits = 4): string {
  return `${formatNumber(value, digits)} ${unit}`.trim()
}

export function formatAngle(degrees: number, digits = 2): string {
  return `${formatNumber(degrees, digits)}°`
}

export function formatSubstitution(parts: Array<string | number>): string {
  return parts
    .map((part) => (typeof part === 'number' ? formatNumber(part, 6) : part))
    .join(' ')
}
