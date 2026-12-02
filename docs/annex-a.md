# Annex A: Idea Submission

**Team:** [team name]
**Track:** Track 02, Systemic Diseases & Diabetes. Area B, Care management and treatment understanding.

Note on data: the primary user below is a fictional persona built from published evidence and the Track 02 situation. We have not yet run user interviews. Nothing here is a quote from a real patient.

---

## 01 / The problem in 5Ws

**WHO?**
Older adults in Tunisia with type 2 diabetes who inject insulin and also take tablets, often with a short course of corticosteroids. Their family members help at home. Several doctors follow them (family doctor, endocrinologist, sometimes a cardiologist or nephrologist).

**WHAT?**
They must follow a complex prescribed plan: insulin injections, metformin, and a prednisone taper whose dose changes every few days. They repeat the same injection site, lose track of which taper stage they are on, and cannot see how meals, activity and stress move their glucose. Doctors and family only see scattered readings.

**WHERE?**
At home, at family meals, and between consultations. Often with a basic phone or a shared smartphone, and with Tunisian Darija as the everyday language.

**WHEN?**
Several times a day, every day. Each injection, each pill, each meal. Risk peaks during a steroid taper, when glucose rises in the afternoon and evening even if the fasting reading looks normal.

**WHY?**
About 1.39 million adults aged 20 to 79 lived with diabetes in Tunisia in 2024 (IDF Diabetes Atlas 2025). Repeated injection in the same area causes lipohypertrophy, which makes insulin absorption erratic. Taper errors and missed doses can cause dangerous high or low glucose. Late alerts mean family and clinicians step in too late.

**TODAY**
They rely on memory, paper notes, a notebook of finger-prick readings without times or context, and phone calls to a relative. Rotation advice is given once, verbally, and is rarely checked. Each doctor sees only part of the picture.

**OUR PROBLEM STATEMENT**
Older Tunisians with type 2 diabetes on insulin and several other medicines need a simple way to follow their prescribed plan (doses, taper stages, injection sites, meals) and share it with family and doctors, because errors cause lipohypertrophy, unstable glucose and avoidable emergencies, but today they depend on memory, paper and scattered readings, with no record of where they injected and no early warning for the people who could help.

---

## 02 / Problem tree

**BRANCHES / CONSEQUENCES**

- **Consequence 1:** Lipohypertrophy and erratic insulin absorption, leading to unexplained highs and lows.
- **Consequence 2:** Missed, doubled or wrong-stage doses during a prednisone taper, leading to hyperglycemia in the afternoon and evening or hypoglycemia after the steroid dose drops.
- **Consequence 3:** Family and clinicians react late. Consultations are spent reconstructing what happened instead of adjusting the plan.

**TRUNK / CENTRAL PROBLEM**
Patients cannot reliably follow and show what they actually did with a complex insulin, tablet and steroid regimen, so no one sees problems early.

**ROOTS / CAUSES**

- **Cause 1:** Nobody records where each injection was given. Rotation depends on memory.
  *Fact (source):* pooled lipohypertrophy prevalence of 38% in insulin-treated patients, 49% in type 2 (Deng et al., J Diabetes Investig 2018, doi:10.1111/jdi.12742). FITTER 2016 recommends a structured rotation scheme, with each injection at least 1 cm from the last (Frid et al., Mayo Clin Proc 2016, doi:10.1016/j.mayocp.2016.06.010). That no commercial device logs the injection site is an *assumption to verify* (team market scan).
- **Cause 2:** Steroid tapers change the dose every few days, on top of polymedication, and their effect on glucose is easy to miss.
  *Fact (source):* a morning prednisone dose mainly raises glucose in the afternoon and evening, while fasting values can look normal (Clore and Thurber, Endocr Pract 2009, PubMed 19454391; MSKCC patient guide on steroid-induced hyperglycemia). That patients confuse taper stages is stated in the Track 02 situation; how often it happens in Tunisia is an *assumption to verify*.
- **Cause 3:** Readings, meals and activity are not linked in time, and nothing is shared with family or other doctors.
  *Stated in the Track 02 situation:* the specification describes readings "without timestamps or context". We have not measured this in Tunisian patients. To confirm with a clinician and caregivers.

**PRIORITY CAUSE**
Cause 1: no record of where and when each insulin injection was given.

**WHY THIS CHOICE?**
It is the most measurable and best documented cause. It has clear guidance (FITTER) and a known harm (lipohypertrophy). The Track 02 specification names it directly. It can be addressed with one small device (a pen cap) plus a body map. It also gives the first "verified" event in the daily record, which Causes 2 and 3 can then build on.

