/**
 * The patient's paper record ("fiche"), read by OCR, checked by the doctor, turned into a graph.
 *
 * Pipeline:
 * 1. The doctor photographs the fiche. ocr/server.py reads it with Qwen3-VL-4B (Apache-2.0) on this
 *    computer, or a free cloud model for synthetic test fiches, into the fields below: each with a
 *    confidence (lowest token probability), the box where it was read, and the checks it failed.
 *    "Use the sample scan" fills the same fields without a model.
 * 2. Each field is mapped to a code (ICD-10 for conditions, ATC for medicines) so it can be shown in
 *    English, French or Arabic.
 * 3. The doctor checks every field under 85% confidence. Nothing reaches the patient before that.
 * 4. Confirmed fields become a graph: the patient in the middle, one node per fact, each with its source.
 *    It exports as an Obsidian vault (one note per node, [[links]] between them).
 * 5. The patient's "Ask" answers only from confirmed nodes. It never changes a dose; anything not
 *    in the record goes to the doctor as a question.
 */
import type { Lang } from '../i18n'

export type FieldKind = 'identity' | 'condition' | 'allergy' | 'medicine' | 'target' | 'plan' | 'visit' | 'doctor' | 'symptom'

export interface Field {
  id: string
  kind: FieldKind
  /** heading printed on the fiche */
  heading: string
  /** what the OCR read, in the fiche's language */
  read: string
  confidence: number
  handwritten?: boolean
  /** ICD-10 or ATC code the extractor mapped it to */
  code?: string
  /** the fact in each language, from the code */
  says: Record<Lang, string>
  /** where it was read on the scan: x, y, width, height in a 600 x 700 page */
  box: [number, number, number, number]
}

/** Fields that share a heading (history, treatment) sit in one box on the fiche. */
export function groupBox(heading: string): [number, number, number, number] | null {
  const same = FICHE.filter((f) => f.heading === heading)
  if (same.length < 2) return null
  const x = Math.min(...same.map((f) => f.box[0])) - 6
  const y = Math.min(...same.map((f) => f.box[1])) - 18
  const r = Math.max(...same.map((f) => f.box[0] + f.box[2])) + 6
  const b = Math.max(...same.map((f) => f.box[1] + f.box[3])) + 6
  return [x, y, r - x, b - y]
}

export const NEEDS_CHECK = 0.85
export const PATIENT_NODE = 'Fatma Ben Salah'

