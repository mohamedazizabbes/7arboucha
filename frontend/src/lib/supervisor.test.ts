import { describe, expect, it } from 'vitest'
import { Breaker, modelProblems, unknownNumbers, validReading } from './supervisor'
import { answer, scanned } from '../rules/record'
import type { RecordState } from '../rules/record'
import MODEL from '../rules/risk-model.json'

const confirmed = (): RecordState => {
  const fields = scanned()
  for (const k in fields) fields[k].state = 'ok'
  return { status: 'confirmed', fields, confirmedOn: 'Wed 9 Dec 2026' }
}

describe('answer guard', () => {
  it('blocks a dose that is not in the record', () => {
    expect(unknownNumbers('Take 24 units tonight.', 'Insulin glargine 18 units')).toEqual(['24'])
    expect(unknownNumbers('Prends 2000 mg.', 'Metformin 1000 mg')).toEqual(['2000'])
  })
  it('lets numbers from the record through', () => {
    expect(unknownNumbers('Your plan: 18 units at 21:00.', 'Insulin glargine 18 units')).toEqual([])
  })
  it('never blocks a real answer from the checked record, in any language', () => {
    const r = confirmed()
    const allowed = Object.values(r.fields).map((f) => f.read).join(' ') + ' 1000 mg 10 mg 18 units 145'
    const questions = ['My allergies', 'My next visit', 'My insulin', 'If my sugar is low', 'My medicines', 'My targets', 'Can I take more insulin?']
    for (const lang of ['en', 'fr', 'ar'] as const)
      for (const q of questions) expect(unknownNumbers(answer(q, r, lang).text, allowed), `${lang}: ${q}`).toEqual([])
  })
})

describe('breaker', () => {
  it('opens after 3 failures in a row and closes on success', () => {
    const b = new Breaker('speech')
    b.fail('x')
    b.fail('x')
    expect(b.open).toBe(false)
    b.fail('x')
    expect(b.open).toBe(true)
    b.ok()
    expect(b.open).toBe(false)
  })
})

describe('model check', () => {
  it('accepts the shipped weights', () => expect(modelProblems()).toEqual([]))
  it('rejects a zero sd and thresholds out of order', () => {
    const bad = structuredClone(MODEL)
    bad.models.hypoTonight.features[0].sd = 0
    bad.thresholds.amber = 0.7
    expect(modelProblems(bad)).toHaveLength(2)
  })
})

describe('reading guard', () => {
  it.each([
    [145, true],
    [19, false],
    [601, false],
    [Number.NaN, false],
  ])('%s → %s', (n, ok) => expect(validReading(n)).toBe(ok))
})
