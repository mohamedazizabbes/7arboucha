# ML prediction of hypo- and hyperglycaemia in type 2 diabetes: what a hackathon team should build (late 2026)

Scope note: research done 3 Dec 2026 using web search and full-text reads of the key papers (Liu 2026 Front Endocrinol, Zhao 2023 Sci Data). Many figures come from search-result snippets of papers whose full text was not read; these are marked "(snippet)". The evidence is mostly T1D or mixed for short-horizon CGM forecasting, and mostly hospital or EHR-based for T2D risk models.

## 1. CGM-based short-horizon (30-60 min) glucose and hypo forecasting

### Takeaway
On CGM data, 30-min forecasts reach RMSE of about 18-19 mg/dL and 60-min forecasts about 31-32 mg/dL on the OhioT1DM benchmark. A recent CGM foundation model claims about 15.6 mg/dL at 60 min. Hypo-alert sensitivity and specificity are often reported at 80-97% in controlled validations but fall on unseen patients. Nearly all of this evidence is T1D. These models need dense CGM (every 5-15 min), so they do not apply to the fingerstick-only demo patient. They fit the subset of patients who have CGM.

### Cited Findings
- 2021 meta-analysis of ML for hypoglycaemia in diabetes (mixed T1D/T2D): pooled sensitivity for *prediction* 0.80 (95% CI 0.72-0.86), specificity 0.92 — [Mujahid et al./JMIR meta-analysis, PMC7880810](https://pmc.ncbi.nlm.nih.gov/articles/PMC7880810) (snippet)
- Systematic review of T1D hypoglycaemia prediction algorithms found 19 models, about half of them ML; evidence is T1D-specific — [PMC9353679](https://pmc.ncbi.nlm.nih.gov/articles/PMC9353679) (snippet)
- A 2023 systematic review (Frontiers Public Health) grouped models into two families: simple or logistic regression on clinical data, and data-driven ML. CGM was the most common input — [Frontiers Public Health 2023](https://www.frontiersin.org/articles/10.3389/fpubh.2023.1044059) (snippet)
- A 2023 network meta-analysis compares ML models for BG level and adverse glycaemic events in DM — [PMC10696506](https://pmc.ncbi.nlm.nih.gov/articles/PMC10696506/) (snippet; numbers not extracted)
- A 2026 arXiv review covers glucose forecasting and hypoglycaemia classification (literature to June 2024, mostly T1D) — [arXiv 2601.11615](https://arxiv.org/pdf/2601.11615v1) (snippet)
- OhioT1DM BGLP Challenge 2020 results:
  - A univariate single-step RNN reached RMSE 19.21 mg/dL at 30 min and 31.77 mg/dL at 60 min — [KDH 2020 paper](https://radai.iu.edu/wp-content/uploads/2020/08/KDH_2020_paper_50.pdf) (snippet)
  - A GAN-based entry reached RMSE 18.34 ± 0.17 mg/dL and MAE 13.37 at 30 min, and about 32.3 mg/dL at 60 min — [KDH ECAI 2020 proceedings](https://folk.idi.ntnu.no/kerstinb/kdh/KDH_ECAI_2020_Proceedings.pdf) (snippet)
  - Only 8 of 16 accepted systems followed the challenge rules and were scored on identical test points. RMSE is protocol-dependent, so cross-paper comparisons are unreliable — [KDH ECAI 2020 proceedings](https://folk.idi.ntnu.no/kerstinb/kdh/KDH_ECAI_2020_Proceedings.pdf) (snippet)
- The Ohio 2020 genetic-programming paper used multivariate linear regression, random forest and two ARIMA variants as baselines. These classical models are the standard comparators — [CEUR Vol-2675 paper25](https://folk.idi.ntnu.no/kerstinb/kdh/ceur/paper25.pdf) (snippet)
- CGM foundation model CGM-LSM: one-hour RMSE 15.64 mg/dL on OhioT1DM without training on that dataset, versus a previous best of 31.97 mg/dL — [arXiv 2412.09727](https://www.arxiv.org/pdf/2412.09727) (snippet)
- Gluformer (2022) is a transformer with uncertainty quantification. It reports RMSE and APE across horizons and defines a hypo as <70 mg/dL in the forecast window — [arXiv 2209.04526](https://arxiv.org/pdf/2209.04526) (snippet)
- GluFormer (Lutsker et al., ICLR 2025) is a different model: a generative foundation model trained on >10 million CGM readings from 10,812 participants. It is evaluated on HbA1c forecasting, diabetes risk and CV mortality, not on short-horizon hypo RMSE — [ICLR 2025](https://iclr.cc/virtual/2025/37790); [arXiv 2408.11876](https://arxiv.org/pdf/2408.11876) (snippet)
- GlucoFM (2026 preprint), a dual-stream CGM foundation model, uses GluFormer as a baseline and reports PR-AUC — [HF papers 2605.30865](https://huggingface.co/papers/2605.30865.md) (snippet)
- GluPredKit is an open-source Python package (CLI: `glupredkit train_model ...`). It standardises preprocessing, BG prediction models, metrics and plots — [arXiv 2406.08915](https://arxiv.org/pdf/2406.08915); [JOSS](https://theoj.org/joss-papers/joss.06904/10.21105.joss.06904.pdf); [PyPI](https://pypi.org/project/GluPredKit)
  - A 2026 benchmark paper says GluPredKit focuses on end-to-end training and evaluation rather than head-to-head model comparison — [MetaboNet-Bench arXiv 2606.18640](https://arxiv.org/pdf/2606.18640) (snippet)
- GlucoBench is a curated list of CGM datasets with prediction benchmarks (CGM-only inputs) — [arXiv 2410.05780](https://arxiv.org/html/2410.05780v1)
- Evidence with T2D included:
  - Dave et al. (JMIR Diabetes 2021, 110 patients): >97% sensitivity and specificity at 30 and 60 min for sustained-event alerts, with false alerts under 25%. Sensitivity for all-event prediction on new patients was lower, about 74% at 60 min — [PMC8120423 Table 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120423/table/table4) (snippet)
  - A commercial-style low-glucose prediction feature in 92 participants (only 9 with T2D): sensitivity about 87% against capillary glucose and about 94% against CGM, specificity about 97-98%, mean lead time about 14.7 min — [PMC12812513](https://pmc.ncbi.nlm.nih.gov/articles/PMC12812513/) (snippet)
  - A 2020 nocturnal-hypo study with a CGM gradient metric, including T2D patients: about 88-90% sensitivity and specificity at a 30-min horizon — [PMC7655247](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7655247/) (snippet)

### Inferences
- For CGM patients, a strong and cheap baseline is a gradient-boosting regressor or classifier (LightGBM) on lagged CGM features: last value, slopes over 15/30/60 min, insulin and carbs on board, time of day. ARIMA and linear models are the comparators. LSTM, transformer and foundation models add complexity for gains of a few mg/dL that are hard to verify in a hackathon.
- Short (30-60 min) alerts are only actionable for the patient. A doctor or family member cannot do much with 15-30 min of warning. Hours-ahead risk such as "tonight" is better suited to doctor and family alerts.

### Gaps
- No T2D-specific 2024-2026 CGM forecasting benchmark with standard RMSE was found. GluPredKit's own published benchmark numbers were not retrieved.
- The GluFormer paper's hypo-specific metrics were not found.

## 2. Hypo-risk prediction without CGM (SMBG, medications, meals, clinical/EHR features)

### Takeaway
Hours-to-night risk models built from clinical, medication and recent glucose features reach AUROC of about 0.75-0.90 in external or independent validation; internal figures run higher. The best T2D-relevant analogue for the demo patient is Liu et al. 2026: a nocturnal hypo model in people aged ≥65 with T2D. Its top SHAP drivers were daytime lowest BG, fasting BG and daytime hypo, all of which fingersticks can approximate. A key caveat: PPV is low because events are rare. The Johns Hopkins 24-h model had a C-statistic of 0.90 but a PPV of only 0.09-0.13.

### Cited Findings
- **Liu et al., Front Endocrinol 2026 (nocturnal hypo in older T2D)** — [PMC12819298](https://pmc.ncbi.nlm.nih.gov/articles/PMC12819298/); [Frontiers](https://www.frontiersin.org/journals/endocrinology/articles/10.3389/fendo.2025.1685969/full)
  - Cohort: 1,128 patients aged ≥65 with T2D, Dalian, China, 2018-2024. Nocturnal hypo (NH) prevalence 25.5%.
  - NH definition: <3.9 mmol/L for >15 min between 21:00 and 06:00. Outcome labels came from FreeStyle Libre CGM; the features came from the EHR.
  - The 11 features: daytime lowest BG, fasting BG, daytime hypoglycaemia, daytime highest BG, waist circumference, gender, drinking, alpha-glucosidase inhibitor use, BMI, insulin use, age.
  - Models: stacking ensemble RF + ET + KNN with an Extra Trees meta-learner. Performance:

    | Validation | AUROC | Sensitivity | Specificity |
    |---|---|---|---|
    | Test (mean of 1,000 splits) | 0.926 | 0.853 | 0.826 |
    | Internal validation | 0.947 | — | — |
    | Independent validation (100 outpatients, NH 40%) | 0.874 | 0.800 | 0.782 |
    | Logistic regression / Lasso (test) | 0.855 | — | — |

  - SHAP: risk falls when daytime lowest BG is >4.5 mmol/L or fasting BG is >6.5 mmol/L.
  - Deployment: web calculator.
  - Limitations noted by the authors: single centre; no diet, activity or adherence data.
- Earlier logistic-regression NH models in older T2D (Kanazawa; Fang) reached AUROC of about 0.70-0.75. The same paper also cites Shao et al.: an LSTM for mild and severe hypo in 619 people (China and US, mixed DM types) with AUROC 0.93-0.97 — as cited in [PMC12819298](https://pmc.ncbi.nlm.nih.gov/articles/PMC12819298/)
- Glucose variability indices in older insulin-treated T2D (Klimontov & Myakina) gave accuracy 0.756, sensitivity 84%, specificity 62.1% — as cited in [PMC12819298](https://pmc.ncbi.nlm.nih.gov/articles/PMC12819298/)
- **Kronborg et al., bedtime prediction of NH in insulin-treated T2D**: uses CGM, meal and insulin data from 67 patients. Data are split into 24-h periods; the label is ≥15 consecutive min below 3.0 mmol/L in the following night. The authors report "acceptable accuracy" (AUROC not extracted) — [AAU VBN](https://vbn.aau.dk/en/publications/bedtime-prediction-of-nocturnal-hypoglycemia-in-insulin-treated-t); [PMC11089861](https://pmc.ncbi.nlm.nih.gov/articles/PMC11089861) (snippet)
  - A related 2024 version used 30 patients, with 60 of 496 periods showing NH — [PMC11089861](https://pmc.ncbi.nlm.nih.gov/articles/PMC11089861) (snippet)
  - A companion study found that wearable physical-activity features had limited impact on performance — [AAU VBN](https://vbn.aau.dk/da/publications/the-role-of-physical-activity-in-predicting-nocturnal-hypoglycemi/) (snippet)
- **Mathioudakis et al., JAMA Netw Open 2021 (inpatients)**: predicts glucose ≤70 mg/dL within a rolling 24 h after each BG measurement.
  - Inputs: 43 EHR predictors (static and time-varying). Models compared: LR, RF, naive Bayes and stochastic gradient boosting; SGB was best.
  - Internal C-statistic 0.90 (0.89-0.90), PPV 0.09, NPV 1.00. External validation C 0.86-0.88, PPV 0.12-0.13, NPV 0.99 — [PMC7794667](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7794667/) (snippet); [Endocrine News](https://endocrinenews.endocrine.org/?p=10787)
- Mathioudakis 2018 (BMJ Open DRC), insulin-associated hypo in non-critically ill adults: C-statistic 0.80 for clinically significant hypo. Predictors were weight, renal function and hospital insulin doses. The authors described the accuracy as "modest" — [BMJ Open DRC e000499](https://drc.bmj.com/content/6/1/e000499); [PMC5841507](https://pmc.ncbi.nlm.nih.gov/articles/PMC5841507/) (snippet)
- University hospital inpatients with diabetes, 18 models compared with 10-fold CV: XGBoost AUROC 0.96 versus logistic regression 0.75 — [PMC9244155](https://pmc.ncbi.nlm.nih.gov/articles/PMC9244155) (snippet; single site, cross-validated only)
- ADOCHBIU nomogram for hypo in elderly T2D inpatients: AUROC 0.871 — [PMC11602273](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11602273/) (snippet)

### Inferences
- The demo patient's app data maps well onto the Liu and Kronborg feature sets. The SMBG proxies are:
  - lowest fingerstick today (daytime lowest BG)
  - morning fingerstick (fasting BG)
  - any reading <3.9 today
  - highest reading today

  The app adds features these studies lacked:
  - insulin dose and time (glargine 18 U at 21:00)
  - dinner eaten or skipped, carb estimate
  - missed doses
  - steps
  - steroid dose and day of taper
  - age 68 and eGFR, if known

- Predict a nightly label ("hypo <3.9 mmol/L tonight 21:00-06:00 or next fasting <3.9") and a daytime label ("hyper >13.9 mmol/L or >16.7 mmol/L in next 6-12 h"). Granularity at the next-night or next-12-h level is achievable without CGM. 30-min horizons are not.
- Expect low PPV. Present the output as a risk tier, not a binary alarm.

### Gaps
- No published model was found that is trained purely on outpatient SMBG (1-5 per day) plus app logs for T2D on basal insulin. This is a real gap, and it is what the hackathon would be demonstrating.
- No sulfonylurea-specific outpatient hypo risk score was retrieved in this session.
- The Kronborg AUROC values were not extracted.

## 3. Hyperglycaemia on glucocorticoids (prednisone taper)

### Takeaway
No validated ML prediction model for steroid-induced hyperglycaemia was found. The physiology is well characterised and supports rules. With morning prednisone, glucose rises mainly from midday to midnight, peaking about 4-8 h after the dose, and returns towards baseline overnight. Fasting glucose under-detects the problem. Dose-based NPH or isophane insulin algorithms exist but come from inpatient settings.

### Cited Findings
- Short-term medium-dose prednisone in T2D raised glucose mainly from midday to midnight. Insulin secretion was suppressed, then insulin action decreased, and the effect dissipated overnight. The authors argue treatment should target a rapid-onset relative insulin deficiency lasting <24 h — [PMC8445406](https://pmc.ncbi.nlm.nih.gov/articles/PMC8445406) (snippet)
- Peak glucose effect is about 4-6 h after the dose. Fasting glucose is a weak screen and non-fasting (afternoon) measurements detect steroid-induced hyperglycaemia better — [CCJM review](https://www.ccjm.org/content/78/11/748.full.pdf); [Medicine Today endocrinology](https://endocrinology.medicinetoday.com.au/system/files/pdf/endocrinology_today/article/ET2014-04-026-LEE.pdf) (snippets)
- An Australian algorithm sets the initial isophane (NPH) insulin dose according to the morning prednisolone dose (10-50 mg range). Another guideline suggests starting basal-bolus at 0.3-0.5 U/kg/day for patients on glucocorticoids — [Medicine Today](https://endocrinology.medicinetoday.com.au/system/files/pdf/endocrinology_today/article/ET2014-04-026-LEE.pdf) (snippet, full dose table not extracted)
- A proof-of-concept study individualised subcutaneous basal-bolus dosing for prednisolone-associated hyperglycaemia in 23 inpatients, using 24-h infusion requirements — [PMC12598994](https://pmc.ncbi.nlm.nih.gov/articles/PMC12598994) (snippet)
- A 2024 review of glucocorticoid-induced hyperglycaemia — [EnM 2024.1951](https://dx.doi.org/10.3803/EnM.2024.1951) (not read)

### Inferences
- For the demo, implement steroid hyperglycaemia as a rule plus feature, not as an ML model. Rule: "prednisone dose today ≥ X mg AND afternoon or evening fingerstick missing or high → prompt a 14:00-18:00 fingerstick and flag hyper risk."
  - Use "current prednisone mg" and "hours since prednisone dose" as features in the ML model.
  - During the taper, the risk should fall day by day.
- Basal glargine at 21:00 does not match the afternoon steroid peak. As the taper lowers glucose, the same glargine dose combined with a skipped dinner increases nocturnal hypo risk. This is a clinically meaningful story for the demo, but it should be presented as clinician-reviewed logic, not as a validated model.

### Gaps
- No ML model or validated risk score was found for outpatient steroid-induced hyperglycaemia prediction.
- Exact dose-adjustment tables were not extracted.

## 4. Open datasets usable for training and validation (with access terms)

### Takeaway
ShanghaiT2DM is the best fit: 100 T2D patients with Libre CGM every 15 min, fingerstick CBG, insulin doses (pen, pump, IV), oral agents, labs and diet logs, available free on Figshare. CGMacros (PhysioNet, CC BY-NC-SA 4.0) has T2D but excludes insulin users. The T1D datasets (OhioT1DM, T1DEXI, DiaTrend) require DUAs or controlled access and are T1D-only.

### Cited Findings
- **ShanghaiT1DM / ShanghaiT2DM** (Zhao et al., Sci Data 2023) — [PMC9849330](https://pmc.ncbi.nlm.nih.gov/articles/PMC9849330/); Figshare collection DOI [10.6084/m9.figshare.c.6310860](https://doi.org/10.6084/m9.figshare.c.6310860)

  | | Patients | Files | CGM period | CGM readings | Mean TIR / TAR / TBR |
  |---|---|---|---|---|---|
  | T1DM | 12 | 16 | 4-14 d | 15,695 | 54.7% / 37.8% / 7.5% |
  | T2DM | 100 | 109 | 3-14 d | 112,475 | 77.7% / 20.0% / 2.4% |

  - CGM: FreeStyle Libre H, one reading every 15 min.
  - Other variables: fingerstick CBG (sparser, usually higher than CGM); dietary intake with timing and weighed amounts in free-text fields; insulin (sc pen, IV, pump bolus, pump basal rate); non-insulin hypoglycaemic agents and other medications; labs (HbA1c, GA, C-peptide, lipids, creatinine, eGFR, etc.).
  - Access: the paper says "publicly available for research purposes"; data are anonymised with ethics approval and consent. The paper does not state a dataset licence; the article itself is CC BY 4.0. Code: `data_analysis.ipynb` (Python 3.6).
  - Not reported: number of T2D insulin users and hypo event counts. Products such as glargine are not named.
  - Real-life collection, 15-min CGM, hospital and real-life mix.
- **CGMacros** (PhysioNet v1.0.0, published 28 Jan 2025, DOI 10.13026/3z8q-x658) — [PhysioNet](https://physionet.org/content/cgmacros/1.0.0); [AWS Open Data](https://registry.opendata.aws/cgmacros/); [PubMed 40998842](https://pubmed.ncbi.nlm.nih.gov/40998842/)
  - 45 participants: 15 non-diabetic, 16 prediabetic, 14 T2D (Sansum Diabetes Research Institute, California).
  - The T2D group excluded anyone on oral medicines other than metformin, on GLP-1 RAs or on insulin.
  - Licence CC BY-NC-SA 4.0 per the AWS registry; confirm on PhysioNet.
  - Contains meal photos and macronutrients plus CGM, so it is useful for meal-response modelling, not for insulin-induced hypo.
- **T1DEXI / T1DEXIP** (adult and paediatric T1D exercise studies): hosted on Vivli; access by registered data request — [Vivli](https://vivli.org/?p=13883); [Helmsley](https://helmsleytrust.org/request_for_proposal/improving-exercise-with-type-1-diabetes/)
- **DiaTrend** (T1D, Sci Data 2023): controlled access via Synapse to protect participant privacy — [Sci Data s41597-023-02469-5](https://doi.org/10.1038/s41597-023-02469-5)
- **OhioT1DM**: the BGLP 2018/2020 challenge dataset (T1D, 12 people, CGM + insulin + meals + activity). Results above — [KDH ECAI 2020](https://folk.idi.ntnu.no/kerstinb/kdh/KDH_ECAI_2020_Proceedings.pdf)
- **GlucoBench** lists further CGM datasets with benchmark splits — [arXiv 2410.05780](https://arxiv.org/html/2410.05780v1)

### Inferences
- Use ShanghaiT2DM as the primary training and validation set. Two ways to use it:
  1. Subsample the CGM to mimic 1-5 fingersticks per day, or use the actual CBG column. Train a "next night or next 12 h hypo/hyper" classifier on SMBG-like features plus insulin, diet and meds.
  2. Use the full CGM for the CGM-patient pathway.
- Expect few hypo events (TBR 2.4% on average). Use patient-level splits (GroupKFold by patient), class weights, and report PR-AUC alongside AUROC.
- Check the Figshare file licence before redistributing anything derived from it.

### Gaps
- The OhioT1DM DUA terms were not verified in this session. From general knowledge, it requires a signed data use agreement with Ohio University for research use. Confirm on the official page.
- The licence for D1NAMO, Replace-BG (Jaeb) and BIG IDEAs Lab datasets was not verified in this session.
- No public T2D dataset was found that pairs basal-insulin users with SMBG-only logging, glucocorticoids and app-style behavioural logs.

## 5. Safe evaluation and presentation: calibration, alert fatigue, SHAP, regulation

### Takeaway
Report AUROC, PR-AUC, calibration and PPV at the clinician-chosen threshold. Use patient-level and temporal splits. Show the top SHAP drivers per alert. Keep the hand-written rules as a non-overridable safety floor, with the model only able to *add* risk. In the EU, software giving information for therapeutic decisions is at least class IIa under MDR Rule 11. Tunisia's device regulator is moving from DPM to ANMPS, and no SaMD-specific Tunisian guidance was found.

### Cited Findings
- Low PPV is the norm for rare events. Mathioudakis's model had a C-statistic of 0.90 but a PPV of 0.09-0.13 with NPV ≈1.0. The authors said real-time alert translation and outcome studies were still needed — [PMC7794667](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7794667/) (snippet)
- Dave et al. kept false alert rates under 25%, but sensitivity on new patients dropped to about 74% at 60 min. Performance degrades on unseen patients — [PMC8120423](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120423/table/table4) (snippet)
- Liu 2026 used SHAP to show the drivers and thresholds (daytime lowest BG >4.5, FBG >6.5 mmol/L lower risk). Their performance fell from 0.926 (test) to 0.874 in independent validation — [PMC12819298](https://pmc.ncbi.nlm.nih.gov/articles/PMC12819298/)
- A review notes that ML models still need implementation in EHRs and prospective studies to show outcome benefit — [PMC9152921](https://pmc.ncbi.nlm.nih.gov/articles/PMC9152921/) (snippet)
- EU MDR Rule 11: software that provides information used for diagnostic or therapeutic decisions is class IIa. It rises to IIb if a wrong decision could cause serious deterioration, and to III if it could cause death or irreversible deterioration. Qualification follows the MDCG 2019-11 decision tree — [Johner Institute](https://blog.johner-institute.com/regulatory-affairs/mdr-rule-11/); [MDCG 2019-11 (EC)](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en); [OpenRegulatory](https://openregulatory.com/mdcg/mdcg-2019-11)
  - A secondary source lists a diabetes therapy-adjustment recommendation tool as a class IIa example, and says MDCG 2019-11 was revised in June 2025 (Rev. 1) — [CASRAI](https://casrai.org/guides/mdcg-2019-11) (secondary; verify)
- Tunisia:
  - Medical device marketing authorisation has historically been handled by the DPM. ANMPS is taking over; its portal launched in October 2025, focused first on medicines — [RegDesk](https://www.regdesk.co/blog/tunisia-launches-new-anmps-portal-to-streamline-medicine-and-health-product-regulation/); [MedDeviceGuide](https://meddeviceguide.com/blog/north-africa-medical-device-registration-morocco-algeria-tunisia-guide)
  - Foreign manufacturers need a local representative. A draft single medical device/IVD law is pending (publication date unknown) — [MedDeviceGuide](https://meddeviceguide.com/blog/north-africa-medical-device-registration-morocco-algeria-tunisia-guide)
  - Registration requires clinical investigation, literature-based clinical evaluation or equivalence — [MedDeviceGuide](https://meddeviceguide.com/blog/north-africa-medical-device-registration-morocco-algeria-tunisia-guide)

### Inferences
- **Metrics to show**:
  - AUROC and PR-AUC with patient-level CV.
  - A calibration plot or Brier score; use `CalibratedClassifierCV` (isotonic or sigmoid).
  - At the chosen threshold: sensitivity, PPV and alerts per patient-week.
  - Lead time.
- **Alert design**:
  - Tiered output (green/amber/red) with clinician-set thresholds per patient.
  - Escalation: amber goes to the patient; red goes to family and doctor.
  - Snooze and deduplicate (one alert per episode). Show the "why" with the top 3 SHAP drivers in plain language, e.g. "dinner skipped + 18 U glargine + lowest reading today 4.6".
- **Safety floor**: the final risk is max(rule_risk, model_risk). Rules can never be suppressed by the model. Log both.
- **Regulatory framing for a hackathon**:
  - State "research prototype, not a medical device; not for treatment decisions."
  - A production version that alerts clinicians about hypo risk would likely qualify as MDSW under MDCG 2019-11 and be at least class IIa under Rule 11. Possibly IIb, given that missed severe hypo can cause serious deterioration.
  - Tunisia would likely require registration via ANMPS (no SaMD-specific guidance found).

### Gaps
- No Tunisian SaMD- or AI-specific guidance was found.
- No study quantifying alert fatigue for family or caregiver hypo alerts in T2D was retrieved.

## 6. Recommended simple-but-real demo design and libraries

### Takeaway
Build a two-layer system:

1. Keep the existing rules as the safety floor.
2. Add a LightGBM (or logistic regression) classifier for "hypo tonight (21:00-06:00 or next fasting)" and "hyper >13.9 mmol/L in next 12 h". Train it on ShanghaiT2DM with features re-derived to match what the app collects (sparse fingersticks, insulin dose/time, meal carbs/skipped meals, oral meds, time of day). Calibrate it, explain it with SHAP, and export it to ONNX for in-browser inference.

For CGM patients, add a 30/60-min LightGBM forecaster as a stretch goal.

### Cited Findings
- Tree ensembles and gradient boosting are the best-performing families in T2D and inpatient hypo-risk studies. Logistic regression is a respectable, more interpretable baseline:
  - Liu 2026: stacking 0.926 vs LR 0.855 — [PMC12819298](https://pmc.ncbi.nlm.nih.gov/articles/PMC12819298/)
  - Mathioudakis: SGB best of 4 — [PMC7794667](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7794667/)
  - XGBoost 0.96 vs LR 0.75 — [PMC9244155](https://pmc.ncbi.nlm.nih.gov/articles/PMC9244155)
- LightGBM to ONNX conversion:
  - `onnxmltools.convert_lightgbm`. Import `FloatTensorType` from onnxmltools, not the older onnxconverter_common path. onnxmltools ≤1.7.0 is incompatible with current onnx — [Microsoft Fabric ONNX guide](https://learn.microsoft.com/en-us/fabric/data-science/onnx-overview)
  - Alternatively, wrap LightGBM in a scikit-learn pipeline and convert with skl2onnx after `update_registered_converter`. The example uses onnxmltools 1.14.0, onnx 1.19.0, onnxruntime 1.23.0 and lightgbm 4.6.0 — [sklearn-onnx LightGBM pipeline example](https://onnx.ai/sklearn-onnx/auto_examples/plot_pipeline_lightgbm.html); [onnxmltools PyPI](https://pypi.org/project/onnxmltools)
- GluPredKit can serve as the CGM-forecasting harness — [PyPI](https://pypi.org/project/GluPredKit)

### Inferences (recommended build, 1-2 days)
1. **Data**: Download the ShanghaiT2DM Excel files from Figshare and parse them into a per-patient timeline: CGM, CBG, insulin events by type and time, diet entries, oral meds.
2. **Labels**, per patient-day anchored at 21:00:
   - `hypo_night`: any CGM <3.9 mmol/L (70 mg/dL) for ≥15 min between 21:00 and 07:00.
   - `hyper_next12h`: any CGM >13.9 mmol/L (250 mg/dL), anchored at 08:00 or 14:00.
3. **Features**, restricted to what the app has:
   - glucose: last fingerstick value and time since; min, max and mean of 1-5 "fingerstick-like" samples from the day (sample CGM at typical SMBG times: pre-breakfast, pre-lunch, pre-dinner, bedtime, with random dropout); fasting value; any reading <3.9 today
   - insulin: basal dose (U, and U/kg if weight is known), injection time, dose missed or late
   - meals: dinner eaten (yes/no), dinner carbs, total daily carbs
   - medications: metformin taken; sulfonylurea flag (if present in data); steroid dose and hours since (synthetic for the demo, since ShanghaiT2DM likely has few or no steroid users; unverified)
   - activity: steps (not in Shanghai, so leave it out of training or add it as a rule)
   - static: age, sex, BMI, HbA1c, eGFR
   - mood: not supported by evidence; leave it out of the model and keep it as context.
4. **Models**:
   - Logistic regression (scikit-learn, standardised, L2) as the interpretable baseline.
   - LightGBM with `is_unbalance` or `scale_pos_weight`.
   - Use GroupKFold by patient and report AUROC, PR-AUC and Brier score. Calibrate with `CalibratedClassifierCV`.
   - Optionally personalise with per-patient offsets or a mixed-effects term once there are ≥2 weeks of a patient's own data. Present this as "learning" in the demo, but say plainly that the evidence for it is thin.
5. **Explainability**: `shap.TreeExplainer` gives per-prediction top drivers. Precompute the SHAP values server-side, or ship the LR coefficients so the browser can compute drivers.
6. **Export**: `onnxmltools.convert_lightgbm`, or skl2onnx for the LR pipeline, then load the `.onnx` file in the app with onnxruntime-web (WASM backend). Keep a Python or FastAPI fallback in case browser operator support for the ai.onnx.ml TreeEnsemble ops causes problems; this is untested.
7. **Runtime logic**:
   - `risk = max(rules_risk, calibrated_model_prob)`.
   - The doctor sets amber and red thresholds per patient.
   - Red goes to doctor and family; amber prompts the patient for a bedtime fingerstick or snack.
   - One alert per night.
   - Show the drivers and a "model not validated for clinical use" banner.
8. **Demo patient narrative**: on a day of the prednisone taper with a lower steroid dose, she skips dinner and the 21:00 glargine is 18 U. Her lowest fingerstick today is 4.8. The rules flag "insulin + no dinner"; the model adds the calibrated probability and its SHAP drivers. The afternoon steroid-hyper rule prompts a 16:00 fingerstick.

### Gaps
- onnxruntime-web support for ONNX-ML TreeEnsemble operators in the browser was not verified in this session. Test early.
- Whether ShanghaiT2DM includes basal glargine users, steroid users or enough nocturnal hypos for a stable model is unknown until the files are inspected. TBR averages 2.4%, so events may be scarce. Pooling T2D and T1D Shanghai data, or using a regression-then-threshold approach, are fallbacks.
- No evidence was found that mood or step counts improve hypo prediction in T2D. One Kronborg study found that activity features had limited impact.
