import { describe, expect, it } from 'vitest'
import { addMin, checks, dayRisks, readingRisk, SEVERE_LOW } from './glucose'
import { doseChecks, doseRisks, zoneOveruse } from './glucose'

const T = { hypo: 70, high: 180, veryHigh: 250, setBy: 'Dr. Trabelsi' }
const day = { injected: false, meal: null, skippedDinner: false, missedMetformin: false }

describe('readingRisk', () => {
  it('flags very low under 54 (ADA level 2) with a call', () => {
    const r = readingRisk(SEVERE_LOW - 1, '16:10', T)
    expect(r?.code).toBe('very-low')
    expect(r?.call).toBe(true)
  })
  it('flags low from 54 up to the clinician hypo limit', () => {
    expect(readingRisk(54, '16:10', T)?.code).toBe('low')
    expect(readingRisk(69, '16:10', T)?.code).toBe('low')
    expect(readingRisk(70, '16:10', T)).toBeNull()
  })
  it('flags high over the after-meal limit and very high over veryHigh', () => {
    expect(readingRisk(180, '20:00', T)).toBeNull()
    expect(readingRisk(181, '20:00', T)?.code).toBe('high')
    expect(readingRisk(251, '20:00', T)?.code).toBe('very-high')
  })
  it('uses 250 when the clinician set no veryHigh', () => {
    expect(readingRisk(251, '20:00', { hypo: 70, high: 180, setBy: 'x' })?.code).toBe('very-high')
  })
  it('never suggests a dose', () => {
    for (const v of [40, 60, 200, 300]) expect(readingRisk(v, '20:00', T)?.patient).not.toMatch(/unit|dose/i)
  })
})

describe('dayRisks', () => {
  it('insulin with no dinner is a hypo risk with a call', () => {
    const r = dayRisks({ ...day, injected: true, skippedDinner: true })
    expect(r.map((x) => x.code)).toEqual(['no-dinner'])
    expect(r[0].call).toBe(true)
  })
  it('small dinner after insulin is a milder hypo risk', () => {
    expect(dayRisks({ ...day, injected: true, meal: 'small' })[0].code).toBe('small-dinner')
  })
  it('missed metformin is a hyper risk', () => {
    expect(dayRisks({ ...day, missedMetformin: true })[0].kind).toBe('hyper')
  })
  it('nothing logged, no risk', () => {
    expect(dayRisks(day)).toEqual([])
  })
})

describe('checks', () => {
  it('always starts with fasting and stays sorted by time', () => {
    const c = checks({ ...day, injected: true, skippedDinner: true, onSteroid: true, lastLow: '16:10', lastVeryHigh: null })
    expect(c[0].id).toBe('fasting')
    expect(c.map((x) => x.time)).toEqual([...c.map((x) => x.time)].sort())
    expect(c.find((x) => x.id === 'recheck-low')?.time).toBe('16:25')
    expect(c.some((x) => x.id === 'bedtime')).toBe(true)
  })
  it('follows the cycle the doctor set', () => {
    const c = checks({ ...day, onSteroid: false, lastLow: null, lastVeryHigh: null, cycle: ['fasting', 'after-lunch'] })
    expect(c.map((x) => x.id)).toEqual(['fasting', 'after-lunch'])
  })
  it('adds the after-dinner check on a steroid even when the doctor left it out', () => {
    const c = checks({ ...day, onSteroid: true, lastLow: null, lastVeryHigh: null, cycle: ['fasting'] })
    expect(c.map((x) => x.id)).toEqual(['fasting', 'after-dinner'])
  })
  it('addMin wraps past midnight', () => {
    expect(addMin('23:50', 20)).toBe('00:10')
  })
})

describe('insulin doses', () => {
  it('the prescribed dose once is not a risk', () => {
    expect(doseRisks([{ zone: 'armR', units: 18, time: '21:02' }], 18)).toEqual([])
  })
  it('more than prescribed is a high risk with a call and night checks', () => {
    const r = doseRisks([{ zone: 'armR', units: 30, time: '21:02' }], 18)
    expect(r.map((x) => x.code)).toEqual(['extra-dose'])
    expect(r[0].level).toBe('high')
    expect(r[0].call).toBe(true)
    expect(doseChecks(r).map((c) => c.time)).toEqual(['22:30', '03:00'])
  })
  it('a second injection is flagged even at the right dose', () => {
    const r = doseRisks([{ zone: 'armR', units: 18, time: '21:02' }, { zone: 'thighL', units: 18, time: '21:40' }], 18)
    expect(r.map((x) => x.code)).toEqual(['second-dose'])
  })
  it('never tells her how much to inject', () => {
    const r = doseRisks([{ zone: 'a', units: 30, time: '21:00' }, { zone: 'b', units: 30, time: '21:30' }], 18)
    for (const x of r) expect(x.patient).not.toMatch(/reduce|increase|skip your|inject \d|take \d/i)
  })
})

describe('injection zones', () => {
  const sites = { armR: 1, armL: 0, bellyR: 2, bellyL: 7, thighR: 2, thighL: 1 }
  it('flags the same zone as last time', () => expect(zoneOveruse('bellyL', sites, 'bellyL')?.repeat).toBe(true))
  it('flags a zone used for 40% or more of injections', () => expect(zoneOveruse('bellyL', sites, 'armR')?.share).toBeCloseTo(7 / 13))
  it('accepts a rarely used zone', () => expect(zoneOveruse('armL', sites, 'bellyL')).toBeNull())
})
