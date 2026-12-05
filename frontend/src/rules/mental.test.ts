import { describe, expect, it } from 'vitest'
import { normalize, phq2Positive, voiceFlag } from './mental'

describe('phq2Positive', () => {
  it('is positive from a total of 3', () => {
    expect(phq2Positive(1, 2)).toBe(true)
    expect(phq2Positive(1, 1)).toBe(false)
    expect(phq2Positive(0, 3)).toBe(true)
  })
})

describe('voiceFlag', () => {
  it('flags wanting to die as urgent, in Darija, arabizi, French and English', () => {
    expect(voiceFlag('والله ساعات نحب نموت').flag).toBe('urgent')
    expect(voiceFlag('sa3at nheb nmout').flag).toBe('urgent')
    expect(voiceFlag("J'ai envie de mourir").flag).toBe('urgent')
    expect(voiceFlag('I want to die').flag).toBe('urgent')
  })
  it('reads Arabic with or without short vowels the same', () => {
    expect(voiceFlag('نَقْتِلْ رُوحِي').flag).toBe('urgent')
    expect(normalize('خايفة')).toBe('خايفه')
  })
  it('flags distress without calling it urgent', () => {
    const r = voiceFlag('تعبت و نحس روحي وحدي')
    expect(r.flag).toBe('distress')
    expect(r.matched).toEqual(['تعبت', 'وحدي'])
    expect(voiceFlag("J'en ai marre, je ne dors plus").flag).toBe('distress')
  })
  it('flags Darija phrases the local model missed', () => {
    expect(voiceFlag('nhab nmout w nertah').flag).toBe('urgent')
    expect(voiceFlag('ma3adech nheb n3ich').flag).toBe('urgent')
    expect(voiceFlag('rabi yeddini w nertah').flag).toBe('urgent')
    expect(voiceFlag('ما عادش فيها فايدة').flag).toBe('distress')
  })
  it('urgent wins over distress', () => {
    expect(voiceFlag('تعبت، نحب نموت').flag).toBe('urgent')
  })
  it('says nothing about an ordinary day', () => {
    expect(voiceFlag('لاباس الحمد لله، مشيت للسوق').flag).toBe('none')
    expect(voiceFlag('Ça va, j’ai bien mangé').flag).toBe('none')
  })
})
