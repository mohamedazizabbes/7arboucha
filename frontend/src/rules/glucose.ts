/**
 * Glucose rules, not AI. Every limit comes from the clinician-set targets, except
 * SEVERE_LOW (ADA level 2 hypoglycaemia, under 54 mg/dL). No rule suggests a dose.
 *
 * Three kinds of output:
 * - reading alerts: a measured value is low, very low, high or very high;
 * - risk alerts: no low or high yet, but the day's events make one more likely
 *   (insulin with no or a small dinner; missed metformin);
 * - sugar checks: when the patient should measure, and why.
 */
import type { Portion } from '../data/mock'

export const SEVERE_LOW = 54
const DEFAULT_VERY_HIGH = 250

export interface Targets {
  hypo: number
  high: number
  veryHigh?: number
  setBy: string
}

export type RiskCode =
  | 'very-low' | 'low' | 'very-high' | 'high' | 'no-dinner' | 'small-dinner' | 'missed-metformin'
  // lifestyle rules (rules/lifestyle.ts)
  | 'vomiting' | 'fever' | 'fasting-day' | 'hard-activity' | 'alcohol' | 'short-sleep' | 'stress' | 'few-meals'
  // insulin doses (store: what she injected)
  | 'extra-dose' | 'second-dose'

export interface Risk {
  id: string
  /** which rule fired; the patient phone translates by it */
  code: RiskCode
  /** the reading, for reading alerts */
  value?: number
  kind: 'hypo' | 'hyper'
  level: 'high' | 'mid' | 'info'
  time: string
  /** for family and doctor */
  title: string
  text: string
  /** what the patient's phone says */
  patient: string
  /** the family app shows "Call her" */
  call?: boolean
}

export interface Check {
  id: string
  time: string
  why: string
}