---

## 03 / Empathy map

**Primary user:** Fatma, 68, fictional demo persona. Lives in Tunisia with her daughter's family. Type 2 diabetes on basal insulin by pen, metformin, and a 3-week prednisone taper prescribed for a flare of another condition. Speaks Darija, reads little French, uses a shared smartphone, with SMS on a basic phone as the fallback. She is a composite, not a real patient.

**SAYS** (illustrative statements, not quotes from real interviews)
- "I always inject here, it hurts less."
- "Is it four tablets this week, or three?"
- "My sugar was fine this morning, so I am fine."
- "I don't want to bother my daughter at work."

**THINKS** (interpretations to verify)
- The new medicine (prednisone) has nothing to do with her diabetes.
- A soft lump at the injection spot is normal.
- The phone apps are made for young people.

**DOES**
- Injects in the same area of the belly most days.
- Checks glucose by finger-prick in the morning only, writes some values in a notebook without the time.
- Keeps tablets in their boxes, sometimes asks a relative to count them.
- Eats shared family meals (bread, couscous, salty dishes) where portions are hard to judge.

**FEELS**
- Overwhelmed when the taper changes the dose.
- Afraid of a hypoglycemia at night when alone.
- Embarrassed to admit mistakes to the doctor.
- Reassured when her daughter checks on her.

**PAINS**
- Too many instructions that change over time.
- No clear way to remember where she injected last.
- Unexplained high readings in the evening during the taper.
- Her doctors do not see what happens between visits.

**GAINS**
- Know exactly what to take and where to inject today, in her language.
- Fewer bad surprises (highs, lows, lumps).
- Her family is told early if something goes wrong, without her having to call.
- Shorter, more useful visits with her doctors.

---

## 04 / User journey

**Situation:** Fatma's current day during week 2 of a prescribed prednisone taper, before any solution. Fictional persona.

| | Step 1: Morning dose | Step 2: Insulin injection | Step 3: Family lunch | Step 4: Evening | Step 5: Doctor visit |
|---|---|---|---|---|---|
| **What they do** | Takes metformin and prednisone. Checks the paper taper sheet. Does a morning finger-prick. | Injects insulin with her pen, in her usual spot on the belly. | Eats a shared meal with bread and a salty sauce. Sits most of the afternoon. | Feels thirsty and tired. Does not test. Goes to bed. | Brings her notebook. Tries to remember the last two weeks. |
| **What they think** | "The sheet says 20 mg, or was that last week?" | "Same place as always, it is easier." | "I took my insulin, so I can eat normally." | "It is just the heat." | "I hope I am doing it right." |
| **What they feel** | Unsure, slightly anxious. | Calm, routine. | Relaxed, social. | Tired, a bit worried. | Embarrassed, rushed. |
| **Where it breaks down** | Taper stage is easy to confuse. Morning reading looks normal and hides the steroid effect. | No record of the site. Rotation is not followed. Lipohypertrophy risk grows. | Carbs and sodium are hard to estimate. Meal is not linked to later readings. | The afternoon/evening steroid high is not seen. No one is alerted. | Readings have no time or context. The doctor cannot see injection sites, taper adherence or meals. Other doctors see even less. |

---

## 05 / Value proposition

### User profile (completed first)

**User jobs**
- Take the right medicine at the right dose each day, including the current taper stage.
- Inject insulin correctly and rotate sites as taught.
- Eat family meals while following the prescribed diet.
- Stay safe and independent, with family able to help when needed.
- Give doctors a true picture of what happened between visits.

**Pains (top 3)**
- **P1. Regimen and injection complexity:** forgets or confuses polymedication and taper doses, and repeats injection sites for lack of visual rotation guidance.
- **P2. Contextual blind spots:** cannot see how meals (carbs, sodium), activity and stress together move glucose and blood pressure.
- **P3. Isolated care and late alerts:** no automatic threshold alerts for caregivers and poor sharing between doctors, which matters most in high-risk cases (pregnancy, kidney disease, smokers).

**Gains (top 3)**
- **G1. Clear daily guidance:** one place that says what to take, when, and where to inject.
- **G2. Proactive safety net:** early warning of high or low glucose, and family or clinician involved per agreed rules.
- **G3. Coordinated care:** clinician-ready summaries shared safely with family and multiple doctors.

### Value map

