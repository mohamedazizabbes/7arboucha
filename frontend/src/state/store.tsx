import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { PATIENTS, ROTATION, ZONES } from '../data/mock'
import type { DoseStatus, Portion, ZoneId } from '../data/mock'
import { checks, DEFAULT_CYCLE, dayRisks, doseChecks, doseRisks, isCorticoid, readingRisk, zoneOveruse } from '../rules/glucose'
import type { CycleId, Injection } from '../rules/glucose'
import { EMPTY_LIFESTYLE, lifestyleChecks, lifestyleRisks, type Lifestyle } from '../rules/lifestyle'
import { features, predict } from '../rules/predict'
import type { Prediction } from '../rules/predict'
import { modelProblems } from '../lib/supervisor'
import type { Check, Risk } from '../rules/glucose'
import { MOOD_HISTORY } from '../rules/mood'
import { phq2Positive, voiceFlag, type Flag, type Phq } from '../rules/mental'
import type { Mood, MoodEntry, Worry } from '../rules/mood'
import { EMPTY_RECORD, scanned } from '../rules/record'
import type { FieldState, RecordState, ScanInfo } from '../rules/record'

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
  /** mental health: the doctor sees it, the family does not */
  doctorOnly?: boolean
  /** what the family sees instead of text, when the patient allowed it */
  familyText?: string
}

/**
 * The patient's consent (law 2004-63: health data needs explicit consent). Stored on her phone.
 * null: not asked yet. Nothing about her is shown to the doctor or family until she agrees,
 * and withdrawing stops the sharing at once.
 */
export interface Consent {
  /** when she agreed, HH:MM on the demo day */
  at: string
  /** her alerts go to her family too (the doctor always gets them once she agrees) */
  family: boolean
  /** daily mood check-in, PHQ-2 and voice note */
  mental: boolean
  /** words flagged in her voice note are also shown to her family */
  mentalFamily: boolean
}
export type ConsentState = Consent | 'refused' | null

const loadConsent = (): ConsentState => {
  try {
    return JSON.parse(localStorage.getItem('consent') ?? 'null') as ConsentState
  } catch {
    return null
  }
}

export interface VoiceNote {
  text: string
  at: string
  flag: Flag
  matched: string[]
}

export interface Reading {
  value: number
  time: string
}

interface State {
  today: Record<string, DoseStatus>
  capOff: boolean
  injectedZone: ZoneId | null
  /** insulin injections logged today, with the units she entered */
  injections: Injection[]
  sites: Record<ZoneId, number>
  /** alerts raised by actions (pills, injection zone); glucose alerts are derived from the rules */
  alerts: Alert[]
  questions: string[]
  /** today's glucose readings, oldest first (simulated meter) */
  readings: Reading[]
  /** sugar checks already done today, as "id@HH:MM" so a second low gets its own recheck */
  doneChecks: string[]
  /** dinner photo confirmed by the patient, with the portion she chose */
  meal: Portion | null
  /** her answer to "Did you eat dinner?" after evening insulin; null until answered */
  ateDinner: boolean | null
  /** daily mood check-ins, oldest first; the last one is today's once answered */
  moods: MoodEntry[]
  /** the check-in was answered or put off today */
  checkInDone: boolean
  /** her paper record: scanned by OCR, checked by the doctor */
  record: RecordState
  /** today's lifestyle answers (sleep, activity, illness, fasting, alcohol, stress) */
  lifestyle: Lifestyle
  /** alerts the doctor has seen: alert id → time; until then family and patient see "waiting for the doctor" */
  seen: Record<string, string>
  /** PHQ-2 answers (last two weeks), null until asked */
  phq: [Phq, Phq] | null
  /** what she said in her own words, written down by the speech service */
  voiceNote: VoiceNote | null
  consent: ConsentState
  /** glycemia checks the doctor set: fasting and after which meals */
  cycle: CycleId[]
  /** medicine times the doctor changed: med id → HH:MM */
  medTimes: Record<string, string>
  /** PHQ-2 answered at HH:MM */
  phqAt: string | null
  /** her paired watch: latest heart rate, or null when none is connected */
  watch: { name: string; bpm: number | null; at: string } | null
}

