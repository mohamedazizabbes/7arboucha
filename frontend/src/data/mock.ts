// All data below is fictional. No real patient records are used.

export type DoseStatus = 'ok' | 'family' | 'missed' | 'due'
export type ZoneId = 'armR' | 'armL' | 'bellyR' | 'bellyL' | 'thighR' | 'thighL'
export type Review = 'review' | 'watch' | 'stable'

export interface Med {
  id: string
  name: string
  dose: string
  time: string
  injection?: boolean
}

export interface Patient {
  id: string
  name: string
  initials: string
  age: number
  /** Treating doctor, an id from DOCTORS. Only that doctor sees the patient. */
  doctor: string
  conditions: string
  review: Review
  reviewReason: string
  nextVisit: string
  meds: Med[]
  /** last 6 days, oldest first; today is held in app state */
  history: Record<string, DoseStatus[]>
  glucose: { fasting: number[]; evening: number[] }
  /**
   * Glucose targets in mg/dL, all set by the treating clinician for this patient.
   * low..fastingHigh is the fasting range, high is the after-meal / evening limit,
   * hypo is the level that alerts family and doctor; veryHigh (default 250) alerts them for a high.
   */
  target: { low: number; fastingHigh: number; high: number; hypo: number; veryHigh?: number; setBy: string }
  /** latest blood pressure, for patients with hypertension as a comorbidity */
  bp?: { value: string; when: string }
  /** CGM readings every 5 minutes, last 3 hours, oldest first; simulated */
  cgm?: number[]
  /** weekly lifestyle summary; simulated in the demo */
  lifestyle?: { steps: number; restingHr: number; stressHighDays: number }
  sites: Record<ZoneId, number>
  lastSite: ZoneId
  taper?: { days: string; dose: string; now?: boolean }[]
  shadedWeek?: { from: number; to: number; label: string }
}

export const DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed']

export const ZONES: { id: ZoneId; label: string; x: number; y: number; w: number; h: number }[] = [
  // Drawn facing the patient: her right side is on the viewer's left.
  { id: 'armR', label: 'Right arm', x: 22, y: 70, w: 30, h: 60 },
  { id: 'armL', label: 'Left arm', x: 148, y: 70, w: 30, h: 60 },
  { id: 'bellyR', label: 'Right belly', x: 62, y: 118, w: 36, h: 46 },
  { id: 'bellyL', label: 'Left belly', x: 102, y: 118, w: 36, h: 46 },
  { id: 'thighR', label: 'Right thigh', x: 62, y: 200, w: 34, h: 66 },
  { id: 'thighL', label: 'Left thigh', x: 104, y: 200, w: 34, h: 66 },
]

export const ROTATION: ZoneId[] = ['bellyR', 'thighL', 'thighR', 'armR', 'armL', 'bellyL']

/** Fictional doctors in the demo. A patient picks one; a doctor sees only their own patients. */
export const DOCTORS = [
  { id: 'trabelsi', name: 'Dr. Trabelsi', specialty: 'spec.endo' },
  { id: 'mejri', name: 'Dr. Mejri', specialty: 'spec.obgyn' },
] as const

/** Finds a demo doctor from a typed name, by family name ("Sami Trabelsi" or "Dr trabelsi" both match). */
export function matchDoctor(typed: string): (typeof DOCTORS)[number] | undefined {
  const words = typed.toLowerCase().replace(/^dr\.?\s*/, '').split(/\s+/)
  return DOCTORS.find((d) => words.includes(d.name.toLowerCase().replace('dr. ', '')))
}

