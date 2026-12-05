# Harboucha UML

Diagrams of the prototype as built, plus the target design with a database (marked *planned*).
They are written in Mermaid, so GitHub draws them; paste one into https://mermaid.live to export a PNG.
The short architecture overview is in [architecture.md](architecture.md).

## 1. Use cases

```mermaid
flowchart LR
  P((Patient))
  F((Family))
  D((Doctor))
  subgraph Harboucha
    UC1[Sign in and choose a role]
    UC2[Daily mood check-in]
    UC3[Log a dose: I took it]
    UC4[Enter a sugar reading in mg/dL, g/L or mmol/L]
    UC5[Pen cap off: choose injection site]
    UC6[Ask a question by text or voice]
    UC7[Receive low or high alert]
    UC8[Confirm a dose: I saw her take them]
    UC9[Open emergency card, SAMU 190]
    UC10[See own patients, alerts, risk forecast]
    UC11[Scan a paper fiche: OCR]
    UC12[Check and confirm each OCR field]
    UC13[Read AI checks and incidents]
    UC14[Read patient questions]
  end
  P --- UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC7 & UC9
  F --- UC1 & UC7 & UC8 & UC9
  D --- UC1 & UC10 & UC11 & UC12 & UC13 & UC14
  UC11 -. includes .-> UC12
  UC4 -. may trigger .-> UC7
```

## 2. Components and deployment (prototype)

```mermaid
flowchart TB
  subgraph Browser["Browser or phone (installable web app, Vercel)"]
    UI[React views: Patient, Family, Doctor]
    Store[State store + localStorage]
    Rules[Glucose rules]
    Risk[Risk model: logistic regression, risk-model.json]
    Rec[Record answers: keyword intent + template]
    Sup[Supervisor: guards, breaker, health, incidents]
    OCRc[OCR client: jobs, polling, timeouts, key]
    ASRc[Speech client]
    UI --> Store --> Rules & Risk & Rec
    Sup -. watches .-> Risk & Rec & OCRc & ASRc
  end
  subgraph Laptop["Clinic laptop (GPU)"]
    OCR[ocr/server.py :8002<br/>auth, bounded queue, worker, metrics]
    Q[(Job queue)]
    OLL[Ollama: Qwen3-VL-4B]
    ASR[asr/server.py :8001<br/>Vosk + LinTO ar-TN]
    OCR --> Q --> OLL
    OCR -- /asr/* --> ASR
  end
  Tunnel{{Cloudflare tunnel HTTPS}}
  OCRc -- Bearer key --> Tunnel --> OCR
  ASRc --> Tunnel
  Phone[Phone camera page /scan/:id] -- one-time session id --> Tunnel
```

## 3. Domain classes

```mermaid
classDiagram
  class Profile {
    role: patient | family | doctor
    name: string
    age?: number
    doctorId?: string
  }
  class Doctor {
    id: string
    name: string
    specialty: string
  }
  class Patient {
    id: string
    name: string
    age: number
    doctor: string
    conditions: string
    review: review | watch | stable
    nextVisit: string
  }
  class Med {
    id: string
    name: string
    dose: string
    time: string
    injection: boolean
  }
  class DoseLog {
    status: ok | family | missed | due
  }
  class Reading {
    valueMgdl: number
    time: string
  }
  class Alert {
    level: high | mid | info
    title: string
    text: string
  }
  class RecordState {
    status: none | review | confirmed
    confirmedOn: string
  }
  class FieldRead {
    state: pending | ok | wrong
    read: string
    conf: number
    box: x1,y1,x2,y2
  }
  class Prediction {
    target: hypoTonight | hyperNext12h
    p: number
    tier: green | amber | red
  }
  class Answer {
    intent: Intent
    text: string
    from: string[]
    toDoctor: boolean
  }
  class Supervisor {
    validReading(n)
    unknownNumbers(answer, record)
    modelProblems(model)
    checkAll()
  }
  class Breaker {
    failures: number
    limit = 3
    open: boolean
    ok()
    fail(why)
  }
  class Incident {
    part: string
    text: string
    time: string
  }
  Doctor "1" --> "*" Patient : treats
  Profile ..> Doctor : patient links by name
  Patient "1" *-- "*" Med
  Med "1" --> "*" DoseLog
  Patient "1" *-- "*" Reading
  Patient "1" *-- "1" RecordState
  RecordState "1" *-- "14" FieldRead
  Reading ..> Alert : rules may raise
  Patient ..> Prediction : features of today
  RecordState ..> Answer : only when confirmed
  Supervisor --> Breaker
  Supervisor --> Incident : logs
```