interface Store extends State {
  /** her medicines, with the times the doctor set */
  meds: typeof fatma.meds
  /** the doctor turns one glycemia check of the cycle on or off */
  toggleCycle: (id: CycleId) => void
  /** the doctor sets a medicine time */
  setMedTime: (medId: string, time: string) => void
  /** the watch connected, sent a heart rate, or disconnected (null) */
  setWatch: (w: State['watch']) => void
  /** clears everything entered on this device today */
  resetDay: () => void
  /** time of the last change, here or from another tab (HH:MM:SS); null before any */
  live: string | null
  takeMorning: (how: 'ok' | 'family') => void
  skipMorning: () => void
  toggleCap: () => void
  inject: (zone: ZoneId, units: number) => void
  /** prescribed units of the evening insulin */
  prescribedUnits: number
  askDose: () => void
  simulateLow: () => void
  logMeal: (portion: Portion | null) => void
  /** the patient types a meter reading; it fills the next planned check */
  enterReading: (value: number) => void
  answerDinner: (ate: boolean) => void
  /** today's check-in answer; a worry can be added after the mood */
  setMood: (mood: Mood, worry?: Worry) => void
  finishCheckIn: () => void
  /** she asked in the check-in for her daughter to call */
  askCall: () => void
  /** the doctor scans the paper record (OCR simulated) */
  scanRecord: () => void
  /** a photo read by the OCR service */
  loadScan: (fields: RecordState['fields'], scan: ScanInfo) => void
  /** drop the scan before it is confirmed, to scan again */
  resetRecord: () => void
  /** the doctor accepts, rejects or corrects one field read by the OCR */
  setField: (id: string, state: FieldState, read?: string) => void
  /** all fields checked: the record becomes the graph the patient's questions are answered from */
  confirmRecord: () => void
  /** one lifestyle answer */
  setLifestyle: (patch: Partial<Lifestyle>) => void
  /** the doctor confirms they saw an alert */
  markSeen: (alertId: string) => void
  /** the two PHQ-2 answers */
  setPhq: (a: Phq, b: Phq) => void
  /** a voice note, already written down; returns its flag */
  addVoiceNote: (text: string) => Flag
  /** she agrees (with her choices) or refuses; null withdraws and asks again */
  setConsent: (c: ConsentState) => void
  /** she agreed: her data may be shown to her doctor */
  shared: boolean
  /** a patient question the record could not answer goes to the doctor */
  addQuestion: (text: string, note: string) => void
  /** latest reading */
  reading: Reading
  /** true when the latest reading is under the clinician's hypo limit */
  isLow: boolean
  /** glucose alerts and risks from the rules */
  risks: Risk[]
  /** ML risk of a low tonight and a high in the next 12 h, never below the rules */
  predictions: Prediction[]
  /** today's planned sugar checks, with done state */
  plan: (Check & { done: boolean })[]
  nextCheck: Check | null
  /** evening insulin taken and no dinner logged or answered yet */
  askDinner: boolean
  suggestedZone: ZoneId
}

const fatma = PATIENTS[0]
const morningIds = fatma.meds.filter((m) => !m.injection && m.time === '08:00').map((m) => m.id)
/** Local time now, HH:MM. Events carry the real time they happened. */
export const nowHM = () => new Date().toTimeString().slice(0, 5)
/** Today's events are labelled "Today HH:MM" (translated on screen). */
const todayAt = (t: string) => `Today ${t}`
const SAVE_KEY = 'harboucha-day'
const dateKey = () => new Date().toDateString()
const dayOrder = (t: string) => (t < '05:00' ? `2${t}` : `1${t}`)
const insulin = fatma.meds.find((m) => m.injection)
const PRESCRIBED = Number.parseInt(insulin?.dose ?? '0', 10)

