# Harboucha: questions and answers

Short answers for the jury, the mentors and anyone new to the project. Numbers come from the
business plan, the reports in `reports/` and the README. All patients are fictional.

## The idea

### What is Harboucha?
A care circle for people with diabetes. The patient, the family and the doctor share one record.
The patient gets one simple screen in her language, the family gets early warnings, and the
doctor gets a summary before each visit. "Harboucha" (حربوشة) means a pill in Tunisian Darija.

### Which problem does it solve?
Between visits, nobody sees what really happens: which medicine was taken, where she injected,
whether the evening sugar rose. Family and doctors find out late, sometimes after a low sugar
at the wheel or a visit to the emergency room.

### Who is it for?
Older people with diabetes on several medicines, often insulin. Their children, who worry and
want to help, and their doctors.

### How many people is that in Tunisia?
About 1.39 million adults have diabetes, about 950,000 of them diagnosed (IDF Diabetes Atlas
2025). We estimate 75,000 to 140,000 are on insulin. That is an assumption, to confirm with CNAM data.

### What makes it different from a reminder app?
Three people see the same record, each event says where it comes from (pen cap, the patient,
or confirmed by family), and it speaks Darija. A reminder app talks only to the patient.

## How it works

### What does the patient see?
Today's medicines and sugar checks, the prednisone step if she has one, a map of injection
sites, a short mood check, and an Ask tab. She can type or speak in Darija, French, Arabic or English.

### What does the family see?
Alerts they can act on, an "I saw her take them" button, a "Call her" button, and an emergency
card the patient approved.

### What does the doctor see?
The patient list, alerts, a glucose chart, a dose grid, a 3D injection map, a risk forecast for
the next 12 hours, a pre-visit summary where every line names its source, and a paper record scan.

### Does the app change doses?
Never. Doses come from the doctor. If the patient asks to change a dose, the app shows her plan
and says only her doctor can change it.

### Who decides when to alert?
Fixed rules on limits the doctor sets, for example under 70 mg/dL. AI can raise an alert but
never lower one.

### Where is AI used?
Only in three places: reading a paper record (OCR), turning Darija speech into text, and
estimating the risk of a low or a high sugar. Everything else is fixed, tested rules.

## The paper record scan (OCR)

### How does it work?
The doctor starts a scan on the computer, scans a QR code with a phone and photographs the
paper fiche. A vision model running on our own computer (Qwen3-VL-4B, through Ollama) reads 14
fields and draws a box around each value, with a confidence score.

### How accurate is it?
On our synthetic fiches: 13 of 14 fields exact in French, 12 of 14 in Arabic. We have not tested
real patient handwriting yet. On a handwritten prescription it read the patient's name and the
doctor's name correctly. It does not yet read free-form prescriptions into the medicine list.

### How fast is it?
About 23 seconds per photo on a GTX 1660 Ti laptop GPU, and 30 seconds in our last test.
Several doctors at once wait in a queue: about 2.5 fiches a minute.

### What if it reads something wrong?
Medicines, Arabic text and any field under 85% confidence wait for the doctor to check and
correct. Nothing goes into the record before the doctor confirms it.

### Why not use ChatGPT or Gemini?
Health records sent out of Tunisia need INPDP approval (law 2004-63, article 52). Our models run
on our own computer, so the photo never leaves it.

## Darija and the Ask tab

### Does it really understand Darija?
Speech to text runs on our computer with a Tunisian model (LinTO ar-TN on Vosk). Its word error
rate is 16 to 38%, so the app always shows "I heard: ..." and the patient confirms. Typed Darija
such as "rasi ydour" is recognised as a symptom.

### How does it answer questions?
Only from the fields of her record that the doctor confirmed. If the record has not been
checked yet, the question goes to the doctor. Symptoms always get "call your doctor" and SAMU 190.

### What if the phone has no Arabic voice?
The answer is shown as text. Each AI part has a fallback, listed on the doctor's AI checks panel.

## The risk model

### What does it predict?
Each evening, the chance of a low under 70 mg/dL tonight, and of a high over 250 mg/dL in the
next 12 hours, from the day's readings, tonight's insulin and whether dinner was eaten.

### What data was it trained on?
ShanghaiT2DM: 100 people with type 2 diabetes, 1,077 nights. It is a public dataset. It has not
been checked on Tunisian patients yet.

