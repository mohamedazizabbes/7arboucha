# Harboucha business plan

A care circle for older Tunisians on insulin. The patient, the family and the doctor share one checked record.
Every number below has a source, or is marked **assumption** with what would confirm it.
Prices checked in December 2026. 1 USD = about 3.0 TND (BCT average rate, 16 November 2026: 3.0501).

---

## 1. In one paragraph

The patient uses Harboucha for free. The **family** pays a small monthly fee for alerts to the whole family and SMS
for a relative without a smartphone. The **doctor** pays for the time saved: the paper fiche read for them and a
summary before each visit. Later, **clinics** pay for an installation on their own server. Safety is never sold:
every safety alert is in every plan, the free one too.

---

## 2. Who has the problem, and how many

| | Number | Source |
|---|---|---|
| Adults with diabetes in Tunisia | 1.39 million (16% of adults) | IDF Diabetes Atlas 2025 |
| Of them, not diagnosed | 31.7%, so about **950,000 diagnosed** | IDF Diabetes Atlas 2025 |
| Tunisians aged 60 or more | 2.02 million (16.9%) | INS census 2024 |
| Smartphone ownership | 84% | National survey, 2026 (Business News) |
| Doctors in Tunisia | about 19,900 | Business News, 2026 |
| Private consultation fee | GP 40 to 55 TND, specialist 55 to 80 TND (2025 scale, reported suspended: to confirm) | Webdo, L'Économiste maghrébin |

**Our segment: diagnosed people on insulin.** Assumption: 8 to 15% of diagnosed patients, so **75,000 to 140,000 people**.
A primary-care study in Sousse and Monastir found 7.9%; specialist clinics see more. To confirm with CNAM data.

| Market | Definition | Size |
|---|---|---|
| Total (TAM) | Diagnosed adults with diabetes | about 950,000 |
| Served (SAM) | Diagnosed and on insulin | 75,000 to 140,000 |
| Year-3 goal (SOM) | Families on a paid plan | 5,000 (4 to 7% of SAM) |

---

## 3. The plans

| Plan | Price a month (VAT incl.) | Limits | Who pays |
|---|---|---|---|
| **Patient Basic** | 0 | All safety alerts, 1 family member, push alerts, 1 critical SMS a month | nobody |
| **Family Plus** | **9 TND** | Whole family, pre-visit PDF, **25 SMS a month** | the family |
| **Doctor Solo** | **79 TND** | **50 patients, 50 AI scans a month** | the doctor |
| **Doctor Pro** | **149 TND** | **150 patients, 200 AI scans a month**, secretary access | busy practice |
| **Clinic** | **from 499 TND** | Installed on the clinic's server, several doctors, quote per size | clinic |

Yearly plans cost 10 months (Family Plus 90 TND, Doctor Solo 790 TND, Doctor Pro 1,490 TND).

### Why these limits
- **25 SMS (Family Plus).** SMS goes only to a relative without a smartphone and only on a risk. 25 covers almost one a day. Cost capped at 1.50 TND (25 × 0.060).
- **50 patients / 50 scans (Solo).** A scan is needed once per new paper fiche, and again when the fiche changes. 50 scans lets a doctor bring in all 50 patients in the first month. The limit sorts doctors by size; it is not a cost limit (section 5: a scan costs our GPU almost nothing).
- **150 / 200 (Pro).** 3 times Solo's patients, 4 times the scans, for a practice with a secretary that brings in old files.
- **Clinic from 499.** About 3.4 Pro plans: priced for several doctors plus installation and support on their server.

### Why these prices
- **Family Plus, 9 TND.** A year (90 TND) costs about one or two private consultations (40 to 80 TND). Our first pitch said 15; at 9 more families can try it, and the lowest-income families keep every alert on Basic. To test: 9 against 12 with the first 50 families.
- **Doctor Solo, 79 TND.** About one specialist consultation a month. If it saves 5 minutes per diabetic visit, it pays for itself in the first week. Practice software abroad: about 200 MAD a month in Morocco (Cabidoc), 120 EUR in France (Odaiji). No public Tunisian price found: to ask local vendors.
- **Doctor Pro, 149 TND.** 1.9 times Solo for 3 times the patients: the per-patient price falls for bigger practices.

---

## 4. Unit costs, with sources

