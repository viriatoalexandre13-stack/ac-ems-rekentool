import { formatNumber } from '../../lib/format'

type PowerTriangleProps = {
  activePower: number
  reactivePower: number
  apparentPower: number
  phaseDeg: number
}

export function PowerTriangle({
  activePower,
  reactivePower,
  apparentPower,
  phaseDeg,
}: PowerTriangleProps) {
  const originX = 48
  const inductive = reactivePower >= 0
  const originY = inductive ? 214 : 78
  const max = Math.max(Math.abs(activePower), Math.abs(reactivePower), apparentPower, 1)
  const scale = 128 / max
  const px = originX + Math.abs(activePower) * scale
  const qy = originY - reactivePower * scale
  const sLabelY = inductive ? Math.min(originY, qy) - 12 : Math.max(originY, qy) + 20

  return (
    <svg className="diagram" viewBox="0 0 360 280" role="img" aria-label="Vermogensdriehoek">
      <rect width="360" height="280" rx="16" fill="#f7f3ea" />
      <text x="18" y="28" fill="#5c564c" fontSize="13">
        φ = {formatNumber(phaseDeg, 2)}°
      </text>
      <line x1={originX} y1={originY} x2={px} y2={originY} stroke="#0f6e6b" strokeWidth="3" />
      <line x1={px} y1={originY} x2={px} y2={qy} stroke="#c45c26" strokeWidth="3" />
      <line x1={originX} y1={originY} x2={px} y2={qy} stroke="#1d4e89" strokeWidth="3" />
      <text x={(originX + px) / 2} y={inductive ? originY + 20 : originY - 10} textAnchor="middle" fill="#0f6e6b" fontSize="13">
        P = {formatNumber(activePower, 1)} W
      </text>
      <text x={Math.min(px + 10, 246)} y={(originY + qy) / 2 + 4} fill="#c45c26" fontSize="13">
        Q = {formatNumber(reactivePower, 1)} var
      </text>
      <text x={(originX + px) / 2} y={sLabelY} textAnchor="middle" fill="#1d4e89" fontSize="13">
        S = {formatNumber(apparentPower, 1)} VA
      </text>
    </svg>
  )
}