/** "16:10" + 15 → "16:25" */
export function addMin(hhmm: string, min: number) {
  const [h, m] = hhmm.split(':').map(Number)
  const t = h * 60 + m + min
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

export function readingRisk(value: number, time: string, t: Targets): Risk | null {
  const veryHigh = t.veryHigh ?? DEFAULT_VERY_HIGH
  if (value < SEVERE_LOW)
    return {
      id: 'reading',
      code: 'very-low',
      value,
      kind: 'hypo',
      level: 'high',
      time,
      title: `Very low sugar: ${value} mg/dL`,
      text: `Under ${SEVERE_LOW}. Call her now. If she is confused or cannot swallow, call SAMU 190.`,
      patient: 'Take 3 sugar cubes or half a glass of juice now. Sit down and ask someone near you for help.',
      call: true,
    }
  if (value < t.hypo)
    return {
      id: 'reading',
      code: 'low',
      value,
      kind: 'hypo',
      level: 'high',
      time,
      title: `Low sugar: ${value} mg/dL`,
      text: `Below ${t.hypo}, the limit set by ${t.setBy}. Her doctor can see it.`,
      patient: "Your doctor's plan: take 3 sugar cubes or half a glass of juice now. Check again in 15 minutes.",
      call: true,
    }
  if (value > veryHigh)
    return {
      id: 'reading',
      code: 'very-high',
      value,
      kind: 'hyper',
      level: 'high',
      time,
      title: `Very high sugar: ${value} mg/dL`,
      text: `Above ${veryHigh}, the limit set by ${t.setBy}. Her doctor can see it.`,
      patient: `Drink water and check again in 2 hours. If you feel unwell, call ${t.setBy}.`,
      call: true,
    }
  if (value > t.high)
    return {
      id: 'reading',
      code: 'high',
      value,
      kind: 'hyper',
      level: 'mid',
      time,
      title: `High sugar: ${value} mg/dL`,
      text: `Above ${t.high}, the limit set by ${t.setBy}.`,
      patient: 'Above your target. Check again before your next meal.',
    }
  return null
}

export interface Day {
  /** insulin injected this evening (pen cap) */
  injected: boolean
  meal: Portion | null
  /** she answered "No" to "Did you eat dinner?" */
  skippedDinner: boolean
  /** morning metformin marked "I can't take it" */
  missedMetformin: boolean
}

/** Risk before any low or high is measured. */
export function dayRisks(d: Day): Risk[] {
  const out: Risk[] = []
  if (d.injected && d.skippedDinner)
    out.push({
      id: 'no-dinner',
      code: 'no-dinner',
      kind: 'hypo',
      level: 'high',
      time: '21:02',
      title: 'Insulin taken, no dinner',
      text: 'She said she did not eat after her evening insulin. Risk of a low tonight. Call her.',
      patient: 'You took insulin without dinner. Eat something now, like bread or a fruit, and check your sugar at 22:30.',
      call: true,
    })
  else if (d.injected && d.meal === 'small')
    out.push({
      id: 'small-dinner',
      code: 'small-dinner',
      kind: 'hypo',
      level: 'mid',
      time: '21:02',
      title: 'Small dinner after insulin',
      text: 'Risk of a low tonight. A sugar check before bed is planned.',
      patient: 'Small dinner tonight. Check your sugar at 22:30, before bed.',
    })
  if (d.missedMetformin)
    out.push({
      id: 'missed-metformin',
      code: 'missed-metformin',
      kind: 'hyper',
      level: 'mid',
      time: '08:12',
      title: 'Morning metformin missed',
      text: 'Sugar may run higher today. A check before lunch is planned.',
      patient: 'You missed your morning metformin. Check your sugar at 12:30.',
    })
  return out
}

export interface Injection {
  zone: string
  units: number
  time: string
}

/**
 * Insulin doses she logged today against the prescribed dose. More than prescribed, or a second
 * injection of a once-a-day insulin, makes a low tonight likely: the doctor and family are told at once.
 * The app never says how much to inject; it says what to watch and who to call.
 */
export function doseRisks(injections: Injection[], prescribed: number): Risk[] {
  const out: Risk[] = []
  const over = injections.find((i) => i.units > prescribed)
  if (over)
    out.push({
      id: 'extra-dose',
      code: 'extra-dose',
      value: over.units,
      kind: 'hypo',
      level: 'high',
      time: over.time,
      title: `Injected ${over.units} units, ${prescribed} prescribed`,
      text: 'More insulin than prescribed: high risk of a low tonight. Checks planned at 22:30 and 03:00. Please call her.',
      patient: 'You injected more than your plan. Eat your dinner, keep sugar or juice next to your bed, check your sugar at 22:30 and 03:00, and call your doctor now.',
      call: true,
    })
  if (injections.length >= 2)
    out.push({
      id: 'second-dose',
      code: 'second-dose',
      value: injections.length,
      kind: 'hypo',
      level: 'high',
      time: injections[injections.length - 1].time,
      title: `Insulin injected ${injections.length} times today, prescribed once`,
      text: 'A second injection of a once-a-day insulin: high risk of a low tonight. Checks planned at 22:30 and 03:00. Please call her.',
      patient: 'You injected twice today. Do not inject again. Eat, keep sugar or juice next to your bed, check your sugar at 22:30 and 03:00, and call your doctor now.',
      call: true,
    })
  return out
}

/** Checks after too much insulin: before bed and in the night. */
export const doseChecks = (risks: Risk[]): Check[] =>
  risks.some((r) => r.code === 'extra-dose' || r.code === 'second-dose')
    ? [
        { id: 'bedtime', time: '22:30', why: 'Before bed, after more insulin than prescribed' },
        { id: 'night', time: '03:00', why: 'In the night, after more insulin than prescribed' },
      ]
    : []

/**
 * Same injection area too often: lumps under the skin (lipohypertrophy) absorb insulin unevenly.
 * Flags the same zone as last time, or one zone used for 40% or more of the last 14 days.
 */
export function zoneOveruse(zone: string, sites: Record<string, number>, lastSite: string): { repeat: boolean; share: number } | null {
  const total = Object.values(sites).reduce((a, b) => a + b, 0)
  const share = total ? sites[zone] / total : 0
  const repeat = zone === lastSite
  return repeat || (total >= 5 && share >= 0.4) ? { repeat, share } : null
}

/** Corticosteroids taken by mouth or injection raise sugar, mostly in the afternoon and evening. */
const CORTICOIDS = /predni|methylpred|dexameth|hydrocort|betameth|cortanc|solupred|medrol|celestene|cortisone/i
export const isCorticoid = (name: string) => CORTICOIDS.test(name)

/** When to check sugar today, from the day's events. Fasting check is always first. */
/**
 * The glycemia check cycle the doctor sets: fasting, before eating anything, and 2 hours after each
 * main meal. The times only order the list and time the phone reminders; the patient sees the meal,
 * not the time.
 */
export type CycleId = 'fasting' | 'after-breakfast' | 'after-lunch' | 'after-dinner'
export const CYCLE: Check[] = [
  { id: 'fasting', time: '07:30', why: 'Fasting, before eating anything' },
  { id: 'after-breakfast', time: '10:00', why: '2 hours after breakfast' },
  { id: 'after-lunch', time: '15:00', why: '2 hours after lunch' },
  { id: 'after-dinner', time: '22:00', why: '2 hours after dinner' },
]
export const DEFAULT_CYCLE: CycleId[] = CYCLE.map((c) => c.id as CycleId)

export function checks(
  d: Day & { onSteroid: boolean; lastLow: string | null; lastVeryHigh: string | null; cycle?: CycleId[] },
): Check[] {
  const cycle = d.cycle ?? DEFAULT_CYCLE
  const out: Check[] = CYCLE.filter((c) => cycle.includes(c.id as CycleId))
  // Safety: some days need a check the cycle left out. It is added with the reason.
  const need = (id: CycleId, why: string) => {
    const i = out.findIndex((c) => c.id === id)
    const base = CYCLE.find((c) => c.id === id)!
    if (i === -1) out.push({ ...base, why })
  }
  if (d.missedMetformin) need('after-lunch', 'Morning metformin missed')
  if (d.onSteroid) need('after-dinner', 'After dinner. Corticosteroids raise glycemia later in the day')
  if (d.meal === 'large') need('after-dinner', '2 hours after a big dinner')
  if (d.lastLow) out.push({ id: 'recheck-low', time: addMin(d.lastLow, 15), why: 'Again after a low' })
  if (d.lastVeryHigh) out.push({ id: 'recheck-high', time: addMin(d.lastVeryHigh, 120), why: 'Again after a very high reading' })
  if (d.injected && (d.skippedDinner || d.meal === 'small'))
    out.push({ id: 'bedtime', time: '22:30', why: 'Before bed, after insulin with little or no dinner' })
  return out.sort((a, b) => a.time.localeCompare(b.time))
}
