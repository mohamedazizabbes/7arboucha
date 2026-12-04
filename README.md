# Harboucha: a care circle for polymedicated diabetes patients

Hack-N-Heal 2026 project. Harboucha (حربوشة) is Tunisian Darija for a pill.

Hack'N'Heal 2026, Track 02 (Systemic Diseases & Diabetes), area B.

One app with three views that share the same data:

- **Patient** (Fatma, 68): big buttons, Darija voice, injection map, meal photo.
- **Family** (her daughter): alerts, "I saw her take them", emergency card.
- **Doctor**: patient list, glucose chart, dose record, 3D injection heatmap, pre-visit summary.

The idea, every decision since, and what is built or simulated live in [CONTEXT.md](CONTEXT.md). Read it before you change anything.

## Get it running

You need [Node.js](https://nodejs.org) 22.12 or newer and git.

```
git clone https://github.com/mohamedazizabbes/7arboucha.git
cd 7arboucha
git checkout ui-design
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Switch views with **Patient / Family / Doctor** at the top left.

Other commands, from `frontend/`:

| Command | What it does |
|---|---|
| `npm run build` | Type-check and build to `frontend/dist` |
| `npm run preview` | Serve the built app |
| `npm run lint` | Lint with oxlint |
| `npm run dev:phone` | Same as `dev`, reachable from a phone on the same Wi-Fi |

### On a phone

The same app runs in a desktop browser and installs on a phone's home screen (it is a web app with a manifest and a service worker, `frontend/public/`).

1. On the laptop: `npm run dev:phone`. Vite prints a `Network:` address such as `http://192.168.1.20:5173`.
2. On the phone, on the same Wi-Fi, open that address.
3. The speech and record OCR services keep running on the laptop; the phone reaches them through the same address.

Two limits of a plain `http://` address on a phone: the browser blocks the microphone (type the question instead), and it offers "Add to home screen" only as a shortcut. The full install (own window, opens without a connection) and the microphone need `https://`, for example once the built app (`npm run build`, folder `frontend/dist`) is hosted. The installed app caches only its own code, never patient data.

Already cloned? `git pull origin ui-design`, then `npm install` again if `package.json` changed.

## Demo path (4 to 5 minutes)

1. **Doctor.** Fatma is flagged "Evening glucose high". Show the chart (fasting target band, evening limit, the 20 mg prednisone days), the dose grid (**P** = verified by pen cap, **✓** = self-reported, **F** = confirmed by family) and the pre-visit summary, where every line names its source log.
2. **Doctor, injection sites.** Left belly used 8 of 14 times. Click **Right arm** in the list: the body turns to show the back of the arm. Try **Points** for the scan view.
3. **Patient, Today.** Press **I took it**. Show the prednisone card (step 3 of 4, next change).
4. **Patient, Insulin.** Press **Simulate: take pen cap off**, then tap a zone on the front or back view.
5. **Patient, Meal.** **Take photo**, pick a portion, **Save**. Carbs and sodium come first.
6. **Patient, Ask.** **Ask about my dose**: the assistant refuses to change the dose and gives the care plan.
7. **Patient, Today.** **Simulate: low sugar reading**. Then **Family**: the low-sugar alert and **Emergency card**.
8. **Doctor, Salma.** Pregnancy targets set by her obstetrician, and the CGM card's "falling fast" alert.

## Project layout

```
CONTEXT.md                 idea (verbatim), decisions, feature map, status
docs/annex-a.md            Annex A draft (idea submission)
frontend/
  src/App.tsx              view switcher
  src/state/store.tsx      shared state and the alert rules
  src/data/mock.ts         all demo data (fictional patients)
  src/views/               PatientApp, FamilyApp, DoctorDashboard
  src/components/
    Body3D.tsx, bodyMesh.ts   3D heatmap; the body is generated in code, no model file
    BodyMap.tsx               2D front/back injection map
    GlucoseChart.tsx, CgmCard.tsx, AdherenceGrid.tsx
    MealTab.tsx, PhoneFrame.tsx, ui.tsx
```

Stack: React 19, Vite 8, TypeScript, Tailwind CSS 4, three.js with React Three Fiber, lucide icons. No backend yet: everything runs in the browser from `mock.ts`.

## Rules for working on it

- **Branch.** Work on `ui-design`, or branch from it and open a pull request. Pull before you start.
- **CONTEXT.md.** When a feature lands or a decision changes, update its feature map and decisions table in the same commit. It keeps us on the original idea.
- **Medical safety.** Alerts come from fixed rules on thresholds the clinician sets. The AI only explains, summarises and parses. It never changes a dose, diagnoses or decides urgency.
- **Honest data.** Label each event verified (pen cap) or self-reported. Put the `<Sim />` tag on anything running on simulated data. All patient data is fictional.
- **Wording.** Plain, short sentences, sentence case, no em dashes. The patient screens use the Atkinson Hyperlegible font and large tap targets for older users.

## Not built yet

Backend (FastAPI, event store, rules engine), Darija speech recognition (LinTO via Vosk), pen-cap firmware (ESP32, BLE), multi-doctor portal. See the status list in [CONTEXT.md](CONTEXT.md).
