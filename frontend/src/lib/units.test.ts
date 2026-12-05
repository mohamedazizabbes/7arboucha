import { describe, expect, it } from 'vitest'
import { cleanNumber, toMgdl } from './units'

describe('sugar units', () => {
  it('keeps the decimal point: 5.5 is not 55', () => {
    expect(cleanNumber('5.5')).toBe('5.5')
    expect(toMgdl('5.5', 'mmol')).toBe(99)
  })
  it('reads a French comma', () => expect(toMgdl('1,10', 'gl')).toBe(110))
  it('keeps one decimal mark only', () => expect(cleanNumber('1.2.3')).toBe('1.23'))
  it('mg/dL stays as typed', () => expect(toMgdl('142', 'mgdl')).toBe(142))
  it('rejects empty or a lone point', () => {
    expect(toMgdl('', 'mgdl')).toBeNaN()
    expect(toMgdl('.', 'mgdl')).toBeNaN()
  })
})
