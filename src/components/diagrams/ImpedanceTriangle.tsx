import { formatNumber } from '../../lib/format'

type ImpedanceTriangleProps = {
  resistance: number
  reactance: number
  impedance: number
  phaseDeg: number
}

export function ImpedanceTriangle({
  resistance,
  reactance,
  impedance,
  phaseDeg,
}: ImpedanceTriangleProps) {
  const width = 360
  const height = 280
  const originX = 48
  const inductive = reactance >= 0
  const originY = inductive ? 214 : 78
  const max = Math.max(Math.abs(resistance), Math.abs(reactance), impedance, 1)
  const scale = 128 / max
  const rx = originX + Math.max(Math.abs(resistance), 0.0001) * scale
  const yx = originY - reactance * scale
  const zLabelY = inductive ? Math.min(originY, yx) - 12 : Math.max(originY, yx) + 20

  return (
    <svg className="diagram" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Impedantiedriehoek">
      <rect width={width} height={height} rx="16" fill="#f7f3ea" />
      <text x="18" y="28" fill="#5c564c" fontSize="13">
        φ = {formatNumber(phaseDeg, 2)}° · {inductive ? 'inductief' : 'capacitief'}
      </text>
      <line x1={originX} y1={originY} x2={rx} y2={originY} stroke="#0f6e6b" strokeWidth="3" />
      <line x1={rx} y1={originY} x2={rx} y2={yx} stroke="#c45c26" strokeWidth="3" />
      <line x1={originX} y1={originY} x2={rx} y2={yx} stroke="#1d4e89" strokeWidth="3" />
      <text x={(originX + rx) / 2} y={inductive ? originY + 20 : originY - 10} textAnchor="middle" fill="#0f6e6b" fontSize="13">
        R = {formatNumber(resistance, 2)} Ω
      </text>
      <text x={Math.min(rx + 10, 246)} y={(originY + yx) / 2 + 4} fill="#c45c26" fontSize="13">
        X = {formatNumber(reactance, 2)} Ω
      </text>
      <text x={(originX + rx) / 2 - 8} y={zLabelY} textAnchor="middle" fill="#1d4e89" fontSize="13">
        Z = {formatNumber(impedance, 2)} Ω
      </text>
    </svg>
  )
}
