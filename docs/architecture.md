# Harboucha architecture

Full UML (use cases, classes, sequences, job states, planned database): [uml.md](uml.md).

Everything runs on one laptop. The phone and the doctor's browser load the same web app; the AI services run beside it and nothing is sent to the cloud by default (law 2004-63, art. 52: a health record sent abroad needs INPDP approval).

```mermaid
flowchart LR
  subgraph Browser["Web app (React, installable on a phone)"]
    P["Patient phone<br/>Today · Insulin · Ask"]
    F["Family phone<br/>alerts · emergency card"]
    D["Doctor dashboard<br/>alerts · risk · record scan · AI checks"]
    S[("Shared store<br/>fictional demo data")]
    R["Fixed rules<br/>glucose.ts · mood.ts · record.ts"]
    M["Risk model<br/>predict.ts + risk-model.json"]
    G["Safety supervisor<br/>supervisor.ts"]
    P --- S
    F --- S
    D --- S
    S --> R --> S
    S --> M --> S
    G -. checks .- R
    G -. checks .- M
  end
  ASR["Speech to text<br/>asr/server.py :8001<br/>LinTO ar-TN on Vosk"]
  OCR["Record OCR<br/>ocr/server.py :8002"]
  OL["Ollama<br/>Qwen3-VL-4B instruct"]
  OR["OpenRouter (optional)<br/>synthetic fiches only"]
  T["predict/train.py<br/>offline, ShanghaiT2DM"]
  P -- "/asr, WAV 16 kHz" --> ASR
  D -- "/ocr, fiche photo" --> OCR
  OCR --> OL
  OCR -. "key in ocr/.env" .-> OR
  T -- "weights" --> M
```

## Parts

| Part | What it does | Inputs, outputs | Where |
|---|---|---|---|
| Patient, family and doctor views | Three role views over one shared store | Taps, typed readings, voice, photos | `frontend/src/views/` |
| Glucose rules | Reading alerts (low under the doctor's limit, very low under 54, high, very high), risk alerts (insulin with no dinner, missed metformin), the day's planned sugar checks | Readings and logged events, per-patient targets set by the clinician | `frontend/src/rules/glucose.ts` |
| Answers from the record | Keyword intents in English, French, Arabic and Darija; answers only from fields the doctor confirmed; dose changes get the plan, never a dose | Question text, confirmed record | `frontend/src/rules/record.ts` |
| Risk model | Chance of a low tonight and of a high in the next 12 hours, with its top reasons. Rules set the floor: the model can raise an alert, never lower one | App features, logistic-regression weights | `frontend/src/rules/predict.ts`, `risk-model.json` |
| Safety supervisor | Health check per AI part with its fallback; microphone switched off after 3 failed transcriptions; answer guard blocks any dose number not in the record; model file check; incident log | Status of each part | `frontend/src/lib/supervisor.ts` |
| Speech to text | Tunisian Darija audio to text, shown back as "I heard: ..." for confirmation | 16 kHz mono WAV, Arabic-script text | `asr/server.py` (model not in git, see `asr/README.md`) |
| Record OCR | Reads 14 fields from a fiche photo with a box and a confidence each; checks medicine names, doses, dates, blood group, targets. Medicines, Arabic text and failed checks always wait for the doctor | JPEG or PNG, JSON fields | `ocr/server.py` |
| Trainer | Fits the risk model on CGM data sampled at fingerstick times; cross-validation grouped by person | ShanghaiT2DM Excel files, `risk-model.json` | `predict/train.py` |
| Offline app | Manifest and service worker; caches only the app's code, never patient data or `/asr` and `/ocr` requests | | `frontend/public/` |

## Simulated in this version

Pen-cap events (button), CGM stream, heart rate variability stress, SMS. All patients are fictional. There is no server database yet: the store lives in the browser.

## Versions

Qwen3-VL-4B instruct (Apache-2.0) through Ollama 0.40; LinTO `linto-asr-ar-tn-0.1` (Apache-2.0) on Vosk; React 19, Vite 8, TypeScript, Tailwind 4, three.js. Risk model trained 4 December 2026 with `predict/train.py`.
