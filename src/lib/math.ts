export const SQRT2 = Math.SQRT2
export const SQRT3 = Math.sqrt(3)
export const TWO_OVER_PI = 2 / Math.PI

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function radToDeg(radians: number): number {
  return (radians * 180) / Math.PI
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function hypot2(a: number, b: number): number {
  return Math.hypot(a, b)
}

export function safeDiv(numerator: number, denominator: number): number | null {
  if (denominator === 0) {
    return null
  }
  return numerator / denominator
}
