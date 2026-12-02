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
| 2026-12-02 | Elderly-first: one big button, Darija voice with "Did you mean…?" confirmation, SMS for feature phones | Darija ASR (LinTO) has ~16–22% word error rate |
| 2026-12-02 | Emergency services get a patient-approved emergency card, not full record access | Confidentiality, Law 2004-63 |
| 2026-12-02 | Diabetes is the main condition; hypertension shown as a comorbidity | Track 02 does not name hypertension |
| 2026-12-02 | Demo patient: Fatma, 68, type 2 diabetes on insulin + metformin + prednisone taper | Covers polymedication, rotation and taper in one story |
| 2026-12-02 | 3D rotatable injection heatmap in the doctor view; patient phone keeps the simple 2D map. Body generated in code (signed distance field + marching cubes), no downloaded model | Doctors can check back-of-arm sites; elderly patients need one tap, not a 3D control. No model licence to clear |
| 2026-12-02 | Patient phone split into three tabs (Today, Insulin, Ask) at real phone size | One task per screen for an elderly user; no long scrolling |
| 2026-12-02 | Pitch leads with "the pen cap records the injection site", not with the 3D map | Originality check: Drop (iOS) already has a 3D body map; NovoPen 6, InPen and Insulclock log dose and time but not site |

## Features vs the original idea

Updated with every change. Status: **Built** (works in the demo), **Simulated** (works with fake data, labelled as such), **Planned**.

| Original idea item | What exists now | Status |
|---|---|---|
| Unified patient & care-circle dashboard | Patient, family and doctor views on one shared store | Built |
| Polymedication schedules and reminders | Patient "Today" tab: big "I took it", remind in 15 min, "I can't take it"; doctor 7-day dose grid | Built |
| Visual injection-site rotation map | Patient "Insulin" tab: 2D map with next zone and repeat warning. Doctor: 3D heatmap on a generated body, Surface and Points views, click a zone | Built |
| Technique guide (how and where to inject) | Not yet | Planned |
| Smart pen cap (only hardware) | Cap on/off and site events | Simulated (button); ESP32 firmware planned |
| Verified vs self-reported events | Family confirmation shown separately in the dose grid | Partly built |
| Meal analyzer (carbs, sodium, then calories) | Not yet | Planned, simulated |
| Lifestyle (steps, HR, calories) and stress from HRV | Not yet | Planned, simulated |
| Symptom logging | Not yet | Planned |
| AI health companion, Darija voice | "Ask" tab: Darija transcript, "Did you mean…?" confirmation, refuses dose changes and points to the care plan | Simulated (scripted transcripts) |
| Glycemic trend alerts (CGM only) | Threshold alerts to family; doctor chart with target band and taper week | Partly built; CGM trend engine planned |
| Clinician-set thresholds, incl. pregnancy | Per-patient target (Salma 63–140 set by obstetrician) | Built (data), editor planned |
| Clinician-ready summary | Doctor "Pre-visit summary", each line cites its source log, marked "Drafted by AI. Check before use." | Built (rules-based draft) |
| Family portal | "Mum's care": alerts, "I saw her take them", call | Built |
| Multi-doctor portal, emergency card | Doctor view for one clinician; emergency card not yet | Planned |
| Steroid taper awareness | Taper table and shaded taper week on the glucose chart | Built |

Originality claims we can defend (from the 2026-12-02 check; say "we found no commercial device that…", never "first ever"):
1. The pen cap links each injection to a body site. Existing smart pens log dose and time only.
2. Every event is labelled verified or self-reported, and the doctor sees the label.
3. Tunisian Darija voice with a confirmation step, for elderly users.
4. Glucose explained against the steroid taper schedule.

Ideas from the originality review, not started: doctor records a palpation result (lipohypertrophy yes/no) on an overused zone; show the share of verified events per medicine in the summary.

## Simulated in the demo

All patient data is fictional. Simulated: CGM stream (Simglucose), voice transcripts, SMS, pen-cap events, meal vision, HRV stress.

## Status

- [x] System design map
- [x] Frontend (`frontend/`): React + Vite + TypeScript + Tailwind. Patient, family and doctor views share one in-memory store
- [x] 3D injection body map (three.js): doctor view, generated smooth body, Surface and Points views, click a zone
- [x] Annex A draft (`docs/annex-a.md`): fill team name, verify flagged sources before submitting
- [ ] Backend: FastAPI, event store, rules engine
- [ ] Darija ASR (LinTO via Vosk) + intent parser
- [ ] Pen cap firmware (ESP32, BLE)
- [ ] Meal analyzer, HRV stress (planned as simulated)

## Run

```
cd frontend
npm install
npm run dev
```
