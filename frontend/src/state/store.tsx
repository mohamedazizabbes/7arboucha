import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { PATIENTS, ROTATION, ZONES } from '../data/mock'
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
}

const fatma = PATIENTS[0]
const morningIds = fatma.meds.filter((m) => !m.injection && m.time === '08:00').map((m) => m.id)

const StoreContext = createContext<Store | null>(null)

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
        time: 'Tue 08:40',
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

  const setMorning = (how: DoseStatus) =>
    setS((p) => ({
      ...p,
      today: { ...p.today, ...Object.fromEntries(morningIds.map((id) => [id, how])) },
      alerts: p.alerts.filter((a) => a.id !== 'morning'),
    }))

  const suggestedZone =
    ROTATION.find((z) => z !== fatma.lastSite && z !== s.injectedZone) ?? 'bellyR'

  const store: Store = {
    ...s,
    suggestedZone,
    isLow: s.reading.value < fatma.target.hypo,
    logMeal: (portion) => setS((p) => ({ ...p, meal: portion })),
    // Rules engine, not AI: a reading under the clinician's limit alerts family and doctor.
    simulateLow: () =>
      setS((p) => ({
        ...p,
        reading: { value: 62, time: '16:10' },
        alerts: [
          {
            id: 'low',
            level: 'high',
            time: 'Tue 16:10',
            title: 'Low sugar: 62 mg/dL',
            text: `Below ${fatma.target.hypo}, the limit set by ${fatma.target.setBy}. Her doctor was told.`,
            call: true,
          },
          ...p.alerts.filter((a) => a.id !== 'low'),
        ],
      })),
    takeMorning: (how) => setMorning(how),
    skipMorning: () => {
      setMorning('missed')
      setS((p) => ({
        ...p,
        alerts: [
          {
            id: 'skip',
            level: 'high',
            time: 'Tue 08:12',
            title: 'Morning pills not taken',
            text: 'She pressed "I can\'t take it". Call her to find out why.',
          },
          ...p.alerts,
        ],
      }))
    },
    toggleCap: () => setS((p) => ({ ...p, capOff: !p.capOff })),
    inject: (zone) =>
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
                  time: 'Tue 21:02',
                  title: 'Same injection zone again',
                  text: `${ZONES.find((z) => z.id === zone)!.label} used for ${p.sites[zone] + 1} of ${Object.values(p.sites).reduce((a, b) => a + b, 0) + 1} injections in 14 days.`,
                },
                ...p.alerts.filter((a) => a.id !== 'zone'),
              ]
            : p.alerts,
        }
      }),
    askDose: () =>
      setS((p) =>
        p.questions.some((q) => q.startsWith('Tue'))
          ? p
          : {
              ...p,
              questions: [
                'Tue 08:11: "Should I increase my insulin today? My sugar is high." Answered with the care plan, no dose given.',
                ...p.questions,
              ],
            },
      ),
  }

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
