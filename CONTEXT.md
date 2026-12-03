# Project context

Source of truth for this project. Update this file and commit it whenever a decision changes, so work stays tied to the original idea.

Hack'N'Heal 2026 medical AI hackathon (Tunisia), **Track 02: Systemic Diseases & Diabetes**, area B (treatment understanding, injection-site rotation, polymedication, steroid tapers).

## Original idea (as submitted, kept verbatim)

**Value proposition**

- Clear, Actionable Daily Guidance: One unified dashboard showing medication schedules, visual injection-site maps, and meal/lifestyle feedback.
- Proactive Safety Net: Early warnings for impending hypoglycemia/hyperglycemia and immediate family/clinician escalation rules.
- Seamless Care Coordination: Structured, clinician-ready health summaries that connect patients, family members, and multiple specialists safely.

**User profile · Pain**

- Regimen & Injection Complexity: Forgetting polymedication doses and repeating insulin injection sites due to lack of visual rotation guidance.
- Contextual Blind Spots: Inability to see how meal composition (carbs/sodium), physical activity (steps/HR/calories), and stress (cortisol) jointly drive glucose and blood pressure swings.
- Isolated Care & Delayed Alerts: Lack of automated threshold alerts for caregivers and poor data sharing between specialists (critical in high-risk cases like pregnancy, smokers, people with kidney disease...).

**Value card · Products and services**

- Unified Patient & Care-Circle Dashboard: Central mobile/web prototype integrating lifestyle metrics (steps, heart rate, calories burned), stress/cortisol tracking (estimated from heart rate variability or self-reported), symptom logging, and polymedication schedules.
- Smart Medication & Insulin Guide: Polymedication reminders paired with an interactive injection-site rotation map and technique guide (how and where to inject).
- Computer Vision Meal Analyzer: Photo-based meal logging estimating calories, carbohydrates, and sodium relevance for Diabetes + hypertension.
- AI Health Companion & Glycemic Trend Engine: Explainable AI chatbot for regimen Q&A plus short-term hypoglycemia/hyperglycemia risk alerts (non-diagnostic decision support) depending on continuous glucose monitoring. For high risk patients such as pregnant patients, glucose targets in pregnancy are stricter than usual, so the app shouldn't apply generic thresholds: all thresholds and alerts are set by the treating clinician for each patient.
- Role-Based Caregiver & Multi-Doctor Portal: Dedicated views for family members, for family doctors and emergency services, featuring priority clinical flags.

## Decisions since the original idea

