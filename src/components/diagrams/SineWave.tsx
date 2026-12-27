import { formatNumber } from '../../lib/format'

type SineWaveProps = {
  peak?: number
  rms?: number
  period?: number
  phi0Deg?: number
}

export function SineWave({ peak = 1, rms, period = 0.02, phi0Deg = 0 }: SineWaveProps) {
  const width = 520
  const height = 240
  const mid = 128
  const amp = 68
  const phi0 = (phi0Deg * Math.PI) / 180
  const points = Array.from({ length: 161 }, (_, index) => {
    const x = 36 + (index / 160) * 460
    const angle = phi0 + (index / 160) * 4 * Math.PI
    const y = mid - Math.sin(angle) * amp
    return `${x},${y}`
  }).join(' ')

  const rmsY = rms && peak ? mid - (rms / peak) * amp : mid - amp / Math.SQRT2

  return (
    <svg className="diagram" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Sinusvormige wisselspanning">
      <rect x="0" y="0" width={width} height={height} rx="16" fill="#f7f3ea" />
      <line x1="36" y1={mid} x2="500" y2={mid} stroke="#8a8175" strokeWidth="1.2" />
      <line x1="36" y1="28" x2="36" y2="208" stroke="#8a8175" strokeWidth="1.2" />
      <line x1="36" y1={mid - amp} x2="500" y2={mid - amp} stroke="#c45c26" strokeDasharray="5 5" />
      <line x1="36" y1={rmsY} x2="500" y2={rmsY} stroke="#1d4e89" strokeDasharray="4 4" />
      <polyline points={points} fill="none" stroke="#0f6e6b" strokeWidth="2.6" />
      <text x="400" y="22" fill="#c45c26" fontSize="13">
        Um = {formatNumber(peak, 1)} V
      </text>
      <text x="400" y="40" fill="#1d4e89" fontSize="13">
        U = {formatNumber(rms ?? peak / Math.SQRT2, 1)} V
      </text>
      <text x="168" y="228" fill="#5c564c" fontSize="13">
        twee perioden · T = {formatNumber(period, 4)} s
      </text>
    </svg>
  )
}
