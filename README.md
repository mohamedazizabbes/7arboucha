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
4. For fiche scanning, start a scan from the Doctor view on the computer, scan its QR code with the phone, and take the photo. The photo is sent to the laptop over the local Wi-Fi; the local OCR result returns to the doctor’s screen for review.

Two limits of a plain `http://` address on a phone: the browser blocks the microphone (type the question instead), and it offers "Add to home screen" only as a shortcut. The full install (own window, opens without a connection) and the microphone need `https://`, for example once the built app (`npm run build`, folder `frontend/dist`) is hosted. The installed app caches only its own code, never patient data.

The opening check-in reads text with voices installed on the device. Arabic audio needs an Arabic text-to-speech voice installed in the device settings; if none is available, the text stays visible. Speech is local and can be muted from the check-in.

Already cloned? `git pull origin ui-design`, then `npm install` again if `package.json` changed.

## Demo path (4 to 5 minutes)

Start the services first: `python asr/server.py`, `python ocr/server.py` (needs Ollama with `qwen3-vl:4b-instruct`), then `npm run dev:phone` in `frontend/`.

1. On the doctor’s computer, open the Vite local address and choose **Doctor**. On a phone using the same Wi-Fi, scan the QR code shown under **Paper record**. The phone opens a camera page; take a clear photo and send it. The computer runs local OCR and displays the result for the doctor to review. The pairing link expires after 15 minutes.
2. **Doctor.** The Alerts card and Fatma's red status. **Next 12 hours**: the trained risk model, its reasons and its AUC. The chart (fasting band, evening limit, the 20 mg prednisone days) and the pre-visit summary, where every line names its source log.
3. **Doctor, paper record.** Use the phone scan flow above, or choose `ocr/samples/fiche_fatma_synthetic.jpg` on the computer. The photo shows a box on each value. Correct "Prednison", check flagged fields, then **Add to her record**.
4. **Doctor, injection sites.** Left belly used 7 of 13 times. Click **Right arm** in the list: the body turns. Switch to **Points**.
5. **Patient, Today.** Press **I took it**, type a meter reading, show the prednisone card (step and next change).
6. **Patient, Insulin.** **Simulate: take pen cap off**, then tap a zone on the front or back view.
7. **Patient, Ask.** Type "Can I change my insulin dose?": the plan, and only the doctor changes a dose. Then "When is my next appointment?": answered from the record the doctor just checked.
8. **Patient, Today.** **Simulate: low sugar reading**. Then **Family**: the alert, **I saw her take them**, **Call her**, **Emergency card**.
9. **Doctor, Salma.** Pregnancy targets set by her obstetrician, and the CGM card's "falling fast" alert. **AI checks** shows what each AI part falls back to.

## Project layout

```
CONTEXT.md                 idea (verbatim), decisions, feature map, status
docs/annex-a.md            Annex A draft (idea submission)
docs/annex-b.md            Annex B project sheet
docs/architecture.md       how the parts fit, with a diagram
docs/pitch.html            3D interactive pitch, opens offline (arrow keys, F for full screen)
asr/, ocr/                 local speech to text and record OCR services
predict/                   risk model trainer (ShanghaiT2DM)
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

Stack: React 19, Vite 8, TypeScript, Tailwind CSS 4, three.js with React Three Fiber, lucide icons. Python services for speech (Vosk) and OCR (Ollama). No server database yet: app data lives in the browser, from `mock.ts`.

## Rules for working on it

- **Branch.** Work on `ui-design`, or branch from it and open a pull request. Pull before you start.
- **CONTEXT.md.** When a feature lands or a decision changes, update its feature map and decisions table in the same commit. It keeps us on the original idea.
- **Medical safety.** Alerts come from fixed rules on thresholds the clinician sets. The AI only explains, summarises and parses. It never changes a dose, diagnoses or decides urgency.
- **Honest data.** Label each event verified (pen cap) or self-reported. Put the `<Sim />` tag on anything running on simulated data. All patient data is fictional.
- **Wording.** Plain, short sentences, sentence case, no em dashes. The patient screens use the Atkinson Hyperlegible font and large tap targets for older users.

## Not built yet

Server database with role-based access, pen-cap firmware (ESP32, BLE), multi-doctor portal, symptom log. See the status list in [CONTEXT.md](CONTEXT.md).