| Cost | Value | Source | Status |
|---|---|---|---|
| VAT | 19% | Tunisian standard rate | Prices include VAT, so **revenue = price / 1.19** |
| Card payment (Konnect) | **1.3%** Tunisian cards and e-dinar, 2.9% foreign cards, no subscription | konnect.network/en/pricing (page undated) | Published; confirm in the contract |
| SMS (BipBip, Tunisian aggregator) | **0.060 TND** per SMS in the 90 TND pack (1,500 SMS), down to 0.040 at large volume | bip-bip.tn | Published; check whether the pack is monthly or one-off |
| SMS abroad, for comparison | 0.6 to 1.0 TND per SMS | sent.dm, esmsafrica.io | Why we use a local aggregator |
| App server (VPS in Tunisia) | Oxahost **from 18.66 TND excl. VAT** a month (about 22 TND incl.) | oxahost.tn | Entry plan. We budget **90 TND** for a bigger plan with backups: **assumption**, to quote |
| Domain harboucha.tn | **12 TND excl. VAT a year** (ATI listing) or 4.49 EUR (OVH) | whtop.com listing of ati.tn; ovhcloud.com | Third-party listing: confirm on ati.tn. Needs a Tunisian company |
| GPU, RTX 3090 (24 GB) rented abroad | **0.22 USD an hour**, about 161 USD (**about 490 TND**) a month full time | runpod.io RTX 3090 page; vast.ai from about 0.20 USD | Published. **Fictional or anonymised data only** (see below) |
| GPU server in Tunisia | no public price found | | **Assumption**: we budget the same 490 TND. Ask Tunisian hosts for a written quote |
| OCR per fiche | 2.5 fiches a minute on one GPU | measured, `reports/ocr-performance.md` | So one GPU reads up to 3,600 fiches a day |
| Hosting per patient | 0.05 TND a month | | **Assumption** |
| App stores | 0 | installable web app | No store fee |
| Push notifications | 0 | Web Push | Free |

