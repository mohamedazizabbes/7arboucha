# Harboucha business plan

A care circle for older Tunisians on insulin: the patient, the family and the doctor share one checked record.
All prices are **proposals to test** with families and doctors. Every number below says where it comes from,
or is marked **assumption** with what would confirm it.

---

## 1. In one paragraph

The patient uses Harboucha for free. Their **family** pays a small monthly fee for voice in Darija, alerts for
the whole family and an SMS for a relative without a smartphone. Their **doctor** pays for the time saved:
the paper fiche read for them and a summary ready before each visit. Later, **clinics** pay per patient for
an installation on their own server. The patient is the user, but the family and the doctor are the buyers.

---

## 2. Who has the problem, and how many

| | Number | Source |
|---|---|---|
| Adults with diabetes in Tunisia | 1.39 million (16% of adults) | IDF Diabetes Atlas 2025 |
| Of them, not diagnosed | 31.7%, so about **950,000 diagnosed** | IDF Diabetes Atlas 2025 |
| Type 2 share | about 90% | IDF |
| Tunisians aged 60 or more | 2.02 million (16.9%) | INS census 2024 |
| Smartphone ownership | 84% | National survey, 2026 |
| Doctors in Tunisia | about 19,900 | Business News, 2026 |
| Private consultation fee | GP 40 to 55 TND, specialist 55 to 80 TND (scale announced January 2025, then reported suspended: to confirm) | Conseil national de l'Ordre des médecins, via Webdo and L'Économiste maghrébin |

**Our segment: diagnosed people on insulin.**
- Assumption: 8 to 15% of diagnosed patients use insulin, so **75,000 to 140,000 people**.
- Why that range: a primary-care study in Sousse and Monastir found 7.9%; specialist clinics see more.
- To confirm with CNAM data (insulin reimbursements).

| Market size | Definition | Size |
|---|---|---|
| Total (TAM) | All diagnosed adults with diabetes | about 950,000 |
| Served (SAM) | Diagnosed and on insulin | 75,000 to 140,000 |
| Year-3 goal (SOM) | Families on a paid plan | **5,000** (4 to 7% of the served market) |

---

## 3. The offer: five packs

Safety is never sold: **every safety alert is in every pack, the free one too.**

| Pack | Who pays | Price (VAT included) | What is included |
|---|---|---|---|
| **1. Essentiel** | nobody | 0 TND | Doses and injection sites, 1 family member, push alerts, 1 critical SMS a month |
| **2. Famille** | the family | **9 TND a month or 90 TND a year** | Voice assistant in Darija, the whole family, pre-visit PDF, 25 SMS a month |
| **3. Cabinet Solo** | the doctor | **89 TND a month or 890 TND a year** | Paper fiche OCR, pre-visit summaries, up to 100 patients, 40 SMS a month |
| **4. Cabinet Pro** | busy practice | **149 TND a month or 1,490 TND a year** | Unlimited patients, secretary access, priority OCR, 150 SMS a month |
| **5. Clinique** | clinic | **35 TND per patient a year**, minimum 200 patients, + 1,500 TND setup | Installed on the clinic's own server (data never leaves), several doctors |

Yearly plans cost 10 months: 2 months free, to keep families for a full year.

---

## 4. Why these prices

### Famille, 9 TND a month
- **Who:** the son or daughter, often working, who worries about a parent on insulin.
- **Value:** being told at once about a low, a missed dose or insulin taken without dinner, instead of finding out too late.
- **Anchor:** a year (90 TND) costs about **one or two private consultations** (40 to 80 TND each).
- **Why 9 and not 15:** our first pitch said 15 TND. At 9 TND, families can try it more easily (the lowest-income families stay on the free pack, which keeps every alert). The margin stays high (section 5). We will test 9 against 12 with the first families.