const StoreContext = createContext<Store | null>(null)

type LiveMsg = { from: string; type: 'hello' } | { from: string; type: 'state'; rev: number; s: State }

/** Keeps the store the same in every tab of this browser, through a BroadcastChannel. */
function useLiveSync(s: State, setS: (s: State) => void): string | null {
  const me = useRef(Math.random().toString(36).slice(2))
  const first = useRef(s)
  const fromRemote = useRef<State | null>(null)
  const rev = useRef(0)
  const latest = useRef(s)
  const chan = useRef<BroadcastChannel | null>(null)
  const [at, setAt] = useState<string | null>(null)
  const stamp = () => setAt(new Date().toTimeString().slice(0, 8))

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const ch = new BroadcastChannel('harboucha-live')
    chan.current = ch
    ch.onmessage = (e: MessageEvent<LiveMsg>) => {
      const m = e.data
      if (m.from === me.current) return
      if (m.type === 'hello') {
        if (rev.current) ch.postMessage({ from: me.current, type: 'state', rev: rev.current, s: latest.current } satisfies LiveMsg)
      } else if (m.rev > rev.current) {
        rev.current = m.rev
        fromRemote.current = m.s
        setS(m.s)
        stamp()
      }
    }
    ch.postMessage({ from: me.current, type: 'hello' } satisfies LiveMsg)
    return () => ch.close()
  }, [setS])

  useEffect(() => {
    latest.current = s
    if (s === first.current || s === fromRemote.current) return
    rev.current = Date.now()
    chan.current?.postMessage({ from: me.current, type: 'state', rev: rev.current, s } satisfies LiveMsg)
    stamp()
  }, [s])

  return at
}

