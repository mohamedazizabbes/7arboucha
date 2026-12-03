# AI (LLM) summarisation of patient conversations and app logs for the doctor (status: December 2026)

Context: Hack'N'Heal 2026 diabetes app in Tunisia. An older patient speaks Tunisian Darija to a voice assistant, and her doses, readings, meals and questions are logged. Today the doctor sees a rules-based pre-visit summary where every line names its source log, with no LLM involved. The question is whether an LLM should also summarise what the patient said. The rules forbid autonomous diagnosis, triage, prescribing and dose changes, and simulated parts must be labelled.

Markers used below: [UNVERIFIED] means taken from a secondary source or search snippet and not checked against the primary text. [BACKGROUND] means from prior knowledge, with no source fetched in this session.

## 1. Published evaluations (2023-2026): error rates, clinician preference, time saved

### Takeaway
LLM summaries of clinical text are often as good as or better than human summaries in reader studies. They still produce a measurable rate of hallucinations (about 1-2% of sentences) and a higher rate of omissions (about 3-15%, depending on the study). Omissions are the most common error and the hardest for a clinician to spot. Randomised trials of ambient scribes show only modest time savings (about 10% less time in notes) and say ongoing vigilance is needed.

### Cited Findings
- **Van Veen et al., Nature Medicine 2024 (30:1134-1142).** Eight LLMs were adapted to summarise radiology reports, patient questions, progress notes and doctor-patient dialogues. In a reader study, 10 physicians judged the best adapted LLM's summaries equivalent (45%) or superior (36%) to summaries written by medical experts. The authors report that the best model fabricated less often than the human experts. — [Nature Medicine](https://www.nature.com/articles/s41591-024-02855-5.pdf); [Stanford HAI](https://hai.stanford.edu/news/ai-can-outperform-humans-writing-medical-summaries); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11479659)
- **Asgari et al., npj Digital Medicine 2025 (8:274), CREOLA framework.** Across 18 experimental configurations of LLM clinical-note generation, clinicians annotated 12,999 sentences. The paper reports a **1.47% hallucination rate and a 3.45% omission rate**, pooled across all configurations. Refining prompts and workflows reduced major errors below previously reported rates for human note-taking. The paper's error taxonomy and clinical-safety harm grading are directly reusable. — [PMC12075489](https://pmc.ncbi.nlm.nih.gov/articles/PMC12075489/)
  - A company-hosted summary claims a 75% reduction in major hallucinations and 0 major omissions in the best configuration [UNVERIFIED]. — [x-on summary PDF](https://event.x-on.co.uk/hubfs/AVT/A%20framework%20to%20assess%20clinical%20safty%20and%20hallucination%20rates%20of%20LLMs%20for%20medical%20text%20summarisation_digital.pdf?hsLang=en)
- **Biro et al., JMIR 2025 (e64993), validation of two commercial ambient scribes.** Errors were classified as omission, addition, wrong output or irrelevant/misplaced. **Omissions were the most frequent error type for both products.** The authors note that omissions may be the hardest error for clinicians to catch, because spotting one requires remembering the encounter. The error-type distribution differed between products (Fisher exact P=.002). — [JMIR](https://www.jmir.org/2025/1/e64993)
- **UC Davis ICU-related ambient scribe pilot, JMIR Medical Informatics 2026.** Omission errors were the most common (mean 15.5%), followed by partial errors (7.2%) and errors of commission (2.6%) [UNVERIFIED: search snippet; I could not fetch the full text]. — [JMIR Med Inform e86474](https://medinform.jmir.org/2026/1/e86474)
- **UC Davis outpatient pilot, JMIR Medical Informatics 2026 (e85015).** 31 physicians used the scribe on 7,545 notes in July-August 2024. A secondary write-up cites an 11.5% hallucination rate and a 5.3% "serious-risk" rate [UNVERIFIED: secondary source only; the primary page did not load]. — [JMIR Med Inform e85015](https://medinform.jmir.org/2026/1/e85015); [secondary write-up](https://vibegraveyard.ai/story/uc-davis-ambient-scribe-note-errors/)
- **Secondary commentary.** Reported hallucination rates in AI clinical notes range from roughly 1% to 31%, depending on methodology and how hallucination is defined [UNVERIFIED, journalistic]. — [American Bazaar](https://americanbazaaronline.com/?p=483125)
- **NEJM AI, Nov 2025: three-arm RCT (UCLA).** 238 outpatient physicians in 14 specialties were randomised to DAX Copilot, Nabla or usual care between Nov 2024 and Jan 2025. Nabla users had a **9.5% decrease in time-in-note** compared with control. Burnout outcomes were secondary and need confirmation. The authors write that "occasional inaccuracies" require "ongoing vigilance". It was a single-centre study over a short period. — [PubMed 41497288](https://pubmed.ncbi.nlm.nih.gov/41497288/); [UCLA Health](https://www.uclahealth.org/news/release/ucla-study-finds-ai-scribes-may-reduce-documentation-time)
- **Stepped-wedge RCT, 66 practitioners.** Work exhaustion fell, professional fulfilment did not rise significantly, and documentation time decreased without compromising note quality. — [PMC12858090](https://pmc.ncbi.nlm.nih.gov/articles/PMC12858090)
- **JAMA Network Open, multicentre quality-improvement study (no control group).** Burnout fell from 51.9% to 38.8% after 30 days of scribe use. This is weaker, non-randomised evidence. — [PubMed 41037268](https://pubmed.ncbi.nlm.nih.gov/41037268/)
- **Patient-generated data, diabetes.** In a Scientific Reports 2025 case study, GPT-4 analysed continuous glucose monitor (CGM) data for 10 synthetic 14-day cases. Its computed metrics were checked against Python, and clinicians scored its narrative summaries. It is a small proof of concept with synthetic data and a single evaluator. — [PMC11707017](https://pmc.ncbi.nlm.nih.gov/articles/PMC11707017)
- **Patient-generated data, cardiovascular.** In a 2026 mixed-methods study, 16 clinicians reviewed multimodal patient-generated data with and without LLM summaries. They wanted tailored summaries and raised concerns about transparency, privacy, overreliance and deskilling. — [arXiv 2602.05687](https://arxiv.org/abs/2602.05687)

### Inferences
- In this literature an LLM summary is useful, but it is never error-free. A plausible baseline is that about 1 in 70 sentences contains a hallucination and several percent of relevant facts are dropped. For a pre-visit summary, a dropped item such as "patient mentioned dizziness at night", a possible hypoglycaemia cue, matters more than stylistic quality.
- The time savings come from documentation workflows in English with good ASR (automatic speech recognition). Nobody has measured time saved for a pre-visit digest of patient chat, and the doctor would need to verify it anyway.
- Almost all evidence covers clinician-patient visit dialogue in English, not unsupervised patient-to-bot speech in a dialect.

### Gaps
- I found no published study of LLM summarisation of patient-to-voice-assistant conversations, in any language, with measured hallucination or omission rates.
- I could not read the UC Davis primary papers, so the 11.5% and 15.5% figures are unverified.
- I found no study measuring time saved specifically for pre-visit summaries of patient-generated health data.

## 2. Risks specific to dialect transcripts (Tunisian Darija ASR feeding an LLM)

### Takeaway
Off-the-shelf ASR performs very poorly on Tunisian Arabic. Whisper's word error rate (WER) is about 50% to over 100% zero-shot, and still about 37-47% after fine-tuning. ASR also hallucinates whole phrases, more often for speakers with pauses or disfluencies, which is relevant to an older patient. An LLM summarising such a transcript launders those errors into fluent, confident clinical prose and removes the cues that would warn the doctor.

### Cited Findings
- **TUNIFRA corpus (ArabicNLP 2025), 15 h of native Tunisian speech.** Zero-shot WER was about 105% for Whisper Small and 87% for Whisper Medium. After fine-tuning on TUNIFRA, WER was 46.8% (Small) and 37.5% (Medium), with CER (character error rate) of 19.0% and 14.9%. — [ACL Anthology 2025.arabicnlp-main.5](https://aclanthology.org/2025.arabicnlp-main.5.pdf)
- **LinTO Tunisian datasets (2025).** Whisper "fails to transcribe the Tunisian Arabic Dialect", with WER from 50% to more than 100%, driven by high insertion rates. — [arXiv 2504.02604](https://arxiv.org/pdf/2504.02604)
- **TunSwitch (arXiv 2309.11327).** Multilingual and MSA (Modern Standard Arabic) models perform poorly on Tunisian speech, especially on code-switched Tunisian-French-English speech, which is common when Tunisians talk about medicines and numbers. — [arXiv 2309.11327](https://arxiv.org/pdf/2309.11327)
- **Koenecke et al., "Careless Whisper", FAccT 2024.** 1.4% of audio segments produced hallucinated sequences, meaning invented text not spoken. These were disproportionately from speakers with aphasia and linked to pauses and disfluencies. The authors flag medical care as a high-stakes downstream use. — [arXiv 2402.08021](https://arxiv.org/abs/2402.08021)
- WER results for Tunisian are not comparable across studies because datasets, fine-tuning and code-switching differ. — same sources as above.

### Inferences
- Errors compound: ASR error (high WER, insertions, hallucinated phrases), then translation or normalisation, then LLM abstraction. Numbers are the highest-risk tokens, for example "عشرة" (10) vs "عشرين" (20) units, "قبل/بعد الماكلة" (before/after the meal), or a French drug name inside Darija. An abstractive summary turns "maybe 20 units?" into "Patient takes 20 units".
- Insertion-heavy ASR plus LLM smoothing is the worst case. It can produce symptoms or events the patient never reported.
- Older speakers' slower speech with pauses matches the condition under which Whisper hallucinated most in Koenecke et al. This is an inference, not measured for Darija.
- Mitigations the team can implement: confirm every number with the patient by read-back (e.g. "you said 10 units, correct?"); store structured values only after confirmation; keep the original audio and the raw transcript linked; and show the ASR confidence or an "unconfirmed" flag.

### Gaps
- I found no studies of Darija ASR on older speakers or in medical vocabulary.
- I found no measured end-to-end error rate for ASR followed by LLM summarisation in Arabic dialects.

## 3. Safe design patterns

### Takeaway
The evidence and guidance favour these layers: structured data computed deterministically (rules first), an optional LLM layer limited to extractive or quote-based content with a mandatory source link on every sentence, explicit uncertainty flags, and clinician review. LLM citations cannot be trusted without verification, because models often cite sources that do not support their claims.

### Cited Findings
- **SourceCheckup.** LLMs frequently cite medical references that do not fully support, or even contradict, their responses. The automated verifier agreed with doctor consensus 88.7% of the time. — [PMC12003634](https://pmc.ncbi.nlm.nih.gov/articles/PMC12003634/)
- **ClinTrace (arXiv 2601.16397, 2026 preprint).** Training-free source attribution reached over 92% text F1 on radiology summaries and 88% on dialogue summaries. It is positioned as a way for clinicians to verify outputs before acting on them. So sentence-to-source linking is technically feasible, but about 1 in 10 links is imperfect. — [arXiv 2601.16397](https://arxiv.org/html/2601.16397v2)
- **Lancaster reflective case study.** Clinicians shifted effort from clinical reasoning to auditing sources. The authors recommend typed provenance links in clinical LLM interfaces. — [Lancaster eprints](https://eprints.lancs.ac.uk/id/eprint/236796/1/ih26-61_1_.pdf)
- **Omissions are the dominant error and hard to catch** (Biro 2025). This argues for deterministic completeness: structured fields that always show, for example, "hypo events: 0/1/2", rather than relying on an LLM to mention them. — [JMIR e64993](https://www.jmir.org/2025/1/e64993)
- **Asgari 2025.** Iterating on prompts and workflows, measured with an error taxonomy and harm grading, drove major errors below human rates. This supports a "measure, then refine" pattern with a fixed test set. — [PMC12075489](https://pmc.ncbi.nlm.nih.gov/articles/PMC12075489/)
- **Industry practice.** Clinicians review AI-drafted notes and summaries before signing or sending (Sutter example). — [AMA](https://www.ama-assn.org/practice-management/digital-health/how-electronic-health-record-ai-changing-medical-summaries)
- **FDA CDS guidance (Jan 2026), Criterion 4.** The clinician must be able to independently review the basis for the output and not rely primarily on the software. This is a regulatory reason to show sources. — [Covington](https://www.cov.com/en/news-and-insights/insights/2026/01/5-key-takeaways-from-fdas-revised-clinical-decision-support-cds-software-guidance); [Cooley on automation bias](https://www.cooley.com/news/insight/2026/2026-01-20-automation-bias-and-clinical-practice-fda-makes-incremental-updates-to-clinical-decision-support-software-guidance)

### Inferences
Recommended pattern hierarchy, safest first:
1. Structured fields computed by rules: readings, time in range, doses logged versus planned, missed doses, hypo events. This is what the team already has, and it is complete and auditable.
2. Verbatim patient quotes, extractive, each with timestamp and source log ID, original Darija alongside a translation clearly labelled "machine translation", and a link to the audio.
3. LLM-assisted extraction into fixed categories, such as "questions the patient asked" and "symptoms the patient mentioned (verbatim)". Each item must link to a quote, and any item with no supporting quote is dropped. A deterministic check enforces this, for example a string match between the cited span and the transcript.
4. Free abstractive narrative is the least safe pattern and should be avoided.

- Uncertainty: flag ASR low confidence, items not confirmed by read-back, and contradictions between what the patient said and what was logged (e.g. "said she took insulin; no dose logged").
- Always render a fixed "not covered / unknown" section so absence is visible and omissions are not silent.
- The doctor must see a banner that the content is AI-generated and unverified until reviewed, with one-click access to the raw log.

### Gaps
- I found no RCT comparing source-linked and unlinked summaries on clinician error detection. JMIR 2026 e91095 on physicians misperceiving false LLM content exists, but I could not read its results. — [JMIR e91095](https://www.jmir.org/2026/1/e91095)

## 4. Regulation: when does summarisation become a medical device? (EU, FDA, WHO, Tunisia)

### Takeaway
Pure transcription, storage and display of patient data with no interpretation generally stays outside medical device rules. Summarisation that selects or prioritises clinically relevant findings, or that interprets them (e.g. "poor control", "possible hypoglycaemia"), moves toward medical device software and, in the EU, toward high-risk AI. EU AI Act obligations for AI medical devices now apply from 2 Aug 2028. FDA's Jan 2026 CDS guidance is more permissive for summaries aimed at clinicians, provided the clinician can review the basis. WHO 2024 LMM guidance asks for governance and audit. Tunisia has no AI-specific law: health data are sensitive, need INPDP authorisation and express consent, and transfer abroad is restricted.

### Cited Findings
**EU**
- **MDCG 2025-6 (19 June 2025), MDR/IVDR and AI Act interplay.** An AI medical device is high-risk under AI Act Art. 6(1) if it is a medical device or a safety component of one **and** requires notified-body conformity assessment under the MDR. The MDR class drives the AI Act status. — [EC health](https://health.ec.europa.eu/latest-updates/mdcg-2025-6-faq-interplay-between-medical-devices-regulation-vitro-diagnostic-medical-devices-2025-06-19_en); [Hogan Lovells](https://www.hoganlovells.com/en/publications/mdcg-published-new-guidance-on-the-interplay-between-the-mdr-ivdr-and-the-ai-act)
- **Digital Omnibus on AI.** Political agreement was reached on 7 May 2026, and the Council reportedly gave final approval on 29 June 2026. High-risk obligations for AI in Annex I products, including medical devices, now apply from **2 Aug 2028**, moved from 2 Aug 2027. Standalone Annex III systems move to 2 Dec 2027. No carve-out was made for medical devices. Publication in the Official Journal was not confirmed in the sources I saw. — [Gibson Dunn](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement); [Taylor Wessing](https://www.taylorwessing.com/en/international-life-sciences-newsletter/life-sciences-legal-lens-vol-2/update-ai-enabled-medical-devices-and-ivds-confirmed-as-high-risk); [Hogan Lovells](https://www.hoganlovells.com/en/publications/eu-legislators-agree-to-delay-for-highrisk-ai-rules)
- [BACKGROUND] MDCG 2019-11 (software qualification) treats software limited to storage, archiving, communication or simple search as not a medical device. Software that provides information used for diagnostic or therapeutic decisions is typically at least Class IIa under MDR Rule 11, which needs a notified body and would therefore be high-risk AI. I did not re-fetch this guidance in this session.

**US FDA**
- **Revised CDS guidance (dated 29 Jan 2026; some sources say 6 Jan), superseding 2022.** It covers only software aimed at healthcare professionals. It gives an enforcement-discretion example: software that "analyze[s] a radiologist's clinical findings … to generate a summary". It is more open to single recommendations. Criterion 4 (independent review of the basis) remains. Consumer or patient-facing chatbots are not addressed. I found no LLM-specific FDA guidance. — [FDA CDS guidance](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software); [Covington](https://www.cov.com/en/news-and-insights/insights/2026/01/5-key-takeaways-from-fdas-revised-clinical-decision-support-cds-software-guidance); [DLA Piper](https://www.dlapiper.com/en-it/insights/publications/2026/01/fda-updates-its-clinical-decision-support-and-general-wellness-guidances-key-points)

**WHO**
- **"Ethics and governance of AI for health: Guidance on large multi-modal models" (18 Jan 2024).** It has 98 pages and more than 40 recommendations. It flags the risk of "false, inaccurate or biased statements", asks governments to assign a regulator to approve LMMs for health use, and recommends independent third-party audits of large deployments. It also warns about the digital divide affecting low- and middle-income countries. I found no newer 2025 WHO LMM-specific guidance. — [WHO publication](https://www.who.int/publications-detail-redirect/9789240084759); [WHO news](https://www.who.int/news/item/18-01-2024-who-releases-ai-ethics-and-governance-guidance-for-large-multi-modal-models)

**Tunisia**
- **Organic Law 2004-63.** This is the data protection foundation, and it created the INPDP. Processing generally needs express written consent, which can be withdrawn. A prior declaration is required (Art. 7). Sensitive data, including health data, need prior INPDP authorisation. — [DLA Piper Tunisia](https://www.dlapiperdataprotection.com/?t=law&c=TN); [CoE/INPDP guide](https://rm.coe.int/sensibilisation-a-la-protection-des-donnees-personnelles-dans-le-secte/1680a8dd45)
- **INPDP Deliberation n°4 of 5 Sept 2018.** It defines health data broadly and requires prior authorisation for processing them. Health establishments must appoint a DPO (data protection officer). Its Art. 16 sets security conditions for outsourced hosting. — [DLA Piper Tunisia](https://www.dlapiperdataprotection.com/?t=law&c=TN); [CoE telemedicine guide](https://rm.coe.int/protection-des-donnees-personnelles-actes-de-telemedecine-2774-3015-45/1680a8dd31)
- **Transfer abroad (Arts. 47-52).** It is generally prohibited or needs INPDP authorisation plus explicit consent. Unauthorised transfer is punishable by 1 year of imprisonment and a TND 5,000 fine (Art. 90). Sending patient audio or transcripts to a foreign cloud LLM API is therefore a transfer abroad. — [DLA Piper Tunisia](https://www.dlapiperdataprotection.com/?t=law&c=TN)
- **Presidential decree 2022-318 (8 Apr 2022) on telemedicine.** It sets general conditions, and telemedicine acts remain subject to the same rules as in-person medical acts. Telemedicine processing needs declaration and authorisation, and a privacy impact assessment is recommended [partially UNVERIFIED: the CoE guide may predate the decree, and I did not read the decree text in JORT]. — [CoE telemedicine guide](https://rm.coe.int/protection-des-donnees-personnelles-actes-de-telemedecine-2774-3015-45/1680a8dd31); [JORT 14 June 2024 excerpt](https://realites.com.tn/fr/wp-content/uploads/2024/06/jort-14-juin.pdf)
- **Hosting.** The CoE guide lists an approved national host ("hébergeur agréé national") among the security measures. Parliament has discussed stronger health-data rules, including the effect of banning hosting outside Tunisia. I did not find the exact order approving hosts. — [CoE guide](https://rm.coe.int/guide-de-sensibilisation-a-la-protection-des-donnees-personnelles-dans/1680a8dd2f); [Tunisie Numérique](https://www.tunisienumerique.com/donnees-de-sante-encadrement-renforce-et-telemedecine-discutes-au-parlement/)
- **No GDPR-style replacement law.** A draft from 2018 has still not been adopted, per the DLA Piper page last modified in Feb 2026. Cybersecurity Decree-Law 2023-17 also applies. — [DLA Piper Tunisia](https://www.dlapiperdataprotection.com/?t=law&c=TN)

### Inferences
- A summary that only reorganises what the patient said and logged, with sources and no clinical interpretation, is the least likely to be treated as a device under any of these regimes. Adding interpretive labels ("uncontrolled", "risk of hypo", "should adjust dose") moves it toward CDS or a medical device and conflicts with the hackathon ban on triage, diagnosis and dose changes.
- In Tunisia, the deciding constraint for an LLM feature is data protection: health data, consent, INPDP authorisation, and transfer abroad if a foreign API is used. Device regulation matters less. A demo should use synthetic data labelled as simulated, or a locally hosted model.

### Gaps
- I did not verify the full text of decree 2022-318 or the exact Tunisian rules for approving health-data hosts.
- I found no Tunisian AI-specific regulation or guidance from the health ministry on LLMs.
- I did not confirm the Official Journal publication date of the Omnibus.

## 5. Should the patient see and approve what is shared? Recommendation for the demo

### Takeaway
Yes. Tunisian law requires express consent for processing health data, and WHO's guidance stresses autonomy. The evidence base for patient pre-approval of AI summaries is thin, but patients are more comfortable when a clinician has reviewed the AI output. For the demo, the recommendation is to keep the rules-based summary as the primary view and add an optional, clearly labelled "Patient's own words" panel. That panel would be extractive, link every item to its source, let the patient preview and choose what to share, and never interpret.

### Cited Findings
- Tunisia requires express written consent for processing, revocable at any time, and explicit consent for transfer abroad. — [DLA Piper Tunisia](https://www.dlapiperdataprotection.com/?t=law&c=TN)
- The CoE/INPDP guide covers informing patients in health settings. — [CoE "informer les patients"](https://rm.coe.int/protection-des-donnees-personnelles-informer-les-patients-2784-3672-19/1680a8dd34)
- Consent before using an AI scribe and the ability to pause it are standard practice (UCSF). — [UCSF Health](https://www.ucsfhealth.org/about/ai-note-taking-at-your-doctor-visits)
- In an Australian survey of 275 patients, many were comfortable receiving AI-generated summaries if their clinician had reviewed them first. — [MJA InSight 2026](https://insightplus.mja.com.au/2026/20/how-do-patients-feel-about-their-doctor-using-ai-scribes)
- Legal analysis in JAMA (Mello 2025) notes consent and disclosure obligations, including laws requiring disclosure of AI-drafted communications. — [Stanford Law / JAMA](https://law.stanford.edu/wp-content/uploads/2025/08/jama_mello_2025_pp_250012_1755795638.28423.pdf)
- No published study was found on patients pre-approving an AI summary of their own conversations before it reaches a clinician. — searched; see the [AMA](https://www.ama-assn.org/practice-management/digital-health/how-electronic-health-record-ai-changing-medical-summaries) and [KFF](https://kffhealthnews.org/republish/health-industry/healthq-ai-scribes-notetaker-doctor-visit-data-privacy/) results for adjacent practice.

### Inferences: concrete demo recommendation
**Keep as the primary view (already built):** the rules-based summary with a source ID on each line.

**Add (optional, labelled "AI-assisted, verify against source"):**
- The patient's questions for the doctor, as verbatim quotes with timestamps.
- Symptoms or concerns the patient mentioned, as verbatim quotes in Darija plus a translation labelled as machine translation, each linked to audio and the log.
- Discrepancies between speech and logs, detected by rules where possible: "said she took insulin at 8pm, no dose logged."
- A fixed "Items the AI could not confirm" list (low ASR confidence, numbers not confirmed by read-back).
- The patient previews the items in simple Darija or by voice and taps to include or exclude each one. She can share quotes and choose not to share casual or social chat. Default to minimum sharing: health-related items only.

**Never let the LLM:**
- generate, alter or "correct" numbers such as doses, readings or carbohydrates, which must come from confirmed structured logs only;
- label control status, risk, hypoglycaemia, urgency or priority, which would be triage or diagnosis;
- suggest dose changes or treatment;
- infer symptoms the patient did not state, or paraphrase without a source link;
- summarise unrelated personal or family conversation;
- send data to a foreign API without consent and INPDP authorisation; for the hackathon, use synthetic or simulated data labelled as such.

**Demo labelling:** label any simulated ASR transcript or simulated LLM output as "Simulated". Show a banner: "AI-assisted extract; not a clinical assessment; verify with source." Log the doctor's acknowledgement.

**Evaluation for the pitch:** build a small fixed test set of synthetic Darija dialogues with known facts. Report the hallucination rate (statements with no source) and omission rate (planted facts missed), using the Asgari CREOLA taxonomy. The deterministic quote-match check makes the hallucination rate near 0 by construction. The honest risk to report is omission and ASR error.

### Gaps
- I found no evidence on how older, low-literacy Tunisian patients understand consent UIs or AI disclosure.
- I found no Tunisian professional (CNOM, the national medical council) position on AI summaries.
