# Care-team onboarding, consent and roles, B2B sales in Tunisia, and perioperative use (as of Dec 2026)

Scope note: research done 3 Dec 2026 with about 16 search and fetch calls. Several primary sources returned 403 or were blocked: CPOC guideline page, globallawexperts, an AllAfrica clinics article. Items marked **[UNVERIFIED, from background knowledge]** come from the researcher's prior knowledge, not a source fetched in this session. Check them against primary texts before using them. Nothing here is legal advice. Points that need a Tunisian lawyer are flagged **[LAWYER]**.

## 1. How existing products handle care-team membership, caregiver access and clinician verification

### Takeaway
Mature diabetes platforms use two entry routes together. In the first, the **patient** shares outward to a clinic or person (share code or email invite). In the second, a **clinic** creates a workspace, adds the patient and sends an invite that the patient must accept. Either way, the patient (or legal representative) holds the final consent and can revoke access. Clinic staff permissions are split between ordinary members and admins. Caregiver or proxy access is a separate, usually read-only role. For adults who lack capacity, it is tied to a legal representative.

### Cited Findings
- **Tidepool, clinic-initiated route:** staff add a patient in the Clinic Workspace and send a device-connection invite. The patient logs into their own account to approve it, and staff never see device passwords. — [Tidepool: Sending your patient a request to connect](https://support.tidepool.org/hc/en-us/articles/52251002574612-Sending-your-patient-a-request-to-connect-their-device-account)
- **Tidepool, patient-initiated route:** each clinic has a 12-character share code that the patient enters from their own account. All Clinic Admins get an email each time the code is used. — [Tidepool: Using your Clinic share code](https://support.tidepool.org/hc/en-us/articles/5414924548628-Using-your-Clinic-share-code)
- **Tidepool roles:** any clinic team member can add patients, edit details, send invites and accept share invitations. Only Clinic Admins can remove patients. Declined invites cannot be re-opened by the clinic, so the patient has to share again. — [Tidepool clinic articles](https://support.tidepool.org/hc/en-us/articles/5435838583188); [Clinic Account Administration](https://support.tidepool.org/hc/en-us/sections/4407063810452-Clinic-Account-Administration)
- **Tidepool, individual sharing:** the patient shares with a "Care Team Member" by email and chooses whether that person can upload data on their behalf. Status moves from INVITE SENT to SHARING, and the patient can revoke at any time. — [Tidepool support 360029684951](https://support.tidepool.org/hc/en-us/articles/360029684951)
- **Tidepool clinic onboarding** is documented as "Prepare your team" followed by "Prepare to connect with your patients", meaning the clinic sets up its roster first. — [Prepare your team](https://support.tidepool.org/hc/en-us/articles/19205121192212-Prepare-your-team); [Prepare to connect](https://support.tidepool.org/hc/en-us/articles/19208851195540-Prepare-to-connect-with-your-patients)
- **myDiabby** (French platform, closest regional analogue) has separate patient and healthcare-professional portals. Patients "attached to a healthcare team" can share documents and prescriptions and use optional secure messaging with their team(s). The HCP guide has a "Patient registration" section, which suggests the clinic enrols the patient. — [myDiabby Healthcare product notice (PDF)](https://mydiabby.com/_files/ugd/37ae71_14959bbc297b4dc5b27db510ba8eb062.pdf)
- **Dexcom Clarity and LibreView:** patients share reports with their healthcare professional, typically by linking to the clinic's account. — [Dexcom: share Clarity reports](https://www.dexcom.com/en-GB/faqs/how-can-i-share-my-clarity-reports-my-healthcare-professional); [Abbott LibreView: sharing with HCPs](https://www.freestyle.abbott/uk-en/products/connected-care/libreview.html)
- **[UNVERIFIED, from background knowledge]** Clarity clinic sharing works through a clinic-issued sharing code that the patient enters in the app. Dexcom Follow lets the patient invite up to about 10 followers, who see readings and alerts but cannot change settings. LibreLinkUp follows the same follower pattern. Glooko uses a clinic "ProConnect code" that the patient enters.
- **Epic MyChart proxy access (adults):** adults 18+ can authorize a caregiver. Access can be ended by the patient or the proxy at any time. — [MyMichigan](https://www.mymichigan.org/mychart/proxy/adults/); [Cleveland Clinic](https://my.clevelandclinic.org/resources/mychart-record-sharing)
- **MyChart:** an adult-to-adult proxy "can't make changes to your account". Paper caregiver forms take one to two weeks to process. — [Cleveland Clinic MyChart record sharing](https://my.clevelandclinic.org/resources/mychart-record-sharing)
- **MyChart, adults who lack capacity:** a "Diminished Capacity Proxy Access" route exists. Where the adult cannot make their own decisions, proxy access goes to the **legal representative**. — [Memorial Healthcare System](https://www.mhs.net/memorial-mychart/mychart-proxy-access); [Johns Hopkins](https://hopkinsmedicine.org/patient-care/mychart/proxy-access)
- **MyChart, facility caregivers:** an "Adult Caregiver Proxy Access" form covers caregivers in assisted living or adult foster care. — [Corewell Health](https://corewellhealth.org/mychart/adult-shared-access)
- **[UNVERIFIED, from background knowledge]** In HL7 FHIR R4/R5, `CareTeam` holds `participant.role`, `participant.member` (Practitioner, PractitionerRole, RelatedPerson, Patient, Organization), `period` and `managingOrganization`. `RelatedPerson` models family caregivers. `Consent` records who may access what. `PractitionerRole` links a practitioner to an organization and specialty. My search did not return HL7 pages, so check these against hl7.org/fhir/careteam.html and relatedperson.html.
- **Tunisia, clinician verification:** the Conseil National de l'Ordre des Médecins (CNOM) runs a public "annuaire-medecins" directory at ordre-medecins.org.tn. I could not confirm that it is live or supports lookup by registration number. — [UEMS report on Tunisia (PDF)](https://www.uems.eu/__data/assets/pdf_file/0010/159364/Tunisia.pdf)
- **CNOM size:** about 21,000 doctors registered, about 15,000 practising. This is an older figure. — [L'Economiste Maghrébin](https://www.leconomistemaghrebin.com/?p=171443)

### Inferences
- The recommended model for the app is **hybrid with patient-held consent**:
  - (a) A clinic, the B2B tenant, provisions verified clinicians in its workspace and can send an invite to a patient.
  - (b) A patient, or a delegated caregiver acting under the patient's authorization, can also invite an external clinician with a share code.
  - (c) No clinician sees data until the patient, or the legal representative for an incapacitated adult, accepts.
  - This mirrors Tidepool, MyChart and myDiabby.
- Fatma (68, presumably competent) should be the consent holder. Her daughter should get a **caregiver role that Fatma grants**: view logs, receive alerts, help enter readings, no clinical-plan edits. The daughter should not be able to add doctors on her own unless Fatma delegates that, or the daughter is a court-appointed representative.
- Clinician identity in the app should be checked against the CNOM registration number, with manual verification by the clinic admin or the app operator. Automated lookup cannot be assumed; no API was found.
- The data model maps cleanly to FHIR: CareTeam (Fatma), participants = PractitionerRole (endocrinologist as lead, role "glucose-target owner"; rheumatologist "steroid prescriber"; family doctor) plus RelatedPerson (daughter, caregiver), plus Consent resources.

### Gaps
- No primary myDiabby, Glooko or Dexcom help pages on invite or code mechanics were fetched.
- There is no confirmed CNOM verification API or procedure.
- No verified CNAM "médecin conventionné" registry lookup was found.

## 2. Legal basis in Tunisia: Law 2004-63, guardianship, telemedicine decree 2022-318, new data-protection bill, Sahetna and INS

### Takeaway
In Dec 2026, Organic Law 2004-63 still appears to govern. The replacement bill (PLO 095/2025) was before parliament with committee hearings in Feb 2026. I found no confirmed adoption. Under the current regime, health data is sensitive and needs express written consent, a prior INPDP declaration and likely INPDP authorization. Transfer abroad needs INPDP authorization. If the app counts as telemedicine, decree 2022-318 adds Ministry of Health approval and reportedly requires data to be hosted in Tunisia. Rules for an adult who lacks capacity were not confirmed. **[LAWYER]** for all of this.

### Cited Findings
- **Current law:** processing "cannot be carried out without the express and written consent of the data subject". Consent can be withdrawn at any time. Consent for one purpose does not extend to others. — [DLA Piper: Data Protection in Tunisia (updated 12 Feb 2026)](https://www.dlapiperdataprotection.com/?t=law&c=TN)
- **Prior declaration (Art. 7):** processing requires a prior declaration to the INPDP, which may object within one month. Prior authorization is needed for sensitive data, transfers abroad, or where another law requires it. — [DLA Piper](https://www.dlapiperdataprotection.com/?t=law&c=TN)
- **Health data definition:** INPDP Decision No. 4 of 5 Sept 2018 defines health data as sensitive and requires healthcare establishments to appoint a DPO. — [DLA Piper](https://www.dlapiperdataprotection.com/?t=law&c=TN)
- **Transfer abroad (Arts. 47–52):** requires prior INPDP authorization and explicit consent. Decision No. 3 (2018) lists adequate countries, but authorization is still needed. — [DLA Piper](https://www.dlapiperdataprotection.com/?t=law&c=TN)
- **Penalty (Art. 90):** unauthorized transfer abroad carries 1 year imprisonment and a 5,000 TND fine. — [DLA Piper](https://www.dlapiperdataprotection.com/?t=law&c=TN)
  - This matters for a hackathon app that calls a foreign cloud LLM or speech API with patient voice or health data.
- **Incapacitated data subjects:** consent "governed by the general rules of law" where the subject is incompetent. Heirs or a tutor (tuteur) may exercise access and objection rights. Minors' data needs the consent of the child's guardian plus authorization from the juvenile and family court judge. — [DLA Piper](https://www.dlapiperdataprotection.com/?t=law&c=TN)
- **[UNVERIFIED, from background knowledge]** Law 2004-63 has a dedicated health-data section (around Arts. 62–65). Health data may be processed only:
  - with the person's consent;
  - where necessary for legal or regulatory purposes, health promotion or scientific research; or
  - where processing is done by doctors or persons bound by professional secrecy, for preventive medicine, diagnosis or treatment.

  Processing may still require INPDP authorization, and communication to third parties is restricted. My search could not retrieve the text (results returned the French 1978 law instead). Verify against the JORT text or the INPDP site (inpdp.nat.tn).
- **Replacement bill:** PLO 095/2025, filed with the ARP, would fully repeal 2004-63. Committees heard its sponsors in Feb 2026. Reported provisions:
  - a DPO role;
  - mandatory breach notification to the INPDP;
  - extraterritorial reach;
  - rules on AI profiling and automated decisions;
  - fines up to 200,000 TND.

  — [globallawexperts summary (via search)](https://globallawexperts.com/news/tunisia-moves-replace-its-twentyyearold-data); [AllAfrica, Aug 2025](https://fr.allafrica.com/stories/202508050456.html); [AllAfrica, Jul 2025: ARP examination](https://fr.allafrica.com/stories/202507210438.html)
- **Conflicting claim on the bill:** one AI-assisted site says the law takes full effect 11 July 2026 with 72-hour breach notification. No other source confirms this. — [regulations.ai](https://regulations.ai/news/tunisia-data-protection-law-2026-deadline-gdpr-like-rules)
  - DLA Piper (Feb 2026) still describes the draft as "not yet passed".
- **Telemedicine decree:** Decree 2022-318 of 8 Apr 2022 (JORT 12 Apr 2022) requires, for telemedicine acts:
  - INPDP authorization; plus
  - prior Ministry of Health approval after an evaluation committee's opinion.

  — [Kapitalis](https://kapitalis.com/tunisie/2022/04/13/la-tunisie-se-dote-dun-texte-reglementant-lexercice-de-la-telemedecine/); [L'Economiste Maghrébin](https://www.leconomistemaghrebin.com/2022/04/13/parution-jort-decret-presidentiel-fixant-conditions-generales-exercic-telemedecine/)
- **Hosting under the decree:** telemedicine data must reportedly be hosted and stored in Tunisia and transferred into the patient's electronic medical record in a ministry central database. The ministry reportedly answers within 90 days. — [afrikanheroes.com (secondary, single source)](https://afrikanheroes.com/?p=33985)
- **Later supplement:** a 2025 decree on remuneration of imaging doctors in telemedicine refers back to the framework. — [WebManagerCenter, Jan 2025](https://www.webmanagercenter.com/2025/01/02/537510/nouveau-decret-sur-la-telemedecine-les-modalites-de-remuneration-des-medecins-en-imagerie-medicale/)
- **Sahetna.tn (national citizen health platform):** announced 21 July 2026 as imminent. Features:
  - care history;
  - hospital appointments;
  - a "dossier médical partagé unifié";
  - management of records for household members and minor children.

  It relies on the national health identifier INS, already rolling out in public facilities and CHUs after a pilot. Joint committees will extend INS and Sahetna to private clinics and labs progressively, with no dates. The article does not mention CNAM. — [La Presse via AllAfrica, 21 Jul 2026](https://fr.allafrica.com/stories/202607210663.html)
- **Tunisian guardianship of adults:** no Tunisian source found. French tutelle and curatelle rules and Algerian interdiction rules appeared in results but are not Tunisian law. — [search gap; see APHP (French, not applicable)](https://affairesjuridiques.aphp.fr/textes/le-consentement-des-majeurs-proteges-aux-actes-medicaux)
- **[UNVERIFIED, from background knowledge]** The Tunisian Code du statut personnel provides judicial interdiction (الحجر) of adults for insanity or prodigality, with a court-appointed curator (مقدم/curateur). Family relationship alone (a daughter) does not confer legal representation.

### Inferences
- The defensible design is **explicit, written, purpose-specific e-consent from the patient** for each data-sharing relationship (each clinician, each caregiver), logged and revocable, plus a prior INPDP declaration and authorization request by the operator (startup or clinic).
- If a clinic deploys the app, the clinic as controller likely files with the INPDP, and its DPO obligation under Decision No. 4 applies. **[LAWYER]**
- A **daughter-caregiver** should get access only via Fatma's own grant. The app should not treat "family member" as legal authority. If Fatma loses capacity, access should switch to a documented legal representative (court decision) in a manual, admin-verified flow. **[LAWYER]** on Tunisian interdiction and representation in medical decisions.
- **Hosting:** keep patient data on Tunisian hosting. Avoid sending identifiable health data or voice to foreign AI APIs without INPDP transfer authorization. Art. 90 penalties apply to unauthorized transfers.
- **Telemedicine scope:** if clinicians use the app for remote consultation or remote monitoring acts, decree 2022-318 approval is likely triggered. A pure patient diary with record sharing may fall outside it. **[LAWYER]** on the boundary.
- Watch PLO 095/2025. If adopted, expect GDPR-style duties: DPO, breach notification, DPIA-like obligations, AI and automated-decision limits. Design for those now.
- Use the INS as the future patient identifier for Sahetna interoperability. Private-sector rollout has no dates, so integration is a roadmap item, not an MVP feature.

### Gaps
- The full text of Law 2004-63 Arts. 62–65 was not retrieved.
- The decree 2022-318 text (JORT) was not retrieved. The hosting clause rests on one secondary source.
- The current ARP stage of PLO 095/2025 as of Dec 2026 is unknown.
- I found no Tunisian source on medical consent for incapacitated adults or on caregiver access to records.
- I found no info on CNAM digital APIs or e-prescription interoperability.
- Tunisia's patient-rights law and deontology code (Code de déontologie médicale, décret 93-1155) on shared professional secrecy among a care team were not researched. **[UNVERIFIED]** that the decree number is correct.

## 3. B2B in Tunisia: market structure, procurement, local examples, pricing, multi-doctor needs

### Takeaway
Tunisia's public sector dominates hospital beds, but the private clinic sector is growing (about 7,800 beds in 2023) and digitising. Local health-tech vendors sell to private practices and multi-practitioner centres on subscription (Med.tn/MedLink) or per-act commission (DocNet). Public hospitals and CHUs would go through ministry-led digitisation and public procurement, which is slow. The realistic first B2B buyers are private clinics and multi-specialty polyclinics, especially for surgery patients.

### Cited Findings
- **Beds (INS via Zawya):** private clinic beds rose from 4,092 (2014) to 7,821 (2023). Public hospital beds reached 22,888 in 2022. — [Zawya](https://zawya.com/en/economy/north-africa/around-2-beds-per-100-inhabitants-in-tunisian-public-hospitals-atc5sir1)
- **Public sector share:** the public sector held 87% of hospital bed capacity, but this is older data. Another OBG edition put private clinics near 20%; the sources conflict and both are dated. — [Oxford Business Group](https://oxfordbusinessgroup.com/reports/tunisia/2018-report/economy/reforms-aim-to-build-a-stronger-industry-boost-medical-tourism-and-improve-the-quality-of-care-for-the-future)
- **Clinic counts conflict:** about 81 private clinics (MoH, around 2018) vs ">100" (expat guide). — [OBG](https://oxfordbusinessgroup.com/overview/annual-check-solid-foundation-sector-ready-overhaul); [Jarnias](https://www.jarniascyril.com/?p=10718)
- **CNAM spending (2013, dated):** 45% to private providers, 28% to public facilities, 20% to medication. — [OBG](https://oxfordbusinessgroup.com/reports/tunisia/2017-report/economy/solid-foundation-new-public-and-private-infrastructure-projects-are-set-to-raise-standards-of-care)
- **Medical tourism:** private sector revenue about 3.5 bn TND per year. The figure of 2M+ foreign medical travellers per year conflicts with older figures because definitions differ. — [MedicalXpress/AFP 2024](https://medicalxpress.com/news/2024-01-tunisia-economy-falters-medical-tourism.html)
- **Best structural source:** WHO EMRO's "Understanding the private health sector in Tunisia" has annexes on CNAM coverage and private providers. — [WHO EMRO (PDF)](https://applications.emro.who.int/docs/9789292743581-eng.pdf)
- **Med.tn / MedLink:**
  - Med.tn reports 2,000 referenced doctors and 700 paying subscribers (company-reported).
  - MedLink is practice-management software for cabinets and multi-practitioner centres (records, prescriptions, lab results). MedLink 2.0 with AI is planned.

  — [Managers.tn, Oct 2026](https://managers.tn/2026/10/23/124963/) (as summarised by search; page not fetched)
- **DocNet (telemedicine, founded 2022):** no fixed subscription; doctors pay a 5% commission per consultation. Plans to sync with practice-management tools. — [WebManagerCenter, May 2025](https://www.webmanagercenter.com/2025/05/23/545993/docnet-soigner-sans-frontieres-ni-deplacements/); [interview](https://www.webmanagercenter.com/2025/05/24/545992/11052025tunisie-docnet-prendre-conscience-du-role-essentiel-de-la-telemedecine-pour-rapprocher-les-soins-nest-pas-un-luxe-cest-une-necessite-safa-sadki-fondatri/)
- **Ecosystem:**
  - A ministry health-startup incubator was launched (Jun 2026). — [AllAfrica](https://fr.allafrica.com/stories/202606090628.html)
  - E-HealthNAx 2026 positioned Tunisia as a Euro-Med digital-health gateway. — [AllAfrica](https://fr.allafrica.com/stories/202603300320.html)
  - AI Healthcare summit, Jun 2026. — [WebManagerCenter](https://www.webmanagercenter.com/2026/06/08/567994/tunisie-un-sommet-ai-healthcare-2026-pour-accelerer-la-transformation-numerique-du-secteur-de-la-sante/)
  - Najda.tn (cardiac emergency app, 2,000+ patients). — [AllAfrica](https://fr.allafrica.com/stories/202603100396.html)
- **Clinic digitisation (headline only, not fetched):** clinics are accelerating digital transformation, and HIS, RIS, LIS and PACS must interconnect. — [AllAfrica, May 2026](https://fr.allafrica.com/stories/202605150833.html)
- **Public hospitals:** heading toward a "100% digital hospital" (Aug 2025, headline only). — [AllAfrica](https://fr.allafrica.com/stories/202508140498.html)

### Inferences
- **Pricing options seen locally:**
  - per-doctor subscription (Med.tn style);
  - per-act commission (DocNet).
- **A third option for a care-circle app:** a per-clinic licence plus a per-active-patient tier, aligned with a perioperative or diabetes programme. No verified Tunisian price points were found, so any figure is an assumption.
- **Payers:** CNAM does not reimburse such software, as far as I found. Buyers would be private clinics, which can use it to differentiate, including for medical tourism, or patients and families on B2C.
- **What multi-doctor clinics need:**
  - tenant admin;
  - role-based access (clinic admin, physician, nurse, anaesthetist, coordinator, read-only caregiver);
  - CNOM-number verification at onboarding;
  - an audit log of every access and edit, which supports the INPDP and future breach-notification duties;
  - handoff and ownership fields: who owns glucose targets, who owns the steroid taper;
  - exports or HL7 FHIR (CareTeam, Observation for glucose, MedicationStatement) to plug into the HIS;
  - later, INS and Sahetna linking.
- **Public CHUs** are a long-cycle play via ministry pilots and the incubator rather than direct sales.

### Gaps
- No verified Tunisian SaaS price points for clinic software were found.
- Public procurement rules (TUNEPS e-procurement, the public procurement decree) were not researched.
- No 2025–26 CNAM spending breakdown was found.
- No MENA comparator pricing (e.g. Vezeeta, Altibbi) was retrieved.
- Med.tn figures are company-reported.

## 4. Perioperative diabetes management and what a care-circle app could safely add

### Takeaway
Guidelines (CPOC UK, ADA 2026, ADS-ANZCA) agree on several points:
- optimise HbA1c before elective surgery;
- target about 6–12 mmol/L (100–180 mg/dL) around surgery;
- withhold SGLT2 inhibitors for 3–4 days before surgery, with ketone monitoring;
- continue basal insulin with adjustments;
- expect steroid-related hyperglycaemia.

Dosing is clinician-owned and varies locally. The app should support a pre-op checklist, medication list and hold reminders that a clinician has entered, glucose-log sharing with the surgical and anaesthesia team, and a post-op handback. It should not calculate doses.

### Cited Findings
- **ADA Standards of Care 2026 (secondary summaries):**
  - new perioperative glucose range of 100–180 mg/dL;
  - A1C <8% within 3 months before elective surgery; alternatives are 14-day GMI <8% or time in range >50%;
  - recommendation numbering conflicts between summaries (16.4/16.5 vs 16.15).

  — [Guideline Central](https://www.guidelinecentral.com/insights/dec-2025-ada-diabetesstandardsofcare-guideline-spotlight/); [2 Minute Medicine](https://www.2minutemedicine.com/?p=83304); [ADA press release](https://diabetes.org/newsroom/press-releases/american-diabetes-association-releases-standards-care-diabetes-2026); [ACP](https://diabetesguide.acponline.org/archives/2025/12/12/1.htm)
- **CPOC guideline (with Diabetes UK):**
  - covers elective and emergency surgery across the whole pathway;
  - includes insulin and non-insulin medication adjustment tables, variable-rate IV insulin, and rescue treatment for hyperglycaemia.

  — [CPOC guideline page](https://cpoc.org.uk/guidelines-resources-guidelines-resources/guideline-diabetes) (page returned 403; content from search summary)
- **CPOC-based summary:**
  - intraoperative glucose 6–12 mmol/L;
  - day-before and day-of adjustments depend on morning vs afternoon list.

  — [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10375498)
- **SGLT2 inhibitors:**
  - omit on the day of surgery and stop 3 days before (4 days for ertugliflozin), per a Welsh CPOC adaptation;
  - restart only when eating and drinking normally;
  - one Scottish guideline withholds for 24 h post-op;
  - check ketones daily if normally on an SGLT2i, even with normal glucose.

  — [Swansea Bay UHB guideline, Oct 2023](https://sbuhb.nhs.wales/files/freedom-of-information-disclosure-log-2025/january/25-a-056-cid126-a-perioperative-management-of-diabetes-guideline-revised-october-2023-redacted-pdf/); [NHS Scotland Right Decisions](https://rightdecisions.scot.nhs.uk/media/4bqnci5h/diabetes-perioperative-managment-diabates-1157.pdf); [Hospital Medicine review](https://www.magonlinelibrary.com/doi/full/10.12968/hmed.2024.0611); [CCJM 2025](https://www.ccjm.org/content/92/7/429)
- **Basal insulin:**
  - basal insulin is continued with adjustments;
  - people with type 1 diabetes should never be without insulin.

  — [Swansea Bay UHB](https://sbuhb.nhs.wales/files/freedom-of-information-disclosure-log-2025/january/25-a-056-cid126-a-perioperative-management-of-diabetes-guideline-revised-october-2023-redacted-pdf/)
- **Steroids:**
  - surgical stress, steroids and dextrose-containing fluids keep glucose high;
  - ADS-ANZCA (Australia/NZ, Nov 2022) has a dedicated dexamethasone section.

  — [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10375498); [ADS-ANZCA guideline (PDF)](https://www.diabetessociety.com.au/wp-content/uploads/2023/03/ADS-ANZCA-Perioperative-Diabetes-and-Hyperglycaemia-Guidelines-Adults-November-2022-v2-Final.pdf)
- **CPOC quick reference:** a local NHS trust republished a CPOC quick reference guide for elective and emergency surgery. — [MKUH](https://www.mkuh.nhs.uk/document/cpoc-guideline-for-perioperative-care-for-people-with-diabetes-mellitus-undergoing-elective-and-emergency-surgery-quick-reference-guide)
- **[UNVERIFIED, from background knowledge]** Further points not confirmed in this session:
  - CPOC (2021, updated 2023) advises a referral letter from primary care that includes HbA1c and the diabetes medication list;
  - a patient-held individualised perioperative medication plan;
  - for metformin, omit only if the eGFR is low, contrast is used, or more than one meal is missed;
  - long-acting basal insulin is often reduced to about 80% the evening before or the morning of surgery;
  - for a patient on long-term glucocorticoids, consider perioperative steroid cover for adrenal suppression (separate guidance from the Association of Anaesthetists/Society for Endocrinology, 2020).

  The steroid-cover point is relevant to Fatma's prednisone taper. Verify against the CPOC PDF and the anaesthesia guideline.
- **ESA (European Society of Anaesthesiology) perioperative diabetes guidance:** not retrieved in this session.

### Inferences
**Safe, non-dosing features for Fatma's case:**
1. A pre-op checklist the patient or caregiver fills in: surgery date and time (morning or afternoon), latest HbA1c or 14-day GMI and TIR from logs, the full medication list including prednisone dose and taper stage.
2. **Clinician-entered** hold and adjust instructions. The endocrinologist or anaesthetist types them and the app only reminds. Examples: "Metformin: per surgeon", "SGLT2i: stop on date X". Show "who decided" and a timestamp.
3. A shareable perioperative summary for the anaesthetist: a 14-day glucose log, hypo and hyper events, insulin regimen, steroid exposure (adrenal-suppression flag for the clinician to assess), allergies, care-team contacts with the endocrinologist as lead. This could be FHIR-exportable.
4. A temporary care-team member: the surgeon or anaesthetist added for an episode with an expiry date (FHIR CareTeam.period), approved by the patient.
5. Post-op handback: discharge instructions entered by the hospital team, a "restart SGLT2i only when eating normally" reminder (clinician-confirmed), and a notification to the endocrinologist and rheumatologist about the steroid taper resuming.
6. Safety rails: red-flag thresholds set by the clinician, not the app; prompts to call the team; no dose calculation or titration. The steroid taper and insulin changes stay owned by the named prescriber.

- **Why this matters for B2B:** surgery is a concrete, time-bounded B2B hook for private clinics. It reduces day-of-surgery cancellations from poor control or medication errors. Cancellation impact in Tunisia is unverified; no Tunisian data was found.
- **Regulatory note:** any feature that computes doses would likely make the app a medical device (software as a medical device, SaMD). Tunisian regulation of medical software was not researched. **[LAWYER]** / regulatory.

### Gaps
- The CPOC 2021/2023 primary PDF was not fetched. Exact wording on steroids, metformin and the 80% basal reduction is unconfirmed.
- The ADA 2026 Section 16 full text was not accessed, and the recommendation numbers conflict.
- No ESA guidance and no Tunisian (STEDIAM or similar) perioperative diabetes protocols were found.
- No Tunisian data on surgery cancellations or perioperative glycaemic outcomes was found.
- The Tunisian regulatory status of health apps as medical devices (DPM, ANCSEP) was not researched.