function freshState(): State {
  return {
    today: Object.fromEntries(fatma.meds.map((m) => [m.id, 'due' as DoseStatus])),
    capOff: false,
    injectedZone: null,
    injections: [],
    sites: { ...fatma.sites },
    alerts: [
      {
        id: 'morning',
        level: 'high',
        time: todayAt('08:40'),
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
    readings: [{ value: fatma.glucose.fasting[fatma.glucose.fasting.length - 1], time: '07:45' }],
    doneChecks: ['fasting@07:30'],
    meal: null,
    ateDinner: null,
    moods: MOOD_HISTORY,
    checkInDone: (() => {
      const c = loadConsent()
      return Boolean(c && c !== 'refused' && !c.mental)
    })(),
    record: EMPTY_RECORD,
    lifestyle: EMPTY_LIFESTYLE,
    seen: {},
    phq: null,
    voiceNote: null,
    consent: loadConsent(),
    cycle: DEFAULT_CYCLE,
    medTimes: {},
    phqAt: null,
    watch: null,
  }
}

/** The day saved on this device, so switching role or reloading keeps it. A new day starts fresh. */
function loadDay(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null') as { date: string; s: State } | null
    if (saved?.date === dateKey() && saved.s) return { ...freshState(), ...saved.s, consent: loadConsent(), watch: null } // a reload drops the Bluetooth link
  } catch {
    // unreadable: start the day fresh
  }
  return freshState()
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(loadDay)
  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ date: dateKey(), s }))
  }, [s])

  // Live between tabs of this browser (patient phone view in one window, doctor in another):
  // every change is sent to the other tabs, newest wins. No server: nothing leaves this computer.
  const live = useLiveSync(s, setS)

  const setMorning = (how: DoseStatus) =>
    setS((p) => ({
      ...p,
      today: { ...p.today, ...Object.fromEntries(morningIds.map((id) => [id, how])) },
      alerts: p.alerts.filter((a) => a.id !== 'morning'),
    }))

  const suggestedZone =
    ROTATION.find((z) => z !== fatma.lastSite && z !== s.injectedZone) ?? 'bellyR'

  // Rules engine, not AI: everything below is derived from what was logged today.
  const reading = s.readings[s.readings.length - 1]
  const veryHigh = fatma.target.veryHigh ?? 250
  const lastTime = (test: (v: number) => boolean) =>
    [...s.readings].reverse().find((r) => test(r.value))?.time ?? null
  const day = {
    injected: s.injectedZone !== null,
    meal: s.meal,
    skippedDinner: s.ateDinner === false,
    missedMetformin: s.today['met-am'] === 'missed',
  }
  const fromDoses = doseRisks(s.injections, PRESCRIBED)
  const plan = checks({
    ...day,
    cycle: s.cycle,
    onSteroid: Boolean(fatma.taper) || fatma.meds.some((m) => isCorticoid(m.name)),
    lastLow: lastTime((v) => v < fatma.target.hypo),
    lastVeryHigh: lastTime((v) => v > veryHigh),
  })
    .concat(lifestyleChecks(s.lifestyle, true, day.injected))
    .concat(doseChecks(fromDoses))
    .filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i)
    // The day runs from 05:00: a 03:00 check comes after bedtime, not before breakfast.
    .sort((a, b) => dayOrder(a.time).localeCompare(dayOrder(b.time)))
    .map((c) => ({ ...c, done: s.doneChecks.includes(`${c.id}@${c.time}`) }))
  // Next means still ahead today; a slot whose time has passed is not "next".
  const nextCheck = plan.find((c) => !c.done && dayOrder(c.time) >= dayOrder(nowHM())) ?? null
  const fromReading = readingRisk(reading.value, reading.time, fatma.target)
  const risks = [...(fromReading ? [fromReading] : []), ...fromDoses, ...dayRisks(day), ...lifestyleRisks(s.lifestyle, true, day.injected)]
  const f = features({
    readings: s.readings.map((r) => r.value),
    fasting: s.readings[0].value,
    eveningLast3: fatma.glucose.evening.slice(-3),
    hypo: fatma.target.hypo,
    injected: day.injected,
    skippedDinner: day.skippedDinner,
    meal: s.meal,
    missedMetformin: day.missedMetformin,
    prednisoneMg: Number.parseInt(fatma.taper?.find((t) => t.now)?.dose ?? '0', 10),
  })
  // Supervisor: a broken model file hides the model; the rules keep alerting.
  const predictions = modelProblems().length ? [] : [predict('hypoTonight', f, risks), predict('hyperNext12h', f, risks)]
  const riskAlerts: Alert[] = risks
    .filter((r) => r.level !== 'info')
    .map((r) => ({ id: `risk-${r.id}`, level: r.level, time: todayAt(r.time), title: r.title, text: r.text, call: r.call }))
  // The model alerts only where no rule already does, and only at red.
  const modelAlerts: Alert[] = predictions
    .filter((p) => p.modelTier === 'red' && !p.byRule && !risks.some((r) => r.kind === (p.target === 'hypoTonight' ? 'hypo' : 'hyper')))
    .map((p) => ({
      id: `ml-${p.target}`,
      level: 'mid',
      time: todayAt(nowHM()),
      title: `${p.target === 'hypoTonight' ? 'Risk of a low tonight' : 'Risk of a high in the next 12 hours'}: ${Math.round(p.p * 100)}%`,
      text: `${p.drivers.map((d) => d.text).join('. ')}.${p.trained ? '' : ' Model not trained yet.'}`,
    }))

  // Mental health: doctor only. A flag asks the doctor to look; it is not a diagnosis.
