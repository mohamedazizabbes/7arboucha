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
| 2026-12-02 | Targets split per patient: fasting range, evening / after-meal limit, hypo limit, and who set them. Fatma 90–150 fasting (older adult, ADA 2026 Section 13); Salma fasting <95, 1 h <140 (pregnancy) | One band for fasting and evening gave false reassurance |
| 2026-12-02 | Dose source shown everywhere: pen cap = verified, button/SMS = self-reported, family = confirmed by family | Decision on honest labels; the summary states the verified share |
| 2026-12-02 | Every simulated feature carries a "Simulated" tag | Spec: simulated parts must be clearly identified |
| 2026-12-02 | Patient injection map shows a front and a back view; arm sites are on the back of the upper arm | The old front-only map put arm sites in the wrong place and looked like a placeholder |
| 2026-12-02 | Meal photo result is an estimate the patient confirms (portion Less/Normal/More) before it is saved | A photo cannot measure; the patient stays in control |
| 2026-12-02 | CGM trend rule: slope over 15 min, straight-line projection to the hypo limit, alert if under it within 30 min | Rules engine, not AI; trend alerts only with CGM |
| 2026-12-02 | Pitch leads with "the pen cap records the injection site", not with the 3D map | Originality check: Drop (iOS) already has a 3D body map; NovoPen 6, InPen and Insulclock log dose and time but not site |
| 2026-12-03 | Welcome page from the ui-alternative branch added in the green theme, opening the patient phone; a "Welcome" button in the view switcher returns to it. Unslop removed the "Care AI is ready" badge and dot, emoji, the "Calm & Gentle Guidance" slogan, gradient text, coloured glows and the floating animation | The badge always showed "ready" and the Ask answers are scripted, so it overclaimed; the pastel blue failed text contrast (4.3:1) where the green passes |
| 2026-12-03 | Mascot and logo mark: an original two-tone capsule (forest and mint halves) with a face. On the welcome page it floats, blinks and its pupils follow the pointer; a still 28 px version is the logo in the view switcher. Still under prefers-reduced-motion. The two feature pills were removed | A pill fits polymedication; the motion is a deliberate exception to the no-decorative-motion rule, on the welcome page only. The pills only listed features and did nothing |
| 2026-12-03 | App name: **Harboucha** (حربوشة, Darija for a pill). Used in the welcome heading, the logo in the view switcher, the browser tab title and the favicon (pill on a green square) | Local and easy to remember, matches the pill mascot and the repo name `7arboucha`. Trademark availability in Tunisia not yet checked |
| 2026-12-03 | Welcome page asks "Who are you?" with three equal buttons (Patient, Family, Doctor) that open that view; "Let's start" removed. The family role is called "Family", not "Guardian" | Each person lands on their own view. A guardian is a court-appointed legal role in Tunisia; a daughter caring for her mother is family, with only the access the patient grants (research report, care team section). Demo only: a real app would decide the role from sign-in, not a button |
| 2026-12-03 | Glucose rules on ui-design (`frontend/src/rules/glucose.ts`, rules not AI, no dose): reading alerts for low (under the doctor's hypo limit), very low (under 54, ADA level 2: "call her now", SAMU 190 if confused), high (over the after-meal limit) and very high (over `veryHigh`, 250 for Fatma). Risk alerts before any low or high: insulin taken and she answers "No" to "Did you eat dinner?" (hypo, family call), small dinner after insulin (hypo), morning metformin missed (hyper). "Sugar checks today" plans when to measure: fasting 07:30, before dinner on prednisone, 15 min after a low, 2 h after a very high or a large dinner, before bed after insulin with little or no dinner. She types her meter reading; it fills the next check and runs the rules. Doctor summary lists every risk and "checks done of planned" | Answers "does the app predict hypo and hyper": yes, as rules-based risk warnings from logged events; true prediction needs CGM. Fatma has no CGM, so planned checks matter most. Demo dates moved to Wednesday 9 Dec on this branch too |
| 2026-12-03 | Food and salt vision research (`reports/Food and salt vision for diabetes.md`): salt cannot be measured from a photo (one study, 25 patients, still inaccurate); show salt from the recipe as a traffic light changed by "added salt or harissa?"; carbs as a range; Qwen2.5-VL-7B or Qwen3-VL-8B (Apache-2.0); avoid Ultralytics YOLO (AGPL) | Honest design for a diabetic and hypertensive patient; traffic-light thresholds need a clinician's sign-off |
| 2026-12-03 | English, French and Arabic switch on ui-design (`frontend/src/i18n.tsx`): on the welcome page and above the patient phone; Arabic turns the phone right to left; choice kept in the browser. Translated: welcome, view switcher, the whole patient phone (alerts, sugar checks, medicines, insulin, meal, ask). Family and doctor views stay English (`EnglishOnly`). Risks carry a `code` so the phone translates them. Patient copy "We told your daughter" became "Your daughter can see this" | User asked for Arabic and French. Patients need it most; Tunisian doctors work in French, so the doctor view is the next one to translate. Arabic is simple Modern Standard Arabic, not Darija, and needs a native reviewer |
| 2026-12-03 | Mood check-in when the patient app opens (ui-design): the logo pill in 3D (`components/TalkingPill.tsx`, react-three-fiber, lazy-loaded, 2D mascot as fallback) floats, blinks, follows the pointer and moves its mouth while it speaks. It asks "How are you feeling today?" (Good, Okay, Tired, Down); Tired or Down asks what weighs most (sugar, injections, feeling alone, something else); feeling alone offers a call from her daughter. The browser's own voice reads the line (English and French here; no Arabic voice on this Windows, so the mouth moves silently). Rules in `rules/mood.ts`: answers go to the doctor only ("Tired or down on 5 of the last 7 check-ins, most often about the injections (3). Worth asking about at the visit."); the family sees only a call request she chose to send. "Not now" skips it | User asked for a talking 3D pill that checks mental health when the app opens and collects insights. Not a diagnosis or a screening tool; a validated screen (PHQ-2, diabetes distress) is the clinician's call. Mascot motion exception (U20) now covers the check-in too. Tunisian Darija speech needs its own voice model later |
| 2026-12-03 | Tunisian speech to text in the patient "Ask" tab: [linagora/linto-asr-ar-tn-0.1](https://huggingface.co/linagora/linto-asr-ar-tn-0.1) (Kaldi TDNN for Vosk, Apache-2.0) runs locally in `asr/server.py` (Python, port 8001, `/asr` through the Vite proxy). The phone records, converts to 16 kHz mono WAV in the browser (`src/speech.ts`), and shows "I heard: ..." for her to confirm before anything is asked. Output is Arabic script with French words in Latin script. Model (542 MB) is not in git: see `asr/README.md`. Tested: the model's sample (15 s) transcribed in 2.3 s on CPU, same text through the browser pipeline | User asked to add this model for the patient. Reported WER is 16 to 38% depending on the test set, so confirmation is required. Answers are read aloud with the browser voice (no Arabic voice on this Windows); a Tunisian TTS is still open |
| 2026-12-03 | Doctor scans the paper record (fiche), simulated: OCR reads 14 fields with confidence and position (`rules/record.ts`, planned model Qwen2.5-VL-7B, the same as the meal photo); fields map to ICD-10 or ATC codes so they show in English, French or Arabic. The doctor must check every field under 85% (4 of 14 here, 3 of them handwritten), can correct the text or leave a field out, then "Add to her record". Confirmed fields become a graph (patient in the middle, one node per fact with its source) that downloads as an Obsidian vault (one Markdown note per node, [[links]], YAML with code, source, confirmed_by) | User asked for OCR of every patient's fiche mapped into Obsidian or a graph. Human check before anything reaches the patient |
| 2026-12-03 | "Ask" answers only from the record the doctor confirmed (`answer()` in `rules/record.ts`): allergies, medicines, insulin, metformin, prednisone, next visit, targets, what to do if low, conditions, blood group, in the app's language, with "From your record, checked by Dr. Trabelsi". Keyword rules in English, French, Arabic and Tunisian Darija (Arabic script and some Arabizi), not an LLM. A dose change question gets the plan and no dose. Anything not in the record, unchecked, or asked before the scan goes to the doctor's question list with a note. Replaces the scripted voice demo | User asked that every patient gets answers from their own record. A small LLM restricted to the graph can replace the keyword rules later; the no-dose rule stays outside the model |
| 2026-12-03 | Personal answers: every Ask answer starts with her name and adds one line about her day (tonight's injection time and zone or the zone due, her latest reading, doses taken today, days until the visit); the mood pill remembers yesterday ("Yesterday you did not feel well, because of the injections"), says it is glad when she feels better, and its thanks points to the tab that helps (Insulin or Today). Unit tests added with Vitest (`npm test` in `frontend`): 29 tests on glucose rules, mood insight, intents in four languages, no-dose answers, unchecked fields, the doctor's corrections, personalisation and the Obsidian links | User asked for every response to be customised and for tests. Personal lines come from logged facts only, never new medical advice |
| 2026-12-04 | Risk model for the doctor: logistic regression gives the chance of a low tonight (under 70, 21:00 to 07:00) and of a high in the next 12 hours (over 250), from what the app logs (lowest, highest and fasting sugar, a daytime low, insulin, no or small dinner, missed metformin, prednisone dose). Shown on the doctor dashboard as "Next 12 hours" with its top 3 reasons; a red model score with no rule alert adds a doctor alert. Weights in `frontend/src/rules/risk-model.json` are set by hand and labelled "Model not trained yet" until `predict/train.py` is run on ShanghaiT2DM (trainer tested on synthetic patients) | User asked for an ML model that alerts the doctor before a low or high. Research: no published model uses fingersticks only; Liu 2026 (AUROC 0.874 external) is the closest. The rules stay the floor: the model can raise a tier, never lower one |
| 2026-12-04 | No AI agents to supervise the AI. A plain-code safety supervisor instead (`frontend/src/lib/supervisor.ts`): health check per part (speech, voice, record, answers, risk model) with the fallback it uses, a circuit breaker that switches the microphone off after 3 failed transcriptions, an answer guard that blocks any number with a unit not in the checked record, a check on the model file that hides the model if a weight is broken, and an incident log. Doctor sees it as "AI checks" | User asked whether to add agents to manage the AI. Research: multi-agent systems fail in 41 to 87% of runs and verification is a common failure; Anthropic and OpenAI guides say start deterministic. Fixed rules cannot fail the way the parts they watch can |
| 2026-12-04 | Voice: the app picks a Tunisian Arabic (ar-TN) voice first when the device has one, then any Arabic voice, else shows text only. No open Tunisian voice is both good and free for commercial use; Azure ar-TN (cloud) or silma-tts-derja (local, non-commercial) are the options in the report | User asked for a Tunisian voice. Sending patient text to a cloud voice needs INPDP approval (law 2004-63, art. 52), so no cloud voice is wired in |
| 2026-12-04 | Doctor dashboard fixes: an Alerts card (glucose rules, risk model, call requests) now shows on the doctor screen, not only the family app; Fatma's status pill shows her top live alert; the pre-visit summary includes the risk model's line when it is not green; "Next visit" uses today's clinic or video appointment; greeting matches the 21:30 demo clock; the week arrows that did nothing are removed; question list keys no longer break on a repeated question | Dashboard review: the model's doctor alerts never reached the doctor, and dates contradicted each other (Hédi had a clinic visit today but "Mon 14 Dec") |
| 2026-12-04 | Real OCR for the paper record: `ocr/server.py` (port 8002, Vite proxy `/ocr`) reads a photo with Qwen3-VL-4B through Ollama on this computer, or a free OpenRouter vision model (cloud, only with a key in `ocr/.env`, synthetic fiches only). JSON schema output, temperature 0; confidence per field is the lowest token probability of its value; every value is checked (known medicine names, dose ranges and units, real dates, blood group, mg/dL targets). Any failed check, every medicine and every Arabic-script field wait for the doctor. The doctor photographs the fiche, sees the photo with the boxes the model drew, corrects or leaves out fields, or uses the sample scan. `ocr/make_sample.py` draws a synthetic fiche photo for tests and the demo. The AI checks card shows whether the OCR is ready | User asked to replace the simulated OCR with the best free OCR. Research: Qwen3-VL-4B (Apache-2.0) fits the 6 GB GPU; no free model reads Arabic handwriting reliably, so the doctor checks it. Local by default because a fiche sent abroad needs INPDP approval (law 2004-63, art. 52) |
| 2026-12-04 | OCR model is `qwen3-vl:4b-instruct` (`ollama pull qwen3-vl:4b-instruct`), photos shrunk to 1024 px, context 4096 so it runs fully on the 6 GB GPU. Tested on the synthetic fiche: 14 of 14 fields returned, 13 exact, 12 s warm and 30 s cold; the handwritten "Prednisone" came back as "Prednison" at 50% and failed the medicine-name check, so it waited for the doctor. Boxes land on the right lines. Browser test: photo, boxes, doctor fixes and confirms, patient answers use the scanned values. An empty model answer or a timeout now gives its own message | The plain `qwen3-vl:4b` tag is the thinking model: it ignored `think: false` and used the whole context thinking, so no JSON came back. At 8k context the model split across CPU and GPU and took over 4 minutes |
| 2026-12-04 | Risk model trained on ShanghaiT2DM (Figshare 10.6084/m9.figshare.c.6310860, `diabetes_datasets.zip`, 3.7 MB, MD5 checked, kept out of git in `predict/data/`): 100 people with type 2 diabetes, 1,077 nights. AUC on unseen patients (5-fold, grouped by person): low tonight 0.77 (108 events), high in the next 12 h 0.83 (183 events). Learned: lowest, highest and fasting reading, a daytime low, the 3-evening mean. Kept as clinical weights: insulin without dinner, insulin tonight, prednisone, missed metformin, meal size. Trainer fixes: type 1 files left out, one person's repeat visits stay in one fold. The risk card shows the AUC and the training data | User asked to train it. Fitted on this data, insulin without dinner came out near 0 and insulin tonight slightly protective, the opposite of the known mechanism: the data is mostly hospital stays with served meals (2% of nights skip dinner). Not trained from scratch on a big model because no published model predicts tonight's low from fingersticks; a logistic regression trains in seconds and explains itself. Not yet checked on Tunisian patients |

## Features vs the original idea

Updated with every change. Status: **Built** (works in the demo), **Simulated** (works with fake data, labelled as such), **Planned**.

| Original idea item | What exists now | Status |
|---|---|---|
| Unified patient & care-circle dashboard | Patient, family and doctor views on one shared store | Built |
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
| Clinician-set thresholds, incl. pregnancy | Per patient: fasting range, evening limit, hypo limit, set-by name. Salma uses pregnancy targets set by her obstetrician | Built (data), editor planned |
| Clinician-ready summary | Doctor "Pre-visit summary", each line cites its source log, marked "Drafted by AI. Check before use." | Built (rules-based draft) |
| Family portal | "Mum's care": alerts, "I saw her take them", call | Built |
| Emergency card | Family app: patient-approved card (conditions, allergies, insulin and steroid warnings, medicines, contacts), Call SAMU 190 | Built (fictional data) |
| Multi-doctor portal | Doctor view for one clinician | Planned |
| Hypertension (comorbidity) | Listed in Fatma's conditions with her latest blood pressure | Built (data) |
| Steroid taper awareness | Patient "Prednisone this week" card (dose, step N of 4, next change); doctor taper table and shaded 20 mg days | Built |

Originality claims we can defend (from the 2026-12-02 check; say "we found no commercial device that…", never "first ever"):
1. The pen cap links each injection to a body site. Existing smart pens log dose and time only.
2. Every event is labelled verified or self-reported, and the doctor sees the label.
3. Tunisian Darija voice with a confirmation step, for elderly users.
4. Glucose explained against the steroid taper schedule.

Ideas from the originality review: verified share in the summary is built. Not started: doctor records a palpation result (lipohypertrophy yes/no) on an overused zone.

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
