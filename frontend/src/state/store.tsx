import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { backendUp, familyAlerts, postEvent } from '../api/phone'
import type { Alert as ApiAlert, EventCreate } from '../api/types'
import { MEAL_DEMO, PATIENTS, PORTION, ROTATION, ZONES } from '../data/mock'
import type { DoseStatus, Portion, ZoneId } from '../data/mock'

export interface Alert {
  id: string
  level: 'high' | 'mid' | 'info'
  time: string
  title: string
  text: string
  /** shows "I saw her take them" + "Call her" */
  actionable?: boolean
  /** shows only "Call her" */
  call?: boolean
}

export interface Reading {
  value: number
  time: string
}

interface State {
  today: Record<string, DoseStatus>
  capOff: boolean
  injectedZone: ZoneId | null
  sites: Record<ZoneId, number>
  alerts: Alert[]
  questions: string[]
  /** latest glucose reading (simulated meter or CGM) */
  reading: Reading
  /** dinner photo confirmed by the patient, with the portion she chose */
  meal: Portion | null
}

interface Store extends State {
  takeMorning: (how: 'ok' | 'family') => void
  skipMorning: () => void
  toggleCap: () => void
  inject: (zone: ZoneId) => void
  askDose: () => void
  simulateLow: () => void
  logMeal: (portion: Portion | null) => void
  /** true when the latest reading is under the clinician's hypo limit */
  isLow: boolean
  suggestedZone: ZoneId
  /** true when the backend answered; phone actions are then logged there and the doctor portal sees them */
  online: boolean
}

const fatma = PATIENTS[0]
const morningIds = fatma.meds.filter((m) => !m.injection && m.time === '08:00').map((m) => m.id)

const StoreContext = createContext<Store | null>(null)

// Today in the demo is Wednesday 9 Dec 2026.
const at = (hhmm: string) => `2026-12-09T${hhmm}:00`

