import type { PatientListItem } from '../../api/types'
import { Avatar, Card, Pill } from '../ui'
import { reviewTone } from './format'

export function PatientTable({
  patients,
  selectedId,
  onSelect,
  query,
}: {
  patients: PatientListItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  query: string
}) {
  const rows = patients.filter((x) => x.name.toLowerCase().includes(query.toLowerCase()))
  return (
    <Card pad="p-0">
      <div className="px-5 pt-5">
        <h2 className="text-lg font-semibold">Your patients</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="px-5 py-2 font-medium">Patient</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Your role</th>
              <th className="px-3 py-2 font-medium">Open alerts</th>
              <th className="px-3 py-2 font-medium">Next visit</th>
              <th className="px-3 py-2 font-medium">Doses (7 d)</th>
              <th className="px-5 py-2 text-right font-medium">Evening glucose</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => {
              const sel = x.id === selectedId
              return (
                <tr key={x.id} className={`border-t border-line ${sel ? 'bg-mint/50' : ''}`}>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => onSelect(x.id)}
                      aria-pressed={sel}
                      className="flex items-center gap-3 rounded-xl text-left"
                    >
                      <Avatar initials={x.initials} />
                      <span>
                        <span className="block font-semibold">{x.name}</span>
                        <span className="block text-xs text-muted">{x.age} years</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <Pill tone={reviewTone[x.review]}>{x.review_reason}</Pill>
                  </td>
                  <td className="px-3 py-3">{x.my_role === 'lead' ? 'Lead' : 'Member'}</td>
                  <td className={`px-3 py-3 ${x.open_alerts ? 'font-semibold text-alert' : 'text-muted'}`}>
                    {x.open_alerts}
                  </td>
                  <td className="px-3 py-3">{x.next_visit}</td>
                  <td className="px-3 py-3">{x.adherence_pct}%</td>
                  <td className="px-5 py-3 text-right font-semibold">{x.last_evening_glucose == null ? 'No reading' : `${x.last_evening_glucose} mg/dL`}</td>
                </tr>
              )
            })}
            {!rows.length && (
              <tr>
                <td colSpan={7} className="px-5 py-6 text-center text-muted">
                  {patients.length ? `No patient matches "${query}".` : 'You are not on any care team yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
