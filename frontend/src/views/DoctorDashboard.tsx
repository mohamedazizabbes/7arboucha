import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { APPOINTMENTS, PATIENTS, ZONES } from '../data/mock'
import type { DoseStatus, Patient, Review, ZoneId } from '../data/mock'
import { useStore } from '../state/store'
import { AdherenceGrid } from '../components/AdherenceGrid'
import { CgmCard, cgmTrend } from '../components/CgmCard'
import { BodyMap } from '../components/BodyMap'
import { GlucoseChart } from '../components/GlucoseChart'
import { Avatar, Card, Pill, Sim } from '../components/ui'
import type { Reading } from '../state/store'
import type { Risk } from '../rules/glucose'
import type { Prediction } from '../rules/predict'
import { moodInsight } from '../rules/mood'
import { phq2Positive, REVIEWED as MENTAL_REVIEWED } from '../rules/mental'
import { CYCLE, type CycleId } from '../rules/glucose'
import { REVIEWED } from '../rules/lifestyle'
import { RecordScan } from '../components/RecordScan'
import { RiskForecast } from '../components/RiskForecast'
import { AiChecks } from '../components/AiChecks'
import { useTr } from '../dash-i18n'
import { useLang } from '../i18n'

type Tr = ReturnType<typeof useTr>

// three.js is large, so the 3D body loads only when the doctor view needs it.
const Body3D = lazy(() => import('../components/Body3D'))

const reviewTone: Record<Review, 'alert' | 'warn' | 'ok'> = { review: 'alert', watch: 'warn', stable: 'ok' }
const alertCls = { high: 'bg-alert-soft', mid: 'bg-warn-soft', info: 'bg-page' }

/** A clinic or video appointment tomorrow is the next visit; a phone call is not. */
function nextVisit(p: Patient, tr: Tr) {
  const a = APPOINTMENTS.find((x) => x.patientId === p.id && x.kind !== 'Phone call')
  return a ? tr('Tomorrow, {t}', { t: a.time }) : tr(p.nextVisit)
}

function todayFor(p: Patient, storeToday: Record<string, DoseStatus>) {
  return p.id === 'fatma' ? storeToday : Object.fromEntries(p.meds.map((m) => [m.id, 'due' as DoseStatus]))
}

function adherence(p: Patient, today: Record<string, DoseStatus>) {
  const all = [...Object.values(p.history).flat(), ...Object.values(today)].filter((s) => s !== 'due')
  return all.length ? Math.round((all.filter((s) => s === 'ok' || s === 'family').length / all.length) * 100) : 0
}