**Products and services**
- **S1. Unified patient and care-circle dashboard** (mobile/web prototype): medication schedule, steps, heart rate, calories burned, symptom log, and stress estimated from heart rate variability or self-reported (never shown as a cortisol measurement). Elderly-first: one big button, Darija voice input with "Did you mean...?" confirmation, SMS for basic phones. Diabetes is the main condition; hypertension shown as a comorbidity.
- **S2. Smart medication and insulin guide:** reminders for each medicine and taper stage as entered by the clinician, an interactive injection-site rotation map, and a technique guide (how and where to inject, based on FITTER). Includes our one hardware piece: a **smart insulin pen cap** (ESP32 + hall sensor) that logs when the pen is used, which the patient links to a site on the body map. Pills are confirmed by big button, SMS reply or a family member. Every event is labelled **verified** (pen cap) or **self-reported**.
- **S3. Computer-vision meal analyzer:** photo-based logging that estimates carbohydrates and sodium first, calories second (calorie estimation alone is insufficient, ADA Standards of Care 2026).
- **S4. AI health companion and glycemic trend engine:** a **rules engine** raises all alerts. Short-term high/low trend alerts only with CGM data; finger-prick users get threshold alerts. **All thresholds are set by the treating clinician for each patient**, including stricter targets in pregnancy (ADA Standards of Care 2026, Section 15). The **AI only explains, summarises and parses** (regimen questions, voice input, visit summaries). It never doses, diagnoses or decides urgency. Non-diagnostic decision support.
- **S5. Role-based caregiver and multi-doctor portal:** separate views for family, family doctor and specialists with priority clinical flags, plus a 3D injection heatmap in the doctor view. Emergency services get a patient-approved emergency card, not full record access (Law 2004-63).

**Pain relievers**
- Pen cap plus body map shows the last sites and the next suggested zone. Relieves **P1**. (S2)
- Taper stages shown as "today's dose" from the clinician's entry, with big-button or SMS confirmation. Relieves **P1**. (S1, S2)
- Meals, activity, stress and readings on one timeline, with carbs and sodium estimated from a photo. Relieves **P2**. (S1, S3)
- Clinician-set threshold alerts sent automatically to family and doctors by agreed rules. Relieves **P3**. (S4, S5)
- One shared record with role-based access, so each doctor sees the same events. Relieves **P3**. (S5)

**Gain creators**
- One screen and one button in Darija: what to take now, where to inject. Creates **G1**. (S1, S2)
- Plain-language explanations of why evening readings rise during a steroid taper, linked to sources. Creates **G1**. (S4)
- Early trend warnings (with CGM) and escalation to family before a crisis. Creates **G2**. (S4, S5)
- Clinician-ready summary with verified vs self-reported events, injection heatmap and taper adherence. Creates **G3**. (S5)

### Limits stated up front
All demo data is fictional. Simulated in the demo: CGM stream (Simglucose), voice transcripts, SMS, pen-cap events, meal vision, HRV stress. No real patient data. No autonomous diagnosis, triage, prescribing or dose change.

---

## Sources

- IDF Diabetes Atlas, 11th edition (2025), Tunisia: https://diabetesatlas.org/data-by-location/country/tunisia/ (figure as quoted in the Hack'N'Heal specification)
- Deng N, et al. Prevalence of lipohypertrophy in insulin-treated diabetes patients: a systematic review and meta-analysis. J Diabetes Investig 2018;9(3):536-543. doi:10.1111/jdi.12742
- Frid AH, et al. New insulin delivery recommendations (FITTER). Mayo Clin Proc 2016. doi:10.1016/j.mayocp.2016.06.010
- Clore JN, Thurber-Hay L. Glucocorticoid-induced hyperglycemia. Endocr Pract 2009. https://pubmed.ncbi.nlm.nih.gov/19454391/
- MSKCC patient guide, About steroid-induced hyperglycemia: https://www.mskcc.org/cancer-care/patient-education/about-steroid-induced-hyperglycemia-high-blood-sugar
- ADA Standards of Care in Diabetes 2026: https://professional.diabetes.org/standards-of-care. Section 5 (nutrition): https://pmc.ncbi.nlm.nih.gov/articles/PMC12690188/. Section 15 (pregnancy), doi:10.2337/dc26-S015
- WHO sodium reduction fact sheet: https://www.who.int/news-room/fact-sheets/detail/sodium-reduction
- Tunisian Organic Law 2004-63 on personal data protection.
- FDA guidance on insulin injection technique: **to verify** (no FDA patient guidance found; FITTER used instead).
