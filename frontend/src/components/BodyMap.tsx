import { ZONES } from '../data/mock'
import type { ZoneId } from '../data/mock'
import { useLang } from '../i18n'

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

/**
 * Front and back views of one body. Belly and thigh sites are on the front; arm
 * sites are on the back of the upper arm, so they sit on the back view. The body
 * is drawn from capsules merged by a "goo" filter (blur + alpha threshold), the
 * 2D version of the smooth 3D body. A mark at the navel shows the zone it keeps clear.
 *
 * Front view: the patient's right side is on the viewer's left.
 * Back view: the patient's right side is on the viewer's right.
 */
const FIG_W = 130
const BACK_X = 150 // back figure offset

type Rect = { x: number; y: number; w: number; h: number; r?: number }
const SHAPES: Record<ZoneId, Rect> = {
  bellyR: { x: 37, y: 102, w: 22, h: 34 },
  bellyL: { x: 71, y: 102, w: 22, h: 34 },
  thighR: { x: 39, y: 160, w: 20, h: 44 },
  thighL: { x: 71, y: 160, w: 20, h: 44 },
  // back view: her right arm is on the viewer's right
  armR: { x: BACK_X + 102, y: 74, w: 14, h: 36, r: -8 },
  armL: { x: BACK_X + 14, y: 74, w: 14, h: 36, r: 8 },
}

function Silhouette({ x }: { x: number }) {
  const side = (s: 1 | -1) => {
    const X = (v: number) => 65 + s * (65 - v)
    return (
      <>
        <line x1={X(25)} y1={64} x2={X(17)} y2={118} strokeWidth={18} />
        <line x1={X(17)} y1={118} x2={X(12)} y2={166} strokeWidth={15} />
        <ellipse cx={X(11)} cy={176} rx={8} ry={10} />
        <line x1={X(49)} y1={150} x2={X(49)} y2={214} strokeWidth={28} />
        <line x1={X(49)} y1={214} x2={X(50)} y2={268} strokeWidth={19} />
        <ellipse cx={X(50)} cy={279} rx={10} ry={6} />
      </>
    )
  }
  return (
    <g transform={`translate(${x} 0)`} filter="url(#goo)" fill="#dfe7e2" stroke="#dfe7e2" strokeLinecap="round">
      <ellipse cx={65} cy={26} rx={16} ry={20} stroke="none" />
      <rect x={58} y={40} width={14} height={16} stroke="none" />
      <ellipse cx={65} cy={63} rx={40} ry={11} stroke="none" />
      <ellipse cx={65} cy={80} rx={34} ry={26} stroke="none" />
      <ellipse cx={65} cy={114} rx={30} ry={26} stroke="none" />
      <ellipse cx={65} cy={144} rx={37} ry={22} stroke="none" />
      {side(1)}
      {side(-1)}
    </g>
  )
}

export function BodyMap(props: PickProps | HeatProps) {
  const { t } = useLang()
  const max = props.mode === 'heat' ? Math.max(1, ...Object.values(props.counts)) : 1

  const fillFor = (id: ZoneId) => {
    if (props.mode === 'heat') {
      const c = props.counts[id]
      return c === 0 ? '#eef2ef' : `rgba(194,65,45,${0.18 + (c / max) * 0.8})`
    }
    if (id === props.chosen) return '#2e8a57'
    if (id === props.suggested && !props.chosen) return '#2f5d46'
    if (id === props.last) return '#f0c4bb'
    return '#c4d4ca'
  }

  return (
    <svg
      viewBox={`0 -4 ${BACK_X + FIG_W} 306`}
      className="h-auto w-full"
      role={props.mode === 'pick' ? 'group' : 'img'}
      aria-label={props.mode === 'pick' ? t('body.pick') : 'Injection sites in the last 14 days'}
    >
      <defs>
        <filter id="goo" x="-20%" y="-10%" width="140%" height="120%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" />
        </filter>
      </defs>

      <Silhouette x={0} />
      <Silhouette x={BACK_X} />
      {/* navel: injections stay about 5 cm away from it */}
      <circle cx={65} cy={119} r={2.5} fill="#b3c2b8" />
      <circle cx={65} cy={119} r={9} fill="none" stroke="#b3c2b8" strokeDasharray="2 2" />
      {/* spine on the back view */}
      <line x1={BACK_X + 65} y1={52} x2={BACK_X + 65} y2={140} stroke="#cdd8d1" strokeWidth={1.5} />

      <text x={65} y={300} textAnchor="middle" fontSize={13} fill="#66746b">
        {t('body.front')}
      </text>
      <text x={BACK_X + 65} y={300} textAnchor="middle" fontSize={13} fill="#66746b">
        {t('body.back')}
      </text>

      {ZONES.map((z) => {
        const s = SHAPES[z.id]
        const cx = s.x + s.w / 2
        const cy = s.y + s.h / 2
        const rot = s.r ? `rotate(${s.r} ${cx} ${cy})` : undefined
        const fill = fillFor(z.id)

        if (props.mode === 'heat') {
          const c = props.counts[z.id]
          return (
            <g key={z.id} transform={rot} role="img" aria-label={`${z.label}: ${c}`}>
              <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={9} fill={fill} />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={c / max > 0.5 ? '#fff' : '#17211b'}>
                {c}
              </text>
            </g>
          )
        }

        const chosen = z.id === props.chosen
        return (
          <g
            key={z.id}
            transform={rot}
            tabIndex={0}
            role="button"
            aria-label={t(`zone.${z.id}`)}
            aria-pressed={chosen}
            className="cursor-pointer outline-none [&:focus-visible>rect:nth-child(2)]:stroke-ink"
            onClick={() => props.onPick(z.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                props.onPick(z.id)
              }
            }}
          >
            {/* larger invisible hit area for older fingers */}
            <rect x={s.x - 6} y={s.y - 6} width={s.w + 12} height={s.h + 12} fill="transparent" />
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={9} fill={fill} stroke="#fff" strokeWidth={2} />
            {chosen && (
              <path d={`M${cx - 5} ${cy} l4 4 l7 -8`} fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </g>
        )
      })}
    </svg>
  )
}