### Cabinet Solo, 89 TND a month
- **Value for the doctor:** no typing the paper fiche (the OCR reads 14 fields in about 23 s), and a one-page summary before each visit (doses taken, lows, injection sites, the patient's questions).
- **Anchor:** about **1 to 1.6 specialist consultations** a month. If it saves 5 minutes per diabetic visit, it pays for itself within the first few patients.
- **Reference points abroad:** practice software costs about 200 MAD a month in Morocco (Cabidoc) and 120 EUR a month in France (Odaiji). We found no public price in TND: to ask Tunisian vendors.

### Cabinet Pro, 149 TND a month
- For practices that follow more than 100 patients and have a secretary.
- Costs us more (150 SMS, more OCR, priority in the OCR queue), so it is priced at about 1.7 times Solo, not double.

### Clinique, 35 TND per patient a year
- 300 patients = 10,500 TND a year (875 TND a month).
- Installed on the clinic's server, so health data stays in the clinic. That helps with INPDP approval (law 2004-63).
- The setup fee (1,500 TND) pays for installation and training. The minimum (200 patients) covers our support time.

---

## 5. Unit economics (corrected)

### Unit costs we use

| Cost | Value | Status |
|---|---|---|
| VAT | 19% | Standard Tunisian rate. Prices are VAT included, so **revenue = price / 1.19** |
| SMS through a Tunisian aggregator | 0.060 TND per SMS | **Assumption.** International gateways charge about 0.20 to 0.28 USD (0.6 to 0.9 TND), 10 times more, so we must use a local aggregator. Get a written quote from Ooredoo, Tunisie Telecom or a local aggregator |
| Hosting, database and backups | 0.05 TND per patient a month | **Assumption**: a server stack of about 300 TND a month for 6,000 patients |
| Doctor account (dashboard, storage) | 0.50 to 1.00 TND a month | Assumption |
| OCR on our GPU | 0.02 TND per fiche | Measured: 2.5 fiches a minute on one GPU (`reports/ocr-performance.md`). Assumes a GPU machine of about 400 TND a month |
| Card payment fee | 2% | **Assumption**: to confirm with the payment provider |
| App stores | 0 | We are an installable web app: no 15 to 30% store fee |
| Push notifications | 0 | Web Push is free |

### Margin per pack (per month)

| Pack | Price VAT incl. | Revenue (no VAT) | Cost, all SMS used | Cost, typical month* | Gross profit (all SMS used) | Gross margin |
|---|---|---|---|---|---|---|
| Essentiel | 0 | 0 | 0.11 | 0.11 | -0.11 | acquisition cost |
| Famille | 9.00 | 7.56 | 1.70 | 0.50 | 5.86 | **77%** |
| Cabinet Solo | 89.00 | 74.79 | 5.00 | 2.90 | 69.79 | **93%** |
| Cabinet Pro | 149.00 | 125.21 | 14.50 | 7.90 | 110.71 | **88%** |
| Clinique (300 patients) | 875.00 | 735.29 | about 198 | | 537 | **73%** |

\* Typical month: SMS are sent only when there is a risk, so we assume 5 SMS for a family and 40 for Pro.
Clinique cost: 1 SMS per patient a month, about 4 hours of support at 40 TND, and 20 TND for updates (all assumptions).

### What we corrected in the first table
1. **VAT.** Margins were computed on prices with VAT. The 19% belongs to the state, so the revenue is price / 1.19.
   Famille brings in 7.56 TND, not 9.
2. **One SMS price.** The first table implied a different price per SMS in each pack.
   We now use one price (0.060) everywhere, to be replaced by the real quote.
3. **Card fees** were missing (2%).
4. **"Net margin" was gross profit.** Net margin also subtracts salaries, rent and marketing (section 7).
5. **Prices on the pitch slide differ** (Famille 15, Cabinet 79). The slide must be updated to this lineup, or this plan changed back.

### Running costs: AI, hosting, SMS, domain, upkeep

**The Darija model costs nothing to buy.** In our test of 40 made-up messages, the small local model (Qwen3-VL-4B)
caught 5 of 5 urgent messages in French, English and standard Arabic, but only 1 of 7 in Darija.
Open models already trained on Tunisian Darija exist and are free to download:
ESPRIT-Derja-Qwen3-8B (Qwen3-8B tuned on about 7,000 Tunisian examples, Arabizi included),
Labess-7b-chat (Linagora, Apache-2.0) and TounsiLM-8b.
We will test them on the same 40 messages, keep the best, then fine-tune it on mood messages that a Tunisian clinician has reviewed.
What we pay for is the GPU that runs it, not the model.
The word list stays as the safety floor: the model can add a flag, never remove one.

**Health data stays in Tunisia.** Sending patient data to a server abroad needs INPDP approval (law 2004-63).
So the servers below are rented from a Tunisian host. A cheaper GPU abroad is not an option for real patients.

| Cost | Monthly (TND) | Status |
|---|---|---|
| GPU server in Tunisia, 16 GB: Darija model (8B, 4-bit, about 5 GB) and OCR model (4B, about 3.3 GB) on one card | 600 | **Assumption**, to replace with a written quote. Up from the 400 TND OCR-only machine above |
| App server and PostgreSQL in Tunisia (VPS), with backups | 120 | **Assumption**, to quote. Includes the 0.05 TND per patient line above |
| Domain harboucha.tn | about 2 (about 20 a year) | .tn renewal is listed at 4.49 EUR excl. VAT by OVH. Needs a company registered in Tunisia |
| SMS | 0.060 per SMS | Same assumption as above; counted in each pack's margin |
| Upkeep: updates, security fixes, monitoring, part-time developer | 500 | **Assumption**: about 1 day a week |
| Fine-tuning the Darija model (a few GPU hours, 2 to 4 runs a year) | about 50 | **Assumption**: 150 to 300 TND a run |
| Clinician review of the word lists and test messages (2 sessions a year) | about 50 | **Assumption**: about 300 TND a session |
| **Fixed total** | **about 1,320 TND a month** | SMS not included (variable) |

**What covers it:** one Cabinet Solo brings about 70 TND of gross profit a month (table above),
so about **19 doctors on Cabinet Solo** pay the whole running cost. Families add to that.

**Phase 0, the demo:** zero cost. Everything runs on the team laptop (Ollama, 6 GB GPU), with fictional data only.

---

## 6. How we get customers

1. **Doctors first.** A doctor sets up the app during the visit and invites the family. One doctor brings their diabetic patients.
2. **The free pack** gets the patient in; the family is invited from the patient's phone.
3. **Upgrade moment:** the first alert the family receives ("insulin taken, no dinner"). Families see the value at that moment.
4. **Clinics** once 2 or 3 doctors use it and the server version exists.
5. **Later:** insurers and mutual funds (CNAM, private insurers) if a study shows fewer emergency visits for lows.

---

## 7. Revenue goal and break-even

### Year-3 goal (a goal, not a forecast)

| Line | Count | Price a year (VAT incl.) | Total VAT incl. |
|---|---|---|---|
| Families, yearly plan | 5,000 | 90 | 450,000 |
| Cabinet Solo | 45 | 890 | 40,050 |
| Cabinet Pro | 15 | 1,490 | 22,350 |
| Clinics, 300 patients | 2 | 10,500 | 21,000 |
| **Total** | | | **533,400 TND** (448,000 without VAT) |

With the old prices (Famille 150, Cabinet 79) the same counts gave about 0.8 million. The lower family price
must bring **more families**, not the same number, to make up for it.

### Break-even
Fixed costs (salaries, rent, marketing, clinical study) are not decided yet, so here is the rule to apply:

> Families needed to break even = fixed costs a year / profit per family a year

- Profit per family a year (yearly plan): 90 / 1.19 = 75.6 TND, minus about 20 TND of costs (all SMS used) = **about 55 TND**.
- Example only: with 150,000 TND of fixed costs a year, we would need about 2,700 families, or fewer with doctors and clinics paying too.

---

## 8. What must happen before selling

| Step | Why |
|---|---|
| INPDP authorisation | Health data is sensitive data under law 2004-63; sending it abroad needs approval (art. 52) |
| Database and accounts | PostgreSQL + Better Auth hosted in Tunisia (see `docs/jury-answers.md`) |
| Clinical validation | Test the alerts and the risk model with Tunisian patients and a supervising doctor |
| SMS contract | Real price per SMS, sender name approved |
| Payment provider | Card and mobile payment in TND, real fee |
| Price test | 9 against 12 TND with the first 50 families; 89 with the first 10 doctors |

---

## 9. Risks

| Risk | What we do |
|---|---|
| Families do not pay | The free pack keeps every alert. We earn from doctors and clinics first |
| SMS costs more than planned | The quota caps the cost. Push alerts are free; SMS only for a relative without a smartphone |
| Doctors have no time | Set-up takes one visit; the OCR fills the record |
| A wrong alert harms trust | Fixed rules on the doctor's limits stay in charge; the model can only raise an alert, never lower one |
| Regulation | On-premise clinic version; nothing leaves Tunisia |

---

## 10. Numbers to confirm (in order)
1. Real SMS price in TND (written quote).
2. Share of diabetic patients on insulin (CNAM).
3. Current consultation fees (the 2025 scale was reported suspended).
4. Tunisian practice-software prices in TND.
5. Card payment fee.
6. Willingness to pay: 9 against 12 TND (test).

## Sources
- IDF Diabetes Atlas, Tunisia: https://diabetesatlas.org/data-by-location/country/tunisia/
- Diabetes in Tunisia, one adult in six (La Presse, November 2026): https://www.lapresse.tn/2026/11/18/diabete-pres-dun-adulte-sur-six-touche-en-tunisie-deuxieme-taux-de-prevalence-au-maghreb/
- Doctors' fees 2025: https://www.leconomistemaghrebin.com/2025/01/06/tunisie-honoraires-medecins/ and https://www.webdo.tn/fr/?p=219079
- Doctors in Tunisia: https://businessnews.com.tn/2026/09/15/en-tunisie-mieux-vaut-ne-pas-tomber-malade-au-mauvais-endroit/1418462/
- Smartphone ownership: https://businessnews.com.tn/2026/07/30/du-smartphone-a-lia-la-grande-mutation-numerique-des-tunisiens/1412446/
- SMS prices to Tunisia (international gateways): https://sent.dm/en/resources/sms-pricing/tunisia-sms-pricing and https://www.twilio.com/en-us/sms/pricing/tn
- Practice software prices abroad: https://pabau.com/fr/blog/tarifs-cabidoc/ and https://pabau.com/fr/blog/tarifs-odaiji/
- Tunisian Darija models: https://huggingface.co/ESPRIT-Group/ESPRIT-Derja-Qwen3-8B-v2 , https://huggingface.co/linagora/Labess-7b-chat , https://huggingface.co/alabenayed/TounsiLM-8b
- .tn domain price and eligibility: https://www.ovhcloud.com/fr/domains/tld/tn/
