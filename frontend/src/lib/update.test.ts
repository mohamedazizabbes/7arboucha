import { describe, expect, it } from 'vitest'
import { entryOf } from './update'

describe('entryOf', () => {
  it('finds the built entry script', () => {
    expect(entryOf('<script type="module" crossorigin src="/assets/index-B3x_9Q.js"></script>')).toBe('/assets/index-B3x_9Q.js')
  })
  it('is null in dev, where there is no hashed script', () => {
    expect(entryOf('<script type="module" src="/src/main.tsx"></script>')).toBeNull()
  })
})
