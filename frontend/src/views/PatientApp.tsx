import { pairWatch, watchSupported } from '../lib/watch'
import { patientName } from '../roles'
const initialsOf = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
import { useEffect, useRef, useState } from 'react'
import { Check, Home, Mic, Syringe } from 'lucide-react'
import { PATIENTS } from '../data/mock'
import type { DoseStatus, ZoneId } from '../data/mock'
import { useStore } from '../state/store'
import type { Consent } from '../state/store'
import { validReading } from '../lib/supervisor'
import { cleanNumber, toMgdl, type SugarUnit } from '../lib/units'
import { allowNotifications, schedule, testReminder, type Reminder } from '../lib/reminders'
import { BodyMap } from '../components/BodyMap'
import { MoodCheckIn } from '../components/MoodCheckIn'
import { AskTab } from '../components/AskTab'
import { LifestyleCard } from '../components/LifestyleCard'
import { PhoneFrame } from '../components/PhoneFrame'
import { Card, Sim } from '../components/ui'
import { useLang } from '../i18n'
import type { Key } from '../i18n'

const fatma = PATIENTS[0]
const TABS = [
  { id: 'today', icon: Home },
  { id: 'insulin', icon: Syringe },
  { id: 'ask', icon: Mic },
] as const
const taperNow = fatma.taper?.findIndex((t) => t.now) ?? -1
const taperNext = fatma.taper?.[taperNow + 1]
const statusClass: Record<DoseStatus, string> = {
  ok: 'text-ok',
  family: 'text-forest',
  missed: 'text-alert',
  due: 'text-muted',
}

/** Asked after evening insulin when no dinner was logged: no dinner means a risk of a low tonight. */
function DinnerQuestion() {
  const st = useStore()
  const { t } = useLang()
  return (
    <Card>
      <div className="text-2xl font-bold">{t('dinnerQ')}</div>
      <p className="mt-1 text-[17px] text-muted">{t('dinnerSub')}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={() => st.answerDinner(true)} className="rounded-2xl bg-forest py-4 text-xl font-bold text-white">
          {t('yes')}
        </button>
        <button
          onClick={() => st.answerDinner(false)}
          className="rounded-2xl border-2 border-forest py-4 text-xl font-bold text-forest"
        >
          {t('no')}
        </button>
      </div>
    </Card>
  )
}

/** Today's planned sugar checks; her meter reading fills the next one and runs the rules. */
function SugarChecks() {
  const st = useStore()
  const { t } = useLang()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [unit, setUnit] = useState<SugarUnit>(() => (localStorage.getItem('sugarUnit') as SugarUnit) || 'mgdl')
  const save = () => {
    const n = toMgdl(value, unit)
    if (!value || !validReading(n)) {
      setError(t('sugarError'))
      return
    }
    st.enterReading(Math.round(n))
    setValue('')
    setError('')
  }
  return (
    <Card>
      <div className="text-lg font-bold">{t('checksTitle')}</div>
      <p className="mb-2 text-[15px] text-muted">{t('checksCycle', { doc: t('doctorName') })}</p>
      <ul className="mb-4">
        {st.plan.map((c) => (
          <li
            key={c.id}
            className={`flex items-baseline gap-3 border-b border-line py-2 text-[17px] last:border-0 ${c.id === st.nextCheck?.id ? 'font-bold' : ''}`}
          >
            <span className="flex-1">{t(`check.${c.id}` as Key)}</span>
            <span className={c.done ? 'text-ok' : c.id === st.nextCheck?.id ? 'text-forest' : 'text-muted'}>
              {c.done ? t('done') : c.id === st.nextCheck?.id ? t('next') : ''}
            </span>
          </li>
        ))}
      </ul>
      <label htmlFor="sugar" className="text-[17px] font-bold">
        {t('sugarNow')}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="sugar"
          inputMode="decimal"
          value={value}
          onChange={(e) => {
            setValue(cleanNumber(e.target.value))
            setError('')
          }}
          className="min-w-0 flex-1 rounded-2xl border-2 border-line px-4 py-3 text-2xl font-bold"
        />
        <select
          aria-label={t('sugarUnit')}
          value={unit}
          onChange={(e) => {
            const u = e.target.value as SugarUnit
            setUnit(u)
            localStorage.setItem('sugarUnit', u)
            setError('')
          }}
          className="rounded-2xl border-2 border-line bg-white px-2 text-base font-semibold"
        >
          <option value="mgdl">mg/dL</option>
          <option value="gl">g/L</option>
          <option value="mmol">mmol/L</option>
        </select>
      </div>
      <button onClick={save} className="mt-3 w-full rounded-2xl bg-forest py-3 text-xl font-bold text-white">
        {t('save')}
      </button>
      {error && <p className="mt-2 text-[15px] text-alert">{error}</p>}
      <button onClick={st.simulateLow} className="mt-3 w-full rounded-xl border border-line py-2 text-sm text-muted">
        {t('simLow')}
      </button>
    </Card>
  )
}

