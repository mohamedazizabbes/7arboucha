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
| 2026-12-02 | 3D rotatable injection heatmap in the doctor view; patient phone keeps the simple 2D map. Body built from primitives, no external 3D model | Doctors can check back-of-arm sites; elderly patients need one tap, not a 3D control. No model licence to clear |

## Simulated in the demo

All patient data is fictional. Simulated: CGM stream (Simglucose), voice transcripts, SMS, pen-cap events, meal vision, HRV stress.

## Status

- [x] System design map
- [x] Frontend (`frontend/`): React + Vite + TypeScript + Tailwind. Patient, family and doctor views share one in-memory store
- [x] 3D injection body map (three.js): doctor view, drag to rotate, click a zone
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
