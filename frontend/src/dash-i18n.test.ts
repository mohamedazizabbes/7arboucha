import { describe, expect, it } from 'vitest'
import { hasTranslation } from './dash-i18n'

// Every source file as text (Vite reads them; no Node APIs needed).
const SOURCES = import.meta.glob(['./**/*.ts', './**/*.tsx', '!./**/*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** Every literal string passed to tr('...') in the app, with its file. */
function literals() {
  return Object.entries(SOURCES).flatMap(([file, text]) =>
    // A string with an escaped quote is skipped: the [^'\n]* match stops at the backslash.
    [...text.matchAll(/\btr\(\s*'([^'\n]*)'/g)].filter((m) => !m[1].endsWith(String.fromCharCode(92))).map((m) => ({ s: m[1], file })),
  )
}

describe('doctor and family views', () => {
  it('have a French and an Arabic version of every fixed string', () => {
    const all = literals()
    expect(all.length).toBeGreaterThan(100)
    const missing = all
      .filter(({ s }) => /[a-z]/i.test(s) && (!hasTranslation('fr', s) || !hasTranslation('ar', s)))
      .map(({ s, file }) => `${file}: ${s}`)
    expect([...new Set(missing)]).toEqual([])
  })
})