/** Rule alerts from the backend, shaped for the family feed. */
function fromApi(a: ApiAlert): Alert {
  const d = new Date(a.at)
  const time = `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.toTimeString().slice(0, 5)}`
  return {
    id: `api-${a.id}`,
    level: a.level,
    time,
    title: a.title,
    text: a.text,
    call: a.rule === 'low_reading' || a.rule === 'cgm_falling',
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>({
    today: Object.fromEntries(fatma.meds.map((m) => [m.id, 'due' as DoseStatus])),
    capOff: false,
    injectedZone: null,
    sites: { ...fatma.sites },
    alerts: [
      {
        id: 'morning',
        level: 'high',
        time: 'Wed 08:40',
        title: 'Morning pills not confirmed',
        text: 'Metformin and prednisone were due at 08:00. Two reminders sent.',
        actionable: true,
      },
      {
        id: 'sun',
        level: 'info',
        time: 'Sun 20:30',
        title: 'Evening Metformin not confirmed',
        text: 'No reply to two reminders.',
      },
    ],
    questions: ['Sun 19:05: "Can I eat dates with my evening pill?"'],
    reading: { value: fatma.glucose.fasting[fatma.glucose.fasting.length - 1], time: '07:45' },
    meal: null,
  })
  const [online, setOnline] = useState(false)
  const [remote, setRemote] = useState<Alert[]>([])

  const refresh = useCallback(async () => {
    const list = await familyAlerts()
    if (list) setRemote(list.map(fromApi))
  }, [])

  useEffect(() => {
    let live = true
    backendUp().then((up) => {
      if (!live) return
      setOnline(up)
      if (up) refresh()
    })
    return () => {
      live = false
    }
  }, [refresh])

  // Log to the backend when it is up; the screen never waits for it.
  const send = (...events: EventCreate[]) => {
    if (!online) return
    Promise.all(events.map(postEvent)).then(refresh)
  }

  const setMorning = (how: DoseStatus) =>
    setS((p) => ({
      ...p,
      today: { ...p.today, ...Object.fromEntries(morningIds.map((id) => [id, how])) },
      alerts: p.alerts.filter((a) => a.id !== 'morning'),
    }))

  const suggestedZone =
    ROTATION.find((z) => z !== fatma.lastSite && z !== s.injectedZone) ?? 'bellyR'

  const local = s.alerts
  // Online: the rules engine decides family alerts. The pending-pills reminder stays on the phone.
  const alerts = online ? [...local.filter((a) => a.id === 'morning'), ...remote] : local

  const store: Store = {
    ...s,
    alerts,
    online,
    suggestedZone,
    isLow: s.reading.value < fatma.target.hypo,
    logMeal: (portion) => {
      setS((p) => ({ ...p, meal: portion }))
      if (portion) {
        const k = PORTION[portion]
        const carbs = MEAL_DEMO.items.reduce((a, i) => a + i.carbs, 0)
        const sodium = MEAL_DEMO.items.reduce((a, i) => a + i.sodium, 0)
        send({
          kind: 'meal',
          source: 'photo',
          at: at(MEAL_DEMO.time),
          data: {
            carbs_g: Math.round((carbs * k) / 5) * 5,
            sodium_mg: Math.round((sodium * k) / 50) * 50,
            kcal: Math.round(MEAL_DEMO.calories * k),
            portion,
          },
        })
      }
    },
    // Rules engine, not AI: a reading under the clinician's limit alerts family and doctor.
    simulateLow: () => {
      send({ kind: 'reading', source: 'meter', at: at('16:10'), data: { mg_dl: 62, context: 'evening' } })
      setS((p) => ({
        ...p,
        reading: { value: 62, time: '16:10' },
        alerts: [
          {
            id: 'low',
            level: 'high',
            time: 'Wed 16:10',
            title: 'Low sugar: 62 mg/dL',
            text: `Below ${fatma.target.hypo}, the limit set by ${fatma.target.setBy}. Her doctor sees it too.`,
            call: true,
          },
          ...p.alerts.filter((a) => a.id !== 'low'),
        ],
      }))
    },
    takeMorning: (how) => {
      setMorning(how)
      send(
        ...morningIds.map((id): EventCreate => ({
          kind: 'dose',
          source: how === 'family' ? 'family' : 'button',
          data: { med_id: id, status: 'taken' },
        })),
      )
    },
    skipMorning: () => {
      setMorning('missed')
      send(
        ...morningIds.map((id): EventCreate => ({
          kind: 'dose',
          source: 'button',
          at: at('08:12'),
          data: { med_id: id, status: 'missed' },
        })),
      )
      setS((p) => ({
        ...p,
        alerts: [
          {
            id: 'skip',
            level: 'high',
            time: 'Wed 08:12',
            title: 'Morning pills not taken',
            text: 'She pressed "I can\'t take it". Call her to find out why.',
          },
          ...p.alerts,
        ],
      }))
    },
    toggleCap: () => setS((p) => ({ ...p, capOff: !p.capOff })),
    inject: (zone) => {
      if (s.capOff) send({ kind: 'injection', source: 'pen_cap', at: at('21:02'), data: { zone, med_id: 'ins' } })
      setS((p) => {
        if (!p.capOff) return p
        const repeat = zone === fatma.lastSite
        return {
          ...p,
          injectedZone: zone,
          today: { ...p.today, ins: 'ok' },
          sites: { ...p.sites, [zone]: p.sites[zone] + 1 },
          alerts: repeat
            ? [
                {
                  id: 'zone',
                  level: 'mid',
                  time: 'Wed 21:02',
                  title: 'Same injection zone again',
                  text: `${ZONES.find((z) => z.id === zone)!.label} used for ${p.sites[zone] + 1} of ${Object.values(p.sites).reduce((a, b) => a + b, 0) + 1} injections in 14 days.`,
                },
                ...p.alerts.filter((a) => a.id !== 'zone'),
              ]
            : p.alerts,
        }
      })
    },
    askDose: () => {
      if (!s.questions.some((q) => q.startsWith('Wed')))
        send({
          kind: 'question',
          source: 'voice',
          at: at('08:11'),
          data: { text: 'Should I increase my insulin today? My sugar is high.', answered_with: 'her care plan and no dose' },
        })
      setS((p) =>
        p.questions.some((q) => q.startsWith('Wed'))
          ? p
          : {
              ...p,
              questions: [
                'Wed 08:11: "Should I increase my insulin today? My sugar is high." Answered with the care plan, no dose given.',
                ...p.questions,
              ],
            },
      )
    },
  }

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
