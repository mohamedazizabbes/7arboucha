<p align="center">
  <img src="docs/assets/pitch-cover.png" alt="Harboucha: a care circle for people with diabetes on several medicines" width="100%">
</p>

<p align="center">
  <a href="docs/pitch.html">Pitch (3D, opens offline)</a> &nbsp;·&nbsp;
  <a href="docs/architecture.md">Architecture</a> &nbsp;·&nbsp;
  <a href="docs/annex-b.md">Annex B project sheet</a> &nbsp;·&nbsp;
  <a href="docs/annex-a.md">Annex A</a> &nbsp;·&nbsp;
  <a href="CONTEXT.md">Decisions log</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Hack'N'Heal-2026%20Track%2002-1F4D3A?style=flat-square" alt="Hack'N'Heal 2026, Track 02">
  <img src="https://img.shields.io/badge/app-installable%20web%20app-2F5D46?style=flat-square" alt="Installable web app">
  <img src="https://img.shields.io/badge/languages-EN%20%C2%B7%20FR%20%C2%B7%20AR-6B93A5?style=flat-square" alt="English, French, Arabic">
  <img src="https://img.shields.io/badge/AI-runs%20locally-C2412D?style=flat-square" alt="AI runs locally">
  <img src="https://img.shields.io/badge/data-fictional%20only-66746B?style=flat-square" alt="Fictional data only">
</p>

---

Older people with type 2 diabetes often take insulin and tablets, sometimes during a prednisone taper. Between visits nobody can show where they injected, which taper step they are on, or whether the evening sugar rose. Family and doctors find out late.

**Harboucha** (حربوشة, Tunisian Darija for a pill) gives the patient one simple screen in her language, records what she really did with its source (pen cap, self-reported, or confirmed by family), and gives her family and her doctor early, sourced warnings. It never changes a dose.

Alerts, answers and the pre-visit summary come from fixed rules on limits the clinician sets. AI is used only to read a paper record, to transcribe Darija speech, and to estimate a risk that can raise an alert but never lower one.

## The three views

<p align="center">
  <img src="docs/assets/patient-checkin.png" alt="Patient check-in" width="48%">
  <img src="docs/assets/patient-today.png" alt="Patient, Today screen" width="48%">
</p>

| View | For | What it does |
|---|---|---|
| **Patient** (Fatma, 68) | The patient | Today's medicines and sugar checks, prednisone step, injection-site map, mood check-in, questions answered only from her checked record |
| **Family** (her daughter) | Family | Alerts she can act on, "I saw her take them", "Call her", an emergency card the patient approved |
| **Doctor** | Clinicians | Patient list, glucose chart, dose grid, 3D injection heatmap, risk forecast, pre-visit summary, paper record scan |

<p align="center">
  <img src="docs/assets/doctor-dashboard.png" alt="Doctor dashboard" width="100%">
</p>

The doctor and family views also run in French and Arabic (right to left):

<p align="center">
  <img src="docs/assets/doctor-arabic.png" alt="Doctor dashboard in Arabic" width="100%">
</p>

## Paper record into the app

The doctor starts a scan on the computer, scans the QR code with a phone, and photographs the fiche. A local vision model (Qwen3-VL-4B through Ollama) reads 14 fields with a box and a confidence for each. Medicines, Arabic text and anything that fails a check wait for the doctor to correct and confirm.

<p align="center">
  <img src="docs/assets/pitch-fiche.png" alt="Fiche scan with a box on each value" width="100%">
</p>

Measured on a GTX 1660 Ti (`reports/ocr-performance.md`): a new photo takes about 23 s once the model is loaded (10.5 s reading the image, 12 s writing the answer); several doctors at once wait in a queue, 2.5 fiches per minute. French fiche: 13 of 14 fields exact. Arabic fiche: 12 of 14. Synthetic fiches only; no real handwriting tested.

## What is real and what is simulated

| | Status |
|---|---|
| Glucose rules, record-based answers, safety supervisor, family alerts | Built, tested |
| Record OCR and QR phone scan | Built (synthetic fiches) |
| Darija speech to text | Built (word error 16 to 38%) |
| Risk model (AUC 0.77 low tonight, 0.83 high in 12 h) | Trained on 100 people in Shanghai, not checked on Tunisian patients |
| Installable app, English, French, Arabic | Built |
| Pen cap, glucose sensor stream, heart-rate stress, SMS | **Simulated**, labelled in the app |
| Server database, logins, pen-cap firmware | Not built, see [Annex B](docs/annex-b.md) |

