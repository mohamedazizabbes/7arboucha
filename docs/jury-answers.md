# Answers to the jury (technical)

What the jury raised after the demo, what we changed, and what is planned. Numbers come from the
reports in [`reports/`](../reports), which the scripts regenerate.

## 1. The pitch must be downloadable

- PDF of the earlier 14-slide deck: [docs/harboucha-pitch.pdf](harboucha-pitch.pdf), also served at
  `https://harboucha.vercel.app/harboucha-pitch.pdf`. It predates the 21-slide deck.
- The deck itself (21 slides) is served at `https://harboucha.vercel.app/pitch.html` and has a "Télécharger" button that saves it as one file.
- A single HTML file still works offline (three.js is bundled inside).

## 2. Database, security and sign-in

**Today (prototype):** no database. Patients are fictional and stay in the browser (localStorage).
Nothing is sent to a server except a fiche photo to the OCR on our own laptop.

**Our choice for the real product: PostgreSQL + Better Auth, hosted in Tunisia.**

| Option | Verdict | Why |
|---|---|---|
| **PostgreSQL** | chosen | Our data is relational (doctor treats patients, family follows a patient, doses belong to medicines). Row-level security lets the database itself refuse a doctor another doctor's patient, even if the API has a bug. Transactions, mature backups and replication. Open source, can run on a server in Tunisia. |
| **Better Auth** | chosen | Open-source auth library for TypeScript that stores users and sessions in *our* Postgres: no third party holds the accounts. Plugins for two-factor auth, passkeys, roles and organizations (a clinic), rate limiting. |
| Supabase | good second choice | Postgres + auth + row-level security in one. Open source and self-hostable. The hosted cloud has no region in Tunisia, and sending health records abroad needs INPDP approval (law 2004-63, art. 52), so we would self-host it. |
| MongoDB | not for this | Document store without row-level security; our links between people and records fit tables better. |
| Firebase, Clerk, Auth0 | not for this | Accounts and data would live on foreign servers. |

**Security measures we plan:**

1. Accounts with roles: patient, family member (invited by the patient, who can withdraw them), doctor. Doctors use two-factor auth.
2. Row-level security policies: a doctor sees only their patients; a family member only the patient who invited them.
3. Encryption: HTTPS everywhere; disk encryption on the server; the most sensitive columns (diagnosis, allergies) encrypted with pgcrypto.
4. Append-only audit log: who read or changed which record, and when.
5. Consent recorded per patient; data minimised (we store what the care circle needs, nothing more).
6. Training data for the risk model is exported pseudonymised (no names, shifted dates).
7. Encrypted nightly backups, kept in Tunisia. INPDP authorisation before any real patient data.

**Already done in this version:** the OCR endpoint has a key (see 3), the phone scan link is an
unguessable one-time id that expires after 15 minutes, and the OCR never logs record contents.

## 3. OCR speed, queue, timeouts, asynchronous calls, auth

What the jury suggested, and what `ocr/server.py` now does:

| Point | Done |
|---|---|
| Queue for many users at once | A bounded job queue (`OCR_QUEUE_MAX`, default 8) in front of the model. The GPU reads one fiche at a time; others wait their turn and see their place in line. |
| Full queue | Answers `503` with `Retry-After` instead of overloading the GPU. |
| Asynchronous calls | `POST /jobs` answers at once with a job id (`202`); the app polls `GET /jobs/<id>`. The browser never holds a request open for a minute. `DELETE /jobs/<id>` cancels. The old blocking `/scan` still works. |
| Timeouts, backend | One model call: 150 s (`OCR_MODEL_TIMEOUT`). Whole job including the queue: 300 s (`OCR_WAIT_TIMEOUT`). Past that the job fails with `504` and a clear message. |
| Timeouts, frontend | Each request: 15 s. The whole scan: 5 minutes, then the job is cancelled on the server. |
| Auth | `OCR_TOKEN` on the laptop; the app sends `Authorization: Bearer <key>` (field "OCR key" next to the server address). Without a key, the server serves only the laptop itself and refuses anything coming through the tunnel. Keys are compared in constant time. |
| Faster prompt processing | The long fixed instructions moved to a system message, so they are the same prefix every time and Ollama keeps them cached; only the new photo is processed. Larger prefill batches (`num_batch` 1024). Model kept loaded for 2 h (no 9 s reload). |
| Metrics | `GET /metrics`: queue length, p50/p95 of waiting time, model time and total time, throughput per minute, counts of done, failed, refused and timed-out jobs. |

