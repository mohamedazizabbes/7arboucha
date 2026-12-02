import { DAYS } from '../data/mock'
import type { DoseStatus, Med, Patient } from '../data/mock'

/**
 * Each dose shows how we know it happened. Only the pen cap is a sensor ("verified");
 * a button tap or SMS is self-reported, and a family confirmation is reported by family.
 */
export type DoseKind = 'pen' | 'self' | 'family' | 'missed' | 'due'
const cell: Record<DoseKind, { cls: string; sym: string; name: string }> = {
  pen: { cls: 'bg-forest-deep text-white', sym: 'P', name: 'pen cap, verified' },
  self: { cls: 'bg-ok text-white', sym: '✓', name: 'self-reported' },
  family: { cls: 'bg-teal text-white', sym: 'F', name: 'confirmed by family' },
  missed: { cls: 'bg-alert text-white', sym: '✕', name: 'missed' },
  due: { cls: 'bg-line text-muted', sym: '', name: 'due' },
}

export type DoseRow = { med: { id: string; name: string; time: string; injection?: boolean }; cells: DoseKind[] }

/** The 7-day dose grid and its legend. Used with mock data and with the API's /doses. */
export function DoseGridTable({ days, rows }: { days: string[]; rows: DoseRow[] }) {
  const hasPen = rows.some((r) => r.med.injection || r.cells.includes('pen'))
  return (
    <div>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th />
            {days.map((d, i) => (
              <th key={`${d}-${i}`} className="pb-2 text-center font-normal text-muted">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ med, cells }) => (
            <tr key={med.id}>
              <td className="whitespace-nowrap py-1 pr-3">
                {med.name} <span className="text-muted">{med.time}</span>
              </td>
              {cells.map((s, i) => (
                <td key={i} className="py-1 text-center">
                  <span
                    title={`${days[i]}: ${cell[s].name}`}
                    aria-label={`${days[i]}: ${cell[s].name}`}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${cell[s].cls}`}
                  >
                    {cell[s].sym}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        {(Object.keys(cell) as DoseKind[])
          .filter((k) => k !== 'pen' || hasPen)
          .map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <i className={`inline-block h-3 w-3 rounded ${cell[k].cls}`} />
              {cell[k].name[0].toUpperCase() + cell[k].name.slice(1)}
            </span>
          ))}
      </div>
    </div>
  )
}

const kindOf = (s: DoseStatus, m: Med): DoseKind => (s === 'ok' ? (m.injection ? 'pen' : 'self') : s)

/** Mock-data version for the offline dashboard. */
export function AdherenceGrid({ patient, today }: { patient: Patient; today: Record<string, DoseStatus> }) {
  const rows = patient.meds.map((m) => ({
    med: m,
    cells: [...patient.history[m.id], today[m.id] ?? 'due'].map((st) => kindOf(st, m)),
  }))
  return <DoseGridTable days={DAYS} rows={rows} />
}
