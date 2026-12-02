export type ChartTargets = { low: number; fastingHigh: number; high: number }
/** Day indexes (0 = 14 days ago) to shade, for example the highest steroid dose. */
export type ShadedRange = { from: number; to: number; label: string }

export function GlucoseChart({
  fasting,
  evening,
  targets,
  shaded,
}: {
  fasting: number[]
  evening: number[]
  targets: ChartTargets
  shaded?: ShadedRange
}) {
  const { low, fastingHigh, high } = targets
  if (fasting.length < 2 || evening.length !== fasting.length)
    return <p className="text-sm text-muted">Not enough readings to draw the chart.</p>
  const W = 640, H = 220, L = 36, R = 96, T = 10, B = 26
  const ymin = 50, ymax = 260
  const n = fasting.length - 1
  const x = (i: number) => L + (i * (W - L - R)) / n
  const y = (v: number) => T + ((ymax - v) * (H - T - B)) / (ymax - ymin)

  const series = [
    { data: evening, color: '#c2412d', label: 'Evening' },
    { data: fasting, color: '#2f5d46', label: 'Fasting' },
  ]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label={`Fasting and evening glucose for 14 days. Fasting target ${low} to ${fastingHigh}, evening limit ${high} mg/dL`}
    >
      <rect x={L} y={y(fastingHigh)} width={W - L - R} height={y(low) - y(fastingHigh)} fill="#e1f2e8" rx={6} />
      <text x={L + 8} y={y(low) - 8} fontSize={12} fill="#2e8a57">
        Fasting target {low}–{fastingHigh}
      </text>
      <line x1={L} x2={W - R} y1={y(high)} y2={y(high)} stroke="#c2412d" strokeDasharray="4 4" opacity={0.6} />
      <text x={L + 8} y={y(high) - 6} fontSize={12} fill="#c2412d">
        Evening limit {high}
      </text>

      {shaded && (
        <>
          <rect
            x={x(shaded.from)}
            y={T}
            width={x(shaded.to) - x(shaded.from)}
            height={H - T - B}
            fill="#fbf0db"
            opacity={0.8}
          />
          <text x={x(shaded.from) + 6} y={T + 14} fontSize={12} fill="#9a6410">
            {shaded.label}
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
          ['14 days ago', 0, 'start'],
          ['7 days ago', 7, 'middle'],
          ['Today', n, 'end'],
        ] as const
      ).map(([s, i, a]) => (
        <text key={s} x={x(i)} y={H - 6} fontSize={11} fill="#66746b" textAnchor={a}>
          {s}
        </text>
      ))}

      {series.map(({ data, color, label }) => (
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
          <text x={W - R + 10} y={y(data[n]) + 4} fontSize={12} fontWeight={600} fill={color}>
            {label} {data[n]}
          </text>
        </g>
      ))}
    </svg>
  )
}
