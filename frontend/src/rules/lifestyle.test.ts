import { describe, expect, it } from 'vitest'
import { EMPTY_LIFESTYLE, lifestyleChecks, lifestyleRisks } from './lifestyle'

const L = (p: Partial<typeof EMPTY_LIFESTYLE>) => ({ ...EMPTY_LIFESTYLE, ...p })
const codes = (l: Partial<typeof EMPTY_LIFESTYLE>, injected = true) => lifestyleRisks(L(l), true, injected).map((r) => r.code)

describe('lifestyle rules', () => {
  it('no answers, no risk and no check', () => {
    expect(lifestyleRisks(EMPTY_LIFESTYLE, true, true)).toEqual([])
    expect(lifestyleChecks(EMPTY_LIFESTYLE, true, true)).toEqual([])
  })
  it('a short night raises an info risk and a check before lunch', () => {
    expect(codes({ sleepHours: 5 })).toEqual(['short-sleep'])
    expect(lifestyleRisks(L({ sleepHours: 5 }), true, true)[0].level).toBe('info')
    expect(lifestyleChecks(L({ sleepHours: 5 }), true, false).map((c) => c.id)).toEqual(['after-short-night'])
  })
  it('a big effort or alcohol matters only after evening insulin', () => {
    expect(codes({ activityMin: 90 }, false)).toEqual([])
    expect(codes({ activityMin: 90, alcohol: true })).toEqual(['hard-activity', 'alcohol'])
    expect(lifestyleChecks(L({ alcohol: true }), true, true).map((c) => c.id)).toEqual(['bedtime'])
  })
  it('a 30-minute walk and 6 hours of sleep are not a risk', () => expect(codes({ activityMin: 30, sleepHours: 6 })).toEqual([]))
  it('one meal on insulin raises a low risk and a bedtime check', () => {
    expect(codes({ meals: 1 }, false)).toEqual(['few-meals'])
    expect(lifestyleChecks(L({ meals: 1 }), true, true).map((c) => c.id)).toEqual(['bedtime'])
    expect(codes({ meals: 3 })).toEqual([])
  })
  it('vomiting on insulin is high and asks for a call; it replaces the fever rule', () => {
    const r = lifestyleRisks(L({ sick: 'vomiting' }), true, false)
    expect(r.map((x) => x.code)).toEqual(['vomiting'])
    expect(r[0].level).toBe('high')
    expect(r[0].call).toBe(true)
  })
  it('fasting on insulin is high; without insulin it is not raised', () => {
    expect(lifestyleRisks(L({ fasting: true }), true, false)[0].code).toBe('fasting-day')
    expect(lifestyleRisks(L({ fasting: true }), false, false)).toEqual([])
  })
  it('never suggests a dose', () => {
    const all = lifestyleRisks(L({ sleepHours: 4, activityMin: 120, meals: 1, sick: 'vomiting', fasting: true, alcohol: true, stress: true }), true, true)
    for (const r of all) expect(`${r.patient} ${r.text}`).not.toMatch(/\bunits?\b|\bdose\b|\bUI\b|reduce|increase/i)
  })
})
