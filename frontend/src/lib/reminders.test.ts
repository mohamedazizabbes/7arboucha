import { describe, expect, it } from 'vitest'
import { mergeByTime, msUntil } from './reminders'

describe('msUntil', () => {
  const now = new Date(2026, 11, 5, 20, 0, 0)
  it('counts to a time later today', () => {
    expect(msUntil('20:30', now)).toBe(30 * 60 * 1000)
  })
  it('skips a time that has passed', () => {
    expect(msUntil('08:00', now)).toBeNull()
    expect(msUntil('20:00', now)).toBeNull()
  })
  it('ignores a time it cannot read', () => {
    expect(msUntil('Sun', now)).toBeNull()
  })
})

describe('mergeByTime', () => {
  it('makes one notification per time, in order', () => {
    const out = mergeByTime([
      { id: 'b', time: '21:00', title: 'Insulin', body: 'Insulin glargine' },
      { id: 'a1', time: '08:00', title: 'Medicines', body: 'Metformin' },
      { id: 'a2', time: '08:00', title: 'Medicines', body: 'Prednisone' },
    ])
    expect(out.map((r) => r.time)).toEqual(['08:00', '21:00'])
    expect(out[0].body).toBe('Metformin\nPrednisone')
  })
})