const toFamily = s.consent && s.consent !== 'refused' && s.consent.mentalFamily
  const mentalAlerts: Alert[] = []
  if (s.voiceNote?.flag === 'urgent')
    mentalAlerts.push({
      id: 'mental-urgent',
      level: 'high',
      time: todayAt(s.voiceNote.at),
      title: 'Voice note: words about wanting to die',
      text: `She said: "${s.voiceNote.text}". Please call her today. She was shown SAMU 190.`,
      familyText: `Words that need attention: ${s.voiceNote.matched.join(', ')}. Her doctor has been told. Please call her.`,
      call: true,
      doctorOnly: !toFamily,
    })
  else if (s.voiceNote?.flag === 'distress')
    mentalAlerts.push({
      id: 'mental-distress',
      level: 'info',
      time: todayAt(s.voiceNote.at),
      title: 'Voice note: signs of distress',
      text: `She said: "${s.voiceNote.text}".`,
      familyText: `Words that need attention: ${s.voiceNote.matched.join(', ')}.`,
      doctorOnly: !toFamily,
    })
  if (s.phq && phq2Positive(...s.phq))
    mentalAlerts.push({
      id: 'mental-phq2',
      level: 'mid',
      time: todayAt(s.phqAt ?? nowHM()),
      title: `Mood screen positive: PHQ-2 ${s.phq[0] + s.phq[1]} of 6`,
      text: 'Low mood or loss of interest on most days for two weeks. Follow up with a PHQ-9 or at the visit.',
      doctorOnly: true,
    })

  const addReading = (value: number, time: string, checkId?: string) =>
    setS((p) => ({
      ...p,
      readings: [...p.readings, { value, time }],
      doneChecks: checkId ? [...p.doneChecks, checkId] : p.doneChecks,
    }))

  const store: Store = {
    ...s,
    live,
    alerts: [...mentalAlerts, ...riskAlerts, ...modelAlerts, ...s.alerts],
    reading,
    suggestedZone,
    prescribedUnits: PRESCRIBED,
    isLow: reading.value < fatma.target.hypo,
    risks,
    predictions,
    plan,
    nextCheck,
    askDinner: s.injectedZone !== null && s.meal === null && s.ateDinner === null,
    meds: fatma.meds.map((m) => (s.medTimes[m.id] ? { ...m, time: s.medTimes[m.id] } : m)),
    toggleCycle: (id) =>
      setS((p) => ({ ...p, cycle: p.cycle.includes(id) ? p.cycle.filter((c) => c !== id) : [...p.cycle, id] })),
    setMedTime: (medId, time) => setS((p) => ({ ...p, medTimes: { ...p.medTimes, [medId]: time } })),
    setWatch: (w) => setS((p) => ({ ...p, watch: w })),
    resetDay: () => setS({ ...freshState(), cycle: s.cycle, medTimes: s.medTimes }),
    logMeal: (portion) => setS((p) => ({ ...p, meal: portion })),
    setLifestyle: (patch) => setS((p) => ({ ...p, lifestyle: { ...p.lifestyle, ...patch } })),
    markSeen: (alertId) =>
      setS((p) => ({ ...p, seen: { ...p.seen, [alertId]: new Date().toTimeString().slice(0, 5) } })),
    shared: Boolean(s.consent && s.consent !== 'refused'),
    setConsent: (c) => {
      localStorage.setItem('consent', JSON.stringify(c))
      // Withdrawing or refusing also clears what she entered today on this phone.
      setS((p) =>
        c && c !== 'refused'
          ? { ...p, consent: c, checkInDone: p.checkInDone || !c.mental }
          : { ...p, consent: c, lifestyle: EMPTY_LIFESTYLE, phq: null, voiceNote: null },
      )
    },
    setPhq: (a, b) => setS((p) => ({ ...p, phq: [a, b], phqAt: nowHM() })),
    addVoiceNote: (text) => {
      const { flag, matched } = voiceFlag(text)
      setS((p) => ({ ...p, voiceNote: { text, at: new Date().toTimeString().slice(0, 5), flag, matched } }))
      return flag
    },
    enterReading: (value) => {
      // The reading fills the latest check already due by now, else the next one.
      const now = nowHM()
      const slot = [...plan].reverse().find((c) => !c.done && dayOrder(c.time) <= dayOrder(now)) ?? nextCheck
      addReading(value, now, slot ? `${slot.id}@${slot.time}` : undefined)
    },
    simulateLow: () => addReading(62, nowHM()),
    setMood: (mood, worry) =>
      setS((p) => ({ ...p, moods: [...p.moods.filter((m) => m.day !== 'Wed'), { day: 'Wed', mood, worry }] })),
    finishCheckIn: () => setS((p) => ({ ...p, checkInDone: true })),
    askCall: () =>
      setS((p) => ({
        ...p,
        alerts: [
          { id: 'call-request', level: 'mid', time: todayAt(nowHM()), title: 'Fatma asked for a call', text: 'She asked you to call her tonight.', call: true },
          ...p.alerts.filter((a) => a.id !== 'call-request'),
        ],
      })),
    scanRecord: () => setS((p) => ({ ...p, record: { status: 'review', fields: scanned(), confirmedOn: null } })),
    resetRecord: () => setS((p) => ({ ...p, record: EMPTY_RECORD })),
    loadScan: (fields, scan) => setS((p) => ({ ...p, record: { status: 'review', fields, confirmedOn: null, scan } })),
    setField: (id, state, read) =>
      setS((p) => ({
        ...p,
        record: {
          ...p.record,
          fields: { ...p.record.fields, [id]: { ...p.record.fields[id], state, read: read ?? p.record.fields[id].read } },
        },
      })),
    confirmRecord: () =>
      setS((p) =>
        Object.values(p.record.fields).some((f) => f.state === 'pending')
          ? p
          : { ...p, record: { ...p.record, status: 'confirmed', confirmedOn: new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '') } },
      ),
    addQuestion: (text, note) => setS((p) => ({ ...p, questions: [`Today ${nowHM()}: "${text}" ${note}`, ...p.questions] })),
    answerDinner: (ate) => setS((p) => ({ ...p, ateDinner: ate, meal: ate ? (p.meal ?? 'normal') : p.meal })),
    takeMorning: (how) => setMorning(how),
    skipMorning: () => {
      setMorning('missed')
      setS((p) => ({
        ...p,
        alerts: [
          {
            id: 'skip',
            level: 'high',
            time: todayAt('08:12'),
            title: 'Morning pills not taken',
            text: 'She pressed "I can\'t take it". Call her to find out why.',
          },
          ...p.alerts,
        ],
      }))
    },
    toggleCap: () => setS((p) => ({ ...p, capOff: !p.capOff })),
    inject: (zone, units) =>
      setS((p) => {
        if (!p.capOff) return p
        const sites = { ...p.sites, [zone]: p.sites[zone] + 1 }
        const time = new Date().toTimeString().slice(0, 5)
        const over = zoneOveruse(zone, sites, fatma.lastSite)
        const label = ZONES.find((z) => z.id === zone)!.label
        const total = Object.values(sites).reduce((a, b) => a + b, 0)
        return {
          ...p,
          injectedZone: zone,
          injections: [...p.injections, { zone, units, time }],
          today: { ...p.today, ins: 'ok' },
          sites,
          alerts: over
            ? [
                {
                  id: 'zone',
                  level: 'mid',
                  time: todayAt(time),
                  title: over.repeat ? 'Same injection zone again' : 'One injection zone used too often',
                  text: `${label} used for ${sites[zone]} of ${total} injections in 14 days. Risk of lumps under the skin that absorb insulin unevenly. Check the zone at the visit.`,
                },
                ...p.alerts.filter((a) => a.id !== 'zone'),
              ]
            : p.alerts,
        }
      }),
    askDose: () =>
      setS((p) =>
        p.questions.some((q) => q.startsWith('Today'))
          ? p
          : {
              ...p,
              questions: [
                `Today ${nowHM()}: "Should I increase my insulin today? My sugar is high." Answered with the care plan, no dose given.`,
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
