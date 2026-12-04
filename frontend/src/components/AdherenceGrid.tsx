import { DAYS } from '../data/mock'
import { useTr } from '../dash-i18n'
import type { DoseStatus, Med, Patient } from '../data/mock'

/**
 * Each dose shows how we know it happened. Only the pen cap is a sensor ("verified");
 * a button tap or SMS is self-reported, and a family confirmation is reported by family.
 */
type Kind = 'pen' | DoseStatus
const cell: Record<Kind, { cls: string; sym: string; name: string }> = {
  pen: { cls: 'bg-forest-deep text-white', sym: 'P', name: 'pen cap, verified' },
  ok: { cls: 'bg-ok text-white', sym: '✓', name: 'self-reported' },
  family: { cls: 'bg-teal text-white', sym: 'F', name: 'confirmed by family' },
  missed: { cls: 'bg-alert text-white', sym: '✕', name: 'missed' },
  due: { cls: 'bg-line text-muted', sym: '', name: 'due' },
}
const kindOf = (s: DoseStatus, m: Med): Kind => (s === 'ok' && m.injection ? 'pen' : s)

export function AdherenceGrid({ patient, today }: { patient: Patient; today: Record<string, DoseStatus> }) {
  const tr = useTr()
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th />
            {DAYS.map((d) => (
              <th key={d} className="pb-2 text-center font-normal text-muted">
                {tr(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {patient.meds.map((m) => (
            <tr key={m.id}>
              <td className="whitespace-nowrap py-1 pr-3">
                {tr(m.name)} <span className="text-muted">{m.time}</span>
              </td>
              {[...patient.history[m.id], today[m.id] ?? 'due'].map((st, i) => {
                const s = kindOf(st, m)
                return (
                <td key={i} className="py-1 text-center">
                  <span
                    title={`${tr(DAYS[i])}: ${tr(cell[s].name)}`}
                    aria-label={`${tr(DAYS[i])}: ${tr(cell[s].name)}`}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${cell[s].cls}`}
                  >
                    {cell[s].sym}
                  </span>
                </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        {(Object.keys(cell) as Kind[]).filter((k) => k !== 'pen' || patient.meds.some((m) => m.injection)).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <i className={`inline-block h-3 w-3 rounded ${cell[k].cls}`} />
            {((n) => n[0].toUpperCase() + n.slice(1))(tr(cell[k].name))}
          </span>
        ))}
      </div>
    </div>
  )
}