export function PatientApp() {
  const st = useStore()
  const { t, days, lang } = useLang()
  const zoneLabel = (z: ZoneId) => t(`zone.${z}`)
  const med = (name: string) => t(`med.${name}` as Key)
  const morning = fatma.meds.filter((m) => !m.injection && m.time === '08:00')
  const waiting = morning.filter((m) => st.today[m.id] === 'due')
  const taken = Object.values(st.today).filter((v) => v === 'ok' || v === 'family').length
  const [snoozed, setSnoozed] = useState(false)
  const [units, setUnits] = useState(st.prescribedUnits)
  const lastShot = st.injections.at(-1)
  const [tab, setTab] = useState(st.capOff ? 'insulin' : 'today')
  const sugarNote = st.isLow
    ? t('note.low')
    : st.reading.value > fatma.target.fastingHigh
      ? t('note.high')
      : t('note.ok')

  const name = patientName(lang)
  if (st.consent === null)
    return (
      <PhoneFrame title={name} initials={initialsOf(name)}>
        <ConsentForm first />
      </PhoneFrame>
    )
  if (st.consent === 'refused')
    return (
      <PhoneFrame title={name} initials={initialsOf(name)}>
        <Card className="text-center">
          <h2 className="text-2xl font-bold">{t('consent.offTitle')}</h2>
          <p className="mt-2 text-[17px] text-muted">{t('consent.offText')}</p>
          <button onClick={() => st.setConsent(null)} className="mt-4 w-full rounded-2xl bg-forest py-3 text-xl font-bold text-white">
            {t('consent.again')}
          </button>
        </Card>
      </PhoneFrame>
    )
  if (!st.checkInDone)
    return (
      <PhoneFrame title={name} initials={initialsOf(name)}>
        <MoodCheckIn />
      </PhoneFrame>
    )

  return (
    <PhoneFrame title={name} initials={initialsOf(name)} tabs={TABS.map((x) => ({ ...x, label: t(`tab.${x.id}`) }))} tab={tab} onTab={setTab}>
      <div className="flex flex-col gap-4">
        {tab === 'today' && (
          <>
        {st.risks.map((r) => (
          <div key={r.id} role="alert" className={`rounded-3xl p-5 ${r.level === 'high' ? 'bg-alert-soft' : 'bg-warn-soft'}`}>
            <div className={`text-2xl font-bold ${r.level === 'high' ? 'text-alert' : 'text-warn'}`}>{t(`risk.${r.code}.title`, { v: r.value ?? '' })}</div>
            <p className="mt-2 text-[17px] leading-relaxed">{t(`risk.${r.code}.patient`, { doc: t('doctorName') })}</p>
            {r.call && <p className="mt-2 text-[15px] text-muted">{t('canSee')}</p>}
            {r.level !== 'info' && (
              <p className="mt-1 text-[15px] font-semibold">
                {st.seen[`risk-${r.id}`]
                  ? t('seenByDoctor', { doc: t('doctorName'), t: st.seen[`risk-${r.id}`] })
                  : t('waitingDoctor', { doc: t('doctorName') })}
              </p>
            )}
          </div>
        ))}
        {st.askDinner && <DinnerQuestion />}
        <div className="grid grid-cols-2 gap-3">
          <Card pad="p-4">
            <div className="text-[15px] text-muted">{t('today')}</div>
            <div className="mt-1 text-2xl font-bold">{t('ofN', { a: taken, b: fatma.meds.length })}</div>
            <div className="text-[15px] text-muted">{t('medsTaken')}</div>
          </Card>
          <Card pad="p-4">
            <div className="text-[15px] text-muted">{t('sugarAt', { t: st.reading.time })}</div>
            <div className={`mt-1 text-2xl font-bold ${st.isLow ? 'text-alert' : ''}`}>{st.reading.value}</div>
            <div className="text-[15px] text-muted">{sugarNote}</div>
          </Card>
        </div>

        <SugarChecks />

        <LifestyleCard />

        <Reminders />
        <WatchCard />

        <ConsentForm />

        <Card className="text-center">
          {waiting.length ? (
            <>
              <div className="text-lg text-muted">{t('morning')}</div>
              <div className="mt-1 text-3xl font-bold">{waiting.map((m) => med(m.name)).join(' + ')}</div>
              <div className="mb-5 text-lg">{waiting.map((m) => m.dose).join(t('and'))}</div>
              <button
                onClick={() => st.takeMorning('ok')}
                className="flex min-h-32 w-full items-center justify-center gap-3 rounded-[28px] bg-forest text-4xl font-bold text-white shadow-[0_6px_0_var(--color-forest-deep)] active:translate-y-1 active:shadow-[0_2px_0_var(--color-forest-deep)]"
              >
                <Check size={40} strokeWidth={3} aria-hidden />
                {t('tookIt')}
              </button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  disabled={snoozed}
                  onClick={() => setSnoozed(true)}
                  className="rounded-2xl border-2 border-forest px-3 py-3.5 text-lg font-bold text-forest disabled:border-line disabled:text-muted"
                >
                  {snoozed ? t('remindAt') : t('remind15')}
                </button>
                <button
                  onClick={st.skipMorning}
                  className="rounded-2xl border-2 border-forest px-3 py-3.5 text-lg font-bold text-forest"
                >
                  {t('cantTake')}
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-[28px] bg-ok-soft px-4 py-8">
              {morning.some((m) => st.today[m.id] === 'missed') ? (
                <>
                  <div className="text-2xl font-bold text-alert">{t('morningMissed')}</div>
                  <div className="mt-1 text-lg">{t('daughterSees')}</div>
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-ok">{t('morningTaken')}</div>
                  <div className="mt-1 text-lg">{t('nextMet')}</div>
                </>
              )}
            </div>
          )}
        </Card>

        {taperNow >= 0 && fatma.taper && (
          <Card>
            <div className="text-lg font-bold">{t('taperTitle')}</div>
            <div className="mt-1 text-3xl font-bold text-forest">{fatma.taper[taperNow].dose}</div>
            <div className="text-[17px]">
              {t('taperStep', { n: taperNow + 1, m: fatma.taper.length, days: days(fatma.taper[taperNow].days) })}
            </div>
            {taperNext && (
              <div className="mt-2 text-[17px] text-muted">
                {t('taperFrom', { d: days(taperNext.days.split(' to ')[0]), dose: taperNext.dose })}
              </div>
            )}
          </Card>
        )}

        <Card>
          <div className="mb-1 text-lg font-bold">
            {t('medicines')}
          </div>
          <ul>
            {st.meds.map((m) => {
              const [txt, cls] =
                m.injection && st.today[m.id] === 'ok'
                  ? [t('status.pen'), 'text-ok']
                  : [t(`status.${st.today[m.id]}`), statusClass[st.today[m.id]]]
              return (
                <li key={m.id} className="flex justify-between border-b border-line py-2.5 text-[17px] last:border-0">
                  <span>
                    {m.time} {med(m.name)}
                  </span>
                  <span className={`font-bold ${cls}`}>{txt}</span>
                </li>
              )
            })}
          </ul>
        </Card>
          </>
        )}
        {tab === 'insulin' && (
          <>
        <Card>
          <div className="mb-3 text-lg font-bold">
            {t('insulinTitle')}
          </div>
          <div className={`flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[15px] ${st.capOff ? 'bg-ok-soft text-ok' : 'bg-page text-muted'}`}>
            {st.capOff ? t('capOff') : t('capOn')}
            <Sim />
          </div>
          <div className="mt-3">
            <label htmlFor="units" className="mb-1.5 block text-[16px] font-semibold">
              {t('unitsInjected')}
            </label>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={`${t('unitsInjected')} −`} onClick={() => setUnits((u) => Math.max(0, u - 1))} className="h-12 w-12 rounded-2xl border-2 border-line text-2xl font-bold text-forest">
                −
              </button>
              <input
                id="units"
                inputMode="numeric"
                value={units}
                onChange={(e) => setUnits(Math.min(200, Number.parseInt(e.target.value.replace(/\D/g, '') || '0', 10)))}
                className="h-12 w-20 rounded-2xl border-2 border-line text-center text-xl font-bold"
              />
              <button type="button" aria-label={`${t('unitsInjected')} +`} onClick={() => setUnits((u) => Math.min(200, u + 1))} className="h-12 w-12 rounded-2xl border-2 border-line text-2xl font-bold text-forest">
                +
              </button>
              <span className="text-[15px] text-muted">{t('unitsPlan', { n: st.prescribedUnits })}</span>
            </div>
            {units > st.prescribedUnits && <p className="mt-2 text-[15px] font-semibold text-alert">{t('unitsOver')}</p>}
          </div>
          <div className="mx-auto mt-3 w-full max-w-[300px]">
            <BodyMap mode="pick" suggested={st.suggestedZone} last={fatma.lastSite} chosen={st.injectedZone} onPick={(z) => st.inject(z, units)} />
          </div>
          {st.injectedZone ? (
            <div className={`mt-3 rounded-2xl p-4 text-[17px] ${st.injectedZone === fatma.lastSite ? 'bg-alert-soft' : 'bg-ok-soft'}`}>
              <div className="text-xl font-bold">
                {zoneLabel(st.injectedZone)}, {t('units', { n: lastShot?.units ?? st.prescribedUnits })}
              </div>
              {st.injectedZone === fatma.lastSite ? (
                <div className="mt-1">
                  {t('sameZone', { zone: zoneLabel(st.suggestedZone).toLowerCase() })}
                </div>
              ) : (
                <div className="mt-1 text-ok">{t('zoneSaved')}</div>
              )}
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-between gap-3 text-[17px]">
              <div>
                <div className="flex items-center gap-2">
                  <i className="inline-block h-3.5 w-3.5 rounded bg-forest" />
                  {t('nextZone')} <b className="text-forest">{zoneLabel(st.suggestedZone)}</b>
                </div>
                <div className="mt-1 flex items-center gap-2 text-muted">
                  <i className="inline-block h-3.5 w-3.5 rounded bg-[#f0c4bb]" />
                  {t('lastZone', { zone: zoneLabel(fatma.lastSite) })}
                </div>
              </div>
            </div>
          )}
          <button onClick={st.toggleCap} className="mt-3 w-full rounded-xl border border-line py-2 text-sm text-muted">
            {st.capOff ? t('simCapBack') : t('simCapOff')}
          </button>
        </Card>
        {st.askDinner && <DinnerQuestion />}

        <Card>
          <div className="mb-2 text-lg font-bold">{t('howTo')}</div>
          <ol className="flex list-decimal flex-col gap-2 ps-6 text-[17px] leading-snug">
            {(['how1', 'how2', 'how3', 'how4', 'how5'] as const).map((k) => (
              <li key={k}>{t(k)}</li>
            ))}
          </ol>
        </Card>
          </>
        )}
        {tab === 'ask' && <AskTab />}
      </div>
    </PhoneFrame>
  )
}

