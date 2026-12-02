import type { Med, Review, TargetField, TaperStep } from '../../api/types'
import type { ShadedRange } from '../GlucoseChart'

/** "9 Dec 2026, 08:15" for datetimes from the API. */
export function dateTime(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** "9 Dec 2026" for a datetime or a plain YYYY-MM-DD date. */
export function day(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  // Plain dates are read as UTC midnight, so format them in UTC to keep the same day.
  const plain = /^\d{4}-\d{2}-\d{2}$/.test(iso)
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', plain ? { ...opts, timeZone: 'UTC' } : opts)
}

export const reviewTone: Record<Review, 'alert' | 'warn' | 'ok'> = { review: 'alert', watch: 'warn', stable: 'ok' }

export const TARGET_LABELS: Record<TargetField, string> = {
  fasting_low: 'Fasting low',
  fasting_high: 'Fasting high',
  after_meal_high: 'After-meal limit',
  hypo: 'Low-sugar alert under',
}

export const TARGET_FIELDS = Object.keys(TARGET_LABELS) as TargetField[]

const DAY_MS = 86_400_000
const utcDay = (iso: string) => Date.parse(iso.slice(0, 10) + 'T00:00:00Z')

/** The steroid in the care plan, so the taper reads "Prednisone taper" and not a generic name. */
export function taperDrug(meds: Med[]) {
  return meds.find((m) => /predni|cortis|steroid|dexameth/i.test(m.name))?.name ?? 'Steroid'
}

/**
 * Shade the highest taper dose on the 14-day glucose chart, where it falls inside the window.
 * Index 0 is 13 days before `today`, index 13 is today.
 */
export function taperShading(taper: TaperStep[], today: string, drug: string, days = 14): ShadedRange | undefined {
  const t = utcDay(today)
  const idx = (iso: string) => days - 1 - Math.round((t - utcDay(iso)) / DAY_MS)
  const inWindow = taper
    .map((s) => ({ s, from: Math.max(0, idx(s.start)), to: Math.min(days - 1, idx(s.end)) }))
    .filter((r) => r.from <= r.to && r.to >= 0 && r.from <= days - 1)
  if (!inWindow.length) return undefined
  const top = inWindow.reduce((a, b) => (b.s.dose_mg > a.s.dose_mg ? b : a))
  return { from: top.from, to: top.to, label: `${drug} ${top.s.dose_mg} mg` }
}
