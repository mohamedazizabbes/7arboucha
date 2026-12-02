import { useState } from 'react'
import { Check, Home, Mic, Phone, Syringe, UtensilsCrossed } from 'lucide-react'
import { PATIENTS, ZONES } from '../data/mock'
import type { DoseStatus, ZoneId } from '../data/mock'
import { useStore } from '../state/store'
import { BodyMap } from '../components/BodyMap'
import { MealTab } from '../components/MealTab'
import { PhoneFrame } from '../components/PhoneFrame'
import type { Tab } from '../components/PhoneFrame'
import { Card, Sim } from '../components/ui'

const fatma = PATIENTS[0]
const TABS: Tab[] = [
  { id: 'today', label: 'Today', icon: Home },
  { id: 'insulin', label: 'Insulin', icon: Syringe },
  { id: 'meal', label: 'Meal', icon: UtensilsCrossed },
  { id: 'ask', label: 'Ask', icon: Mic },
]
const zoneLabel = (z: ZoneId) => ZONES.find((x) => x.id === z)!.label
const taperNow = fatma.taper?.findIndex((t) => t.now) ?? -1
const taperNext = fatma.taper?.[taperNow + 1]
const statusText: Record<DoseStatus, [string, string]> = {
  ok: ['Taken', 'text-ok'],
  family: ['Confirmed by family', 'text-forest'],
  missed: ['Not taken', 'text-alert'],
  due: ['Due', 'text-muted'],
}