## 4. Sequence: scanning a fiche (asynchronous job with queue and timeouts)

```mermaid
sequenceDiagram
  actor Doc as Doctor
  participant App as Web app
  participant Srv as OCR server
  participant Q as Queue (max 8)
  participant W as Worker
  participant M as Ollama Qwen3-VL
  Doc->>App: choose photo
  App->>Srv: POST /jobs (Bearer key, photo)
  alt wrong key
    Srv-->>App: 401
  else queue full
    Srv-->>App: 503 + Retry-After
  else accepted
    Srv->>Q: put job
    Srv-->>App: 202 {jobId, position, eta}
    loop every 1 to 2 s, each request 15 s timeout, whole scan 5 min
      App->>Srv: GET /jobs/{id}
      Srv-->>App: queued (position) / running / done / failed
    end
    W->>Q: take next job
    W->>M: system prompt (cached) + image, timeout 150 s
    M-->>W: JSON fields + token probabilities
    W->>W: check every value (drugs, doses, dates)
    W-->>Srv: done or failed (504 if too long)
    App->>Doc: fields with boxes and confidence
    Doc->>App: confirm or correct each field
  end
```

## 5. Sequence: risk of a low tonight

```mermaid
sequenceDiagram
  actor P as Patient
  participant App as Patient app
  participant R as Glucose rules
  participant ML as Risk model
  participant S as Supervisor
  actor F as Family
  actor D as Doctor
  P->>App: insulin taken, no dinner
  App->>R: today's readings
  S->>ML: modelProblems() before use
  App->>ML: features (lowest today, fasting, no dinner...)
  ML-->>App: p = 33%, tier amber
  R-->>App: rule tier
  App->>App: final tier = higher of model and rules
  App-->>F: alert "risk of a low tonight"
  App-->>D: alert on dashboard
```

## 6. Sequence: answering a question from the record

```mermaid
sequenceDiagram
  actor P as Patient
  participant A as Ask tab
  participant I as intentOf (keywords)
  participant Rec as Confirmed record
  participant S as Supervisor
  participant D as Doctor questions
  P->>A: question (typed or spoken)
  A->>I: classify
  alt record not confirmed, intent unknown, or dose change
    A-->>P: fixed reply, the doctor will see it
    A->>D: add question
  else known intent
    A->>Rec: read the field
    A->>A: fill the sentence template
    A->>S: unknownNumbers(answer, record)
    alt a number is not in the record
      A-->>P: blocked, sent to the doctor
    else
      A-->>P: answer + "from your record"
    end
  end
```

## 7. State: OCR job

```mermaid
stateDiagram-v2
  [*] --> queued: POST /jobs accepted
  queued --> running: worker takes it
  queued --> failed: cancelled, or waited longer than 300 s
  running --> done: fields read and checked
  running --> failed: model error or longer than 150 s
  done --> [*]: deleted after 10 min
  failed --> [*]: deleted after 10 min
```

## 8. Target design with a database (planned)

```mermaid
flowchart LR
  App[Web app] -- HTTPS + session cookie --> API[API server<br/>Better Auth: sessions, roles, 2FA for doctors]
  API -- writes --> PG[(PostgreSQL primary<br/>row-level security, encrypted at rest)]
  PG -- streaming replication --> RO[(Read replica)]
  API -- reads dashboards --> RO
  API -- every access --> AU[(Append-only audit table)]
  API -- jobs --> OCR[OCR queue on the clinic GPU]
  PG -- nightly encrypted backup --> BK[(Backup in Tunisia)]
```
