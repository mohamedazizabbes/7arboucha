# Annex B: Project sheet

Due Friday 4 December 2026, 22:00 (Tunisia, UTC+1). All patients in this project are fictional; no identifiable patient data is used.

> Fields in **[brackets]** are for the team to fill before submitting: they are not in the repository.

## 1. Team and project

| Field | |
|---|---|
| Solution name | **Harboucha** (حربوشة, Tunisian Darija for a pill) |
| Team name | **[team name]** |
| Track / areas | Track 02, Systemic Diseases & Diabetes. Area B, care management and treatment understanding |
| Main contact | **[name, email or phone]** |

| Full name | Role | Skill / contribution |
|---|---|---|
| **[name]** | **[role]** | **[contribution]** |
| **[name]** | **[role]** | **[contribution]** |

## 2. Problem and users

| Field | |
|---|---|
| Priority problem | Older Tunisians with type 2 diabetes on insulin plus tablets, often during a prednisone taper, cannot follow and show what they actually did between visits: where they injected, which taper step they are on, what they ate, whether the evening sugar rose. Repeating one injection site causes lipohypertrophy (38% of insulin users, 49% in type 2; Deng 2018), and a morning steroid raises sugar in the afternoon and evening while the fasting reading looks normal (Clore and Thurber 2009). Family and doctors find out late. |
| Target users | Primary: the patient (persona Fatma, 68, Darija speaker, shared smartphone). Stakeholders: her family (a daughter who helps at home) and her doctors (family doctor or endocrinologist). |
| Evidence of need | Published evidence above, FITTER injection guidance (Frid 2016), ADA Standards of Care 2026, the Track 02 situation. We have **not** run interviews with Tunisian patients or clinicians yet: the persona is a composite, stated as such. **[Add any genuine clinician or patient feedback here, with who and when; otherwise keep this sentence.]** |
| Changes since ideation | The chatbot became **answers drawn only from the record the doctor checked** (no free-text generation, no dose ever). The paper record is now **read by a local vision model** and checked by the doctor field by field. Hypo and hyper prediction, first planned for CGM users only, is now a **risk model trained on 100 people** that works from fingersticks, with the fixed rules as a floor. **Tunisian Darija speech to text runs locally**. A **mood check-in** was added. We chose **no AI agents** to supervise the AI: a plain-code safety supervisor instead. The app is **one installable web app** for phone and desktop, in English, French and Arabic. The "guardian" role became **family**, because a guardian is a court-appointed legal role in Tunisia. |

## 3. The solution

**In one sentence.** For an older person with type 2 diabetes on insulin and other medicines, Harboucha turns the doctor's prescribed plan into one simple daily screen in her language, records what she really did (with the injection site), and gives her family and her doctor early, sourced warnings, without ever changing a dose.

**Value proposition.** Today: memory, a paper sheet and a notebook of readings without times. With Harboucha: each event is labelled **verified** (pen cap), **self-reported** or **confirmed by family**; the doctor sees a summary where every line names its source log; answers to the patient come only from her checked record.

### Priority medical functions

