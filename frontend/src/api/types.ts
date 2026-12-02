// Shapes from docs/api.md. Keep in step with the backend.

export type Clinician = { id: string; name: string; specialty: string; phone: string }

export type Role = 'lead' | 'member'
export type CareTeamMember = {
  clinician: Clinician
  role: Role
  responsibility: string
  can_edit_targets: boolean
}

export type Targets = {
  fasting_low: number
  fasting_high: number
  after_meal_high: number
  hypo: number
  set_by: Clinician
  updated_at: string
}

export type TargetField = 'fasting_low' | 'fasting_high' | 'after_meal_high' | 'hypo'
export type TargetChange = {
  at: string
  by: Clinician
  field: keyof Targets
  old: number
  new: number
  reason: string
}

export type Med = {
  id: string
  name: string
  dose: string
  time: string
  injection: boolean
  /** clinician id */
  prescribed_by: string
}
export type TaperStep = { start: string; end: string; dose_mg: number; current: boolean }

export type Review = 'review' | 'watch' | 'stable'
export type PatientListItem = {
  id: string
  name: string
  initials: string
  age: number
  conditions: string
  review: Review
  review_reason: string
  next_visit: string
  last_evening_glucose: number
  /** doses taken / doses due, last 7 days */
  adherence_pct: number
  my_role: Role
  open_alerts: number
}
export type PatientDetail = PatientListItem & {
  targets: Targets
  care_team: CareTeamMember[]
  meds: Med[]
  taper: TaperStep[]
  /** the steroid being tapered, with its prescriber */
  taper_med: Med | null
  bp: { value: string; when: string } | null
}

export type ZoneId = 'armR' | 'armL' | 'bellyR' | 'bellyL' | 'thighR' | 'thighL'
export type EventKind = 'dose' | 'injection' | 'reading' | 'meal' | 'question'
export type Source = 'pen_cap' | 'meter' | 'cgm' | 'button' | 'sms' | 'family' | 'photo' | 'voice'
export type EventData =
  | { med_id: string; status: 'taken' | 'missed' }
  | { zone: ZoneId; med_id?: string } // the cap sees site and time, not units
  | { mg_dl: number; context: 'fasting' | 'evening' | 'cgm' }
  | { carbs_g: number; sodium_mg: number; kcal: number; portion: 'small' | 'normal' | 'large' }
  | { text: string; answered_with: string }
export type Event = {
  id: number
  at: string
  kind: EventKind
  source: Source
  /** true only for sensor sources: pen_cap, meter, cgm */
  verified: boolean
  data: EventData
}

export type Audience = 'patient' | 'family' | 'clinician'
export type Alert = {
  id: number
  at: string
  level: 'high' | 'mid' | 'info'
  rule: string
  title: string
  text: string
  audience: Audience[]
  /** clinician ids this alert is addressed to; empty means the whole care team */
  for_clinicians: string[]
  acknowledged_by: Clinician | null
  addressed_to_me: boolean
  /** clinician names; empty means the whole care team */
  sent_to: string[]
}

export type NoteKind = 'note' | 'handoff'
export type Note = { id: number; at: string; author: Clinician; kind: NoteKind; to: Clinician | null; text: string }

export type SummaryItem = { text: string; source: string }
/** 14 days, oldest first; cgm is the last 3 hours every 5 minutes */
export type Glucose = { fasting: number[]; evening: number[]; cgm: number[] | null }
export type SiteCounts = Record<ZoneId, number>
export type DoseCell = 'pen' | 'self' | 'family' | 'missed' | 'due'
export type DoseGrid = { days: string[]; rows: { med: Med; cells: DoseCell[] }[] }

export type Health = { status: 'ok'; today: string }

export type TargetsUpdate = Pick<Targets, TargetField> & { reason: string }
export type NoteCreate = { kind: NoteKind; text: string; to?: string }
export type EventCreate = { kind: EventKind; source: Source; at?: string; data: EventData }