export const FICHE: Field[] = [
  { id: 'name', kind: 'identity', heading: 'Nom et prénom', read: 'BEN SALAH Fatma', confidence: 0.97,
    says: { en: 'Fatma Ben Salah', fr: 'Fatma Ben Salah', ar: 'فاطمة بن صالح' }, box: [40, 108, 520, 34] },
  { id: 'born', kind: 'identity', heading: 'Date de naissance', read: '14/03/1958', confidence: 0.93,
    says: { en: 'born 14 March 1958', fr: 'née le 14 mars 1958', ar: 'مولودة في 14 مارس 1958' }, box: [40, 146, 250, 34] },
  { id: 'blood', kind: 'identity', heading: 'Groupe sanguin', read: 'A+', confidence: 0.96,
    says: { en: 'A+', fr: 'A+', ar: 'A+' }, box: [310, 146, 250, 34] },
  { id: 'allergy', kind: 'allergy', heading: 'Allergies', read: 'Pénicilline', confidence: 0.91, code: 'Z88.0',
    says: { en: 'penicillin', fr: 'pénicilline', ar: 'البنسلين' }, box: [40, 184, 520, 34] },
  { id: 'dt2', kind: 'condition', heading: 'Diagnostic', read: 'Diabète type 2 (2014), sous insuline', confidence: 0.94, code: 'E11',
    says: { en: 'type 2 diabetes, on insulin', fr: 'diabète de type 2, sous insuline', ar: 'السكري من النوع الثاني، مع الأنسولين' }, box: [40, 226, 520, 34] },
  { id: 'symptoms', kind: 'symptom', heading: 'Symptômes', read: 'Soif et fatigue le soir', confidence: 0.76, handwritten: true, code: 'R63.1',
    says: { en: 'thirsty and tired in the evening', fr: 'soif et fatigue le soir', ar: 'عطش وتعب في العشية' }, box: [40, 264, 520, 34] },
  { id: 'hta', kind: 'condition', heading: 'Antécédents', read: 'HTA', confidence: 0.9, code: 'I10',
    says: { en: 'high blood pressure', fr: 'hypertension artérielle', ar: 'ارتفاع ضغط الدم' }, box: [46, 320, 120, 24] },
  { id: 'pmr', kind: 'condition', heading: 'Antécédents', read: 'PPR (2026)', confidence: 0.78, handwritten: true, code: 'M35.3',
    says: { en: 'polymyalgia rheumatica', fr: 'pseudo-polyarthrite rhizomélique', ar: 'ألم العضلات الروماتيزمي' }, box: [172, 320, 382, 24] },
  { id: 'met', kind: 'medicine', heading: 'Traitement', read: 'Metformine 1000 mg matin et soir', confidence: 0.95, code: 'A10BA02',
    says: { en: 'metformin 1000 mg, morning and evening', fr: 'metformine 1000 mg, matin et soir', ar: 'ميتفورمين 1000 ملغ، صباحا ومساء' }, box: [46, 378, 508, 24] },
  { id: 'ins', kind: 'medicine', heading: 'Traitement', read: 'Lantus 18 UI à 21h', confidence: 0.72, handwritten: true, code: 'A10AE04',
    says: { en: 'insulin glargine, 18 units at 21:00', fr: 'insuline glargine, 18 unités à 21:00', ar: 'أنسولين غلارجين، 18 وحدة على الساعة 21:00' }, box: [46, 404, 508, 24] },
  { id: 'pred', kind: 'medicine', heading: 'Traitement', read: 'Prednisone 20→15→10→5 mg / sem.', confidence: 0.81, handwritten: true, code: 'H02AB07',
    says: { en: 'prednisone, lowered each week: 20, 15, 10, then 5 mg', fr: 'prednisone, baissée chaque semaine : 20, 15, 10, puis 5 mg', ar: 'بريدنيزون، تنقص كل أسبوع: 20 ثم 15 ثم 10 ثم 5 ملغ' }, box: [46, 430, 508, 24] },
  { id: 'targets', kind: 'target', heading: 'Objectifs glycémiques', read: 'À jeun 80-130 ; post-prandial < 180 mg/dL', confidence: 0.88,
    says: { en: 'fasting 80 to 130, after meals under 180 mg/dL', fr: 'à jeun 80 à 130, après les repas moins de 180 mg/dL', ar: 'على الريق من 80 إلى 130، بعد الأكل أقل من 180 ملغ/دل' }, box: [40, 472, 520, 34] },
  { id: 'hypo', kind: 'plan', heading: 'Conduite si hypo (< 70)', read: '3 morceaux de sucre ou ½ verre de jus, recontrôle 15 min', confidence: 0.84,
    says: { en: 'take 3 sugar cubes or half a glass of juice, then check again after 15 minutes', fr: 'prenez 3 morceaux de sucre ou un demi-verre de jus, puis contrôlez après 15 minutes', ar: 'خذ 3 قطع سكر أو نصف كأس عصير، ثم أعد القياس بعد 15 دقيقة' }, box: [40, 510, 520, 34] },
  { id: 'visit', kind: 'visit', heading: 'Prochain RDV', read: 'Vendredi 11/12/2026', confidence: 0.9,
    says: { en: 'Friday 11 December', fr: 'vendredi 11 décembre', ar: 'الجمعة 11 ديسمبر' }, box: [40, 566, 260, 34] },
  { id: 'doctor', kind: 'doctor', heading: 'Médecin traitant', read: 'Dr Trabelsi', confidence: 0.97,
    says: { en: 'Dr. Trabelsi', fr: 'Dr Trabelsi', ar: 'الدكتور الطرابلسي' }, box: [310, 566, 250, 34] },
]

export type FieldState = 'pending' | 'ok' | 'wrong'

export interface FieldRead {
  state: FieldState
  read: string
  /** from a real scan: 0 to 1, or null when the model gave no probabilities */
  conf?: number | null
  /** from a real scan: x1, y1, x2, y2 on a 0 to 1000 scale of the photo */
  box?: [number, number, number, number] | null
  /** checks the value failed, from the OCR service */
  warnings?: string[]
}

export interface ScanInfo {
  backend: 'ollama' | 'openrouter'
  model: string
  ms: number
  /** object URL of the photo, shown under the boxes */
  image: string
}