export function PatientApp() {
  const st = useStore()
  const morning = fatma.meds.filter((m) => !m.injection && m.time === '08:00')
  const waiting = morning.filter((m) => st.today[m.id] === 'due')
  const taken = Object.values(st.today).filter((v) => v === 'ok' || v === 'family').length
  const [voice, setVoice] = useState<'none' | 'taken' | 'dose'>('none')
  const [snoozed, setSnoozed] = useState(false)
  const [tab, setTab] = useState(st.capOff ? 'insulin' : 'today')
  const t = fatma.target
  const sugarNote = st.isLow
    ? 'mg/dL, too low'
    : st.reading.value > t.fastingHigh
      ? 'mg/dL, above your target'
      : 'mg/dL, in your target'

  return (
    <PhoneFrame title="Fatma" initials="FB" tabs={TABS} tab={tab} onTab={setTab}>
      <div className="flex flex-col gap-4">
        {tab === 'today' && (
          <>
        {st.isLow && (
          <div role="alert" className="rounded-3xl bg-alert-soft p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="text-2xl font-bold text-alert">Your sugar is low: {st.reading.value}</div>
              <Sim />
            </div>
            <p className="mt-2 text-[17px] leading-relaxed">
              Your doctor's plan: take 3 sugar cubes or half a glass of juice now. Check again in 15 minutes.
            </p>
            <p className="mt-2 text-[15px] text-muted">Your daughter and Dr. Trabelsi can see this alert.</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Card pad="p-4">
            <div className="text-[15px] text-muted">Today</div>
            <div className="mt-1 text-2xl font-bold">
              {taken} of {fatma.meds.length}
            </div>
            <div className="text-[15px] text-muted">medicines taken</div>
          </Card>
          <Card pad="p-4">
            <div className="text-[15px] text-muted">Sugar at {st.reading.time}</div>
            <div className={`mt-1 text-2xl font-bold ${st.isLow ? 'text-alert' : ''}`}>{st.reading.value}</div>
            <div className="text-[15px] text-muted">{sugarNote}</div>
          </Card>
        </div>

        <Card className="text-center">
          {waiting.length ? (
            <>
              <div className="text-lg text-muted">08:00, morning</div>
              <div className="mt-1 text-3xl font-bold">{waiting.map((m) => m.name).join(' + ')}</div>
              <div className="mb-5 text-lg">{waiting.map((m) => m.dose).join(' and ')}</div>
              <button
                onClick={() => st.takeMorning('ok')}
                className="flex min-h-32 w-full items-center justify-center gap-3 rounded-[28px] bg-forest text-4xl font-bold text-white shadow-[0_6px_0_var(--color-forest-deep)] active:translate-y-1 active:shadow-[0_2px_0_var(--color-forest-deep)]"
              >
                <Check size={40} strokeWidth={3} aria-hidden />
                I took it
              </button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  disabled={snoozed}
                  onClick={() => setSnoozed(true)}
                  className="rounded-2xl border-2 border-forest px-3 py-3.5 text-lg font-bold text-forest disabled:border-line disabled:text-muted"
                >
                  {snoozed ? 'Reminder at 08:25' : 'Remind me in 15 min'}
                </button>
                <button
                  onClick={st.skipMorning}
                  className="rounded-2xl border-2 border-forest px-3 py-3.5 text-lg font-bold text-forest"
                >
                  I can't take it
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-[28px] bg-ok-soft px-4 py-8">
              {morning.some((m) => st.today[m.id] === 'missed') ? (
                <>
                  <div className="text-2xl font-bold text-alert">Morning pills not taken</div>
                  <div className="mt-1 text-lg">Your daughter can see this.</div>
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-ok">Morning pills taken</div>
                  <div className="mt-1 text-lg">Next: Metformin at 20:00</div>
                </>
              )}
            </div>
          )}
        </Card>

        {taperNow >= 0 && fatma.taper && (
          <Card>
            <div className="text-lg font-bold">Prednisone this week</div>
            <div className="mt-1 text-3xl font-bold text-forest">{fatma.taper[taperNow].dose}</div>
            <div className="text-[17px]">
              Step {taperNow + 1} of {fatma.taper.length}, {fatma.taper[taperNow].days}
            </div>
            {taperNext && (
              <div className="mt-2 text-[17px] text-muted">
                From {taperNext.days.split(' to ')[0]}: {taperNext.dose}
              </div>
            )}
          </Card>
        )}

        <Card>
          <div className="mb-1 text-lg font-bold">
            Medicines
          </div>
          <ul>
            {fatma.meds.map((m) => {
              const [txt, cls] =
                m.injection && st.today[m.id] === 'ok' ? ['Logged by pen cap', 'text-ok'] : statusText[st.today[m.id]]
              return (
                <li key={m.id} className="flex justify-between border-b border-line py-2.5 text-[17px] last:border-0">
                  <span>
                    {m.time} {m.name}
                  </span>
                  <span className={`font-bold ${cls}`}>{txt}</span>
                </li>
              )
            })}
          </ul>
        </Card>
        <button onClick={st.simulateLow} className="w-full rounded-xl border border-line py-2 text-sm text-muted">
          Simulate: low sugar reading
        </button>
          </>
        )}
        {tab === 'insulin' && (
          <>
        <Card>
          <div className="mb-3 text-lg font-bold">
            Insulin, 21:00
          </div>
          <div className={`flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-[15px] ${st.capOff ? 'bg-ok-soft text-ok' : 'bg-page text-muted'}`}>
            {st.capOff ? 'Pen cap off. Tap where you inject.' : 'Pen cap on'}
            <Sim />
          </div>
          <div className="mx-auto mt-3 w-full max-w-[300px]">
            <BodyMap mode="pick" suggested={st.suggestedZone} last={fatma.lastSite} chosen={st.injectedZone} onPick={st.inject} />
          </div>
          {st.injectedZone ? (
            <div className={`mt-3 rounded-2xl p-4 text-[17px] ${st.injectedZone === fatma.lastSite ? 'bg-alert-soft' : 'bg-ok-soft'}`}>
              <div className="text-xl font-bold">
                {zoneLabel(st.injectedZone)}, 18 units
              </div>
              {st.injectedZone === fatma.lastSite ? (
                <div className="mt-1">
                  Same zone as last time. Next time, inject a finger width away from the last spot, or use the{' '}
                  {zoneLabel(st.suggestedZone).toLowerCase()}.
                </div>
              ) : (
                <div className="mt-1 text-ok">Saved. A different zone from last time.</div>
              )}
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-between gap-3 text-[17px]">
              <div>
                <div className="flex items-center gap-2">
                  <i className="inline-block h-3.5 w-3.5 rounded bg-forest" />
                  Next: <b className="text-forest">{zoneLabel(st.suggestedZone)}</b>
                </div>
                <div className="mt-1 flex items-center gap-2 text-muted">
                  <i className="inline-block h-3.5 w-3.5 rounded bg-[#f0c4bb]" />
                  Last time: {zoneLabel(fatma.lastSite)}
                </div>
              </div>
            </div>
          )}
          <button onClick={st.toggleCap} className="mt-3 w-full rounded-xl border border-line py-2 text-sm text-muted">
            {st.capOff ? 'Simulate: put pen cap back' : 'Simulate: take pen cap off'}
          </button>
        </Card>

        <Card>
          <div className="mb-2 text-lg font-bold">How to inject</div>
          <ol className="flex list-decimal flex-col gap-2 pl-6 text-[17px] leading-snug">
            <li>Use the zone shown above.</li>
            <li>Inject at least a finger width away from the last spot.</li>
            <li>Do not inject into lumps or hard skin. Show them to your doctor.</li>
            <li>After pressing the button, count slowly to 10, then take the needle out.</li>
            <li>Use a new needle each time.</li>
          </ol>
        </Card>
          </>
        )}
        {tab === 'meal' && <MealTab />}
        {tab === 'ask' && (
          <>
        <Card>
          <div className="mb-3 flex items-center justify-between text-lg font-bold">
            Speak <Sim />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setVoice('taken')} className="rounded-2xl bg-mint px-3 py-3 text-base font-bold text-forest">
              Say "I took it"
            </button>
            <button
              onClick={() => {
                setVoice('dose')
                st.askDose()
              }}
              className="rounded-2xl bg-mint px-3 py-3 text-base font-bold text-forest"
            >
              Ask about my dose
            </button>
          </div>
          {voice === 'taken' && (
            <div className="mt-3 flex flex-col gap-3">
              <div className="rounded-2xl bg-page p-4 text-lg">
                "Chrebt dwa mta3 sbe7"
                <span className="mt-1 block text-[15px] text-muted">Did you mean: I took my morning medicines?</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    st.takeMorning('ok')
                    setVoice('none')
                  }}
                  className="rounded-2xl bg-forest py-3 text-lg font-bold text-white"
                >
                  Yes
                </button>
                <button onClick={() => setVoice('none')} className="rounded-2xl border-2 border-forest py-3 text-lg font-bold text-forest">
                  No, try again
                </button>
              </div>
            </div>
          )}
          {voice === 'dose' && (
            <div className="mt-3 flex flex-col gap-3">
              <div className="rounded-2xl bg-page p-4 text-lg">
                "Nzid fel insuline lyoum? Sokkor tla3"
                <span className="mt-1 block text-[15px] text-muted">Should I increase my insulin today? My sugar is high.</span>
              </div>
              <div className="rounded-2xl bg-warn-soft p-4 text-[17px] leading-relaxed">
                I can't change your dose. Your doctor's plan says 18 units of insulin glargine at 21:00. Your sugar is often
                higher while you take prednisone. Your doctor sees your readings before Friday.
              </div>
              <button className="flex items-center justify-center gap-2 rounded-2xl bg-forest py-3 text-lg font-bold text-white">
                <Phone size={20} aria-hidden /> Call Dr. Trabelsi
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