function summary(
  p: Patient,
  today: Record<string, DoseStatus>,
  sites: Record<ZoneId, number>,
  questions: string[],
  reading: Reading | null,
  risks: Risk[],
  checks: { done: number; planned: number } | null,
  mood: string | null = null,
  predictions: Prediction[] = [],
  tr: Tr = (s) => s,
) {
  const items: { text: string; src: string }[] = []
  const trend = cgmTrend(p)
  if (trend?.alert)
    items.push({
      text: tr('CGM falling {r} mg/dL per minute, now {now}. Under {h} in about {m} min at this rate.', { r: Math.abs(trend.rate).toFixed(1), now: trend.now, h: p.target.hypo, m: trend.minsToHypo ?? '' }),
      src: tr('CGM (simulated), trend rule'),
    })
  for (const r of risks)
    items.push({
      text: tr('{title} at {time}. {text}', { title: tr(r.title), time: r.time, text: tr(r.text) }),
      src: tr(r.id === 'reading' ? 'Glucose log, alert rule' : 'Dose and meal logs, risk rule'),
    })
  if (checks)
    items.push({
      text: `${tr('Sugar checks today: {d} of {p} done', { d: checks.done, p: checks.planned })}${reading ? tr(', latest {v} mg/dL at {t}', { v: reading.value, t: reading.time }) : ''}.`,
      src: tr('Glucose log, check plan'),
    })
  for (const m of predictions)
    if (m.modelTier !== 'green')
      items.push({
        text: tr('{label}: {p}%. {drivers}.', { label: tr(m.target === 'hypoTonight' ? 'Risk of a low tonight' : 'Risk of a high in the next 12 hours'), p: Math.round(m.p * 100), drivers: m.drivers.map((d, i) => (i ? d.text[0].toLowerCase() + d.text.slice(1) : d.text)).join(', ') }),
        src: tr(m.trained ? 'Risk model' : 'Risk model, weights not trained yet'),
      })
  if (mood) items.push({ text: tr(mood), src: tr('Daily check-in, mood rule') })
  const high = p.glucose.evening.filter((v) => v > p.target.high).length
  if (high)
    items.push({
      text: `${tr('Evening glucose above {h} on {n} of 14 days', { h: p.target.high, n: high })}${p.shadedWeek ? tr(', highest during the 20 mg prednisone days') : ''}.`,
      src: tr(p.shadedWeek ? 'Glucose log, taper plan' : 'Glucose log'),
    })
  const fastHigh = p.glucose.fasting.filter((v) => v > p.target.fastingHigh).length
  if (fastHigh)
    items.push({ text: tr('Fasting glucose above {h} on {n} of 14 days.', { h: p.target.fastingHigh, n: fastHigh }), src: tr('Glucose log') })
  const missed = [...Object.values(p.history).flat(), ...Object.values(today)].filter((s) => s === 'missed').length
  if (missed) items.push({ text: tr('{n} missed doses in 7 days.', { n: missed }), src: tr('Dose log') })
  // How much of the record a sensor saw, versus what people reported.
  const taken = p.meds.flatMap((m) =>
    [...p.history[m.id], today[m.id] ?? 'due'].filter((s) => s === 'ok' || s === 'family').map((s) => ({ s, m })),
  )
  if (taken.length) {
    const pen = taken.filter((x) => x.m.injection && x.s === 'ok').length
    const fam = taken.filter((x) => x.s === 'family').length
    items.push({
      text: tr('{n} doses taken: {pen} verified by pen cap, {self} self-reported, {fam} confirmed by family.', { n: taken.length, pen, self: taken.length - pen - fam, fam }),
      src: tr('Dose log'),
    })
  }
  const total = Object.values(sites).reduce((a, b) => a + b, 0)
  const top = (Object.keys(sites) as ZoneId[]).sort((a, b) => sites[b] - sites[a])[0]
  if (total && sites[top] / total > 0.4)
    items.push({
      text: tr('{zone} used for {a} of {b} injections. Consider examining that zone.', { zone: tr(ZONES.find((z) => z.id === top)!.label), a: sites[top], b: total }),
      src: tr('Pen cap and site log'),
    })
  if (p.id === 'fatma' && questions.some((q) => q.startsWith('Today') && q.includes('no dose given')))
    items.push({ text: tr('She asked whether to raise her insulin. The assistant gave the care plan and no dose.'), src: tr('Question log') })
  if (p.review === 'watch')
    items.push({
      text: tr('Pregnancy targets: fasting under {f}, 1 hour after meals under {h} mg/dL, set by {by}.', { f: p.target.fastingHigh, h: p.target.high, by: tr(p.target.setBy) }),
      src: tr('Care plan'),
    })
  if (!items.length) items.push({ text: tr('No changes since the last visit.'), src: tr('All logs') })
  return items
}

/** Keys that appeared after the first render stay "new" for 8 seconds. */
function useNew(keys: string[]): Set<string> {
  const known = useRef<Set<string> | null>(null)
  const [fresh, setFresh] = useState<Set<string>>(() => new Set())
  const joined = keys.join('|')
  useEffect(() => {
    const list = joined ? joined.split('|') : []
    if (!known.current) {
      known.current = new Set(list)
      return
    }
    const added = list.filter((k) => !known.current!.has(k))
    added.forEach((k) => known.current!.add(k))
    if (!added.length) return
    setFresh((f) => new Set([...f, ...added]))
    window.setTimeout(() => setFresh((f) => new Set([...f].filter((k) => !added.includes(k)))), 8000)
  }, [joined])
  return fresh
}