### How good is it?
AUROC 0.77 for a low tonight and 0.83 for a high in 12 hours. At our alert line it catches about
a third of night lows, which is why the fixed rules stay in charge.

### Why a simple model?
We compared 7 models, including XGBoost and random forest. With 100 people, the simple logistic
regression was as good or better, it is better calibrated, it runs in the browser, and the doctor
can see why it gave each score.

## Data, privacy and security

### Where is patient data today?
Only fictional patients, stored in the browser. Nothing is sent to a server except a fiche photo
to the OCR on our own computer.

### Where will it be for real patients?
On servers in Tunisia, with INPDP approval first. We plan PostgreSQL with row-level security, so
a doctor sees only her patients and a family member only the patient who invited them.

### How do people sign in?
Planned: Better Auth, stored in our own database, with two-factor sign-in for doctors. The
prototype has no real accounts.

### What protects the OCR today?
A key on the OCR server, a QR link that expires after 15 minutes, and no logging of record contents.

### Who can see the patient's data?
Only the people she chooses. She invites her family and can remove them. She approves what goes
on the emergency card.

## The product

### Is it a phone app or a website?
Both. It is an installable web app: the same code opens in a browser or installs on the phone's
home screen.

### Which languages?
English, French and Arabic (right to left) in the interface, and Darija for questions and speech.

### What is real and what is simulated?
Built and tested: glucose rules, answers from the record, family alerts, the OCR, Darija speech to
text, the risk model, the installable app. Simulated and labelled in the app: the pen cap, the
glucose sensor stream, heart-rate stress and SMS. Not built yet: the server database, real
sign-in and the pen-cap firmware.

### How do you know it works?
97 automated tests (80 for the app, 13 for the OCR, 4 for the model trainer), plus OCR and model
benchmark reports you can regenerate.

### What is it built with?
React, TypeScript, Vite and Tailwind for the app, three.js for the 3D views, Python for the OCR,
speech and model services, Ollama for the vision model.

## Business

### Who pays?
The patient uses it for free. The family pays for alerts to the whole family. The doctor pays for
the time saved. Later, clinics pay for an installation on their own server.

### What are the prices?
Patient Basic: free. Family Plus: 9 TND a month. Doctor Solo: 79 TND. Doctor Pro: 149 TND.
Clinic: from 499 TND. Prices include VAT. Every safety alert is in every plan, the free one too.

### Why 9 TND for families?
A year (90 TND) costs about one or two private consultations. We will test 9 against 12 with
the first 50 families.

### Why 79 TND for doctors?
About one specialist consultation a month. If it saves 5 minutes per diabetic visit, it pays for
itself in the first week.

### What does it cost to run?
About 581 TND a month: card fees, SMS, a server in Tunisia, a rented RTX 3090 GPU and the domain.
Maintenance is variable and will be set later. Salaries, rent and marketing are not included.

### Why an RTX 3090?
Its 24 GB of memory holds the fiche reader and a Darija language model at the same time, with room
for a queue of doctors, and it is one of the cheapest 24 GB cards to rent. Rented abroad, it only
sees fictional data.

### When do you break even?
Each Doctor Solo leaves about 62.86 TND a month after VAT, card fees and hosting. 10 Doctor Solo
subscriptions cover the running cost.

### What is the three-year goal?
About 0.5 million TND a year by year 3, from 5,000 families on yearly plans and 60 doctors. These
are goals, not forecasts. Clinics and NGO programs are not counted.

### What are the next stages?
Pilot in 2027 with 5 doctors and 50 families after INPDP approval, a paid launch, then clinics in
2028, then a clinical study so insurers can pay.

### Who are the competitors?
Practice software exists abroad, for example Cabidoc in Morocco and Odaiji in France, but it is
for the doctor only. We found no public Tunisian price. Harboucha connects the patient, the family
and the doctor.

## Limits and honesty

### Is it ready for real patients?
No. It is not validated for clinical use. It needs a clinician review, INPDP approval, and tests
on real, consented records.

### What are the biggest risks?
Trust and approval come first: clinical validation and INPDP approval before any sale. Then
whether families pay, which we will test with the first 50.

### What would you do with more time?
Clinician review of the rules and wording, a native Darija review, OCR on real fiches, the model
checked on Tunisian patients, the server database with sign-in, and the pen-cap firmware.
