import { DAYS } from '../data/mock'
import type { DoseStatus, Patient } from '../data/mock'

const cell: Record<DoseStatus, { cls: string; sym: string; name: string }> = {
  ok: { cls: 'bg-ok text-white', sym: '✓', name: 'taken' },
  family: { cls: 'bg-teal text-white', sym: 'F', name: 'confirmed by family' },
  missed: { cls: 'bg-alert text-white', sym: '✕', name: 'missed' },
  due: { cls: 'bg-line text-muted', sym: '', name: 'due' },
}

export function AdherenceGrid({ patient, today }: { patient: Patient; today: Record<string, DoseStatus> }) {
  return (
    <div>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th />
            {DAYS.map((d) => (
              <th key={d} className="pb-2 text-center font-normal text-muted">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {patient.meds.map((m) => (
            <tr key={m.id}>
              <td className="whitespace-nowrap py-1 pr-3">
                {m.name} <span className="text-muted">{m.time}</span>
              </td>
              {[...patient.history[m.id], today[m.id] ?? 'due'].map((s, i) => (
                <td key={i} className="py-1 text-center">
                  <span
                    title={`${DAYS[i]}: ${cell[s].name}`}
                    aria-label={`${DAYS[i]}: ${cell[s].name}`}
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
        {(Object.keys(cell) as DoseStatus[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <i className={`inline-block h-3 w-3 rounded ${cell[k].cls}`} />
            {cell[k].name[0].toUpperCase() + cell[k].name.slice(1)}
          </span>
        ))}
      </div>
    </div>
  )
}