| Date | Decision | Why |
|---|---|---|
| 2026-12-02 | Stress is "estimated from heart rate variability or self-reported", never shown as a cortisol measurement | No consumer device measures cortisol |
| 2026-12-02 | Meal analyzer leads with carbs and sodium; calories are secondary | Spec: calorie estimation alone is insufficient (ADA 2026) |
| 2026-12-02 | Glucose trend alerts only with CGM data; finger-prick users get threshold alerts | Too few readings to predict from |
| 2026-12-02 | Rules engine raises alerts; AI only explains, summarises and parses. It never doses or decides urgency | Spec forbids autonomous diagnosis, triage, prescribing |
| 2026-12-02 | One hardware subsystem only: smart insulin pen cap (ESP32 + hall sensor) linked to the body-map site | No commercial device logs injection site; pillbox and video check dropped |
| 2026-12-02 | Pills confirmed by big button, SMS reply or family. Every event labelled verified or self-reported | No method proves ingestion 100%; be honest about it |
| 2026-12-02 | Elderly-first: one big button, Darija voice with "Did you mean…?" confirmation, SMS for feature phones | Darija ASR is error-prone: the LinTO model card reports 37.5% word error rate on its YouTube test set (huggingface.co/linagora/linto-asr-ar-tn-0.1), so every transcript is confirmed before it counts |
| 2026-12-02 | Emergency services get a patient-approved emergency card, not full record access | Confidentiality, Law 2004-63 |
| 2026-12-02 | Diabetes is the main condition; hypertension shown as a comorbidity | Track 02 does not name hypertension |
| 2026-12-02 | Demo patient: Fatma, 68, type 2 diabetes on insulin + metformin + prednisone taper | Covers polymedication, rotation and taper in one story |
| 2026-12-02 | 3D rotatable injection heatmap in the doctor view; patient phone keeps the simple 2D map. Body generated in code (signed distance field + marching cubes), no downloaded model | Doctors can check back-of-arm sites; elderly patients need one tap, not a 3D control. No model licence to clear |
| 2026-12-02 | Patient phone split into three tabs (Today, Insulin, Ask) at real phone size | One task per screen for an elderly user; no long scrolling |
| 2026-12-02 | Targets split per patient: fasting range, evening / after-meal limit, hypo limit, and who set them. Fatma 90–150 fasting (older adult, ADA 2026 Section 13); Salma fasting <95, 1 h <140 (pregnancy) | One band for fasting and evening gave false reassurance |
| 2026-12-02 | Dose source shown everywhere: pen cap = verified, button/SMS = self-reported, family = confirmed by family | Decision on honest labels; the summary states the verified share |
| 2026-12-02 | Every simulated feature carries a "Simulated" tag | Spec: simulated parts must be clearly identified |
| 2026-12-02 | Patient injection map shows a front and a back view; arm sites are on the back of the upper arm | The old front-only map put arm sites in the wrong place and looked like a placeholder |
| 2026-12-02 | Meal photo result is an estimate the patient confirms (portion Less/Normal/More) before it is saved | A photo cannot measure; the patient stays in control |
| 2026-12-02 | CGM trend rule: slope over 15 min, straight-line projection to the hypo limit, alert if under it within 30 min | Rules engine, not AI; trend alerts only with CGM |
| 2026-12-02 | Backend: FastAPI + SQLite, append-only event log, rules in pure functions (`backend/app/rules.py`), fixed demo clock Wed 9 Dec 2026 20:30 | One source of truth for all three views; rules testable without a database |
| 2026-12-02 | Multi-doctor care teams: each patient has a lead and members; only the clinician who owns the targets can change them, with a reason, and every change is logged | Several specialists treat Fatma (endocrinologist, rheumatologist, family doctor); targets need one owner |
| 2026-12-02 | New rule `taper_insulin_review`: steroid stepped down in the last 7 days and insulin unchanged, sent to the lead and the steroid prescriber. It asks for a review and names no dose | Glucose falls as prednisone falls; unchanged insulin can cause lows (JBDS guidance). The originality search found no taper-linked alert |
| 2026-12-02 | Emergency card served only through a link the patient issues (`/emergency-card/{token}`), never by patient id. Missed insulin also alerts the care team. CGM lows raise the low-sugar alert. Pen cap logs site and time, not units | Corrector auto-eval: guessable id leaked the card; a hall sensor cannot measure units |
| 2026-12-02 | Patient and family phones log to the backend with the patient's app link (`/app/{token}`); the family alert feed comes from the rules engine. CGM cannot post from a phone. Fatma's day is not pre-seeded, so every dose shown today was logged live. Copy says who can see an alert, never that someone was told | One record for all three views; the doctor sees what the patient just did |
| 2026-12-02 | Final UI-backend check: family emergency card read from the backend link (mock card only offline); the seeded noon question removed so the summary shows the question Fatma asks live | Self-evaluation found the summary quoting a question she never asked in the demo |
| 2026-12-02 | Pill confirmation for basic phones: outbound SMS reminder, answer by a voice call with keypad (press 1 taken, 2 not taken), recorded in Darija. Two-way SMS via an operator short code is the later option | Twilio and D7 list two-way SMS as unsupported in Tunisia; a keypad call works on every phone and needs no reading |
| 2026-12-02 | Known demo limits: devices post through the same endpoint as people (real deployment needs signed device ingestion); alerts are raised, not yet delivered by SMS or push; only target edits and acknowledgements are logged, not reads; lifestyle and HRV card shows only in the offline mock dashboard; the patient phone uses the targets from mock.ts, so a target edit in the portal does not reach it yet | Said plainly so the pitch does not overclaim |
| 2026-12-02 | Demo date is Wednesday 9 Dec 2026 (earlier copy said Tuesday) | Calendar fact |
| 2026-12-02 | Pitch leads with "the pen cap records the injection site", not with the 3D map | Originality check: Drop (iOS) already has a 3D body map; NovoPen 6, InPen and Insulclock log dose and time but not site |
| 2026-12-03 | Voice "Ask" is voice in, voice out: the app asks first, speech to text, 6 intents plus "unknown", read-back for anything that changes the record, replies are pre-recorded female Darija clips with an icon. No language model writes replies | NADI 2026: ASR + TF-IDF intent won the blind test (76%); zero-shot audio LLMs 29–53%; open Tunisian TTS loses 34–45% of words. Report: reports/Tunisian voice care app research.md |
| 2026-12-03 | Doctor summary stays rules-first. A later "Patient's own words" panel holds only verbatim, source-linked quotes the patient previewed; anything without a quote is dropped, plus a "could not confirm" list | LLM summaries omit (~3.5%) more than they invent (~1.5%), and omissions are hard to spot (Asgari 2025); Darija ASR errors add to it |
| 2026-12-03 | Meal: an open vision model (Qwen2.5-VL-7B, Apache-2.0) only names the dish from ~12 Tunisian dishes; patient confirms dish and portion; nutrients come from the Tunisian food composition table; one salt question. Not for insulin dosing | No open model knows Tunisian dishes; salt is not visible in a photo; best app (SNAQ) is off ~13 g carbs |
| 2026-12-03 | 3D body: the red points are mesh vertices, they detect nothing. Site precision is zone level from the patient's tap; the cap gives time only. No ML model needed. Replace the generated body with a CC0 MakeHuman/MPFB2 older-woman glTF (not SMPL, Mixamo or Z-Anatomy) | Licences; FIT guidance is about 1 cm (one finger width) from the last site |
| 2026-12-03 | Care team: a clinic or the patient invites a doctor, only the patient accepts. The daughter gets a caregiver role the patient grants (view, alerts, log; no plan edits). Doctors checked by hand against their CNOM number. Sell first to private clinics (admin console, roles, audit log, FHIR export, hosting in Tunisia). Surgery: pre-op checklist, clinician-typed holds, time-limited surgeon/anaesthetist slot, handback; the app never doses | Tidepool and MyChart patterns; Law 2004-63 Art. 52 needs INPDP approval for data abroad |

