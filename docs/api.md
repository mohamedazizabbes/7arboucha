# API contract (backend ↔ frontend)

FastAPI service in `backend/`, default `http://localhost:8000`. The frontend calls it through the Vite proxy at `/api` (so `/api/patients` → `http://localhost:8000/patients`).

All data is fictional. The demo clock is fixed at **2026-12-09 21:30** (Wednesday), set in `backend/app/config.py`. Datetimes are Tunisia local time (UTC+1) with no offset in the string.

## Who is calling

Demo only, no passwords: the doctor portal sends the acting clinician in a header. `/health` and `/clinicians` need no header.

```
X-Clinician-Id: trabelsi
```

A clinician sees only the patients whose care team they belong to (`403` otherwise). Missing header → `401`. The emergency card needs no header, only the link the patient shared: it holds only what she approved.

Seeded clinicians:

| id | name | specialty | care teams |
|---|---|---|---|
| `trabelsi` | Dr. Trabelsi | Endocrinologist | Fatma (lead), Mongi (lead), Hédi (lead), Salma (member) |
| `gharsalli` | Dr. Gharsalli | Rheumatologist | Fatma (member: prednisone taper) |
| `haddad` | Dr. Haddad | Obstetrician | Salma (lead: pregnancy targets) |
| `karray` | Dr. Karray | Family doctor | Fatma (member), Mongi (member), Hédi (member) |

## Shapes

```ts
type Clinician = { id: string; name: string; specialty: string; phone: string }

type Role = 'lead' | 'member'
type CareTeamMember = {
  clinician: Clinician
  role: Role
  responsibility: string          // e.g. "Insulin and glucose targets"
  can_edit_targets: boolean
}

type Targets = {
  fasting_low: number             // mg/dL
  fasting_high: number
  after_meal_high: number         // evening / after-meal limit
  hypo: number                    // under this, the low-sugar rule fires
  set_by: Clinician
  updated_at: string              // ISO datetime
}

type TargetChange = { at: string; by: Clinician; field: keyof Targets; old: number; new: number; reason: string }

type Med = { id: string; name: string; dose: string; time: string; injection: boolean; prescribed_by: string }  // clinician id
type TaperStep = { start: string; end: string; dose_mg: number; current: boolean }  // ISO dates

type Review = 'review' | 'watch' | 'stable'
type PatientListItem = {
  id: string; name: string; initials: string; age: number; conditions: string
  review: Review; review_reason: string; next_visit: string
  last_evening_glucose: number | null; adherence_pct: number   // taken / (taken + missed), last 7 days; doses not yet due are left out
  my_role: Role; open_alerts: number
}
type PatientDetail = PatientListItem & {
  targets: Targets
  care_team: CareTeamMember[]
  meds: Med[]
  taper: TaperStep[]                // empty if none
  taper_med: Med | null             // the steroid being tapered (name, prescriber); null without a taper
  bp: { value: string; when: string } | null
}

type EventKind = 'dose' | 'injection' | 'reading' | 'meal' | 'question'
type Source = 'pen_cap' | 'meter' | 'cgm' | 'button' | 'sms' | 'family' | 'photo' | 'voice'
// verified = true only for sensor sources: pen_cap, meter, cgm. Demo: devices post through the same endpoint; a real deployment needs signed device ingestion so a person cannot type a verified value
type Event = {
  id: number; at: string; kind: EventKind; source: Source; verified: boolean
  data:
    | { med_id: string; status: 'taken' | 'missed' }                     // dose
    | { zone: ZoneId; med_id?: string }                                  // injection (the cap sees site and time, not units)
    | { mg_dl: number; context: 'fasting' | 'evening' | 'cgm' }           // reading
    | { carbs_g: number; sodium_mg: number; kcal: number; portion: 'small' | 'normal' | 'large' }  // meal
    | { text: string; answered_with: string }                             // question
}
type ZoneId = 'armR' | 'armL' | 'bellyR' | 'bellyL' | 'thighR' | 'thighL'

type Audience = 'patient' | 'family' | 'clinician'
type Alert = {
  id: number; at: string; level: 'high' | 'mid' | 'info'
  rule: string                      // "low_reading", "cgm_falling", "zone_overuse", "taper_insulin_review", "dose_missed"
  title: string; text: string
  audience: Audience[]
  for_clinicians: string[]          // clinician ids this alert is addressed to (empty = whole care team)
  acknowledged_by: Clinician | null
  addressed_to_me: boolean          // for the caller: named in for_clinicians, or for_clinicians is empty
  sent_to: string[]                 // clinician names; empty = whole care team
}

type Note = { id: number; at: string; author: Clinician; kind: 'note' | 'handoff'; to: Clinician | null; text: string }

type SummaryItem = { text: string; source: string }
type Glucose = { fasting: number[]; evening: number[]; cgm: number[] | null }   // 14 days oldest first; cgm = last 3 h every 5 min
type SiteCounts = Record<ZoneId, number>                                         // last 14 days
type DoseGrid = { days: string[]; rows: { med: Med; cells: ('pen' | 'self' | 'family' | 'missed' | 'due')[] }[] }  // 7 days
```

