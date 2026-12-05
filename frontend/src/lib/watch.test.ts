import { describe, expect, it } from 'vitest'
import { readBpm } from './watch'

describe('readBpm', () => {
  it('reads an 8-bit heart rate', () => {
    expect(readBpm(new DataView(new Uint8Array([0x00, 72]).buffer))).toBe(72)
  })
  it('reads a 16-bit heart rate', () => {
    expect(readBpm(new DataView(new Uint8Array([0x01, 0x2c, 0x01]).buffer))).toBe(300)
  })
})
