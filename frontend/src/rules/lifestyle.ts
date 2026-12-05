/**
 * Lifestyle ("hygiène de vie") rules, not AI. The patient answers a few taps each day; each answer
 * that is known to move blood sugar adds a risk and, when useful, a sugar check. No rule suggests a dose.
 *
 * Evidence behind each rule (to be confirmed by our medical advisor: REVIEWED stays false until then):
 * - short sleep: one night of 4 h lowers insulin sensitivity (Donga 2010, J Clin Endocrinol Metab);
 *   repeated short nights lower glucose tolerance (Buxton 2010, Diabetes). Sugar may run higher the next day.
 * - long or hard effort with insulin: muscles keep taking up glucose for hours after exercise, so a low
 *   can come late, during the night (ADA Standards of Care, physical activity section).
 * - alcohol with insulin: the liver releases less glucose while it clears alcohol: risk of a night low.
 * - fever or infection: stress hormones raise sugar ("sick days"); the doctor's sick-day plan applies.
 * - vomiting or not able to eat while on insulin: risk of a low and of dehydration: the doctor decides today.
 * - fasting (Ramadan or other) with insulin: needs a plan from the doctor before fasting; break the fast on
 *   any low (IDF-DAR Diabetes and Ramadan guidelines).
 * - few meals with insulin: insulin with little food makes a low more likely.
 * - stress: stress hormones can raise sugar.
 * The patient enters her own values (hours, minutes, meals); the limits are SHORT_SLEEP_H and LONG_EFFORT_MIN.
 */
import type { Check, Risk } from './glucose'

/** Flip to true once a doctor has reviewed these rules and their wording. */
export const REVIEWED = false

/** Under this many hours of sleep counts as a short night. */
export const SHORT_SLEEP_H = 6
/** From this many minutes of effort (walk, field work, sport), a late low becomes more likely. */
export const LONG_EFFORT_MIN = 60

export interface Lifestyle {
  /** hours slept last night, as she enters it */
  sleepHours: number | null
  /** minutes of effort today: walking, field work, sport */
  activityMin: number | null
  /** meals eaten today */
  meals: number | null
  /** today: well, fever, or vomiting / cannot eat */
  sick: 'no' | 'fever' | 'vomiting' | null
  /** fasting today (Ramadan or other) */
  fasting: boolean | null
  /** alcohol tonight */
  alcohol: boolean | null
  /** a stressful day */
  stress: boolean | null
}

export const EMPTY_LIFESTYLE: Lifestyle = { sleepHours: null, activityMin: null, meals: null, sick: null, fasting: null, alcohol: null, stress: null }

const shortNight = (l: Lifestyle) => l.sleepHours !== null && l.sleepHours < SHORT_SLEEP_H
const longEffort = (l: Lifestyle) => l.activityMin !== null && l.activityMin >= LONG_EFFORT_MIN
const fewMeals = (l: Lifestyle) => l.meals !== null && l.meals < 2

/** Risks from today's lifestyle answers. onInsulin: she uses insulin at all; injected: evening dose taken. */
export function lifestyleRisks(l: Lifestyle, onInsulin: boolean, injected: boolean): Risk[] {
  const out: Risk[] = []
  if (l.sick === 'vomiting' && onInsulin)
    out.push({
      id: 'vomiting',
      code: 'vomiting',
      kind: 'hypo',
      level: 'high',
      time: '10:00',
      title: 'Vomiting or not eating, on insulin',
      text: 'Risk of a low and of dehydration. Her doctor should decide today what to do with her treatment.',
      patient: 'You are on insulin and cannot eat. Drink water in small sips, check your sugar now, and call your doctor today.',
      call: true,
    })
  else if (l.sick === 'fever')
    out.push({
      id: 'fever',
      code: 'fever',
      kind: 'hyper',
      level: 'mid',
      time: '10:00',
      title: 'Fever today',
      text: 'Illness can raise sugar. Her doctor’s sick-day plan applies. Extra checks planned.',
      patient: 'Fever can raise your sugar. Drink water and check your sugar at 16:00. If it stays high, call your doctor.',
    })
  if (l.fasting && onInsulin)
    out.push({
      id: 'fasting-day',
      code: 'fasting-day',
      kind: 'hypo',
      level: 'high',
      time: '06:00',
      title: 'Fasting today, on insulin',
      text: 'Fasting with insulin needs a plan from her doctor. She is told to break the fast on any low.',
      patient: 'You are fasting and you use insulin. Follow your doctor’s fasting plan. If your sugar is low or you feel unwell, break your fast now.',
      call: true,
    })
  if (fewMeals(l) && onInsulin && !l.fasting)
    out.push({
      id: 'few-meals',
      code: 'few-meals',
      kind: 'hypo',
      level: 'mid',
      time: '18:00',
      title: `${l.meals} meal${l.meals === 1 ? '' : 's'} today, on insulin`,
      text: 'Insulin with little food makes a low more likely. A check before bed is planned.',
      patient: 'You ate little today and you use insulin. Eat your dinner, and check your sugar before bed.',
    })
  if (longEffort(l) && injected)
    out.push({
      id: 'hard-activity',
      code: 'hard-activity',
      kind: 'hypo',
      level: 'mid',
      time: '21:05',
      title: `${l.activityMin} min of effort today, then insulin`,
      text: 'After a long or hard effort, a low can come late, during the night. A check before bed is planned.',
      patient: 'You made a big effort today. Your sugar can drop tonight. Eat your dinner and check at 22:30.',
    })
  if (l.alcohol && injected)
    out.push({
      id: 'alcohol',
      code: 'alcohol',
      kind: 'hypo',
      level: 'mid',
      time: '21:10',
      title: 'Alcohol tonight, with insulin',
      text: 'Alcohol makes a night low more likely. A check before bed is planned.',
      patient: 'Alcohol with insulin can bring your sugar down in the night. Eat something with it and check at 22:30.',
    })
  if (shortNight(l))
    out.push({
      id: 'short-sleep',
      code: 'short-sleep',
      kind: 'hyper',
      level: 'info',
      time: '07:30',
      title: `Short night: ${l.sleepHours} h`,
      text: `${l.sleepHours} hours of sleep. Sugar may run higher today.`,
      patient: 'You slept little. Your sugar may be higher today. Check before lunch.',
    })
  if (l.stress)
    out.push({
      id: 'stress',
      code: 'stress',
      kind: 'hyper',
      level: 'info',
      time: '18:00',
      title: 'Stressful day',
      text: 'Stress can raise sugar.',
      patient: 'Stress can raise your sugar. A short walk and a check before dinner can help.',
    })
  return out
}

/** Sugar checks the answers add to today's plan. */
export function lifestyleChecks(l: Lifestyle, onInsulin: boolean, injected: boolean): Check[] {
  const out: Check[] = []
  if (shortNight(l)) out.push({ id: 'after-short-night', time: '12:30', why: 'Before lunch, after a short night' })
  if (l.sick === 'fever' || l.sick === 'vomiting') out.push({ id: 'sick', time: '16:00', why: 'Sick today' })
  if (l.fasting && onInsulin) out.push({ id: 'fasting-noon', time: '13:00', why: 'Midday, while fasting' })
  if (injected && (longEffort(l) || l.alcohol || (fewMeals(l) && onInsulin))) out.push({ id: 'bedtime', time: '22:30', why: 'Before bed, low risk tonight' })
  return out
}