/** Phone reminders: medicines, sugar checks still to do, and one evening check-in. */
function Reminders() {
  const st = useStore()
  const { t } = useLang()
  const [on, setOn] = useState(() => localStorage.getItem('remindersOn') === '1')
  const [blocked, setBlocked] = useState(false)
  const list: Reminder[] = [
    ...st.meds.map((m) => ({ id: `med-${m.id}`, time: m.time, title: t('rem.meds'), body: `${m.name} ${m.dose}` })),
    ...st.plan.filter((c) => !c.done).map((c) => ({ id: `check-${c.id}`, time: c.time, title: t('rem.sugar'), body: t(`check.${c.id}` as Key) })),
    { id: 'my-day', time: '20:30', title: t('rem.day'), body: t('rem.dayBody') },
  ]
  const key = list.map((r) => `${r.id}@${r.time}`).join()
  useEffect(() => (on ? schedule(list) : undefined), [on, key])
  const toggle = async () => {
    if (on) {
      setOn(false)
      localStorage.setItem('remindersOn', '0')
      return
    }
    const ok = await allowNotifications()
    setBlocked(!ok)
    setOn(ok)
    localStorage.setItem('remindersOn', ok ? '1' : '0')
  }
  return (
    <Card>
      <h2 className="text-xl font-bold">{t('rem.title')}</h2>
      <p className="mt-1 text-[15px] text-muted">{on ? t('rem.onNote') : t('rem.offNote')}</p>
      {blocked && <p className="mt-2 text-[15px] text-alert">{t('rem.blocked')}</p>}
      <div className="mt-3 flex gap-2">
        <button
          aria-pressed={on}
          onClick={toggle}
          className={`flex-1 rounded-2xl py-3 text-lg font-bold ${on ? 'border-2 border-forest text-forest' : 'bg-forest text-white'}`}
        >
          {on ? t('rem.off') : t('rem.on')}
        </button>
        {on && (
          <button onClick={() => void testReminder(list[list.length - 1])} className="rounded-2xl border border-line px-4 text-[15px] text-muted">
            {t('rem.test')}
          </button>
        )}
      </div>
    </Card>
  )
}

