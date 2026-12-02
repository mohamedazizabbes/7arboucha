import { lazy, Suspense } from 'react'
import type { ApiClient } from '../../api/client'
import { useApi } from '../../api/useApi'
import { BodyMap } from '../BodyMap'
import { CgmCard } from '../CgmCard'
import { DoseGridTable } from '../AdherenceGrid'
import { GlucoseChart } from '../GlucoseChart'
import { Card, Pill, Sim } from '../ui'
import { AlertsCard } from './AlertsCard'
import { CareTeamCard } from './CareTeamCard'
import { NotesCard } from './NotesCard'
import { SummaryCard } from './SummaryCard'
import { TaperCard } from './TaperCard'
import { TargetsCard } from './TargetsCard'
import { reviewTone, taperDrug, taperShading } from './format'

// three.js is large, so the 3D body loads only when it is needed.
const Body3D = lazy(() => import('../Body3D'))

function Failed({ what, error }: { what: string; error: string }) {
  return (
    <p role="alert" className="text-sm text-alert">
      Could not load {what}: {error}
    </p>
  )
}

const Loading = () => <p className="text-sm text-muted">Loading</p>

export function PatientPanel({
  api,
  patientId,
  today,
  version,
  onChange,
}: {
  api: ApiClient
  patientId: string
  today: string
  version: number
  onChange: () => void
}) {
  const me = api.clinicianId
  const k = (part: string) => `${me}/${patientId}/${part}`
  const detail = useApi(k('detail'), () => api.patient(patientId), version)
  const glucose = useApi(k('glucose'), () => api.glucose(patientId), version)
  const doses = useApi(k('doses'), () => api.doses(patientId), version)
  const sites = useApi(k('sites'), () => api.sites(patientId), version)
  const summary = useApi(k('summary'), () => api.summary(patientId), version)

  if (detail.error) return <Failed what="this patient" error={detail.error} />
  const p = detail.data
  if (!p) return <Loading />

  const t = p.targets
  const mine = p.care_team.find((m) => m.clinician.id === me)
  const drug = p.taper_med?.name ?? taperDrug(p.meds)
  const taperMed = p.meds.find((m) => m.name === drug)
  const prescriber = p.care_team.find((m) => m.clinician.id === taperMed?.prescribed_by)?.clinician.name
  const siteCounts = sites.data
  const hasInjections = p.meds.some((m) => m.injection) || (siteCounts && Object.values(siteCounts).some((v) => v > 0))

  return (
    <section aria-label={`${p.name} details`} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">
            {p.name}, {p.age}
          </h2>
          <p className="text-muted">{p.conditions}</p>
          {p.bp && (
            <p className="text-sm text-muted">
              Blood pressure {p.bp.value} mmHg, {p.bp.when}
            </p>
          )}
          <p className="text-sm text-muted">
            Your role: {p.my_role === 'lead' ? 'lead' : 'member'}
            {mine ? `, ${mine.responsibility.charAt(0).toLowerCase()}${mine.responsibility.slice(1)}` : ''}
          </p>
        </div>
        <Pill tone={reviewTone[p.review]}>{p.review_reason}</Pill>
      </div>

      <AlertsCard api={api} patientId={patientId} version={version} onChange={onChange} />

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <h3 className="mb-3 font-semibold">Glucose, last 14 days (mg/dL)</h3>
          {glucose.error ? (
            <Failed what="glucose" error={glucose.error} />
          ) : !glucose.data ? (
            <Loading />
          ) : (
            <GlucoseChart
              fasting={glucose.data.fasting}
              evening={glucose.data.evening}
              targets={{ low: t.fasting_low, fastingHigh: t.fasting_high, high: t.after_meal_high }}
              shaded={taperShading(p.taper, today, drug, glucose.data.fasting.length)}
            />
          )}
        </Card>
        <SummaryCard items={summary.data} error={summary.error} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Doses, last 7 days</h3><Sim /></div>
          {doses.error ? (
            <Failed what="doses" error={doses.error} />
          ) : !doses.data ? (
            <Loading />
          ) : (
            <DoseGridTable days={doses.data.days} rows={doses.data.rows} />
          )}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Injection sites, last 14 days</h3><Sim /></div>
          {sites.error ? (
            <Failed what="injection sites" error={sites.error} />
          ) : !siteCounts ? (
            <Loading />
          ) : hasInjections ? (
            <Suspense
              fallback={
                <div className="mx-auto max-w-[280px]">
                  <BodyMap mode="heat" counts={siteCounts} />
                </div>
              }
            >
              <Body3D counts={siteCounts} />
            </Suspense>
          ) : (
            <p className="text-sm text-muted">No insulin in this care plan.</p>
          )}
        </Card>
      </div>

      {glucose.data?.cgm && (
        <CgmCard cgm={glucose.data.cgm} targets={{ low: t.fasting_low, high: t.after_meal_high, hypo: t.hypo }} />
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <TargetsCard
          api={api}
          patientId={patientId}
          targets={t}
          canEdit={!!mine?.can_edit_targets}
          version={version}
          onSaved={onChange}
        />
        <div className="flex flex-col gap-5">
          <CareTeamCard team={p.care_team} me={me} />
          {p.taper.length > 0 && <TaperCard taper={p.taper} drug={drug} prescriber={prescriber} />}
        </div>
      </div>

      <NotesCard api={api} patientId={patientId} team={p.care_team} version={version} />
    </section>
  )
}
