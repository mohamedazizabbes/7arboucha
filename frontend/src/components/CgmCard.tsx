import type { Patient } from '../data/mock'
import { Card, Sim } from './ui'
import { useTr } from '../dash-i18n'

/**
 * CGM trend rule (rules engine, not AI): slope over the last 15 minutes, and a
 * straight-line projection to the clinician's hypo limit. Trend alerts exist only
 * for patients with CGM data; finger-prick patients get threshold alerts.
 */
export function cgmTrend(p: Patient) {
  if (!p.cgm || p.cgm.length < 4) return null
  const now = p.cgm[p.cgm.length - 1]
  const rate = (now - p.cgm[p.cgm.length - 4]) / 15 // mg/dL per minute
  const arrow = rate <= -2 ? '↓↓' : rate <= -1 ? '↓' : rate >= 2 ? '↑↑' : rate >= 1 ? '↑' : '→'
  const minsToHypo = rate < 0 && now > p.target.hypo ? Math.round((now - p.target.hypo) / -rate) : null
  const alert = minsToHypo !== null && minsToHypo <= 30
  return { now, rate, arrow, minsToHypo, alert }
}

export function CgmCard({ patient: p }: { patient: Patient }) {
  const tr = useTr()
  const t = cgmTrend(p)
  if (!t || !p.cgm) return null
  const W = 520, H = 140, L = 30, R = 10, T = 10, B = 22
  const ymin = 40, ymax = 180
  const n = p.cgm.length - 1
  const x = (i: number) => L + (i * (W - L - R)) / n
  const y = (v: number) => T + ((ymax - v) * (H - T - B)) / (ymax - ymin)

  return (
    <Card>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="font-semibold">{tr('CGM, last 3 hours')}</h3>
        <Sim />
      </div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <span className={`text-4xl font-semibold ${t.alert ? 'text-alert' : ''}`}>{t.now}</span>{' '}
          <span className="text-2xl" aria-label={`trend ${t.rate.toFixed(1)} mg/dL per minute`}>
            {t.arrow}
          </span>
          <div className="text-sm text-muted">{tr('mg/dL, {r} per minute', { r: t.rate.toFixed(1) })}</div>
        </div>
        {t.alert && (
          <div role="alert" className="rounded-2xl bg-alert-soft px-4 py-2 text-sm text-alert">
            <b>{tr('Falling fast.')}</b> {tr('At this rate, under {h} in about {m} min. {name} and her family can see this alert.', { h: p.target.hypo, m: t.minsToHypo ?? '', name: p.name.split(' ')[0] })}
          </div>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" role="img" aria-label="CGM readings every 5 minutes for 3 hours">
        <rect x={L} y={y(p.target.high)} width={W - L - R} height={y(p.target.low) - y(p.target.high)} fill="#e1f2e8" rx={4} />
        <line x1={L} x2={W - R} y1={y(p.target.hypo)} y2={y(p.target.hypo)} stroke="#c2412d" strokeDasharray="4 4" opacity={0.6} />
        {[p.target.hypo, p.target.high].map((v) => (
          <text key={v} x={L - 6} y={y(v) + 4} fontSize={11} fill="#66746b" textAnchor="end">
            {v}
          </text>
        ))}
        <polyline
          points={p.cgm.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
          fill="none"
          stroke="#2f5d46"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={x(n)} cy={y(t.now)} r={4} fill={t.alert ? '#c2412d' : '#2f5d46'} />
        <text x={L} y={H - 4} fontSize={11} fill="#66746b">
          3 h ago
        </text>
        <text x={W - R} y={H - 4} fontSize={11} fill="#66746b" textAnchor="end">
          Now
        </text>
      </svg>
    </Card>
  )
}