Measured results are in [reports/ocr-performance.md](../reports/ocr-performance.md) (`python ocr/bench.py`).

| Measured on a GTX 1660 Ti, new photo each run | Before | Now |
|---|---|---|
| Prompt processing, median | 11.9 s | 10.5 s (-12%) |
| Whole scan, median / p95 | 24.9 s / 28.5 s | 23.1 s / 24.0 s |
| Fields exactly right | 81% | 81% (unchanged) |
| 4 doctors at once | not handled | all 4 done in 95 s, 2.5 fiches per minute; waiting p50 47 s, p95 70 s |

**Where the time goes, and what would make it faster next:**
- About half is prompt processing (the image becomes ~1,450 tokens) and half is generating ~700 tokens of JSON.
- The four box numbers for each of the 14 fields are a large share of those output tokens; a "no boxes" mode would cut generation time (not measured yet).
- Smaller photos do not help with this Ollama build: it resizes the image itself (768 px gave the same 1,453 tokens).
- With more GPU memory: `OLLAMA_NUM_PARALLEL=2` and `OCR_WORKERS=2` read two fiches at once; vLLM would batch many requests on one GPU.

## 4. The 5.5 that became 55

The sugar field removed every character that was not a digit, so "5.5" became "55". Fixed:
the field keeps one decimal mark, accepts a French comma ("1,10"), and has a unit choice:
mg/dL, g/L (common on Tunisian meters) or mmol/L. Everything is converted to mg/dL before the
checks (`frontend/src/lib/units.ts`, with tests: 5.5 mmol/L = 99 mg/dL, 1,10 g/L = 110 mg/dL).

## 5. The risk model: what it does, which metrics, and a benchmark