/** True for a moment after the value changes (not on the first render). */
function useFlash(value: unknown): boolean {
  const prev = useRef(value)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (Object.is(prev.current, value)) return
    prev.current = value
    setOn(true)
    const t = window.setTimeout(() => setOn(false), 1400)
    return () => window.clearTimeout(t)
  }, [value])
  return on
}

/** The local date and time, refreshed every 20 seconds. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 20000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

const LOCALE = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-TN' } as const

/** A number on the dashboard that flashes when it changes. */
function LiveCard({ label, value, note }: { label: string; value: string | number; note: string }) {
  const flash = useFlash(value)
  return (
    <Card pad="p-3 sm:p-5" className={flash ? 'flash' : ''}>
      <div className="text-xs text-muted sm:text-sm">{label}</div>
      <div key={String(value)} className={`${flash ? 'pop-in' : ''} mt-2 text-2xl font-semibold sm:mt-3 sm:text-4xl`}>
        {value}
      </div>
      <div className="text-xs text-muted sm:text-sm">{note}</div>
    </Card>
  )
}

/** Status pill that pops only when the status changes. */
function StatusPill({ tone, text }: { tone: Parameters<typeof Pill>[0]['tone']; text: string }) {
  const changed = useFlash(text)
  return (
    <span className={`inline-block rounded-full ${changed ? 'pop-in flash' : ''}`}>
      <Pill tone={tone}>{text}</Pill>
    </span>
  )
}

