import { describe, expect, it } from 'vitest'
import { features, predict, ruleTier, tierOf } from './predict'
import type { Risk } from './glucose'

const base = {
  readings: [145],
  fasting: 145,
  eveningLast3: [181, 198, 194],
  hypo: 70,
  injected: false,
  skippedDinner: false,
  meal: null,
  missedMetformin: false,
  prednisoneMg: 10,
}

const rule = (kind: 'hypo' | 'hyper', level: Risk['level']): Risk => ({
  id: 'x',
  code: 'no-dinner',
  kind,
  level,
  time: '21:02',
  title: '',
  text: '',
  patient: '',
})

describe('features', () => {
  it('reads the lowest and highest of the day and flags a daytime low', () => {
    const f = features({ ...base, readings: [145, 62, 210] })
    expect(f.lowestToday).toBe(62)
    expect(f.highestToday).toBe(210)
    expect(f.daytimeLow).toBe(1)
  })
  it('counts no dinner only after insulin', () => {
    expect(features({ ...base, skippedDinner: true }).noDinner).toBe(0)
    expect(features({ ...base, skippedDinner: true, injected: true }).noDinner).toBe(1)
  })
})

describe('predict', () => {
  it('raises the risk of a low when insulin is taken without dinner', () => {
    const calm = predict('hypoTonight', features({ ...base, injected: true, meal: 'normal' }))
    const risky = predict('hypoTonight', features({ ...base, injected: true, skippedDinner: true }))
    expect(risky.p).toBeGreaterThan(calm.p)
    expect(risky.drivers[0].name).toBe('noDinner')
  })
  it('raises the risk of a high with a higher prednisone dose', () => {
    const lo = predict('hyperNext12h', features({ ...base, prednisoneMg: 5 }))
    const hi = predict('hyperNext12h', features({ ...base, prednisoneMg: 20 }))
    expect(hi.p).toBeGreaterThan(lo.p)
  })
  it('gives a probability between 0 and 1', () => {
    const p = predict('hypoTonight', features({ ...base, readings: [40], fasting: 40, injected: true, skippedDinner: true })).p
    expect(p).toBeGreaterThan(0)
    expect(p).toBeLessThan(1)
  })
})

describe('rules floor', () => {
  it('never lets the model lower a rule alert', () => {
    const p = predict('hypoTonight', features(base), [rule('hypo', 'high')])
    expect(p.modelTier).toBe('green')
    expect(p.tier).toBe('red')
    expect(p.byRule).toBe(true)
  })
  it('ignores rules of the other kind', () => {
    expect(ruleTier([rule('hyper', 'high')], 'hypo')).toBe('green')
  })
  it('maps probabilities to tiers at the thresholds', () => {
    expect(tierOf(0.1)).toBe('green')
    expect(tierOf(0.2)).toBe('amber')
    expect(tierOf(0.5)).toBe('red')
  })
})
