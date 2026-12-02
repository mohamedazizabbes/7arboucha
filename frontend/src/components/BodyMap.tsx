import { ZONES } from '../data/mock'
import type { ZoneId } from '../data/mock'

interface PickProps {
  mode: 'pick'
  suggested: ZoneId
  last: ZoneId
  chosen: ZoneId | null
  onPick: (z: ZoneId) => void
}
interface HeatProps {
  mode: 'heat'
  counts: Record<ZoneId, number>
}

const SILHOUETTE = '#e3e9e5'

export function BodyMap(props: PickProps | HeatProps) {
  const max = props.mode === 'heat' ? Math.max(1, ...Object.values(props.counts)) : 1

  return (
    <svg
      viewBox="0 0 200 300"
      className="h-auto w-full"
      role={props.mode === 'pick' ? 'group' : 'img'}
      aria-label={props.mode === 'pick' ? 'Injection zones' : 'Injection sites in the last 14 days'}
    >
      <circle cx={100} cy={30} r={22} fill={SILHOUETTE} />
      <rect x={56} y={58} width={88} height={130} rx={26} fill={SILHOUETTE} />
      <rect x={20} y={64} width={34} height={110} rx={16} fill={SILHOUETTE} />
      <rect x={146} y={64} width={34} height={110} rx={16} fill={SILHOUETTE} />
      <rect x={58} y={180} width={40} height={110} rx={16} fill={SILHOUETTE} />
      <rect x={102} y={180} width={40} height={110} rx={16} fill={SILHOUETTE} />

      {ZONES.map((z) => {
        if (props.mode === 'heat') {
          const c = props.counts[z.id]
          const fill = c === 0 ? '#f1f4f2' : `rgba(194,65,45,${0.15 + (c / max) * 0.8})`
          return (
            <g key={z.id}>
              <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={8} fill={fill} aria-label={`${z.label}: ${c}`} role="img" />
              <text
                x={z.x + z.w / 2}
                y={z.y + z.h / 2 + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={600}
                fill={c / max > 0.5 ? '#fff' : '#17211b'}
              >
                {c}
              </text>
            </g>
          )
        }
        const fill =
          z.id === props.chosen
            ? '#2e8a57'
            : z.id === props.suggested && !props.chosen
              ? '#2f5d46'
              : z.id === props.last
                ? '#f0c4bb'
                : '#c6d6cc'
        return (
          <rect
            key={z.id}
            x={z.x}
            y={z.y}
            width={z.w}
            height={z.h}
            rx={8}
            fill={fill}
            stroke="#fff"
            strokeWidth={2}
            tabIndex={0}
            role="button"
            aria-label={z.label}
            className="cursor-pointer focus:outline-none focus-visible:stroke-ink focus-visible:[stroke-width:3]"
            onClick={() => props.onPick(z.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                props.onPick(z.id)
              }
            }}
          />
        )
      })}
    </svg>
  )
}
