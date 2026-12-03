import { useState } from 'react'
import { Check, Home, Mic, Phone, Syringe, UtensilsCrossed } from 'lucide-react'
import { PATIENTS } from '../data/mock'
import type { DoseStatus, ZoneId } from '../data/mock'
import { useStore } from '../state/store'
import { BodyMap } from '../components/BodyMap'
import { MealTab } from '../components/MealTab'
import { MoodCheckIn } from '../components/MoodCheckIn'
import { PhoneFrame } from '../components/PhoneFrame'
import { Card, Sim } from '../components/ui'
import { useLang } from '../i18n'
import type { Key } from '../i18n'

const fatma = PATIENTS[0]
const TABS = [
  { id: 'today', icon: Home },
  { id: 'insulin', icon: Syringe },
  { id: 'meal', icon: UtensilsCrossed },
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
  const save = () => {
    const n = Number(value)
    if (!value || !Number.isFinite(n) || n < 20 || n > 600) {
      setError(t('sugarError'))
      return
    }
    st.enterReading(Math.round(n))
    setValue('')
    setError('')
  }
  return (
    <Card>
      <div className="mb-2 text-lg font-bold">{t('checksTitle')}</div>
      <ul className="mb-4">
        {st.plan.map((c) => (
          <li
            key={c.id}
            className={`flex items-baseline gap-3 border-b border-line py-2 text-[17px] last:border-0 ${c.id === st.nextCheck?.id ? 'font-bold' : ''}`}
          >
            <span className="w-14 shrink-0">{c.time}</span>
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
      <div className="mt-2 flex gap-3">
        <input
          id="sugar"
          inputMode="numeric"
          value={value}
          onChange={(e) => {
            setValue(e.target.value.replace(/\D/g, ''))
            setError('')
          }}
          className="min-w-0 flex-1 rounded-2xl border-2 border-line px-4 py-3 text-2xl font-bold"
        />
        <button onClick={save} className="rounded-2xl bg-forest px-6 text-xl font-bold text-white">
          {t('save')}
        </button>
      </div>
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
  const [voice, setVoice] = useState<'none' | 'taken' | 'dose'>('none')
  const [snoozed, setSnoozed] = useState(false)
  const [tab, setTab] = useState(st.capOff ? 'insulin' : 'today')
  const sugarNote = st.isLow
    ? t('note.low')
    : st.reading.value > fatma.target.fastingHigh
      ? t('note.high')
      : t('note.ok')

  const name = lang === 'ar' ? 'فاطمة' : 'Fatma'
  if (!st.checkInDone)
    return (
      <PhoneFrame title={name} initials="FB">
        <MoodCheckIn />
      </PhoneFrame>
    )

  return (
    <PhoneFrame title={name} initials="FB" tabs={TABS.map((x) => ({ ...x, label: t(`tab.${x.id}`) }))} tab={tab} onTab={setTab}>
      <div className="flex flex-col gap-4">
        {tab === 'today' && (
          <>
        {st.risks.map((r) => (
          <div key={r.id} role="alert" className={`rounded-3xl p-5 ${r.level === 'high' ? 'bg-alert-soft' : 'bg-warn-soft'}`}>
            <div className={`text-2xl font-bold ${r.level === 'high' ? 'text-alert' : 'text-warn'}`}>{t(`risk.${r.code}.title`, { v: r.value ?? '' })}</div>
            <p className="mt-2 text-[17px] leading-relaxed">{t(`risk.${r.code}.patient`, { doc: t('doctorName') })}</p>
            {r.call && <p className="mt-2 text-[15px] text-muted">{t('canSee')}</p>}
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
            {fatma.meds.map((m) => {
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
          <div className="mx-auto mt-3 w-full max-w-[300px]">
            <BodyMap mode="pick" suggested={st.suggestedZone} last={fatma.lastSite} chosen={st.injectedZone} onPick={st.inject} />
          </div>
          {st.injectedZone ? (
            <div className={`mt-3 rounded-2xl p-4 text-[17px] ${st.injectedZone === fatma.lastSite ? 'bg-alert-soft' : 'bg-ok-soft'}`}>
              <div className="text-xl font-bold">
                {zoneLabel(st.injectedZone)}, {t('units', { n: 18 })}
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
        {tab === 'meal' && <MealTab />}
        {tab === 'ask' && (
          <>
        <Card>
          <div className="mb-3 flex items-center justify-between text-lg font-bold">
            {t('speak')} <Sim />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setVoice('taken')} className="rounded-2xl bg-mint px-3 py-3 text-base font-bold text-forest">
              {t('sayTook')}
            </button>
            <button
              onClick={() => {
                setVoice('dose')
                st.askDose()
              }}
              className="rounded-2xl bg-mint px-3 py-3 text-base font-bold text-forest"
            >
              {t('askDose')}
            </button>
          </div>
          {voice === 'taken' && (
            <div className="mt-3 flex flex-col gap-3">
              <div className="rounded-2xl bg-page p-4 text-lg">
                "Chrebt dwa mta3 sbe7"
                <span className="mt-1 block text-[15px] text-muted">{t('meantTook')}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    st.takeMorning('ok')
                    setVoice('none')
                  }}
                  className="rounded-2xl bg-forest py-3 text-lg font-bold text-white"
                >
                  {t('yes')}
                </button>
                <button onClick={() => setVoice('none')} className="rounded-2xl border-2 border-forest py-3 text-lg font-bold text-forest">
                  {t('tryAgain')}
                </button>
              </div>
            </div>
          )}
          {voice === 'dose' && (
            <div className="mt-3 flex flex-col gap-3">
              <div className="rounded-2xl bg-page p-4 text-lg">
                "Nzid fel insuline lyoum? Sokkor tla3"
                <span className="mt-1 block text-[15px] text-muted">{t('meantDose')}</span>
              </div>
              <div className="rounded-2xl bg-warn-soft p-4 text-[17px] leading-relaxed">
                {t('doseReply')}
              </div>
              <button className="flex items-center justify-center gap-2 rounded-2xl bg-forest py-3 text-lg font-bold text-white">
                <Phone size={20} aria-hidden /> {t('callDoc')}
              </button>
            </div>
          )}
        </Card>

          </>
        )}
      </div>
    </PhoneFrame>
  )
}