/**
 * Consent, asked before anything is saved or shared. First time: the full form. Later: her current
 * choices, which she can change or withdraw; withdrawing stops the sharing and clears today's answers.
 */
function ConsentForm({ first = false }: { first?: boolean }) {
  const st = useStore()
  const { t } = useLang()
  const now: Consent | null = st.consent && st.consent !== 'refused' ? st.consent : null
  const [c, setC] = useState({ family: now?.family ?? true, mental: now?.mental ?? true, mentalFamily: now?.mentalFamily ?? false })
  const changed = !now || now.family !== c.family || now.mental !== c.mental || now.mentalFamily !== c.mentalFamily
  const box = (key: keyof typeof c, label: Key, disabled = false) => (
    <label className={`flex items-start gap-3 rounded-2xl border-2 border-line p-3 text-[16px] ${disabled ? 'opacity-50' : ''}`}>
      <input
        type="checkbox"
        checked={c[key] && !disabled}
        disabled={disabled}
        onChange={(e) => setC((x) => ({ ...x, [key]: e.target.checked }))}
        className="mt-1 h-6 w-6 shrink-0 accent-[var(--color-forest)]"
      />
      <span>{t(label)}</span>
    </label>
  )
  const save = () => st.setConsent({ ...c, mentalFamily: c.mental && c.family && c.mentalFamily, at: now?.at ?? new Date().toTimeString().slice(0, 5) })
  return (
    <Card>
      <h2 className="text-xl font-bold">{t(first ? 'consent.title' : 'consent.mine')}</h2>
      {first ? (
        <p className="mt-1 text-[16px] text-muted">{t('consent.intro')}</p>
      ) : (
        now && <p className="mt-1 text-[15px] text-muted">{t('consent.givenAt', { t: now.at })}</p>
      )}
      <div className="mt-3 flex flex-col gap-2">
        <p className="flex items-start gap-3 rounded-2xl bg-mint p-3 text-[16px]">
          <Check size={22} className="mt-0.5 shrink-0 text-forest" aria-hidden />
          {t('consent.doctor')}
        </p>
        {box('family', 'consent.family')}
        {box('mental', 'consent.mental')}
        {box('mentalFamily', 'consent.mentalFamily', !c.mental || !c.family)}
      </div>
      <p className="mt-3 text-[14px] text-muted">{t('consent.law')}</p>
      {first ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={() => st.setConsent('refused')} className="rounded-2xl border-2 border-line py-3 text-lg font-bold">
            {t('consent.refuse')}
          </button>
          <button onClick={save} className="rounded-2xl bg-forest py-3 text-lg font-bold text-white">
            {t('consent.agree')}
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-2">
          {changed && (
            <button onClick={save} className="rounded-2xl bg-forest py-3 text-lg font-bold text-white">
              {t('consent.save')}
            </button>
          )}
          <button onClick={() => st.setConsent('refused')} className="rounded-2xl border-2 border-alert py-3 text-lg font-bold text-alert">
            {t('consent.withdraw')}
          </button>
        </div>
      )}
    </Card>
  )
}