## Endpoints

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/health` | | `{ status: "ok", today: "2026-12-09" }` |
| GET | `/clinicians` | | `Clinician[]` |
| GET | `/patients` | | `PatientListItem[]` (only the caller's care teams) |
| GET | `/patients/{id}` | | `PatientDetail` |
| GET | `/patients/{id}/glucose` | | `Glucose` |
| GET | `/patients/{id}/doses` | | `DoseGrid` |
| GET | `/patients/{id}/sites` | | `SiteCounts` |
| GET | `/patients/{id}/events?kind=&days=14` | | `Event[]` newest first |
| POST | `/patients/{id}/events` | `{ kind, source, at?, data }` | `{ event: Event, alerts: Alert[] }` (alerts the rules raised) |
| GET | `/patients/{id}/alerts` | | `Alert[]` newest first: every alert with `clinician` in its audience, for the whole team. Family-only alerts never appear |
| POST | `/alerts/{id}/ack` | | `Alert`. Any care-team member may acknowledge; a second ack keeps the first name |
| GET | `/patients/{id}/summary` | | `SummaryItem[]` (rules-based, each line names its source) |
| GET | `/patients/{id}/notes` | | `Note[]` newest first, shared by the whole care team |
| POST | `/patients/{id}/notes` | `{ kind, text, to? }` | `Note` |
| PUT | `/patients/{id}/targets` | `{ fasting_low, fasting_high, after_meal_high, hypo, reason }` with hypo ≤ fasting_low < fasting_high ≤ after_meal_high | `Targets`; `403` unless `can_edit_targets`; one history row per changed field |
| GET | `/patients/{id}/targets/history` | | `TargetChange[]` newest first |
| GET | `/emergency-card/{token}` | | patient-approved card; the patient issues the link, no header needed. Demo token: `demo-fatma-7f3k9q` |

### Phone app (patient and family)

No clinician header: the phones use the patient's app link. Demo link: `demo-fatma-app`.

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/app/{token}/events` | `{ kind, source, at?, data }`; source must not be `cgm` | `{ event, alerts }` |
| GET | `/app/{token}/alerts?audience=family` | | alerts for `family` or `patient`, newest first; `clinician` is refused |

Errors: `{ "detail": string }` with `401` (no clinician), `403` (not in care team or cannot edit), `404`, `422` (validation).

## Rules (backend/app/rules.py)

The rules raise alerts. The AI never does: it only explains, summarises and parses. No rule ever suggests a dose.

| Rule | Fires when | Level | Audience |
|---|---|---|---|
| `low_reading` | a reading (meter or CGM) is under the patient's `hypo`; for CGM, once while one is open | high | patient, family, clinician |
| `cgm_falling` | CGM slope over 15 min ≤ −1 mg/dL/min and projected under `hypo` within 30 min | high | patient, family, clinician |
| `dose_missed` | a dose event with status `missed` | mid | family; also clinician for injected medicines |
| `zone_overuse` | one zone has more than 40 % of the last 14 days' injections (at least 5) | mid | clinician |
| `taper_insulin_review` | the steroid dose stepped down in the last 7 days and the insulin dose did not change | mid | the lead clinician and the taper's prescriber |
