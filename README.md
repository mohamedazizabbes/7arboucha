# Hack-N-Heal: care circle for polymedicated diabetes patients

Hack'N'Heal 2026, Track 02 (Systemic Diseases & Diabetes), area B.

One app with three views that share the same data:

- **Patient** (Fatma, 68): big buttons, Darija voice, injection map, meal photo.
- **Family** (her daughter): alerts, "I saw her take them", emergency card.
- **Doctor**: multi-doctor portal. Each clinician sees their care-team patients, alerts addressed to them, shared notes, targets (editable only by their owner), glucose chart, dose record, 3D injection heatmap and pre-visit summary.

The idea, every decision since, and what is built or simulated live in [CONTEXT.md](CONTEXT.md). Read it before you change anything.

## Get it running

You need [Node.js](https://nodejs.org) 22.12 or newer, [uv](https://docs.astral.sh/uv/) for Python, and git.

```
git clone https://github.com/mohamedazizabbes/Hack-N-Heal.git
cd Hack-N-Heal
git checkout backend
```

Backend, in one terminal (reseeds the fictional data on every start):

```
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

Frontend, in a second terminal:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend calls the backend through `/api`. Without the backend, the Doctor tab falls back to the mock dashboard. API docs: http://localhost:8000/docs and [docs/api.md](docs/api.md). Backend tests: `cd backend; uv run pytest`. Switch views with **Patient / Family / Doctor** at the top left.

Other commands, from `frontend/`:

| Command | What it does |
|---|---|
| `npm run build` | Type-check and build to `frontend/dist` |
| `npm run preview` | Serve the built app |
| `npm run lint` | Lint with oxlint |

Already cloned? `git pull origin backend`, then `npm install` again if `package.json` changed.

## Demo path (5 minutes)

1. **Doctor, signed in as Dr. Trabelsi.** Fatma is flagged "Evening glucose high". Show the chart (fasting target band, evening limit, the 20 mg prednisone days), the dose grid (**P** = verified by pen cap, **✓** = self-reported, **F** = confirmed by family) and the pre-visit summary, where every line names its source log.
2. **Doctor, alerts and team.** "Prednisone reduced, insulin unchanged" is addressed to Dr. Trabelsi and Dr. Gharsalli; press **Acknowledge**. Read the handoff from Dr. Gharsalli in the notes. Switch **Signed in as** to Dr. Gharsalli: only Fatma is listed and the targets are read-only. Back as Dr. Trabelsi, change a target with a reason and see it in the change history.
3. **Doctor, injection sites.** Left belly used 7 of 13 times. Click **Right arm** in the list: the body turns to show the back of the arm. Try **Points** for the scan view.
4. **Patient, Today.** Press **I took it**. Show the prednisone card (step 3 of 4, next change).
5. **Patient, Insulin.** Press **Simulate: take pen cap off**, then tap a zone on the front or back view.
6. **Patient, Meal.** **Take photo**, pick a portion, **Save**. Carbs and sodium come first.
7. **Patient, Ask.** **Ask about my dose**: the assistant refuses to change the dose and gives the care plan.
8. **Patient, Today.** **Simulate: low sugar reading**. Then **Family**: the low-sugar alert and **Emergency card**.
9. **Doctor, Salma** (sign in as Dr. Haddad). Pregnancy targets she set, with their change history, and the CGM card's "falling fast" alert.

## Project layout

```
CONTEXT.md                 idea (verbatim), decisions, feature map, status
docs/annex-a.md            Annex A draft (idea submission)
docs/api.md                backend contract
docs/originality.md        what exists already, claims we can defend
backend/
  app/rules.py             alert rules (pure functions, no AI, no doses)
  app/services.py          read models: glucose, doses, sites, summary
  app/routes.py            endpoints; app/seed.py holds the fictional data
  tests/                   pytest
frontend/
  src/App.tsx              view switcher
  src/state/store.tsx      shared state and the alert rules
  src/data/mock.ts         all demo data (fictional patients)
  src/api/                 typed client for the backend
  src/views/               PatientApp, FamilyApp, DoctorView (portal, or mock DoctorDashboard offline)
  src/components/portal/   portal cards: alerts, targets, notes, care team, taper
  src/components/
    Body3D.tsx, bodyMesh.ts   3D heatmap; the body is generated in code, no model file
    BodyMap.tsx               2D front/back injection map
    GlucoseChart.tsx, CgmCard.tsx, AdherenceGrid.tsx
    MealTab.tsx, PhoneFrame.tsx, ui.tsx
```

Stack: React 19, Vite 8, TypeScript, Tailwind CSS 4, three.js with React Three Fiber, lucide icons. Backend: FastAPI, SQLAlchemy, SQLite. The patient and family phones log every action to the backend (`/app/{token}`), and the doctor portal reads it. Without the backend, all three views run on the in-browser store (`mock.ts`).

## Rules for working on it

- **Branch.** Work on `backend`, or branch from it and open a pull request. Pull before you start.
- **CONTEXT.md.** When a feature lands or a decision changes, update its feature map and decisions table in the same commit. It keeps us on the original idea.
- **Medical safety.** Alerts come from fixed rules on thresholds the clinician sets. The AI only explains, summarises and parses. It never changes a dose, diagnoses or decides urgency.
- **Honest data.** Label each event verified (pen cap) or self-reported. Put the `<Sim />` tag on anything running on simulated data. All patient data is fictional.
- **Wording.** Plain, short sentences, sentence case, no em dashes. The patient screens use the Atkinson Hyperlegible font and large tap targets for older users.

## Not built yet

Darija speech recognition (LinTO via Vosk), pen-cap firmware (ESP32, BLE), alert delivery by SMS or push, real sign-in (the demo picks the clinician from a list). See the status list in [CONTEXT.md](CONTEXT.md).
