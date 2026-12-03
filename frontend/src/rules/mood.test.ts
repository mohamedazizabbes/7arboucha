import { describe, expect, it } from 'vitest'
import { MOOD_HISTORY, moodInsight } from './mood'

describe('moodInsight', () => {
  it('counts tired or down check-ins and names the most common worry', () => {
    const s = moodInsight([...MOOD_HISTORY, { day: 'Wed', mood: 'down', worry: 'injections' }])!
    expect(s).toMatch(/Tired or down on 5 of the last 7/)
    expect(s).toMatch(/the injections \(4\)/)
  })
  it('reports mostly good weeks plainly', () => {
    expect(moodInsight([{ day: 'Mon', mood: 'good' }, { day: 'Tue', mood: 'okay' }])).toBe('Mood check-ins: 2 of 2 good or okay.')
  })
  it('says nothing without check-ins', () => {
    expect(moodInsight([])).toBeNull()
  })
})
