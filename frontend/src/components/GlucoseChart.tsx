import type { Patient } from '../data/mock'
import { useTr } from '../dash-i18n'

export function GlucoseChart({ patient }: { patient: Patient }) {
  const tr = useTr()
  const { fasting, evening } = patient.glucose
  const { low, fastingHigh, high } = patient.target
  const W = 640, H = 220, L = 36, R = 96, T = 10, B = 26
  const ymin = 50, ymax = 260
  const n = fasting.length - 1
  const x = (i: number) => L + (i * (W - L - R)) / n
  const y = (v: number) => T + ((ymax - v) * (H - T - B)) / (ymax - ymin)

  const series = [
    { data: evening, color: '#c2412d', label: tr('Evening') },
    { data: fasting, color: '#2f5d46', label: tr('Fasting') },
  ]
  // End labels sit at their last value; push them apart when the two values are close.
  const [ye, yf] = [y(evening[n]), y(fasting[n])]
  const gap = 14 - Math.abs(yf - ye)
  const labelY = gap > 0 ? (ye <= yf ? [ye - gap / 2, yf + gap / 2] : [ye + gap / 2, yf - gap / 2]) : [ye, yf]
  // White halo so the data lines never run through the target labels.
  const halo = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label={`Fasting and evening glucose for 14 days. Fasting target ${low} to ${fastingHigh}, evening limit ${high} mg/dL`}
    >
      <rect x={L} y={y(fastingHigh)} width={W - L - R} height={y(low) - y(fastingHigh)} fill="#e1f2e8" rx={6} />
      <line x1={L} x2={W - R} y1={y(high)} y2={y(high)} stroke="#c2412d" strokeDasharray="4 4" opacity={0.6} />

      {patient.shadedWeek && (
        <>
          <rect
            x={x(patient.shadedWeek.from)}
            y={T}
            width={x(patient.shadedWeek.to) - x(patient.shadedWeek.from)}
            height={H - T - B}
            fill="#fbf0db"
            opacity={0.8}
          />
          <text x={x(patient.shadedWeek.from) + 6} y={T + 14} fontSize={12} fill="#9a6410">
            {tr(patient.shadedWeek.label)}
          </text>
        </>
      )}

      {[low, fastingHigh, high].map((v) => (
        <text key={v} x={L - 8} y={y(v) + 4} fontSize={11} fill="#66746b" textAnchor="end">
          {v}
        </text>
      ))}
      <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#e2e8e4" />
      {(
        [
          [tr('14 days ago'), 0, 'start'],
          [tr('7 days ago'), 7, 'middle'],
          [tr('Today'), n, 'end'],
        ] as const
      ).map(([s, i, a]) => (
        <text key={s} x={x(i)} y={H - 6} fontSize={11} fill="#66746b" textAnchor={a}>
          {s}
        </text>
      ))}

      {series.map(({ data, color, label }, k) => (
        <g key={label}>
          <polyline
            points={data.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx={x(n)} cy={y(data[n])} r={4} fill={color} />
          <text x={W - R + 10} y={labelY[k] + 4} fontSize={12} fontWeight={600} fill={color}>
            {label} {data[n]}
          </text>
        </g>
      ))}

      <text x={L + 8} y={y(low) - 8} fontSize={12} fill="#2e8a57" {...halo} stroke="#e1f2e8">
        {tr('Fasting target {a}–{b}', { a: low, b: fastingHigh })}
      </text>
      <text x={L + 8} y={y(high) - 6} fontSize={12} fill="#c2412d" {...halo}>
        {tr('Evening limit {h}', { h: high })}
      </text>
    </svg>
  )
}