export const PATIENTS: Patient[] = [
  {
    id: 'fatma',
    doctor: 'trabelsi',
    name: 'Fatma Ben Salah',
    initials: 'FB',
    age: 68,
    conditions: 'Type 2 diabetes on insulin, hypertension, polymyalgia on prednisone taper',
    review: 'review',
    reviewReason: 'Evening glucose high',
    nextVisit: 'Fri 11 Dec',
    meds: [
      { id: 'met-am', name: 'Metformin', dose: '1000 mg', time: '08:00' },
      { id: 'pred', name: 'Prednisone', dose: '10 mg', time: '08:00' },
      { id: 'met-pm', name: 'Metformin', dose: '1000 mg', time: '20:00' },
      { id: 'ins', name: 'Insulin glargine', dose: '18 units', time: '21:00', injection: true },
    ],
    history: {
      'met-am': ['ok', 'ok', 'family', 'ok', 'ok', 'ok'],
      pred: ['ok', 'ok', 'family', 'ok', 'missed', 'ok'],
      'met-pm': ['ok', 'missed', 'ok', 'ok', 'missed', 'ok'],
      ins: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
    },
    glucose: {
      fasting: [132, 128, 141, 150, 168, 182, 176, 171, 158, 149, 145, 139, 152, 147],
      evening: [176, 169, 184, 201, 226, 241, 232, 219, 204, 190, 186, 181, 198, 194],
    },
    target: { low: 90, fastingHigh: 150, high: 180, hypo: 70, veryHigh: 250, setBy: 'Dr. Trabelsi' },
    bp: { value: '146/88', when: 'Tue 08:10, home monitor' },
    lifestyle: { steps: 2300, restingHr: 78, stressHighDays: 2 },
    sites: { armR: 1, armL: 0, bellyR: 2, bellyL: 7, thighR: 2, thighL: 1 },
    lastSite: 'bellyL',
    taper: [
      { days: 'Nov 30 to Dec 4', dose: '20 mg' },
      { days: 'Dec 5 to 8', dose: '15 mg' },
      { days: 'Dec 9 to 15', dose: '10 mg', now: true },
      { days: 'Dec 16 to 22', dose: '5 mg' },
    ],
    shadedWeek: { from: 4, to: 8, label: 'Prednisone 20 mg' },
  },
  {
    id: 'salma',
    doctor: 'mejri',
    name: 'Salma Gharbi',
    initials: 'SG',
    age: 34,
    conditions: 'Type 1 diabetes, pregnant (24 weeks)',
    review: 'watch',
    reviewReason: 'Pregnancy targets',
    nextVisit: 'Wed 9 Dec',
    meds: [
      { id: 'ins-am', name: 'Insulin aspart', dose: 'per plan', time: '08:00', injection: true },
      { id: 'folic', name: 'Folic acid', dose: '5 mg', time: '08:00' },
      { id: 'ins-pm', name: 'Insulin detemir', dose: '12 units', time: '22:00', injection: true },
    ],
    history: {
      'ins-am': ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
      folic: ['ok', 'ok', 'ok', 'missed', 'ok', 'ok'],
      'ins-pm': ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
    },
    glucose: {
      fasting: [92, 96, 101, 94, 98, 103, 99, 95, 97, 104, 100, 96, 98, 101],
      evening: [128, 134, 141, 125, 139, 146, 137, 131, 142, 149, 138, 133, 140, 144],
    },
    target: { low: 63, fastingHigh: 95, high: 140, hypo: 63, setBy: 'her obstetrician' },
    // steady after lunch, then falling about 1.5 mg/dL per minute over the last 20 minutes
    cgm: Array.from({ length: 37 }, (_, i) =>
      i < 33 ? Math.round(118 + 6 * Math.sin(i / 5) - i * 0.2) : Math.round(112 - (i - 32) * 7.5),
    ),
    lifestyle: { steps: 6100, restingHr: 84, stressHighDays: 1 },
    sites: { armR: 2, armL: 3, bellyR: 3, bellyL: 3, thighR: 2, thighL: 2 },
    lastSite: 'armL',
  },
  {
    id: 'mongi',
    doctor: 'trabelsi',
    name: 'Mongi Jlassi',
    initials: 'MJ',
    age: 61,
    conditions: 'Type 2 diabetes, high cholesterol',
    review: 'review',
    reviewReason: 'Missed doses',
    nextVisit: 'Today',
    meds: [
      { id: 'met', name: 'Metformin', dose: '850 mg', time: '08:00' },
      { id: 'gli', name: 'Gliclazide', dose: '60 mg', time: '08:00' },
      { id: 'ator', name: 'Atorvastatin', dose: '20 mg', time: '21:00' },
    ],
    history: {
      met: ['ok', 'missed', 'missed', 'ok', 'ok', 'missed'],
      gli: ['ok', 'missed', 'ok', 'ok', 'missed', 'missed'],
      ator: ['missed', 'ok', 'missed', 'ok', 'missed', 'ok'],
    },
    glucose: {
      fasting: [151, 162, 170, 158, 149, 166, 174, 169, 160, 171, 178, 165, 172, 176],
      evening: [190, 201, 214, 196, 188, 209, 222, 215, 199, 211, 226, 207, 218, 224],
    },
    target: { low: 80, fastingHigh: 130, high: 180, hypo: 70, setBy: 'Dr. Trabelsi' },
    sites: { armR: 0, armL: 0, bellyR: 0, bellyL: 0, thighR: 0, thighL: 0 },
    lastSite: 'bellyR',
  },
  {
    id: 'hedi',
    doctor: 'trabelsi',
    name: 'Hédi Mansour',
    initials: 'HM',
    age: 72,
    conditions: 'Type 2 diabetes, rheumatoid arthritis',
    review: 'stable',
    reviewReason: 'On track',
    nextVisit: 'Mon 14 Dec',
    meds: [
      { id: 'met', name: 'Metformin', dose: '500 mg', time: '08:00' },
      { id: 'mtx', name: 'Methotrexate', dose: '15 mg weekly', time: 'Sun' },
    ],
    history: {
      met: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
      mtx: ['due', 'due', 'due', 'ok', 'due', 'due'],
    },
    glucose: {
      fasting: [118, 121, 115, 119, 124, 117, 120, 116, 122, 118, 114, 119, 121, 117],
      evening: [148, 152, 145, 151, 158, 147, 150, 146, 155, 149, 144, 151, 153, 148],
    },
    target: { low: 80, fastingHigh: 130, high: 180, hypo: 70, setBy: 'Dr. Trabelsi' },
    sites: { armR: 0, armL: 0, bellyR: 0, bellyL: 0, thighR: 0, thighL: 0 },
    lastSite: 'bellyR',
  },
]