## Features vs the original idea

Updated with every change. Status: **Built** (works in the demo), **Simulated** (works with fake data, labelled as such), **Planned**.

| Original idea item | What exists now | Status |
|---|---|---|
| Unified patient & care-circle dashboard | Patient and family phones log to the backend; the doctor portal shows the same events and alerts (works offline on the in-browser store) | Built |
| Polymedication schedules and reminders | Patient "Today" tab: big "I took it", remind in 15 min, "I can't take it"; doctor 7-day dose grid | Built |
| Visual injection-site rotation map | Patient "Insulin" tab: front and back body views (arm sites on the back), next zone, repeat warning. Doctor: 3D heatmap on a generated body, Surface and Points views, click a zone | Built |
| Technique guide (how and where to inject) | Insulin tab: 5 steps from FITTER (zone, finger width, no lumps, count to 10, new needle) | Built |
| Smart pen cap (only hardware) | Cap on/off and site events | Simulated (button); ESP32 firmware planned |
| Verified vs self-reported events | Doctor dose grid: P = pen cap (verified), ✓ = self-reported, F = family. Summary gives the counts | Built |
| Meal analyzer (carbs, sodium, then calories) | Patient "Meal" tab: photo, portion confirm, carbs and sodium first (share of the WHO 2000 mg limit), calories last; doctor summary lists the meal | Simulated |
| Lifestyle (steps, HR, calories) and stress from HRV | Doctor card: steps per day, resting heart rate, high-stress days estimated from HRV | Simulated |
| Symptom logging | Not yet | Planned |
| AI health companion, Darija voice | "Ask" tab: Darija transcript, "Did you mean…?" confirmation, refuses dose changes and points to the care plan | Simulated (scripted transcripts) |
| Glycemic trend alerts (CGM only) | Doctor CGM card for Salma: 3-hour trace, trend arrow, "falling fast" alert with minutes to her hypo limit. Rules engine: a reading under the clinician's hypo limit alerts patient (with her doctor's low-sugar plan), family and doctor. Chart shows fasting band and evening limit | Built (CGM data and readings simulated) |
| Clinician-set thresholds, incl. pregnancy | Per patient: fasting range, evening limit, hypo limit, set-by name. Salma uses pregnancy targets set by her obstetrician. Portal: the target owner edits with a reason, change history shown | Built |
| Clinician-ready summary | Doctor "Pre-visit summary", each line cites its source log; the portal version comes from the backend rules | Built (rules-based) |
| Family portal | "Mum's care": alerts, "I saw her take them", call | Built |
| Emergency card | Family app: patient-approved card (conditions, allergies, insulin and steroid warnings, medicines, contacts), Call SAMU 190 | Built (fictional data) |
| Multi-doctor portal | "Signed in as" switcher for 4 clinicians, patients filtered by care team, role per patient, alerts addressed to a clinician with acknowledge, shared notes and handoffs, care team card, taper card with prescriber. Falls back to the mock dashboard when the backend is off | Built |
| Hypertension (comorbidity) | Listed in Fatma's conditions with her latest blood pressure | Built (data) |
| Steroid taper awareness | Patient "Prednisone this week" card (dose, step N of 4, next change); doctor taper table and shaded 20 mg days; backend rule asks the lead and the prescriber to review insulin after a step-down | Built |