**What it does.** Every evening it estimates two probabilities from what the app already knows
(fingerstick readings of the day, insulin tonight, dinner eaten or not):
the risk of a low under 70 mg/dL tonight, and the risk of a high over 250 mg/dL in the next 12 hours.
It is a logistic regression trained on ShanghaiT2DM (100 people with type 2 diabetes, 1,077 nights,
CGM every 15 minutes, sampled at the usual fingerstick times so the training data looks like our app's data).
It never decides alone: the final alert level is the higher of the model and the fixed glucose rules.

**Metrics.** AUC alone is not enough when events are rare (lows happen on 10% of nights), so the
benchmark reports, with patient-grouped cross-validation (a person is never in training and test):

| Metric | Question it answers |
|---|---|
| AUROC | Does the model rank risky nights above safe ones? |
| PR-AUC | Same, but honest for rare events (a random model scores the event rate). |
| Recall | Of the real lows, how many got an alert? The costly error is a missed low. |
| Precision | Of the alerts, how many were real? Too low and families ignore alerts. |
| F1 | Balance of recall and precision at the app's threshold. |
| Brier score | Calibration: when we say 30%, is it 30%? We show percentages, so it matters. |

**Benchmark** ([reports/ml-benchmark.md](../reports/ml-benchmark.md), `python predict/benchmark.py`):
logistic regression, balanced logistic regression, random forest, gradient boosting, XGBoost,
SVM and k nearest neighbours, each on our 3 features and on all 7, plus a one-reading rule as baseline.

| Low tonight | AUROC | PR-AUC | Brier | Recall @20% | Precision @20% | F1 @20% |
|---|---|---|---|---|---|---|
| Logistic regression (ours) | 0.768 | **0.400** | **0.075** | 0.32 | 0.46 | 0.38 |
| XGBoost | 0.713 | 0.389 | 0.078 | 0.41 | 0.40 | 0.40 |
| Random forest | 0.740 | 0.385 | 0.077 | 0.40 | 0.36 | 0.38 |
| One reading, no model | 0.779 | 0.393 | 0.389 | 0.98 | 0.10 | 0.18 |

| High in 12 h | AUROC | PR-AUC | Brier | Recall @20% | Precision @20% | F1 @20% |
|---|---|---|---|---|---|---|
| Logistic regression (ours) | 0.830 | **0.582** | **0.103** | 0.67 | 0.45 | **0.54** |
| Random forest | 0.821 | 0.560 | 0.105 | 0.66 | 0.43 | 0.52 |
| XGBoost | 0.809 | 0.523 | 0.111 | 0.63 | 0.40 | 0.49 |

**What we conclude, honestly:**
- With 100 people and a few features, the simple model is best: tree models and XGBoost do not beat it, and it stays explainable (each feature's push is shown to the doctor) and runs in the browser.
- The day's lowest reading alone ranks nights almost as well; the model's real gain is calibration (Brier 0.075 against 0.389), which is what makes a percentage meaningful.
- At our 20% alert line the low model catches only a third of night lows. Catching 80% would need alerting from 7%, about 47 alerts per 100 nights. That is why the fixed rules stay in charge, and why we need better data (section 6).

## 6. Other datasets

ShanghaiT2DM is one of very few public datasets of type 2 diabetes with insulin and CGM. What else exists:

| Dataset | People | Fits us? | Access |
|---|---|---|---|
| ShanghaiT2DM (in use) | 100 type 2, many on insulin | Yes, but mostly hospital stays with served meals | Open (Figshare) |
| AI-READI | about 1,000, including a group of type 2 on insulin (CGM, Dexcom G7) | Best match: real life, insulin-treated type 2 | Controlled access, data use agreement |
| CGMacros | 45 (14 type 2) with CGM and photographed meals | Good for the meal features, but excluded people on insulin | Open (PhysioNet, Figshare) |
| Inpatient type 2 CGM (IEEE DataPort) | hospitalised type 2 patients | Insulin in hospital, not at home | IEEE DataPort |
| OhioT1DM, T1DEXI, DiaTrend | type 1 | Insulin, but a different disease | Data use agreements |
| Glucose-ML | an index of 10 public CGM datasets | Useful to compare sources | Open paper |

Plan: apply for AI-READI and retrain on its insulin-treated type 2 group, then validate on
Tunisian patients (with INPDP approval) before any clinical use.

## 7. Master and replicas (primary and read replicas)

In most deployments one database server, the **primary** (formerly "master"), accepts all writes;
one or more **replicas** ("slaves") receive a continuous copy of its changes and serve reads.

- PostgreSQL does this with streaming replication: the primary ships its write-ahead log to the replicas.
- Asynchronous replication is fast, but a replica can be a fraction of a second behind; synchronous replication waits for a replica to confirm each write, so nothing confirmed is lost if the primary fails, at the cost of slower writes.
- If the primary fails, a replica is promoted. Tools such as Patroni do this automatically.
- Reads that can be slightly behind (dashboards, reports, exporting training data) go to a replica; writes and reads that must be current (logging a dose, an alert) go to the primary.

For Harboucha: one primary and one synchronous replica in a second site in Tunisia, so a dose or
an alert confirmed to the family is never lost; dashboards and model training read from the replica.
Diagram 8 in [uml.md](uml.md).

## 8. UML

Use cases, components, domain classes, three sequence diagrams (OCR job, low-risk alert,
record answer), the OCR job states and the planned database design: [uml.md](uml.md).
