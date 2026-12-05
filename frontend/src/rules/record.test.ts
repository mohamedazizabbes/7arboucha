import { describe, expect, it } from 'vitest'
import { answer, buildGraph, EMPTY_RECORD, FICHE, fromOcr, intentOf, scanned, toObsidian } from './record'
import type { OcrField } from './record'
import type { RecordState } from './record'

const confirmed = (): RecordState => {
  const fields = scanned()
  for (const k in fields) fields[k].state = 'ok'
  return { status: 'confirmed', fields, confirmedOn: 'Wed 9 Dec 2026' }
}

describe('intentOf', () => {
  it.each([
    ['نزيد في الأنسولين اليوم؟', 'dose-change'],
    ['fama haja touja3 fiya lyouma', 'symptom'],
    ['J’ai mal au ventre', 'symptom'],
    ['شنوة الدوا متاعي', 'medicines'],
    ['وقتاش الموعد', 'visit'],
    ['السكر طاح شنعمل', 'hypo'],
    ['Mes allergies', 'allergy'],
    ['Si mon sucre est bas', 'hypo'],
    ['Si ma glycémie est basse', 'hypo'],
    ['My insulin', 'insulin'],
    ['نجم ناكل التمر؟', 'unknown'],
  ])('%s → %s', (q, intent) => expect(intentOf(q)).toBe(intent))
})

describe('answer', () => {
  it('sends everything to the doctor before the record is confirmed', () => {
    const a = answer('My allergies', EMPTY_RECORD, 'en')
    expect(a.toDoctor).toBe(true)
    expect(a.from).toEqual([])
  })
  it('does not answer from a field the doctor has not checked', () => {
    const r = confirmed()
    r.fields.ins.state = 'pending'
    expect(answer('My insulin', r, 'en').text).toMatch(/not checked/)
  })
  it('answers a dose change with the plan, no new dose, and tells the doctor', () => {
    const a = answer('Should I increase my insulin?', confirmed(), 'en')
    expect(a.intent).toBe('dose-change')
    expect(a.toDoctor).toBe(true)
    expect(a.text).toMatch(/can't change your dose/)
    expect(a.text.match(/\d+ units/g)).toEqual(['18 units'])
  })
  it('shows the doctor’s correction instead of the OCR text', () => {
    const r = confirmed()
    r.fields.allergy.read = 'Pénicilline, sulfamides'
    expect(answer('My allergies', r, 'en').text).toMatch(/Pénicilline, sulfamides/)
  })
  it('answers in Arabic and French', () => {
    expect(answer('الحساسية عندي', confirmed(), 'ar').text).toMatch(/البنسلين/)
    expect(answer('Mes allergies', confirmed(), 'fr').text).toMatch(/pénicilline/)
  })
  it('personalises with her name and tonight’s injection', () => {
    const a = answer('My insulin', confirmed(), 'en', {
      name: 'Fatma',
      injected: { time: '21:02', zone: 'right belly' },
      nextZone: 'right belly',
      taken: 3,
      total: 4,
      reading: { value: 62, time: '16:10', low: true },
      daysToVisit: 2,
    })
    expect(a.text.startsWith('Fatma, your plan')).toBe(true)
    expect(a.text).toMatch(/Tonight you injected at 21:02, right belly\./)
  })
})

describe('graph and Obsidian vault', () => {
  it('leaves out fields the doctor rejected and links every note', () => {
    const r = confirmed()
    r.fields.pmr.state = 'wrong'
    const g = buildGraph(r)
    expect(g.nodes).toHaveLength(FICHE.length - 1) // the patient, plus every field except the name and the rejected one
    expect(g.nodes.some((n) => n.label === 'PPR (2026)')).toBe(false)
    const files = toObsidian(g, 'Dr. Trabelsi', 'Wed 9 Dec 2026')
    const links = [...files['Fatma Ben Salah.md'].matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1])
    for (const l of links) expect(files[`${l}.md`]).toBeDefined()
  })
})

describe('fromOcr', () => {
  const ok = (id: string, read: string, extra: Partial<OcrField> = {}): OcrField => ({ id, read, confidence: 0.97, box: [10, 20, 300, 60], warnings: [], needsCheck: false, ...extra })
  it('keeps confident fields, holds flagged ones for the doctor', () => {
    const f = fromOcr([ok('blood', 'A+'), ok('ins', 'Lantus 18 UI', { needsCheck: true, warnings: ['Medicine: always checked by the doctor.'] })])
    expect(f.blood.state).toBe('ok')
    expect(f.blood.box).toEqual([10, 20, 300, 60])
    expect(f.ins.state).toBe('pending')
  })
  it('waits for the doctor on a field the model did not return or left empty', () => {
    const f = fromOcr([ok('allergy', '')])
    expect(f.allergy.state).toBe('pending')
    expect(f.visit.state).toBe('pending')
    expect(f.visit.warnings).toEqual(['Not returned by the OCR.'])
    expect(Object.keys(f)).toHaveLength(FICHE.length)
  })
  it('answers in her language when the scan matches the fiche, and in the read text when it does not', () => {
    const fields = fromOcr(FICHE.map((x) => ok(x.id, x.id === 'allergy' ? 'Sulfamides' : x.read)))
    for (const k in fields) fields[k].state = 'ok'
    const r: RecordState = { status: 'confirmed', fields, confirmedOn: 'Wed 9 Dec 2026' }
    expect(answer('Mes allergies', r, 'fr').text).toContain('Sulfamides')
    expect(answer('My insulin', r, 'en').text).toContain('18 units')
  })
})