/** Her watch: pair it over Bluetooth, and her heart rate reaches her doctor live. */
function WatchCard() {
  const st = useStore()
  const { t } = useLang()
  const [error, setError] = useState('')
  const link = useRef<{ stop: () => void } | null>(null)
  const w = st.watch
  useEffect(() => () => link.current?.stop(), [])
  const pair = async () => {
    setError('')
    try {
      const got = await pairWatch(
        (bpm) => st.setWatch({ name: got.name, bpm, at: new Date().toTimeString().slice(0, 5) }),
        () => st.setWatch(null),
      )
      link.current = got
      st.setWatch({ name: got.name, bpm: null, at: new Date().toTimeString().slice(0, 5) })
    } catch (e) {
      if (!(e instanceof Error && e.name === 'NotFoundError')) setError(t('watch.error'))
    }
  }
  return (
    <Card>
      <div className="text-lg font-bold">{t('watch.title')}</div>
      {!watchSupported() ? (
        <p className="mt-1 text-[15px] text-muted">{t('watch.unsupported')}</p>
      ) : w ? (
        <>
          <p className="mt-1 text-[17px]">
            {w.bpm === null ? t('watch.waiting', { name: w.name }) : t('watch.on', { name: w.name, bpm: w.bpm })}
          </p>
          <button
            type="button"
            onClick={() => {
              link.current?.stop()
              st.setWatch(null)
            }}
            className="mt-3 rounded-2xl border-2 border-line px-4 py-2.5 text-[16px] font-semibold text-muted"
          >
            {t('watch.stop')}
          </button>
        </>
      ) : (
        <>
          <p className="mt-1 text-[15px] text-muted">{t('watch.help')}</p>
          <button type="button" onClick={() => void pair()} className="mt-3 rounded-2xl bg-forest px-4 py-3 text-[17px] font-bold text-white">
            {t('watch.pair')}
          </button>
        </>
      )}
      {error && <p className="mt-2 text-[15px] text-alert">{error}</p>}
    </Card>
  )
}