export function DoctorDashboard({ doctorId, doctorName }: { doctorId?: string; doctorName?: string } = {}) {
  const st = useStore()
  const tr = useTr()
  const { days, lang } = useLang()
  const now = useNow()
  const hour = now.getHours()
  // Today and the next five days; tomorrow holds the appointments.
  const week = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i))
  const greeting = hour < 12 ? 'Good morning, {name}' : hour < 18 ? 'Good afternoon, {name}' : 'Good evening, {name}'
  const mine = doctorId ? PATIENTS.filter((x) => x.doctor === doctorId) : PATIENTS
  const [selectedId, setSelectedId] = useState(mine[0]?.id ?? 'fatma')
  const [query, setQuery] = useState('')
  const p = mine.find((x) => x.id === selectedId) ?? mine[0]
  const today = todayFor(p, st.today)
  const sites = p.id === 'fatma' ? st.sites : p.sites
  const hasInjections = Object.values(sites).some((v) => v > 0)

  // Live alerts belong to Fatma, the only patient with a live app in the demo.
  // Only once she has agreed on her phone; withdrawing hides them again.
  const alerts = mine.some((x) => x.id === 'fatma') && st.shared ? st.alerts.filter((a) => a.level !== 'info') : []
  const topAlert = alerts.find((a) => a.level === 'high') ?? alerts[0]
  const status = (x: Patient) =>
    x.id === 'fatma' && topAlert
      ? { tone: topAlert.level === 'high' ? ('alert' as const) : ('warn' as const), text: tr(topAlert.title) }
      : { tone: reviewTone[x.review], text: tr(x.reviewReason) }
  const rows = mine.filter((x) => x.name.toLowerCase().includes(query.toLowerCase()))
  const needReview = mine.filter((x) => status(x).tone === 'alert').length // same rule as the status pills
  const avgAdherence = Math.round(
    mine.reduce((a, x) => a + adherence(x, todayFor(x, st.today)), 0) / mine.length,
  )
  const fresh = useNew(alerts.map((a) => `${a.id}@${a.time}`))
  const liveSugar = st.shared ? st.reading.value : null
  const sugarFlash = useFlash(liveSugar)
  const highReadings = mine.reduce(
    (a, x) => a + x.glucose.evening.slice(-7).filter((v) => v > x.target.high).length,
    0,
  )

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex flex-wrap items-center gap-3 text-muted">
              {now.toLocaleString(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
              <span className="flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm text-ink">
                <span className="relative flex h-2.5 w-2.5">
                  {st.live && <span key={st.live} className="live-ping absolute inline-flex h-full w-full rounded-full bg-ok" />}
                  <span className="live-blink relative inline-flex h-2.5 w-2.5 rounded-full bg-ok" />
                </span>
                {st.live ? tr('Live, updated {t}', { t: st.live }) : tr('Live')}
              </span>
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{tr(greeting, { name: doctorName ?? 'Dr. Trabelsi' })}</h1>
          </div>
          <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm">
            <Search size={16} className="text-muted" aria-hidden />
            <span className="sr-only">{tr('Search patients')}</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tr('Search patients')}
              className="w-44 bg-transparent outline-none placeholder:text-muted"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <LiveCard label={tr('Need review')} value={needReview} note={tr('of {n} patients', { n: mine.length })} />
          <LiveCard label={tr('Doses reported')} value={`${avgAdherence}%`} note={tr('average, last 7 days')} />
          <LiveCard label={tr('Evening readings above target')} value={highReadings} note={tr('last 7 days')} />
        </div>

        <Card>
          <h2 className="text-lg font-semibold">{tr('Alerts')}</h2>
          {alerts.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{tr('No alerts tonight.')}</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {alerts.map((a) => (
                <li
                  key={`${a.id}@${a.time}`}
                  className={`rounded-2xl p-3 ${alertCls[a.level]} ${fresh.has(`${a.id}@${a.time}`) ? 'pop-in flash' : ''}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <strong className="text-sm">
                      {fresh.has(`${a.id}@${a.time}`) && (
                        <span className="me-2 rounded-full bg-forest px-2 py-0.5 text-xs font-semibold text-white">{tr('New')}</span>
                      )}
                      Fatma Ben Salah: {tr(a.title)}
                    </strong>
                    <time className="text-xs text-muted">{tr(a.time)}</time>
                  </div>
                  <p className="mt-0.5 text-sm text-muted">{tr(a.text)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    {a.id.startsWith('risk-') &&
                      (st.seen[a.id] ? (
                        <span className="text-sm font-semibold text-forest">{tr('Seen by you at {t}', { t: st.seen[a.id] })}</span>
                      ) : (
                        <button onClick={() => st.markSeen(a.id)} className="rounded-xl bg-forest px-3 py-1.5 text-sm font-semibold text-white">
                          {tr('Mark as seen')}
                        </button>
                      ))}
                    {selectedId !== 'fatma' && (
                      <button onClick={() => setSelectedId('fatma')} className="text-sm font-semibold text-forest underline">
                        {tr('Open her file')}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {mine.some((x) => x.id === 'fatma') && <h3 className="mt-4 border-t border-line pt-3 font-semibold">Fatma Ben Salah</h3>}
          {mine.some((x) => x.id === 'fatma') && <ConsentStatus />}
          {mine.some((x) => x.id === 'fatma') && st.shared && <LifestyleToday />}
          {mine.some((x) => x.id === 'fatma') && st.shared && st.consent !== 'refused' && st.consent?.mental && <MentalToday />}
        </Card>

        <Card pad="p-0">
          <div className="flex items-center justify-between px-5 pt-5">
            <h2 className="text-lg font-semibold">{tr('Patients')}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="mt-3 w-full whitespace-nowrap text-sm">
              <thead>
                <tr className="text-start text-muted">
                  <th className="px-5 py-2 font-medium">{tr('Patient')}</th>
                  <th className="px-3 py-2 font-medium">{tr('Status')}</th>
                  <th className="px-3 py-2 font-medium">{tr('Next visit')}</th>
                  <th className="px-3 py-2 font-medium">{tr('Doses (7 d)')}</th>
                  <th className="px-5 py-2 text-end font-medium">{tr('Evening glucose')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((x) => {
                  const sel = x.id === selectedId
                  const isLive = x.id === 'fatma' && liveSugar !== null
                  const last = isLive ? liveSugar : x.glucose.evening[x.glucose.evening.length - 1]
                  return (
                    <tr key={x.id} className={`border-t border-line ${sel ? 'bg-mint/50' : ''}`}>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => setSelectedId(x.id)}
                          aria-pressed={sel}
                          className="flex items-center gap-3 text-start"
                        >
                          <Avatar initials={x.initials} />
                          <span>
                            <span className="block font-semibold">{x.name}</span>
                            <span className="block text-xs text-muted">{tr('{n} years', { n: x.age })}</span>
                          </span>
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <StatusPill {...status(x)} />
                      </td>
                      <td className="px-3 py-3">{nextVisit(x, tr)}</td>
                      <td className="px-3 py-3">{adherence(x, todayFor(x, st.today))}%</td>
                      <td className={`px-5 py-3 text-end font-semibold ${last > x.target.high || (isLive && st.isLow) ? 'text-alert' : ''}`}>
                        <span key={last} className={`inline-block rounded-lg px-1 ${isLive && sugarFlash ? 'pop-in flash' : ''}`}>
                          {last} mg/dL
                        </span>
                      </td>
                    </tr>
                  )
                })}
                {!rows.length && (
                  <tr>
                    <td colSpan={5} className="px-5 py-6 text-center text-muted">
                      {tr('No patient matches "{q}".', { q: query })}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <section aria-label={`${p.name} details`} className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">
                {p.name}, {p.age}
              </h2>
              <p className="text-muted">{tr(p.conditions)}</p>
              {p.bp && (
                <p className="text-sm text-muted">
                  {tr('Blood pressure {v} mmHg, {w}', { v: p.bp.value, w: tr(p.bp.when) })}
                </p>
              )}
            </div>
            <Pill tone={status(p).tone}>{status(p).text}</Pill>
          </div>

          <div className="grid gap-5 [&>*]:min-w-0 xl:grid-cols-[1.6fr_1fr]">
            <Card>
              <h3 className="mb-3 font-semibold">{tr('Glucose, last 14 days (mg/dL)')}</h3>
              <GlucoseChart patient={p} />
            </Card>
            <Card>
              <h3 className="mb-3 font-semibold">{tr('Pre-visit summary')}</h3>
              <ul className="flex flex-col gap-2.5 text-sm leading-relaxed">
                {summary(p, today, sites, st.questions, p.id === 'fatma' ? st.reading : null, p.id === 'fatma' ? st.risks : [], p.id === 'fatma' ? { done: st.plan.filter((c) => c.done).length, planned: st.plan.length } : null, p.id === 'fatma' ? moodInsight(st.moods) : null, p.id === 'fatma' ? st.predictions : [], tr).map((s) => (
                  <li key={s.text}>
                    {s.text} <span className="text-xs text-teal">{s.src}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted">{tr('Drafted automatically from the logs. Check before use.')}</p>
            </Card>
          </div>

          {p.id === 'fatma' && (
            <div className="grid gap-5 [&>*]:min-w-0 xl:grid-cols-2">
              <RiskForecast />
              <AiChecks />
            </div>
          )}

          {p.id === 'fatma' && <CarePlan />}

          {p.id === 'fatma' && <RecordScan />}

          <div className="grid gap-5 [&>*]:min-w-0 xl:grid-cols-2">
            <Card>
              <h3 className="mb-3 font-semibold">{tr('Doses, last 7 days')}</h3>
              <AdherenceGrid patient={p.id === 'fatma' ? { ...p, meds: st.meds } : p} today={today} />
            </Card>
            <Card>
              <h3 className="mb-3 font-semibold">{tr('Injection sites, last 14 days')}</h3>
              {hasInjections ? (
                <Suspense
                  fallback={
                    <div className="mx-auto max-w-[280px]">
                      <BodyMap mode="heat" counts={sites} />
                    </div>
                  }
                >
                  <Body3D counts={sites} />
                </Suspense>
              ) : (
                <p className="text-sm text-muted">{tr('No insulin in this care plan.')}</p>
              )}
            </Card>
          </div>

          <CgmCard patient={p} />

          {p.id === 'fatma' ? (
            <Card>
              <h3 className="font-semibold">{tr('Smartwatch')}</h3>
              {st.shared && st.watch ? (
                <p className="mt-2 text-sm">
                  {st.watch.bpm === null
                    ? tr('{name} paired, waiting for heart rate.', { name: st.watch.name })
                    : tr('{name}: heart rate {bpm} bpm at {t}.', { name: st.watch.name, bpm: st.watch.bpm, t: st.watch.at })}
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted">{tr('No watch paired. She can pair one from her phone.')}</p>
              )}
            </Card>
          ) : (
            p.lifestyle && (
              <Card>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold">{tr('Activity and stress, last 7 days')}</h3>
                  <Sim />
                </div>
                <dl className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="text-muted">{tr('Steps per day')}</dt>
                    <dd className="text-2xl font-semibold">{p.lifestyle.steps.toLocaleString(LOCALE[lang])}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{tr('Resting heart rate')}</dt>
                    <dd className="text-2xl font-semibold">{p.lifestyle.restingHr} bpm</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{tr('High-stress days, estimated from heart rate variability')}</dt>
                    <dd className="text-2xl font-semibold">{p.lifestyle.stressHighDays}</dd>
                  </div>
                </dl>
              </Card>
            )
          )}

          {(p.taper || p.id === 'fatma') && (
            <div className="grid gap-5 [&>*]:min-w-0 xl:grid-cols-2">
              {p.taper && (
                <Card>
                  <h3 className="mb-2 font-semibold">{tr('Prednisone taper')}</h3>
                  <table className="w-full text-sm">
                    <tbody>
                      {p.taper.map((r) => (
                        <tr key={r.days} className={`border-b border-line last:border-0 ${r.now ? 'font-semibold text-forest' : ''}`}>
                          <td className="py-2">{days(r.days)}</td>
                          <td className="py-2 text-end">
                            {r.dose}
                            {r.now ? tr(' (now)') : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )}
              {p.id === 'fatma' && (
                <Card>
                  <h3 className="mb-2 font-semibold">{tr('Her questions')}</h3>
                  <ul className="flex flex-col gap-2 text-sm">
                    {st.questions.map((q, i) => {
                      // "Today 19:05: "her words" note": the time and the note are ours, her words stay as she said them.
                      const m = q.match(/^(.+? \d\d:\d\d): "(.*)"\s*(.*)$/)
                      return <li key={i}>{m ? `${tr(m[1])}: "${tr(m[2])}" ${m[3] ? tr(m[3]) : ''}` : q}</li>
                    })}
                  </ul>
                </Card>
              )}
            </div>
          )}
        </section>
      </div>

      <aside className="h-fit rounded-3xl bg-forest p-5 text-white lg:sticky lg:top-5">
        <h2 className="text-lg font-semibold">{tr('Appointments')}</h2>
        <p className="mt-1 text-sm text-white/75">{now.toLocaleDateString(LOCALE[lang], { month: 'long', year: 'numeric' })}</p>
        <div className="mt-4 grid grid-cols-6 gap-1.5">
          {week.map((d, i) => (
            <div
              key={d.toDateString()}
              aria-current={i === 0 ? 'date' : undefined}
              className={`rounded-xl py-2 text-center text-xs ${i === 1 ? 'bg-white text-forest' : i === 0 ? 'bg-white/10 ring-1 ring-white/60' : 'bg-white/10'}`}
            >
              <div>{d.toLocaleDateString(LOCALE[lang], { weekday: 'short' })}</div>
              <div className="text-base font-semibold">{d.getDate()}</div>
            </div>
          ))}
        </div>
        <h3 className="mt-5 text-sm font-semibold">
          {tr('Tomorrow, {d}', { d: week[1].toLocaleDateString(LOCALE[lang], { weekday: 'long', day: 'numeric' }) })}
        </h3>
        <ul className="mt-3 flex flex-col gap-3">
          {APPOINTMENTS.filter((a) => mine.some((y) => y.id === a.patientId)).map((a) => {
            const x = mine.find((y) => y.id === a.patientId)!
            const sel = x.id === selectedId
            return (
              <li key={a.time} className="grid grid-cols-[44px_1fr] gap-2">
                <span className="pt-3 text-xs text-white/75">{a.time}</span>
                <button
                  onClick={() => setSelectedId(x.id)}
                  className={`flex items-center gap-3 rounded-2xl p-3 text-start ${sel ? 'bg-white text-ink' : 'bg-white/12 hover:bg-white/20'}`}
                >
                  <Avatar initials={x.initials} size={34} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{x.name}</span>
                    <span className={`block text-xs ${sel ? 'text-muted' : 'text-white/75'}`}>
                      {tr('{kind}, until {end}', { kind: tr(a.kind), end: a.end })}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>
    </div>
  )
}

/** Fatma's lifestyle answers today, for the doctor. */
function LifestyleToday() {
  const st = useStore()
  const tr = useTr()
  const l = st.lifestyle
  const chips = [
    l.sleepHours !== null && tr('Slept {n} h', { n: String(l.sleepHours) }),
    l.activityMin !== null && tr('{n} min of effort', { n: String(l.activityMin) }),
    l.meals !== null && (l.meals === 1 ? tr('1 meal') : tr('{n} meals', { n: String(l.meals) })),
    l.sick === 'fever' && tr('Fever'),
    l.sick === 'vomiting' && tr('Vomiting'),
    l.fasting && tr('Fasting today'),
    l.alcohol && tr('Alcohol'),
    l.stress && tr('Stress'),
  ].filter((x): x is string => Boolean(x))
  return (
    <div className="mt-4 border-t border-line pt-3">
      <h3 className="text-sm font-semibold">{tr('Lifestyle today')}</h3>
      {chips.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c} className="rounded-full bg-mint px-3 py-1 text-sm text-forest">
              {c}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-muted">{tr('No answers yet today.')}</p>
      )}
      {!REVIEWED && <p className="mt-2 text-xs text-muted">{tr('Lifestyle rules waiting for medical review')}</p>}
    </div>
  )
}

/** PHQ-2 and the voice note, for the doctor only. A flag asks you to look; it is not a diagnosis. */
function MentalToday() {
  const st = useStore()
  const tr = useTr()
  const n = st.voiceNote
  const score = st.phq ? st.phq[0] + st.phq[1] : null
  return (
    <div className="mt-4 border-t border-line pt-3">
      <h3 className="text-sm font-semibold">{tr('Mental health')}</h3>
      <p className="mt-1 text-sm">
        {score === null
          ? tr('PHQ-2 not asked yet.')
          : tr('PHQ-2: {n} of 6 ({r})', { n: String(score), r: tr(phq2Positive(...st.phq!) ? 'positive, follow up' : 'negative') })}
      </p>
      <p className="mt-1 text-xs text-muted">
        {tr('PHQ-2: two questions on the last two weeks, low mood and loss of interest, each 0 to 3. A score of 3 or more calls for a PHQ-9.')}
      </p>
      {n && (
        <div className={`mt-2 rounded-xl p-3 text-sm ${n.flag === 'urgent' ? 'bg-alert-soft' : n.flag === 'distress' ? 'bg-warn-soft' : 'bg-mint'}`}>
          <p>
            <strong>{tr('Voice note at {t}', { t: n.at })}:</strong> “{n.text}”
          </p>
          {n.flag !== 'none' && (
            <p className="mt-1 text-muted">
              {tr(n.flag === 'urgent' ? 'Urgent words' : 'Signs of distress')}: {n.matched.join(', ')}
            </p>
          )}
        </div>
      )}
      {!MENTAL_REVIEWED && <p className="mt-2 text-xs text-muted">{tr('Word lists waiting for medical review')}</p>}
    </div>
  )
}

/** What Fatma agreed to share, from her phone. */
function ConsentStatus() {
  const st = useStore()
  const tr = useTr()
  const c = st.consent
  const yes = (b: boolean) => tr(b ? 'yes' : 'no')
  return (
    <div className="mt-2 text-sm">
      <h3 className="font-semibold">{tr('Consent')}</h3>
      {c && c !== 'refused' ? (
        <p className="mt-1">
          {tr('Given at {t}. Family sees alerts: {f}. Mood and voice check: {m}. Family sees flagged words: {w}.', {
            t: c.at,
            f: yes(c.family),
            m: yes(c.mental),
            w: yes(c.mentalFamily),
          })}
        </p>
      ) : (
        <p className="mt-1 text-alert">{tr(c === 'refused' ? 'She refused. Her live data is not shared.' : 'Not given yet. Her live data is hidden until she agrees on her phone.')}</p>
      )}
    </div>
  )
}

/** The doctor sets Fatma's glycemia check cycle and her medicine times, next to her own numbers. */
function CarePlan() {
  const st = useStore()
  const tr = useTr()
  const fatma = PATIENTS[0]
  const avg = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length)
  const fasting = fatma.glucose.fasting.slice(-7)
  const evening = fatma.glucose.evening.slice(-7)
  const hint: Record<CycleId, string> = {
    fasting: tr('Average {v} mg/dL, target {lo} to {hi}', { v: avg(fasting), lo: fatma.target.low, hi: fatma.target.fastingHigh }),
    'after-breakfast': tr('No readings yet'),
    'after-lunch': tr('No readings yet'),
    'after-dinner': tr('Above {h} on {n} of 7 evenings', { h: fatma.target.high, n: evening.filter((v) => v > fatma.target.high).length }),
  }
  return (
    <Card>
      <h3 className="font-semibold">{tr('Care plan')}</h3>
      <div className="mt-3 grid gap-6 md:grid-cols-2">
        <fieldset>
          <legend className="text-sm font-semibold">{tr('Glycemia checks')}</legend>
          <ul className="mt-2 flex flex-col gap-2">
            {CYCLE.map((c) => (
              <li key={c.id}>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1 accent-forest"
                    checked={st.cycle.includes(c.id as CycleId)}
                    onChange={() => st.toggleCycle(c.id as CycleId)}
                  />
                  <span>
                    {tr(c.why)}
                    <span className="block text-xs text-muted">{hint[c.id as CycleId]}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">
            {tr('Extra checks are added after a low, a very high reading, a big dinner or a steroid day.')}
          </p>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-semibold">{tr('Medicine times')}</legend>
          <ul className="mt-2 flex flex-col gap-2">
            {st.meds.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 text-sm">
                <label htmlFor={`time-${m.id}`}>
                  {tr(m.name)} {tr(m.dose)}
                </label>
                <input
                  id={`time-${m.id}`}
                  type="time"
                  value={m.time}
                  onChange={(e) => e.target.value && st.setMedTime(m.id, e.target.value)}
                  className="rounded-lg border border-line px-2 py-1"
                />
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">{tr('Her phone reminders use these times.')}</p>
        </fieldset>
      </div>
    </Card>
  )
}