### The GPU abroad: allowed for the demo, not for real patients
Health data is sensitive under law 2004-63 (27 July 2004). Sending personal data abroad needs prior INPDP
authorisation (art. 52, cited in the INPDP / Council of Europe health-data guide). So:
- **Now:** a rented GPU abroad is fine for fictional data.
- **With real patients:** the GPU runs in Tunisia (a Tunisian host, our office, or the clinic's own server).
- A cloud AI API (paid per scan) is ruled out for the same reason.

### Checking the GPT proposal
| Claim | Verdict |
|---|---|
| Tiers 0 / 9 / 79 / 149 / 499 | **Kept.** 79 matches the price on our first pitch slide |
| VPS 59 to 90 TND (Oxahost) | **Not found as such.** Published entry plan is 18.66 TND excl. VAT. 90 is our budget for a bigger plan, marked assumption |
| SMS 0.060 TND (BipBip) | **Confirmed** on bip-bip.tn, in the 90 TND pack |
| Konnect about 1.3% | **Confirmed** for Tunisian cards; 2.9% for foreign cards |
| RTX 3090 at 476 TND a month | **Close:** RunPod 0.22 USD/h × 730 h = 161 USD = about 490 TND. But it is abroad: not for real patients |
| One GPU serves many doctors with a queue | **Confirmed by our test:** 2.5 fiches a minute. 50 doctors scanning 50 fiches each = 2,500 fiches a month = about 17 GPU hours |
| 10 Doctor Solo: 790 − 90 − 476 = 224 TND left | **Wrong.** It forgets VAT and the card fee. Correct: 10 × 79 / 1.19 = 664, minus 10 Konnect, minus 25 hosting, minus 581 = **about 48 TND left** |

---

## 5. Margin per plan (one month)

| Plan | Price | Revenue excl. VAT | Konnect 1.3% | Other costs | Gross profit | Margin |
|---|---|---|---|---|---|---|
| Patient Basic | 0 | 0 | 0 | 0.11 (hosting + 1 SMS) | -0.11 | cost of getting a patient |
| Family Plus | 9 | 7.56 | 0.12 | 1.55 (25 SMS + hosting) | **5.89** | 78% |
| Doctor Solo | 79 | 66.39 | 1.03 | 2.50 (50 patients × 0.05) | **62.86** | 95% |
| Doctor Pro | 149 | 125.21 | 1.94 | 7.50 (150 × 0.05) | **115.77** | 92% |
| Clinic (entry) | 499 | 419.33 | 6.49 | 160 (4 h support at 40 TND, assumption) | **252.84** | 60% |

The GPU and the server are shared, so they sit in the fixed costs below, not in each plan.

---

## 6. Fixed costs and break-even

| Fixed cost a month | TND | Status |
|---|---|---|
| GPU server (in Tunisia for real patients) | 490 | Abroad price as a placeholder; Tunisian quote needed |
| App server and database (VPS, backups) | 90 | Assumption above the 22 TND entry plan |
| Domain | 1 | 12 TND a year |
| **Infrastructure** | **581** | |
| Maintenance: security updates, bug fixes, server checks (about 1 day a week of a developer, a fifth of a 1,500 to 2,500 TND monthly pay) | 500 | Assumption |
| **Total running cost** | **1,081** | Salaries, rent, marketing not included |

**Break-even rule:** plans needed = fixed costs / gross profit per plan.
- Infrastructure only (581): **10 Doctor Solo** (10 × 62.86 = 629).
- Infrastructure and maintenance (1,081): **18 Doctor Solo**, or 10 Solo + 2 Pro + 40 families.
- Maintenance starts at one day a week because the app is already built and the team builds new features itself. It grows to a full-time developer at the clinic stage (stage 3). "Maintenance" here is developer time, not a maintenance-software subscription.
- **When does our own GPU beat a pay-per-scan API?** At GPU cost / API price per scan. Example: 490 TND / 0.10 TND a scan = 4,900 scans a month. Below that, an API is cheaper, but it sends data abroad, so we cannot use it for real patients anyway. The API price per scan is an **assumption**.

---

## 7. Stages

| Stage | When | What happens | Spend a month | Exit test |
|---|---|---|---|---|
| **0. Demo** | now, December 2026 | Everything on the team laptop (Ollama, 6 GB GPU), fictional data | 0 | Working demo |
| **1. Pilot** | Q1 to Q2 2027 | INPDP declaration and authorisation. 5 doctors, 50 families, all free. VPS in Tunisia; OCR on the team's GPU laptop in Tunisia | about 180 (VPS + 1 SMS pack) | Doctors keep using it after 3 months |
| **2. Paid launch** | Q3 2027 | Family Plus, Doctor Solo, Doctor Pro, paid by Konnect. Price test 9 against 12 | 1,081 | 18 Doctor Solo equivalents: break-even on running cost |
| **3. Clinics** | 2028 | Clinic version on the clinic's server. 2 clinics | + support time | 2 signed clinics |
| **4. Insurers and hospitals** | 2029 | Clinical study on emergency visits for lows; talk to CNAM and private insurers | study budget | Study result |

### Year-3 goal (a goal, not a forecast)
| Line | Count | Price a year | Total incl. VAT |
|---|---|---|---|
| Family Plus, yearly | 5,000 | 90 | 450,000 |
| Doctor Solo, yearly | 45 | 790 | 35,550 |
| Doctor Pro, yearly | 15 | 1,490 | 22,350 |
| Clinic | 2 | 5,988 (499 × 12) | 11,976 |
| **Total** | | | **519,876 TND** (about 436,900 excl. VAT) |

---

## 8. How we get customers
1. **Doctors first.** The doctor sets up the app during the visit and invites the family.
2. **Basic** brings the patient in; the family is invited from the patient's phone.
3. **Upgrade moment:** the first alert the family receives ("insulin taken, no dinner").
4. **Clinics** once 2 or 3 doctors use it.

---

## 9. Before selling
| Step | Why |
|---|---|
| INPDP authorisation | Health data under law 2004-63; transfer abroad needs prior approval (art. 52) |
| Database and accounts in Tunisia | Data stays in the country |
| Clinical validation | Alerts and risk model tested with Tunisian patients and a supervising doctor |
| Written quotes | GPU server in Tunisia, VPS size, SMS contract, Konnect contract |

## 10. Risks
| Risk | What we do |
|---|---|
| Families do not pay | Basic keeps every alert; doctors and clinics pay first |
| SMS costs more | The quota caps it; push alerts are free |
| No Tunisian GPU host | Install a GPU at the clinic or our office (purchase price to quote) |
| A wrong alert harms trust | Fixed rules on the doctor's limits stay in charge; the model can add an alert, never remove one |

## 11. Numbers still to confirm
1. GPU server price in Tunisia (written quote).
2. VPS size and price (quote; 90 TND is a budget).
3. BipBip pack: monthly or one-off.
4. .tn price on ati.tn.
5. Share of diabetic patients on insulin (CNAM).
6. Willingness to pay: 9 against 12 TND.

## Sources
- IDF Diabetes Atlas, Tunisia: https://diabetesatlas.org/data-by-location/country/tunisia/
- Exchange rate: https://fr.allafrica.com/stories/202611180621.html
- Konnect pricing: https://konnect.network/en/pricing/
- BipBip SMS: https://bip-bip.tn/sms-tunisie
- Oxahost VPS: https://www.oxahost.tn/
- .tn domain: https://www.whtop.com/plans/ati.tn/157841 and https://www.ovhcloud.com/fr/domains/tld/tn/
- RTX 3090 rental: https://www.runpod.io/gpu-models/rtx-3090 and https://vast.ai/blog/how-much-does-it-cost-to-rent-a-gpu-in-the-cloud
- Health data and transfers (law 2004-63, art. 52, INPDP deliberations 2018): https://rm.coe.int/protection-des-donnees-personnelles-informer-les-patients-2784-3672-19/1680a8dd34
- SMS prices abroad: https://www.sent.dm/en/resources/sms-pricing/tunisia-sms-pricing
- Doctors' fees 2025: https://www.leconomistemaghrebin.com/2025/01/06/tunisie-honoraires-medecins/
- Practice software abroad: https://pabau.com/fr/blog/tarifs-cabidoc/ and https://pabau.com/fr/blog/tarifs-odaiji/