All patients are fictional. Nothing leaves the laptop by default: a health record sent abroad needs INPDP approval (law 2004-63, art. 52). **Not validated for clinical use.**

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer, git, and for the AI parts Python 3 and [Ollama](https://ollama.com).

```
git clone https://github.com/mohamedazizabbes/7arboucha.git
cd 7arboucha/frontend
npm install
npm run dev
```

Open http://localhost:5173. Switch views at the top left.

| Command | What it does |
|---|---|
| `npm run dev:phone` | Same as `dev`, reachable from a phone on the same Wi-Fi |
| `npm run build` | Type-check and build to `frontend/dist` |
| `npm test` | App tests |
| `python ocr/server.py` | Record OCR on port 8002 (needs `ollama pull qwen3-vl:4b-instruct`). Set `OCR_TOKEN` before using it through a tunnel |
| `python ocr/bench.py` | OCR latency, throughput and accuracy report to `reports/ocr-performance.md` |
| `python predict/benchmark.py` | Compares 7 ML models (AUROC, PR-AUC, recall, precision, F1, Brier) to `reports/ml-benchmark.md` |
| `python asr/server.py` | Darija speech to text on port 8001 (see `asr/README.md`) |

### Install on a phone

The app is a web app with a manifest and a service worker (`frontend/public/`). Open it on the phone and use **Install app** (Chrome) or **Add to Home Screen** (Safari). The full install, offline use and the microphone need `https://`, for example from a static host serving `frontend/dist`. On a plain `http://` Wi-Fi address you get a shortcut only. The installed app caches its own code, never patient data.

The hosted copy has no AI services. Live OCR and speech need the laptop services above.

## Demo path (4 to 5 minutes)

1. **Doctor.** Alerts, the red status, **Next 12 hours** (risk model, reasons, AUC), the chart with the 20 mg prednisone days, and the pre-visit summary where every line names its source.
2. **Doctor, paper record.** **Scan with phone**, photograph `ocr/samples/fiche_fatma_synthetic.jpg`, correct "Prednison", **Add to her record**.
3. **Doctor, injection sites.** Left belly used 7 of 13 times. Click **Right arm**, switch to **Points**.
4. **Patient.** **I took it**, enter a reading, **Insulin** tab, then **Ask**: "Can I change my insulin dose?" gets the plan and "only your doctor can change a dose".
5. **Patient, then Family.** **Simulate: low sugar reading**, then the family alert, **I saw her take them**, **Emergency card**.
6. **Doctor, Salma.** Pregnancy targets and the "falling fast" sensor alert; **AI checks** shows each part's fallback.

## Project layout

```
CONTEXT.md             idea, decisions, feature map, status
docs/                  annex A and B, architecture, UML, jury answers, pitch (HTML and PDF)
reports/               OCR performance and ML benchmark reports
asr/, ocr/             local speech to text and record OCR services
predict/               risk model trainer (ShanghaiT2DM)
frontend/src/
  views/               PatientApp, FamilyApp, DoctorDashboard
  rules/               glucose, record, mood and risk rules (tested)
  state/store.tsx      shared state and alerts
  data/mock.ts         fictional patients
  dash-i18n.ts         French and Arabic for family and doctor views
```

Stack: React 19, Vite 8, TypeScript, Tailwind CSS 4, three.js, Python (Vosk, Ollama). 97 automated tests (80 app, 13 OCR, 4 trainer).

Pitch: [harboucha.vercel.app/pitch.html](https://harboucha.vercel.app/pitch.html), PDF: [docs/harboucha-pitch.pdf](docs/harboucha-pitch.pdf). Questions and answers on the whole project in [docs/qa.md](docs/qa.md). Jury questions answered in [docs/jury-answers.md](docs/jury-answers.md), UML in [docs/uml.md](docs/uml.md). Business plan: [docs/business-plan.md](docs/business-plan.md).

## Working on it

- Work on `ui-design` or branch from it; update [CONTEXT.md](CONTEXT.md) in the same commit as any change.
- Alerts come from fixed rules on limits the clinician sets. AI never changes a dose, diagnoses or decides urgency.
- Label each event verified, self-reported or confirmed by family, and mark simulated data with the `<Sim />` tag.
- Plain, short sentences, sentence case, no em dashes.
