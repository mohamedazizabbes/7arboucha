/** Units a Tunisian glucose meter can show. The app stores every reading in mg/dL. */
export type SugarUnit = 'mgdl' | 'gl' | 'mmol'

const FACTOR: Record<SugarUnit, number> = { mgdl: 1, gl: 100, mmol: 18 }

/** Keeps digits and one decimal mark; a comma (French keyboards) becomes a point. */
export function cleanNumber(text: string): string {
  const s = text.replace(',', '.').replace(/[^\d.]/g, '')
  const i = s.indexOf('.')
  return i < 0 ? s : s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '')
}

/** "5.5" in mmol/L is 99 mg/dL; "1.10" in g/L is 110 mg/dL. NaN when the text is not a number. */
export function toMgdl(text: string, unit: SugarUnit): number {
  const s = cleanNumber(text)
  if (!/^\d+(\.\d+)?$/.test(s)) return Number.NaN
  return Math.round(Number(s) * FACTOR[unit])
}