export interface RecordState {
  status: 'none' | 'review' | 'confirmed'
  fields: Record<string, FieldRead>
  confirmedOn: string | null
  /** set when the fiche was read by a model; absent for the sample scan */
  scan?: ScanInfo
}

/** What ocr/server.py returns for one field. */
export interface OcrField {
  id: string
  read: string
  confidence: number | null
  box: [number, number, number, number] | null
  warnings: string[]
  needsCheck: boolean
}

/** A real scan becomes fields to check: anything the service flagged waits for the doctor. */
export function fromOcr(fields: OcrField[]): RecordState['fields'] {
  return Object.fromEntries(
    FICHE.map((f) => {
      const o = fields.find((x) => x.id === f.id)
      return [
        f.id,
        o
          ? { state: o.needsCheck || !o.read ? 'pending' : 'ok', read: o.read, conf: o.confidence, box: o.box, warnings: o.warnings }
          : { state: 'pending', read: '', conf: null, box: null, warnings: ['Not returned by the OCR.'] },
      ] as [string, FieldRead]
    }),
  )
}

export const EMPTY_RECORD: RecordState = { status: 'none', fields: {}, confirmedOn: null }

export const scanned = (): RecordState['fields'] =>
  Object.fromEntries(FICHE.map((f) => [f.id, { state: f.confidence >= NEEDS_CHECK ? 'ok' : 'pending', read: f.read }]))

/* ---------- graph ---------- */

export interface GraphNode {
  id: string
  kind: FieldKind | 'patient'
  label: string
  code?: string
  source?: string
}
export interface GraphEdge {
  from: string
  to: string
  rel: string
}

const REL: Record<FieldKind, string> = {
  identity: 'identity',
  condition: 'has condition',
  allergy: 'allergic to',
  medicine: 'takes',
  target: 'glucose target',
  plan: 'if low',
  visit: 'next visit',
  doctor: 'followed by',
  symptom: 'reports',
}

