import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { createClient } from '../api/client'
import { useApi } from '../api/useApi'
import { PatientPanel } from '../components/portal/PatientPanel'
import { PatientTable } from '../components/portal/PatientTable'
import { day } from '../components/portal/format'
import { Card } from '../components/ui'

export const DEFAULT_CLINICIAN = 'trabelsi'

/** Multi-doctor portal on the FastAPI backend. Each clinician sees only their care teams. */
export function DoctorPortal({ today }: { today: string }) {
  const [clinicianId, setClinicianId] = useState(DEFAULT_CLINICIAN)
  const [picked, setPicked] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  // Bumped after any change (targets, alert, note) so every card reloads.
  const [version, setVersion] = useState(0)
  const bump = () => setVersion((v) => v + 1)

  const api = useMemo(() => createClient(clinicianId), [clinicianId])
  const clinicians = useApi('clinicians', () => api.clinicians())
  const patients = useApi(`${clinicianId}/patients`, () => api.patients(), version)

  const me = clinicians.data?.find((c) => c.id === clinicianId)
  const list = patients.data ?? []
  // Keep the picked patient when switching doctors if the new doctor can see them; otherwise the first one.
  const selectedId = list.find((x) => x.id === picked)?.id ?? list[0]?.id ?? null

  const needReview = list.filter((x) => x.review === 'review').length
  const avgAdherence = list.length ? Math.round(list.reduce((a, x) => a + x.adherence_pct, 0) / list.length) : 0
  const openAlerts = list.reduce((a, x) => a + x.open_alerts, 0)

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">{day(today, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="text-3xl font-semibold tracking-tight">Good morning, {me?.name ?? 'doctor'}</h1>
          {me && <p className="text-muted">{me.specialty}</p>}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm">
            <span className="block pb-1 text-muted">Signed in as</span>
            <select
              value={clinicianId}
              onChange={(e) => setClinicianId(e.target.value)}
              className="rounded-full bg-white px-4 py-2.5 font-semibold"
            >
              {(clinicians.data ?? [{ id: DEFAULT_CLINICIAN, name: 'Dr. Trabelsi', specialty: '', phone: '' }]).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.specialty ? `, ${c.specialty}` : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm">
            <Search size={16} className="text-muted" aria-hidden />
            <span className="sr-only">Search patients</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients"
              className="w-44 bg-transparent outline-none placeholder:text-muted"
            />
          </label>
        </div>
      </div>
      {clinicians.error && (
        <p role="alert" className="text-sm text-alert">
          Could not load the clinician list: {clinicians.error}
        </p>
      )}

      {patients.error ? (
        <p role="alert" className="text-alert">
          Could not load your patients: {patients.error}
        </p>
      ) : !patients.data ? (
        <p className="text-muted">Loading your patients</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <div className="text-sm text-muted">Need review</div>
              <div className="mt-3 text-4xl font-semibold">{needReview}</div>
              <div className="text-sm text-muted">of {list.length} patients</div>
            </Card>
            <Card>
              <div className="text-sm text-muted">Doses taken</div>
              <div className="mt-3 text-4xl font-semibold">{avgAdherence}%</div>
              <div className="text-sm text-muted">last 7 days, average</div>
            </Card>
            <Card>
              <div className="text-sm text-muted">Open alerts</div>
              <div className="mt-3 text-4xl font-semibold">{openAlerts}</div>
              <div className="text-sm text-muted">across your patients</div>
            </Card>
          </div>

          <PatientTable patients={list} selectedId={selectedId} onSelect={setPicked} query={query} />

          {selectedId && (
            <PatientPanel
              key={`${clinicianId}/${selectedId}`}
              api={api}
              patientId={selectedId}
              today={today}
              version={version}
              onChange={bump}
            />
          )}
        </>
      )}
    </div>
  )
}