| Need / function | Criterion and evidence / test | Status |
|---|---|---|
| Follow the prescribed plan (polymedication, taper step) | Today tab shows each medicine and today's prednisone step from the doctor's plan; doses confirmed by button, family or pen cap. Doctor's 7-day grid shows the source of each dose | Met (demo data) |
| Injection-site rotation (FITTER) | Next zone suggested, repeat warning, 2D front and back map for the patient, 3D heatmap for the doctor; "Left belly 7 of 13 injections" flagged in the summary | Met in software; pen cap **simulated** (button), ESP32 firmware not built |
| Low and high glucose alerts on the clinician's thresholds | Rules on per-patient targets (Fatma fasting 90–150, older adult, ADA 2026 s.13; Salma pregnancy targets, s.15); very low under 54 asks the family to call and shows SAMU 190. Unit tests: `glucose.test.ts` | Met |
| Warning before a low or high | Risk alert when insulin is taken and she answers "No" to "Did you eat dinner?". Trained model: AUC 0.77 for a low tonight, 0.83 for a high in 12 h, on 100 people it never saw (5-fold, grouped by person). Tests: `predict.test.ts`, `predict/test_train.py` | Partial: trained on Chinese hospital data, not checked on Tunisian patients |
| Steroid effect on glucose | Chart shades the 20 mg prednisone days; summary: "Evening glucose above 180 on 12 of 14 days, highest during the 20 mg days" | Met (demo data) |
| Questions answered from her own record, never a dose | Answers only from fields the doctor confirmed; "Can I change my insulin dose?" gets the plan and "only your doctor can change a dose"; unchecked or unknown questions go to the doctor's list. A guard blocks any dose number not in the record. Tests: `record.test.ts`, `supervisor.test.ts` | Met (keyword rules, 4 languages) |
| Paper record into the app | Real OCR on a synthetic fiche: French 13 of 14 fields exact; 25 to 65 s for a new photo on the laptop GPU, 13 s for the same photo again; French and Arabic 10 of 14 exact, character error 12.6%. Every wrong Arabic or medicine value was sent to the doctor. Tests: `ocr/test_server.py` | Partial: synthetic fiches only, no real handwriting tested |
| Darija voice input | Local speech to text, "I heard: ..." confirmation before anything is asked; 15 s sample in 2.3 s on CPU | Partial: reported word error 16 to 38% |
| Clinician-ready summary | Pre-visit summary, each line with its source log, marked "Drafted automatically from the logs. Check before use." | Met (rules, not AI) |
| Family role and emergency card | Family sees alerts she can act on, "I saw her take them", "Call her"; a patient-approved emergency card with SAMU 190 | Met (fictional data) |
| Mood and burden | Daily check-in; Tired or Down 4 of 6 days goes to the doctor as "worth asking about at the visit", not a diagnosis | Met |

## 4. AI integration and medical verification

| Field | |
|---|---|
| AI role and data | (1) **Record OCR**: Qwen3-VL-4B instruct (Apache-2.0) on the laptop through Ollama; photo in, 14 fields with box and confidence out; schema-forced JSON, temperature 0. (2) **Speech to text**: LinTO ar-TN (Apache-2.0) on Vosk; audio in, Arabic-script text out. (3) **Risk model**: logistic regression trained on ShanghaiT2DM (Figshare 10.6084/m9.figshare.c.6310860; 100 people with type 2 diabetes, 1,077 nights), CGM sampled at the times a fingerstick is taken. **Not AI**: all alerts, answers and the summary are fixed rules. |
| Explainability and traceability | OCR: the doctor sees the photo with a box on each value and its confidence (lowest token probability). Model: top 3 reasons in plain words, its AUC, its training data; weights in `risk-model.json` with the features that keep clinical weights marked "prior". Summary and answers: each line names its source ("From your record, checked by Dr. Trabelsi"). Every decision since the idea is logged in `CONTEXT.md`. |
| Medical verification | References: FITTER (Frid 2016), ADA Standards of Care 2026 (s.6 hypoglycaemia levels, s.13 older adults, s.15 pregnancy), Clore and Thurber 2009, WHO sodium. Corrections found by testing: fitted on hospital data, "insulin without dinner" came out near zero, the opposite of the known mechanism, so it keeps its clinical weight; a single target band gave false reassurance, so fasting and evening targets were split; a "Model 24%" label mixed a rule tier with the model's number, so they were separated. Tested cases include a missing field, a question before the record is checked, a dose-change request, a very low reading and an Arabic handwritten allergy. 60 automated tests (50 app, 6 OCR, 4 trainer). **Not yet reviewed by a clinician.** |
| Safety and limitations | No diagnosis, triage, prescribing or dose change. The model can raise an alert, never lower one. Medicines, Arabic script and failed checks always wait for the doctor. Errors seen: a handwritten Arabic allergy misread at 54% (sent to the doctor); an Arabic weekday dropped from a date that was otherwise correct and accepted. Confidentiality: everything runs locally; the cloud OCR option is for synthetic fiches only, because a record sent abroad needs INPDP approval (law 2004-63, art. 52); the installed app caches no patient data. A safety supervisor switches off a failing part and logs it for the doctor. |

### Access permissions (who can see and do what; all data is fictional)