Originality claims we can defend (from the 2026-12-02 check; say "we found no commercial device that…", never "first ever"):
1. The pen cap links each injection to a body site. Existing smart pens log dose and time only.
2. Every event is labelled verified or self-reported, and the doctor sees the label.
3. Tunisian Darija voice with a confirmation step, for elderly users.
4. Glucose explained against the steroid taper schedule, and a review alert after each step-down.
5. Target edit rights tied to the specialist who owns them, with a visible change log.

Full search with sources: [docs/originality.md](docs/originality.md). Closest product: myDiabby (France). Avoid "first", "only", "compliant".

Ideas from the originality review: verified share in the summary is built. Not started: doctor records a palpation result (lipohypertrophy yes/no) on an overused zone.

## Gaps against the original idea (checked 2026-12-03)

Still missing from the idea as submitted:
1. **Symptom logging.** Named in the original dashboard; not built anywhere.
2. **High-glucose alert.** The idea says hypo- and hyperglycemia warnings; only lows raise an alert. Evening highs appear in the summary only.
3. **Lifestyle in the portal.** Steps, heart rate and HRV stress show only in the offline mock dashboard; "calories burned" is not shown at all.
4. **Blood pressure swings.** One reading is shown; no trend, no link to sodium.
5. **AI companion.** Scripted answers; no speech recognition or language model is connected.
6. **Meal vision.** Fixed demo result; no vision model.
7. **Other high-risk groups.** Pregnancy is covered; kidney disease and smokers are not represented.

Added beyond the idea (kept because each serves an original pain): pen cap site capture, verified vs self-reported labels, steroid taper review rule, Darija voice, keypad call for basic phones, patient-approved emergency card, 3D injection heatmap (the most decorative of these; keep it secondary in the pitch).

Darija plan (use what exists, train nothing):
- Speech to text: LinTO `linto-asr-ar-tn-0.1` (Apache-2.0; 37.5% WER on its YouTube test set, 16–23% on TARIC and TunSwitch; runs offline via Vosk) or `whisper-small-tunisian-derja-ct2` (Apache-2.0, 250 MB, CPU, ~30% WER self-reported). FarukSTT has no licence, so it is not used. Best independent result: ~14.4% WER (NADI 2026), GPU systems only.
- Test data: LinTO datasets (CC BY 4.0). SLURP-TN is CC BY-NC-ND, research only, with no health intents.
- Speech out: pre-recorded Darija clips. Meta MMS has no Tunisian voice; open Tunisian TTS is not good enough yet.
- Meaning: a fixed list of 6 intents matched on Darija phrases in Arabic script and Arabizi, then "Did you mean…?". No language model decides anything.
- Answers: written in Darija from the care plan. Derja chat models (ESPRIT-Derja-Qwen3-8B-v2, Labess-7B, Apache-2.0) are tuned for fluency, not facts, so they never answer medical questions.

## Simulated in the demo

All patient data is fictional. Simulated: CGM stream (Simglucose), voice transcripts, SMS, pen-cap events, meal vision, HRV stress.

## Status

- [x] System design map
- [x] Frontend (`frontend/`): React + Vite + TypeScript + Tailwind. Patient, family and doctor views share one in-memory store
- [x] 3D injection body map (three.js): doctor view, generated smooth body, Surface and Points views, click a zone
- [x] Annex A draft (`docs/annex-a.md`): fill team name, verify flagged sources before submitting
- [x] Backend (`backend/`): FastAPI, event store, rules engine, care teams, 22 tests. Contract: [docs/api.md](docs/api.md)
- [x] Multi-doctor portal on the backend API
- [x] Research report: Darija voice, doctor summary, meal vision, 3D body, care team and B2B (`reports/`)
- [ ] Darija ASR (LinTO via Vosk) + intent parser + recorded replies
- [ ] CC0 older-woman body model for the 3D map
- [ ] Pen cap firmware (ESP32, BLE)
- [ ] Meal analyzer, HRV stress (planned as simulated)

## Run

```
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

```
cd frontend
npm install
npm run dev
```
