import { formatNumber } from '../../lib/format'

type PhasorDiagramProps = {
  phaseDeg: number
  voltageLabel?: string
  currentLabel?: string
}

export function PhasorDiagram({
  phaseDeg,
  voltageLabel = 'U',
  currentLabel = 'I',
}: PhasorDiagramProps) {
  const cx = 160
  const cy = 150
  const voltageLength = 100
  const currentLength = 78
  const currentAngle = (-phaseDeg * Math.PI) / 180
  const ux = cx + voltageLength
  const ix = cx + Math.cos(currentAngle) * currentLength
  const iy = cy + Math.sin(currentAngle) * currentLength
  const currentLabelX = ix + Math.cos(currentAngle) * 12
  const currentLabelY = iy + Math.sin(currentAngle) * 12 + 4

  return (
    <svg className="diagram" viewBox="0 0 320 290" role="img" aria-label="Fasordiagram van spanning en stroom">
      <rect width="320" height="290" rx="16" fill="#f7f3ea" />
      <text x="18" y="24" fill="#5c564c" fontSize="13">
        φ = {formatNumber(phaseDeg, 2)}° · spanning als referentie
      </text>
      <line x1="28" y1={cy} x2="292" y2={cy} stroke="#cfc6b8" />
      <line x1={cx} y1="40" x2={cx} y2="262" stroke="#cfc6b8" />
      <line x1={cx} y1={cy} x2={ux} y2={cy} stroke="#1d4e89" strokeWidth="3" markerEnd="url(#arrow-u)" />
      <line x1={cx} y1={cy} x2={ix} y2={iy} stroke="#c45c26" strokeWidth="3" markerEnd="url(#arrow-i)" />
      <defs>
        <marker id="arrow-u" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#1d4e89" />
        </marker>
        <marker id="arrow-i" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#c45c26" />
        </marker>
      </defs>
      <text x={ux + 8} y={cy - 10} fill="#1d4e89" fontSize="13">
        {voltageLabel}
      </text>
      <text x={currentLabelX} y={currentLabelY} fill="#c45c26" fontSize="13">
        {currentLabel}
      </text>
    </svg>
  )
}