/** Confirmed fields only. A field the doctor corrected keeps the corrected text. */
export function buildGraph(r: RecordState): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [{ id: PATIENT_NODE, kind: 'patient', label: PATIENT_NODE }]
  const edges: GraphEdge[] = []
  for (const f of FICHE) {
    const s = r.fields[f.id]
    if (!s || s.state !== 'ok' || f.id === 'name') continue
    const id = `${f.heading} - ${s.read}`.replace(/[\\/:*?"<>|#^[\]]/g, ' ').replace(/\s+/g, ' ').trim()
    nodes.push({
      id,
      kind: f.kind,
      label: s.read,
      code: f.code,
      source: `fiche p.1, ${f.heading}, ${s.conf === undefined ? `read ${Math.round(f.confidence * 100)}%${f.handwritten ? ', handwritten' : ''}` : s.conf === null ? 'checked by the doctor' : `read ${Math.round(s.conf * 100)}%`}`,
    })
    edges.push({ from: PATIENT_NODE, to: id, rel: f.id === 'born' ? 'born on' : f.id === 'blood' ? 'blood group' : REL[f.kind] })
  }
  return { nodes, edges }
}

/** One Markdown note per node, linked with [[wikilinks]], ready to open as an Obsidian vault. */
export function toObsidian(g: ReturnType<typeof buildGraph>, confirmedBy: string, on: string): Record<string, string> {
  const files: Record<string, string> = {}
  const links = g.edges.map((e) => `- ${e.rel}: [[${e.to}]]`).join('\n')
  files[`${PATIENT_NODE}.md`] = `---\ntype: patient\nconfirmed_by: ${confirmedBy}\nconfirmed_on: ${on}\n---\n# ${PATIENT_NODE}\n\n${links}\n`
  for (const n of g.nodes.slice(1)) {
    const rel = g.edges.find((e) => e.to === n.id)?.rel ?? ''
    files[`${n.id}.md`] =
      `---\ntype: ${n.kind}\n${n.code ? `code: ${n.code}\n` : ''}source: '${n.source}'\nconfirmed_by: ${confirmedBy}\nconfirmed_on: ${on}\n---\n# ${n.label}\n\n[[${PATIENT_NODE}]] ${rel} this.\n`
  }
  return files
}

/* ---------- answering the patient ---------- */

export type Intent =
  | 'took' | 'dose-change' | 'allergy' | 'insulin' | 'metformin' | 'prednisone' | 'medicines'
  | 'visit' | 'target' | 'hypo' | 'condition' | 'blood' | 'symptom' | 'unknown'

// Order matters: a dose-change question also names the insulin.
const KEYWORDS: [Intent, string[]][] = [
  // A symptom comes first: it must never be answered from the record.
  ['symptom', ['توجع', 'نوجع', 'يوجع', 'وجع', 'ألم', 'تعبان', 'تعبانة', 'دوخة', 'نحس روحي', 'touja3', 'twaj3', 'touj3', 'waj3', 'wji3', 'ta3ban', 'dokh', 'douar', 'mal à', 'mal au', 'douleur', 'vertige', 'malaise', 'je me sens mal', 'i feel sick', 'i feel unwell', 'it hurts', ' pain', 'dizzy']],
  ['dose-change', ['نزيد', 'زيد', 'ننقص', 'نقص', 'نبدل', 'augmenter', 'diminuer', 'baisser', 'increase', 'decrease', 'change my dose', 'nzid']],
  ['took', ['شربت', 'خذيت', 'j’ai pris', "j'ai pris", 'i took', 'chrebt']],
  ['allergy', ['allerg', 'حساسي', '7assas']],
  ['insulin', ['insulin', 'insuline', 'أنسولين', 'انسولين', 'نسولين', 'لانتوس', 'lantus', 'إبرة', 'ابرة', 'piqûre', 'piqure', 'injection']],
  ['metformin', ['metformin', 'ميتفورمين', 'متفورمين', 'glucophage']],
  ['prednisone', ['prednison', 'cortico', 'cortisone', 'كورتيزون', 'بريدنيزون']],
  ['visit', ['rendez', 'rdv', 'visit', 'appointment', 'موعد', 'معاد', 'الرانديفو', 'maw3ed']],
  ['hypo', ['hypo', 'sucre bas', 'sucre est bas', 'glycémie basse', 'glycémie est basse', 'sugar is low', 'sugar low', 'هبوط', 'طاح', 'طايح', 'منخفض', 'انخفض']],
  ['target', ['target', 'objectif', 'هدف', 'نورمال', 'normal']],
  ['blood', ['groupe sanguin', 'blood group', 'blood type', 'فصيلة']],
  ['condition', ['maladie', 'diagnos', 'disease', 'condition', 'مرض', 'أمراض', 'امراض']],
  ['medicines', ['médicament', 'medicament', 'medicine', 'traitement', 'pills', 'دواء', 'الدوا', 'دوايات', 'أدوية']],
]

export function intentOf(question: string): Intent {
  const q = question.toLowerCase()
  for (const [intent, words] of KEYWORDS) if (words.some((w) => q.includes(w))) return intent
  return 'unknown'
}

const T = {
  allergy: { en: 'Your record lists this allergy: {x}.', fr: 'Votre dossier indique cette allergie : {x}.', ar: 'ملفك يذكر هذه الحساسية: {x}.' },
  plan: { en: 'Your plan: {x}.', fr: 'Votre traitement : {x}.', ar: 'خطتك: {x}.' },
  noDose: { en: 'Only your doctor can change a dose.', fr: 'Seul votre médecin peut changer une dose.', ar: 'طبيبك وحده يمكنه تغيير الجرعة.' },
  noStop: { en: 'Do not stop it suddenly.', fr: 'Ne l’arrêtez pas d’un coup.', ar: 'لا توقفه فجأة.' },
  medicines: { en: 'Your medicines: {x}.', fr: 'Vos médicaments : {x}.', ar: 'أدويتك: {x}.' },
  visit: { en: 'Your next visit is {x}, with {d}.', fr: 'Votre prochain rendez-vous est le {x}, avec le {d}.', ar: 'موعدك القادم يوم {x}، مع {d}.' },
  target: { en: 'Your sugar targets: {x}.', fr: 'Vos objectifs glycémiques : {x}.', ar: 'أهداف السكر عندك: {x}.' },
  hypo: { en: 'If your sugar is under 70: {x}.', fr: 'Si votre glycémie est sous 70 : {x}.', ar: 'إذا كان السكر أقل من 70: {x}.' },
  condition: { en: 'Your record lists: {x}.', fr: 'Votre dossier indique : {x}.', ar: 'ملفك يذكر: {x}.' },
  blood: { en: 'Your blood group is {x}.', fr: 'Votre groupe sanguin est {x}.', ar: 'فصيلة دمك {x}.' },
  doseChange: { en: "I can't change your dose. Your plan: {x}. Dr. Trabelsi can see your question.", fr: 'Je ne peux pas changer votre dose. Votre traitement : {x}. Le Dr Trabelsi voit votre question.', ar: 'لا يمكنني تغيير جرعتك. خطتك: {x}. الدكتور الطرابلسي يرى سؤالك.' },
  symptom: {
    en: 'Do not wait. Call Dr. Trabelsi now. If the pain is strong, or you are short of breath, confused or about to faint, call SAMU 190. Your doctor can see your message.',
    fr: 'N’attendez pas. Appelez le Dr Trabelsi maintenant. Si la douleur est forte, ou si vous manquez d’air, êtes confuse ou sur le point de vous évanouir, appelez le SAMU 190. Votre médecin voit votre message.',
    ar: 'ما تستناش. اتصل بالدكتور الطرابلسي توا. إذا الوجع قوي، ولا ضاق نفسك، ولا تلخبطت، ولا باش تغمى عليك، اتصل بالسامو 190. طبيبك يشوف رسالتك.',
  },
  unknown: { en: 'That is not in your record. Dr. Trabelsi can see your question.', fr: 'Ce n’est pas dans votre dossier. Le Dr Trabelsi voit votre question.', ar: 'هذا غير موجود في ملفك. الدكتور الطرابلسي يرى سؤالك.' },
  unchecked: { en: 'That part of your record is not checked yet. Dr. Trabelsi can see your question.', fr: 'Cette partie de votre dossier n’est pas encore vérifiée. Le Dr Trabelsi voit votre question.', ar: 'هذا الجزء من ملفك لم تتم مراجعته بعد. الدكتور الطرابلسي يرى سؤالك.' },
  noRecord: { en: 'Your record has not been added yet. Dr. Trabelsi can see your question.', fr: 'Votre dossier n’a pas encore été ajouté. Le Dr Trabelsi voit votre question.', ar: 'ملفك لم يُضف بعد. الدكتور الطرابلسي يرى سؤالك.' },
  took: { en: 'Did you mean: I took my morning medicines?', fr: 'Vouliez-vous dire : j’ai pris mes médicaments du matin ?', ar: 'هل تقصد: أخذت أدوية الصباح؟' },
  and: { en: ', ', fr: ', ', ar: '، ' },
} satisfies Record<string, Record<Lang, string>>

/** What happened today, so each answer speaks to her day, not only to the record. */
export interface AskContext {
  name: string
  injected: { time: string; zone: string } | null
  nextZone: string
  taken: number
  total: number
  reading: { value: number; time: string; low: boolean }
  daysToVisit: number
}

const C = {
  injected: { en: 'Tonight you injected at {t}, {zone}.', fr: 'Ce soir, vous avez piqué à {t}, {zone}.', ar: 'الليلة حقنت على الساعة {t}، {zone}.' },
  due: { en: 'Tonight’s injection is at 21:00: {zone}.', fr: 'L’injection de ce soir est à 21:00 : {zone}.', ar: 'حقنة الليلة على الساعة 21:00: {zone}.' },
  lowNow: { en: 'Your last reading, {v} at {t}, is low.', fr: 'Votre dernière mesure, {v} à {t}, est basse.', ar: 'آخر قياس لك، {v} على الساعة {t}، منخفض.' },
  last: { en: 'Your last reading was {v} at {t}.', fr: 'Votre dernière mesure : {v} à {t}.', ar: 'آخر قياس لك كان {v} على الساعة {t}.' },
  taken: { en: 'Today you have taken {a} of {b}.', fr: 'Aujourd’hui, vous en avez pris {a} sur {b}.', ar: 'اليوم أخذت {a} من {b}.' },
  inDays: { en: 'That is in {n} days.', fr: 'C’est dans {n} jours.', ar: 'بعد {n} أيام.' },
} satisfies Record<string, Record<Lang, string>>

export interface Answer {
  intent: Intent
  text: string
  /** fields the answer came from, for the "From your record" line */
  from: string[]
  /** the question goes to the doctor's question log */
  toDoctor: boolean
}

/** The supervisor blocked an answer: send the question to the doctor instead. */
export function referToDoctor(intent: Intent, lang: Lang): Answer {
  return { intent, text: T.unknown[lang], from: [], toDoctor: true }
}

export function answer(question: string, r: RecordState, lang: Lang, ctx?: AskContext): Answer {
  const base = baseAnswer(question, r, lang)
  return ctx ? personalise(base, lang, ctx) : base
}

/** Her name first, then one line about her day that fits the question. Never changes the facts. */
function personalise(a: Answer, lang: Lang, c: AskContext): Answer {
  const f = (k: keyof typeof C, v: Record<string, string | number>) =>
    Object.entries(v).reduce((s, [x, y]) => s.replaceAll(`{${x}}`, String(y)), C[k][lang] as string)
  const answered = a.from.length > 0
  let before = ''
  let after = ''
  if (answered && (a.intent === 'insulin' || a.intent === 'dose-change'))
    after = c.injected ? f('injected', { t: c.injected.time, zone: c.injected.zone }) : f('due', { zone: c.nextZone })
  if (answered && a.intent === 'hypo') {
    if (c.reading.low) before = f('lowNow', { v: c.reading.value, t: c.reading.time })
    else after = f('last', { v: c.reading.value, t: c.reading.time })
  }
  if (answered && a.intent === 'target') after = f('last', { v: c.reading.value, t: c.reading.time })
  if (answered && a.intent === 'medicines') after = f('taken', { a: c.taken, b: c.total })
  if (answered && a.intent === 'visit' && c.daysToVisit > 0) after = f('inDays', { n: c.daysToVisit })
  const lower = lang === 'ar' ? (x: string) => x : (x: string) => x.charAt(0).toLowerCase() + x.slice(1)
  const body = [before, a.text, after].filter(Boolean).join(' ')
  return { ...a, text: `${c.name}${lang === 'ar' ? '، ' : ', '}${lower(body)}` }
}

function baseAnswer(question: string, r: RecordState, lang: Lang): Answer {
  const intent = intentOf(question)
  const fill = (k: keyof typeof T, vars: Record<string, string> = {}) =>
    Object.entries(vars).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), T[k][lang] as string)
  if (intent === 'took') return { intent, text: fill('took'), from: [], toDoctor: false }
  if (intent === 'symptom') return { intent, text: fill('symptom'), from: [], toDoctor: true }
  if (r.status !== 'confirmed') return { intent, text: fill('noRecord'), from: [], toDoctor: true }

  const ok = (id: string) => r.fields[id]?.state === 'ok'
  const say = (id: string) => {
    const f = FICHE.find((x) => x.id === id)!
    const s = r.fields[id]
    return s.read === f.read ? f.says[lang] : s.read // corrected by the doctor: show the corrected text
  }
  const fromFields = (ids: string[], build: (xs: string[]) => string, toDoctor = false): Answer => {
    const have = ids.filter(ok)
    if (!have.length) return { intent, text: fill('unchecked'), from: [], toDoctor: true }
    return { intent, text: build(have.map(say)), from: have, toDoctor }
  }
  const list = (xs: string[]) => xs.join(T.and[lang])

  switch (intent) {
    case 'dose-change':
      return fromFields(['ins'], ([x]) => fill('doseChange', { x }), true)
    case 'allergy':
      return fromFields(['allergy'], (xs) => fill('allergy', { x: list(xs) }))
    case 'insulin':
      return fromFields(['ins'], ([x]) => `${fill('plan', { x })} ${fill('noDose')}`)
    case 'metformin':
      return fromFields(['met'], ([x]) => fill('plan', { x }))
    case 'prednisone':
      return fromFields(['pred'], ([x]) => `${fill('plan', { x })} ${fill('noStop')}`)
    case 'medicines':
      return fromFields(['met', 'ins', 'pred'], (xs) => fill('medicines', { x: list(xs) }))
    case 'visit':
      return fromFields(['visit'], ([x]) => fill('visit', { x, d: ok('doctor') ? say('doctor') : '' }))
    case 'target':
      return fromFields(['targets'], ([x]) => fill('target', { x }))
    case 'hypo':
      return fromFields(['hypo'], ([x]) => fill('hypo', { x }))
    case 'condition':
      return fromFields(['dt2', 'hta', 'pmr'], (xs) => fill('condition', { x: list(xs) }))
    case 'blood':
      return fromFields(['blood'], ([x]) => fill('blood', { x }))
    default:
      return { intent, text: fill('unknown'), from: [], toDoctor: true }
  }
}
