/**
 * Machine-learning risk of a low tonight or a high in the next 12 hours, for the doctor.
 *
 * Logistic regression over what the app already logs (fingersticks, insulin, dinner, pills,
 * prednisone dose). Weights live in risk-model.json; predict/train.py rewrites that file
 * after training on ShanghaiT2DM. The model can only add risk: the glucose rules stay the
 * safety floor, so a rule alert is never hidden by a low model score. No output suggests a dose.
 */
import MODEL from './risk-model.json'
import type { Portion } from '../data/mock'
import type { Risk } from './glucose'

export type FeatureName =
  | 'lowestToday'
  | 'highestToday'
  | 'fasting'
  | 'eveningMean3d'
  | 'daytimeLow'
  | 'insulinTonight'
  | 'noDinner'
  | 'smallDinner'
  | 'largeDinner'
  | 'missedMetformin'
  | 'prednisoneMg'

export type Features = Record<FeatureName, number>
export type Tier = 'green' | 'amber' | 'red'
export type Target = keyof typeof MODEL.models

export interface ModelSpec {
  label: string
  bias: number
  features: { name: string; mean: number; sd: number; w: number }[]
}

export interface Driver {
  name: FeatureName
  text: string
  /** how much it pushed the score up, in log-odds */
  push: number
}

export interface Prediction {
  target: Target
  label: string
  p: number
  /** tier from the model alone */
  modelTier: Tier
  /** final tier: the higher of the model tier and the rules tier */
  tier: Tier
  /** a rule raised the tier above the model's */
  byRule: boolean
  drivers: Driver[]
  trained: boolean
}

export const TRAINED: boolean = MODEL.trained
export const THRESHOLDS = MODEL.thresholds

/** How the trained model did on people it never saw (cross-validation grouped by person). */
export interface Metrics {
  nights: number
  patients: number
  events: number
  auroc_cv_by_patient: number
}
export const METRICS = ((MODEL as { metrics?: Record<Target, Metrics> }).metrics ?? null) as Record<Target, Metrics> | null

/** What the app logged today, as model inputs. */
export function features(d: {
  readings: number[]
  fasting: number
  eveningLast3: number[]
  hypo: number
  injected: boolean
  skippedDinner: boolean
  meal: Portion | null
  missedMetformin: boolean
  prednisoneMg: number
}): Features {
  const r = d.readings.length ? d.readings : [d.fasting]
  return {
    lowestToday: Math.min(...r),
    highestToday: Math.max(...r),
    fasting: d.fasting,
    eveningMean3d: d.eveningLast3.reduce((a, b) => a + b, 0) / Math.max(1, d.eveningLast3.length),
    daytimeLow: r.some((v) => v < d.hypo) ? 1 : 0,
    insulinTonight: d.injected ? 1 : 0,
    noDinner: d.injected && d.skippedDinner ? 1 : 0,
    smallDinner: d.meal === 'small' ? 1 : 0,
    largeDinner: d.meal === 'large' ? 1 : 0,
    missedMetformin: d.missedMetformin ? 1 : 0,
    prednisoneMg: d.prednisoneMg,
  }
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))

export function tierOf(p: number, t = THRESHOLDS): Tier {
  return p >= t.red ? 'red' : p >= t.amber ? 'amber' : 'green'
}

const RANK: Record<Tier, number> = { green: 0, amber: 1, red: 2 }

/** The rules floor: a rule alert of the same kind sets the minimum tier. */
export function ruleTier(risks: Risk[], kind: 'hypo' | 'hyper'): Tier {
  const mine = risks.filter((r) => r.kind === kind)
  if (mine.some((r) => r.level === 'high')) return 'red'
  if (mine.some((r) => r.level === 'mid')) return 'amber'
  return 'green'
}

function describe(name: FeatureName, f: Features): string {
  switch (name) {
    case 'lowestToday':
      return `Lowest sugar today ${f.lowestToday} mg/dL`
    case 'highestToday':
      return `Highest sugar today ${f.highestToday} mg/dL`
    case 'fasting':
      return `Fasting sugar ${f.fasting} mg/dL`
    case 'eveningMean3d':
      return `Evening sugar ${Math.round(f.eveningMean3d)} mg/dL on average, last 3 days`
    case 'daytimeLow':
      return 'A low earlier today'
    case 'insulinTonight':
      return 'Evening insulin taken'
    case 'noDinner':
      return 'No dinner after insulin'
    case 'smallDinner':
      return 'Small dinner'
    case 'largeDinner':
      return 'Big dinner'
    case 'missedMetformin':
      return 'Morning metformin missed'
    case 'prednisoneMg':
      return `Prednisone ${f.prednisoneMg} mg today`
  }
}

export function predict(target: Target, f: Features, risks: Risk[] = [], spec: ModelSpec = MODEL.models[target]): Prediction {
  const parts = spec.features.map((x) => {
    const name = x.name as FeatureName
    return { name, push: (x.w * (f[name] - x.mean)) / (x.sd || 1) }
  })
  const p = sigmoid(spec.bias + parts.reduce((a, b) => a + b.push, 0))
  const modelTier = tierOf(p)
  const floor = ruleTier(risks, target === 'hypoTonight' ? 'hypo' : 'hyper')
  const tier = RANK[floor] > RANK[modelTier] ? floor : modelTier
  return {
    target,
    label: spec.label,
    p,
    modelTier,
    tier,
    byRule: tier !== modelTier,
    drivers: parts
      .filter((x) => x.push > 0.05)
      .sort((a, b) => b.push - a.push)
      .slice(0, 3)
      .map((x) => ({ ...x, text: describe(x.name, f) })),
    trained: TRAINED,
  }
}