| Role | Can see | Can do | Cannot |
|---|---|---|---|
| Patient | Her own plan, doses, sugar checks, injection map, answers from her checked record | Log doses, readings and mood, ask questions, approve the emergency card, ask for a call | Change the plan, her limits or her record |
| Family | Alerts about the linked patient, today's dose count, last sugar, the emergency card she approved | Confirm "I saw her take them", call her | See her mood answers (they go to the doctor only), her record or her questions |
| Doctor | All of the patient's logs, summary, risk forecast, record scan | Scan, correct and confirm the paper record, set the limits | Be replaced by the AI: nothing is added to the record until the doctor confirms it |
| The AI parts | Photo of a fiche, audio of a question | Read, transcribe, estimate a risk that can only raise an alert | Change a dose, diagnose, lower an alert, write to the record unchecked |

Responsibilities: the doctor is responsible for the checked record and the limits; the family for acting on alerts; the patient for what she reports. Every decision of the supervisor is logged for the doctor. **Limit:** in this version these roles are views, not logins, because there is no server database; the access rules above are enforced by the app, not by a database.

## 5. Impact and feasibility

| Field | |
|---|---|
| User impact | Before: memory and paper; the visit is spent rebuilding two weeks. After: one screen per task, sites and doses recorded with their source, alerts the family and doctor can see early. Indicators to measure in a pilot: share of injections with a site recorded, share of verified doses, days with a repeated site, time from a missed dose or low reading to a family action, minutes of the visit spent reconstructing. |
| Usability and accessibility | Patient, family and doctor screens in English, French and Arabic (right to left), Darija voice in, answers read aloud when the phone has an Arabic voice and always shown as text. Atkinson Hyperlegible font, large tap targets, one task per tab. Fits phones from 360 px; installs on the home screen. The Arabic copy is Modern Standard Arabic and needs a native reviewer. |
| Costs and constraints | Software: free (open-source models and libraries, Apache-2.0 or MIT). Hosting the app: free tier of a static host (about 0 USD per month for a demo). Compute: one laptop per clinic; OCR needs about 3.6 GB of GPU memory and 25 to 65 s for a new fiche photo on a GTX 1660 Ti, speech runs on CPU. A faster GPU is the main lever, **cost to quote**. Pen cap: an ESP32 board and a hall sensor, low cost (**estimate to confirm**). Trade-offs: local models are slower and less accurate than cloud ones, chosen for confidentiality; keyword answers are narrower than an LLM, chosen so no dose can be invented. |
| Scalability | **Today:** the app is static (any web host, installable on phones) and the AI services run on one machine per clinic. Patient data is fictional and lives in the browser, so nothing is shared between devices. **Not measured:** several users at once, uptime, OCR queue under load. **Path to wider use:** (1) a hosted Postgres database with logins and row-level access, so a family member sees only the patient linked to them and a doctor only their own patients (tables: patients, care links, readings, doses, alerts, record fields); (2) one OCR machine per clinic, scaled by adding machines, since scans are independent; (3) the risk model is a small file evaluated in the browser, so it adds no server load; (4) INPDP approval and a clinician review before any real patient. **Maintenance:** retrain with `predict/train.py`, swap the OCR model in `ocr/.env`. |

## 6. Progress and deliverables

| Field | |
|---|---|
| Project status | Software. **Works:** the three views, glucose rules, record-based answers, real OCR, Darija speech to text, trained risk model, safety supervisor, installable phone app, 60 tests. **Simulated:** pen cap, CGM stream, HRV stress, SMS. Meal photo analysis was dropped. **Not built:** server database, pen-cap firmware, multi-doctor portal, symptom log. |
| GitHub repository | https://github.com/mohamedazizabbes/7arboucha, branch `ui-design` **[check that the jury can open it]** |
| Pitch | `docs/pitch.html` in the repository: open it in a browser, works offline. Arrow keys or swipe to move, drag to turn a model **[or add a video link]** |
| Architecture | `docs/architecture.md` in the repository |
| Demo (4–5 min) | **[video link or file name]**. Demo path: README, "Demo path" |
| Next steps | Clinician review of the rules, targets and summary wording; a native Arabic and Darija review; test the OCR on real, consented fiches and the model on Tunisian patients (needs ethics and INPDP approval); build the pen-cap firmware and a server database with role-based access. |
