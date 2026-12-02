# Originality check: care-team portal, rules engine, taper rule

Date: 2026-12-02. Scope: the multi-doctor portal and rules in `docs/api.md`.
Method: web search of product pages, support docs, PubMed/PMC, ClinicalTrials.gov, Google Patents, GitHub and Tunisian press.
"Unverified" means we found only a secondary source, or the search found nothing either way. Absence of a result is not proof that a product lacks a feature.

## 1. Existing products: multi-specialist coordination, clinician-owned targets, audit

| Product | What it does (cited) | What we found missing versus ours |
|---|---|---|
| Glooko for Clinics | Professional-Admins set clinic-wide default target ranges; patient-level ranges override them ([Glooko](https://support.glooko.com/hc/en-us/articles/5376076551571-Setting-Custom-Target-Blood-Glucose-BG-Ranges)). Population cohorts and at-risk flags ([release notes](https://support.glooko.com/hc/en-gb/articles/360007533157-Release-Notes-Glooko-for-Professional-Use)). A pregnancy module, GestationalCare ([Glooko](https://glooko.com/diabetes-management-in-pregnancy-runs-on-a-compressed-clock-thats-why-patients-and-care-teams-need-shared-visibility/)). | Permission is by admin role, not by which specialist owns which target. We found no public doc of a target change history. Unverified. |
| Dexcom Clarity Clinic | Clinic sets per-patient fasting and post-meal targets ([Dexcom](https://www.dexcom.com/en-au/faqs/how-do-i-set-patients-fasting-target)). Changes made during a clinic session apply only to that session ([Dexcom](https://www.dexcom.com/en-za/faqs/clarity/using-your-dexcom-cgm-system)). | Targets are report settings, not alert rules owned by a named clinician. No audit trail found. Unverified. |
| Medtronic CareLink | Per-patient glucose targets in report settings, time-in-range follow-up ([Medtronic](https://medtronic.com/en-us/healthcare-professionals/products/diabetes/software/carelink-system.html)). | No public info on multi-specialist roles. Unverified. |
| Tidepool | Clinic workspaces with Admin and standard members; Admins change member permissions ([Tidepool](https://support.tidepool.org/hc/en-us/articles/19208851195540-Prepare-to-connect-with-your-patients), [Tidepool](https://support.tidepool.org/hc/en-us/articles/5413951590676)). | Roles are about workspace admin, not clinical ownership of a target or a medicine. |
| myDiabby Healthcare (France) | Closest match. Per-patient targets and alert algorithm validated by the telemonitoring doctor; hypo and hyper alerts on threshold breach ([HAS opinion](https://www.has-sante.fr/upload/docs/application/pdf/2025-06/mydiabby_healthcare_avis_latm_17_avis_1.pdf)). Gestational diabetes follow-up by a team of GPs, endocrinologists, gynaecologists and midwives ([ARS Ile-de-France](https://www.iledefrance.ars.sante.fr/system/files/2021-08/A51_TELESURV_DIABETE_GESTATIONNEL_fiche_2021.pdf)). | One telemonitoring doctor owns the algorithm. We found no per-specialist edit rights, no steroid taper logic, no injection-site data. Partly verified from HAS and ARS documents only. |
| DreaMed Advisor Pro | FDA-cleared insulin dose recommendations sent to the clinician, who can push them to devices ([MobiHealthNews](https://www.mobihealthnews.com/news/fda-grants-dreameds-de-novo-request-device-friendly-diabetes-software)). Integrated with Glooko. | It recommends doses. We deliberately do not. It is not a care-team tool. |
| Livongo (Teladoc) | Out-of-range meter readings trigger a coach call within minutes; members choose thresholds; optional family notification ([Teladoc](https://library.teladochealth.com/hc/en-us/articles/1500005795282-How-Often-Will-I-Receive-Communications-From-Livongo-and-How-Can-I-Adjust-the-Frequency-or-Opt-Out), [JMIR 2017](https://www.jmir.org/2017/7/e234)). | Thresholds set by the member, escalation goes to a coach, not to named treating specialists. |
| Omada | Omada support says it does not give medication recommendations ([Omada](https://support.omadahealth.com/hc/en-us/articles/360036757134-What-are-the-benefits-of-subscribing-to-24-7-Blood-Glucose-Phone-Support)). A newer care program adjusts medications through its own clinicians ([MobiHealthNews](https://www.mobihealthnews.com/news/new-omada-care-program-cuts-down-pcp-visits-making-its-own-adjustments-patient-meds)). | Not a coordination tool across the patient's own specialists. Details unverified. |
| TangMama (China), M♡THer (Australia) | Gestational diabetes platforms with doctor portals and multi-professional teams including endocrinologists and obstetricians ([JMIR 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13331329/), [CSIRO](https://www.csiro.au/en/research/health-medical/digital-platform-for-gestational-diabetes), [PubMed](https://pubmed.ncbi.nlm.nih.gov/33210954/)). | Pregnancy only. No found per-role target ownership, audit, or steroid logic. |
| Epic / Cerner care plans | Not checked in depth. Vendor documentation is not public. Unverified. | Do not claim anything about EHRs. |
| Open source | GlycemicGPT has configurable thresholds and caregiver escalation ([GitHub](https://github.com/GlycemicGPT/GlycemicGPT)). FHIR has CareTeam and CarePlan patterns ([HL7 CGM IG](https://hl7.org/fhir/uv/cgm/)). | No found per-specialist target ownership. |
| Tunisia | Sok'ari app: glucose tracking and reports shared with doctors, about 500 downloads in Dec 2024 ([La Presse](https://lapresse.tn/2024/12/28/sokari-lapplication-tunisienne-pour-une-gestion-simplifiee-du-diabete-au-quotidien/)). Private CGM follow-up centre ([Med-Coast](https://med-coast.tn/centre-cgm/)). | No multi-specialist portal found. |

Summary: clinician-set per-patient targets and alerts already exist (myDiabby, Glooko, Clarity). Multi-professional pregnancy teams already exist (myDiabby, TangMama, M♡THer). What we did not find is targets owned by a named specialist role, with per-role edit rights and a reasoned change history, in one portal that also tracks a steroid taper.

## 2. Steroid-induced hyperglycaemia alerts tied to a taper

- Guidelines say insulin must come down when steroids come down, or hypoglycaemia follows. JBDS-IP lists "steroid therapy reduced/stopped" as a hypoglycaemia risk ([JBDS 01](https://abcd.care/sites/default/files/site_uploads/JBDS_Guidelines_Current/JBDS_01_Hypo_Guideline_with_QR_code_January_2023.pdf), [JBDS 08](https://www.diabetes.org.uk/sites/default/files/2023-03/JBDS%2008%20Steroids%20and%20DM%20Guideline%20with%20qr%20code.pdf)). Primary care guidance says the same ([Diabetes & Primary Care](https://diabetesonthenet.com/wp-content/uploads/DPC_24-5_143-145.pdf)).
- A regional guide gives a numeric rule (cut added insulin by half the percentage of the steroid cut) ([Waterloo Wellington 2025](https://www.waterloowellingtondiabetes.ca/userContent/documents/Professional-Resources/Steroid%20Induced%20DM%20HCP%20Guide_Final_May%202025.pdf)). We must not encode it as a suggestion.
- Existing hospital alerts are about starting steroids, not tapering them. Electronic prompts improved glucose monitoring after steroid start ([PMC QI study](https://pmc.ncbi.nlm.nih.gov/articles/PMC13775113), [PMC 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5878254)). Generic EHR hypoglycaemia alerts exist ([PubMed](https://pubmed.ncbi.nlm.nih.gov/37696492), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12744782/)).
- Consumer apps only let users log prednisone as a note ([Dexcom](https://www.dexcom.com/en-us/all-access/clinical-corner/steroids-blood-sugar-and-diabetes)).
- Patent search found insulin dosing and alert patents, none tied to a steroid schedule ([US20090036753A1](https://patents.google.com/patent/US20090036753A1/en), [WO2015116401A1](https://patents.google.com/patent/WO2015116401A1/en)). This was a keyword search, not a freedom-to-operate search.
- We found no tool that fires when a steroid dose steps down and insulin is unchanged, in outpatient or hospital use. This is a search result, not proof.

## 3. Provenance: sensor-verified versus self-reported

- Glooko already shows manual readings with outlined icons and device readings with solid icons ([Glooko](https://support.glooko.com/hc/en-us/articles/360010298338-Where-can-I-see-manually-entered-blood-glucose-readings-from-a-patient-s-insulin-pump-in-Glooko)).
- Apple HealthKit has a "was user entered" flag ([Apple](https://developer.apple.com/documentation/healthkit/metadata-keys.md)). Android Health Connect records a recording method ([Android](https://developer.android.com/health-and-fitness/health-connect/metadata)).
- So "label manual vs device glucose" is not new. What we did not find: the same label on medication doses and injection sites, with a third level "confirmed by family", and a verified share in the clinician summary.

## 4. Tunisia context

- National record: the ministry is building Sahetna.tn, a unified citizen medical record tied to a national health identifier, targeted for end of 2026, first for public hospitals ([La Presse](https://www.lapresse.tn/2026/07/21/numerisation-de-la-sante-le-ministere-sapprete-a-lancer-le-portail-dacces-unique-sahetna-tn/), [Agence Ecofin](https://www.agenceecofin.com/actualites-numerique/2207-140418-la-tunisie-finalise-sahetna-tn-le-portail-national-du-dossier-medical-citoyen), [Kapitalis](https://kapitalis.com/tunisie/2026/10/03/la-tunisie-se-dote-dune-charte-nationale-de-la-sante/)). Live status unverified.
- CNAM: E-CNAM (July 2026) is an administrative platform for contracted providers, not a clinical record ([La Presse](https://www.lapresse.tn/2026/07/10/la-cnam-lance-sa-nouvelle-plateforme-numerique-e-cnam/)).
- Law 2004-63: Article 62 reserves health data processing to doctors or people bound by professional secrecy, subject to Article 14 ([law text, INS](https://www.ins.tn/sites/default/files/2020-04/Loi%2063-2004%20Fr.pdf), [Council of Europe guide](https://rm.coe.int/protection-des-donnees-personnelles-dans-les-etablissements-de-sante-o/1680a8dd32)). Health processing needs prior INPDP authorization; silence after one month means refusal ([INPDP procedures](https://www.inpdp.tn/Procedures.pdf)). Transfer abroad needs INPDP authorization (Article 52) ([DPO Consulting](https://www.dpo-consulting.com/blog/tunisia-data-protection-lsaw)). Exact Article 62 wording on sharing between doctors: unverified, the PDF text was not readable.
- A new data protection bill (132 articles, new authority, fines up to 200,000 TND) was still before Parliament in Feb 2026 ([Business News](https://businessnews.com.tn/2026/02/27/donnees-personnelles-le-parlement-se-penche-sur-la-modernisation-de-la-legislation-tunisienne/1390118/), [allAfrica](https://fr.allafrica.com/stories/202508050456.html)). Adoption unverified.
- Telemedicine: Presidential Decree 2022-318 requires INPDP authorization plus prior Health Ministry authorization, and data hosted in Tunisia by a local cloud provider ([Kapitalis](https://kapitalis.com/tunisie/2022/04/13/la-tunisie-se-dote-dun-texte-reglementant-lexercice-de-la-telemedecine/), [L'Economiste Maghrébin](https://www.leconomistemaghrebin.com/2022/04/13/parution-jort-decret-presidentiel-fixant-conditions-generales-exercic-telemedecine/)). Whether a care-team portal counts as telemedicine under the decree: unverified, ask a lawyer.

What it means for us:
- Care-team scoping (a clinician sees only their patients) fits the Article 62 professional secrecy logic as secondary sources describe it; the exact wording is unverified.
- Today only target edits and alert acknowledgements are logged. A real deployment needs an audit log of reads too.
- Family and emergency views must stay patient-approved and minimal. That is already a decision.
- A real deployment needs INPDP authorization, probably Ministry authorization, and Tunisian hosting. The demo uses fictional data only.
- Plan an export towards Sahetna.tn later. Do not claim integration.

## 5. The 5 strongest defensible claims

1. We found no product where each glucose target is owned by a named specialist role (for example the obstetrician owns pregnancy targets), with edit rights per role and a reasoned change history. Evidence: Glooko, Clarity, Tidepool and myDiabby use admin or single-doctor ownership ([Glooko](https://support.glooko.com/hc/en-us/articles/5376076551571-Setting-Custom-Target-Blood-Glucose-BG-Ranges), [Tidepool](https://support.tidepool.org/hc/en-us/articles/5413951590676), [HAS](https://www.has-sante.fr/upload/docs/application/pdf/2025-06/mydiabby_healthcare_avis_latm_17_avis_1.pdf)).
2. We found no tool that flags a steroid step-down with unchanged insulin to both the lead clinician and the steroid prescriber, without suggesting a dose. Evidence: guidelines name the risk ([JBDS 01](https://abcd.care/sites/default/files/site_uploads/JBDS_Guidelines_Current/JBDS_01_Hypo_Guideline_with_QR_code_January_2023.pdf)); existing alerts cover steroid start only ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC13775113)).
3. We found no commercial device that logs the injection body site with each dose (from the earlier check in `CONTEXT.md`). Our zone overuse rule builds on that sensor data.
4. We found no product that labels medication doses and injections, not only glucose readings, as sensor-verified, self-reported or family-confirmed, and shows the verified share to clinicians. Glucose-only labels exist ([Glooko](https://support.glooko.com/hc/en-us/articles/360010298338-Where-can-I-see-manually-entered-blood-glucose-readings-from-a-patient-s-insulin-pump-in-Glooko)).
5. We found no diabetes care-team portal built for the Tunisian setting (Darija voice, SMS, Law 2004-63 scoping, emergency card for SAMU 190). The only local app found is a self-tracking app ([La Presse](https://lapresse.tn/2024/12/28/sokari-lapplication-tunisienne-pour-une-gestion-simplifiee-du-diabete-au-quotidien/)).

## 6. Claims we must NOT make

- "First ever" or "no one has done this". Say "we found no product that".
- "First platform with clinician-set thresholds or alerts". myDiabby, Glooko and Livongo have them.
- "First to separate manual from device glucose". Glooko and HealthKit do.
- "First multi-specialist diabetes team platform". myDiabby, TangMama and M♡THer have multi-professional teams.
- "Integrated with Sahetna.tn, CNAM or the DMP". It is not.
- "Compliant with Law 2004-63" or "INPDP approved". No authorization was sought.
- "Prevents hypoglycaemia" or "clinically validated". No study was done.
- Anything about Epic or Cerner capabilities. We did not verify them.
- Any suggested insulin reduction, even citing a guideline ([Waterloo Wellington](https://www.waterloowellingtondiabetes.ca/userContent/documents/Professional-Resources/Steroid%20Induced%20DM%20HCP%20Guide_Final_May%202025.pdf)). That would be dosing.

## 7. Three ideas to raise originality (inside the original idea, no dosing or diagnosis)

1. Taper-aware review timing. The taper rule shows the steroid step dates next to the glucose curve and names who must act. JBDS notes glucose takes a few days to fall after a step-down ([JBDS 08](https://www.diabetes.org.uk/sites/default/files/2023-03/JBDS%2008%20Steroids%20and%20DM%20Guideline%20with%20qr%20code.pdf)). Add a reminder to the lead clinician 3 days after each step, with the verified share of readings for those days. No dose text.
2. Target conflict check. When two specialists set different targets (for example family doctor vs obstetrician), the portal shows the conflict and asks the owning role to confirm. The owner's value stays active. This makes per-role ownership visible in the demo.
3. Acknowledgement trail for alerts. Every alert shows who it was addressed to, who acknowledged it and when, and escalates to the next named clinician if no one acknowledges in a set time. This extends the target audit trail to alerts and fits the INPDP accountability point.