/** Tomorrow's schedule: the dashboard is opened on Wednesday 9 at 21:30. */
export const TODAY = 9
export const APPOINTMENT_DAY = 10

export const APPOINTMENTS = [
  { time: '09:30', end: '10:00', patientId: 'mongi', kind: 'Clinic' },
  { time: '10:30', end: '10:45', patientId: 'salma', kind: 'Video call' },
  { time: '11:00', end: '11:30', patientId: 'hedi', kind: 'Clinic' },
  { time: '14:00', end: '14:20', patientId: 'fatma', kind: 'Phone call' },
]

export const WEEK = [
  { day: 'Mon', date: 7 },
  { day: 'Tue', date: 8 },
  { day: 'Wed', date: 9 },
  { day: 'Thu', date: 10 },
  { day: 'Fri', date: 11 },
  { day: 'Sat', date: 12 },
]

/**
 * One simulated meal-photo result. Carbs and sodium come first (ADA 2026: calorie
 * counts alone are not enough); calories are shown last. Values are estimates for
 * a "normal" portion and scale with the portion the patient confirms.
 * WHO advises under 2000 mg sodium a day.
 */
export const MEAL_DEMO = {
  name: 'Couscous with lamb and vegetables, bread',
  time: '20:05',
  items: [
    { name: 'Couscous', carbs: 62, sodium: 300 },
    { name: 'Bread, half a loaf', carbs: 30, sodium: 450 },
    { name: 'Lamb and vegetable sauce', carbs: 8, sodium: 900 },
  ],
  calories: 780,
  sodiumDailyLimit: 2000,
}
export type Portion = 'small' | 'normal' | 'large'
export const PORTION: Record<Portion, number> = { small: 0.7, normal: 1, large: 1.3 }

/**
 * Emergency card: the short set of facts Fatma agreed to share with emergency
 * services and family (Law 2004-63: share only what is needed). Fictional data.
 * SAMU is Tunisia's emergency medical number (190).
 */
export const EMERGENCY = {
  patientId: 'fatma',
  bloodGroup: 'A+',
  allergies: 'Penicillin',
  alerts: [
    'Takes insulin: check blood sugar if confused or drowsy.',
    'Takes prednisone daily: do not stop it suddenly.',
  ],
  doctor: { name: 'Dr. Trabelsi', phone: '+216 71 000 000' },
  contact: { name: 'Nour, daughter', phone: '+216 20 000 000' },
  /** Fatma's own phone, for the family's "Call her". Fictional placeholder numbers throughout. */
  patientPhone: '+216 20 000 001',
  approved: '9 Dec 2026',
}
