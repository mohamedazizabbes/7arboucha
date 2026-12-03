# Tunisian Darija voice-only diabetes assistant: open ASR, intent, TTS, omni models, privacy, older-adult voice UX (as of 3 Dec 2026)

Method note: I read primary model and dataset cards on Hugging Face (raw README and API), the NADI 2026 overview paper (arXiv 2609.27086, full HTML tables), the Aslema NADI 2026 system paper (arXiv 2608.18689), the SLURP-TN arXiv/HF pages, the community inventory jjlalli/Tunisian-Derja-NLP-Resources (README/SPEECH.md/MODELS.md, re-checked by its maintainer in Sept–Oct 2026), the text of Tunisian Organic Law 2004-63 (French PDF), and DLA Piper's Tunisia page. WebFetch was blocked, so I used curl. Tags: **[self-reported]** means a number from the model author on their own split. **[independent]** means a shared-task or third-party evaluation. **[unverified]** means I could not confirm it from a primary source.

## 1. Latest Tunisian ASR models and datasets (licence, size, hardware, WER/CER, code-switching, CPU/phone)

### Takeaway
The best independently measured Tunisian ASR is now about 14–15% WER, from the NADI 2026 code-switched Tunisian test. The top systems there are Whisper-large-v3 or Cohere fine-tunes with ensembles, which are GPU-class and mostly have unclear licences. For a laptop or phone demo, there are two practical open options. LinTO's Kaldi/Vosk model (Apache-2.0, has an Android build) and the Whisper-small Derja int8 CTranslate2 model (Apache-2.0, 250 MB, real-time on CPU). On mixed real-world audio, both make roughly 1 error in 3–4 words. None has been evaluated on elderly or diabetes-domain speech.

### Cited Findings
**Corrections to the team's prior list:**
- The **linto-asr-ar-tn-0.1 model is Apache-2.0, not CC BY 4.0.** Its card header says `license: apache-2.0`. CC-BY-4.0 applies to the LinTO *datasets*. The model is a Kaldi TDNN with a `vosk-model`, a lighter `android-model` "optimized for deployment on Android devices or Raspberry Pi applications", and an SRILM LM trained on 4.5M lines. — [HF card](https://huggingface.co/linagora/linto-asr-ar-tn-0.1)
- LinTO v0.1 WER/CER **[self-reported]**:
  - Youtube_TNScrapped_V1: 37.51 / 25.39 (this is the "37.5%" figure)
  - TunSwitchCS: 20.51 / 17.72
  - TunSwitchTO: 22.54 / 11.13
  - ApprendreLeTunisien: 23.27 / 11.81
  - TARIC: 16.06 / 10.60
  - OneStory: 4.47 / 1.53
  
  The card claims "some capabilities of code-switching" with French/English. — [HF card](https://huggingface.co/linagora/linto-asr-ar-tn-0.1)
- **FarukSTT** is at `medyas/FarukSTT` on HF, created 16 May 2026. Its card's usage snippet points to `FARUKxAUTO/FarukSTT`. Details:
  - Whisper-large-v3 fine-tune; tags include ar, fr, code-switching.
  - Its **31.99% WER is measured on the validation split of its own training set** `FARUKxAUTO/tunisian-asr-cleaned` **[self-reported]**.
  - The card claims "best publicly available ASR model". That claim is not independently supported.
  - **No licence field on the card.**
  
  — [HF API](https://huggingface.co/api/models?search=FarukSTT); [card](https://huggingface.co/medyas/FarukSTT)
- The training set behind FarukSTT, `FARUKxAUTO/tunisian-asr-cleaned`, has 54,156 rows (~15.7 GB). The inventory maintainer flags it: "no dataset card, no license, and no stated provenance". — [Tunisian-Derja-NLP-Resources SPEECH.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md)

**Independent benchmark: NADI 2026 Subtask 1.3, code-switched Tunisian ASR** **[independent]**, official WER/CER:

| Rank | Team | WER | CER | Approach |
|---|---|---|---|---|
| 1 | Abjad AI | 14.41 | 5.55 | full fine-tune of cohere-transcribe-arabic-07-2026, 5-model ensemble |
| 2 | Itgan | 14.49 | 5.38 | whisper-large-v3 LoRA, 3-model ensemble |
| 3 | Thakaa | 14.53 | 6.34 | heterogeneous 10-model ensemble |
| 4 | KAND CA | 15.21 | 5.86 | whisper-large-v3 full fine-tune |
| 5 | NAMAA | 16.98 | 6.58 | **FarukSTT (Whisper) + LoRA** |
| baseline | off-the-shelf whisper-large-v3 | 88.60 | 66.14 | |

- "All three top systems used some form of model combination (weight averaging or ROVER)". The third-ranked team added TuniFra and SLURP-TN data. — [NADI 2026 overview, Table D.1 and §5.1.3](https://arxiv.org/html/2609.27086)
- KAND CA's model is published as **oddadmix/Whisperv3-tunisian-codeswitch**: Whisper-large-v3 full fine-tune, 1.54B parameters, **no licence declared**. — [inventory MODELS.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md)
- NADI 2026 Tunisian training data is at `fbougares/NADI_TUN_ASR_2026`: 26,466 rows. Its dev/test counts match the TEDxTN splits. — [inventory SPEECH.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md)

**New lightweight model: TheBiggyBang/whisper-small-tunisian-derja(-ct2)**
- Apache-2.0. Whisper-small fine-tuned on the LinTO audio and augmented sets. Card languages: aeb/ar/fr/en.
- The CT2 int8_float16 export is **250 MB**, built for faster-whisper, with a `live_asr.py` for microphone streaming.
- Results on a recording-disjoint held-out LinTO test (482 clips, 36.6 min) **[self-reported]**:

| Setup | WER | Normalized WER | CER | Speed (RTF) |
|---|---|---|---|---|
| Untuned whisper-small, beam 3 | 79.1 | | 44.5 | |
| This model, GPU int8, beam 3 | 30.4 | 29.5 (95% CI 27.5–31.6) | 12.0 | 0.044 (T4) |
| This model, CPU int8, 4 threads, greedy (80-clip subset) | 31.0 | | 13.2 | 0.889 |

- An RTF of 0.889 means it runs just under real-time on a 4-vCPU machine.
- — [HF card](https://huggingface.co/TheBiggyBang/whisper-small-tunisian-derja-ct2); [GitHub](https://github.com/TheBiggyBang1/whisper-tn-ct2)

**Other ASR models:**
- **SalahZa/Tunisian_Automatic_Speech_Recognition** (WavLM-large + CTC, SpeechBrain, no licence tag). WER/CER: TARIC 10.55/6.22, IWSLT 39.53/21.18, TunSwitch-TO 25.54/9.67. — [inventory MODELS.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md)
- **SalahZa/Code_Switched_Tunisian_Speech_Recognition** (Apache-2.0): TunSwitch-CS 29.47/12.44. — same source
- **TuniSpeech-AI/whisper-tunisian-dialect** (Whisper-large-v2 LoRA-merged, 1.54B, **cc-by-nc-4.0**): WER 24.74 / CER 8.32 on TuniSpeech-21h. The paper is ICAART 2026. — [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md); [SciTePress paper](https://www.scitepress.org/Papers/2026/144577/144577.pdf)
- **oddadmix/whisper-large-v3-arabic-dialectal-v2** (Apache-2.0, 13 dialects). Tunisian is the hardest of the 13: WER 0.478 / CER 0.193 on 200 held-out clips, versus 0.320 overall. — [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md)
- **medfadiabaidi/whisper-small-tunisian-asr**: WER 37.99 / CER 18.77 on the TEDxTN test split. On the same 842 utterances, untuned whisper-small scored **WER 116.2%**, a repetition-loop collapse. Licence not declared. — same source
- **KBayoud/qwen3-asr-tunisian-telephony-augmented**: gated, no model card. — same source
- The original **Kaldi TARIC system** (LRE 2018) reported 22.6% WER. — same source

**Datasets:**
- **LinTO audio**: ~93 h (~81.6 h labelled), CC-BY-4.0, arXiv 2504.02604. — [inventory SPEECH.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md)
- **TunSwitch**: ~3 h Tunisian-only + ~9 h code-switched + ~153 h weakly labelled, CC-BY-4.0. — same source
- **TEDxTN**: ~25 h, CC BY-NC-ND 4.0. The audio is not in the repo. — same source
- **TuniFra**: 15 h TN↔FR, CC BY-NC-ND 4.0. — same source
- **TARIC**: ~20 h, audio on request. — same source
- **TARIC-SLU**: CC BY-NC 4.0. — same source
- **Fares11/senior_tunisian_voice**: 5,377 rows, Apache-2.0. Despite the name, "nothing in the repo confirms a senior-speaker demographic", and it may be a repackaging of TunSwitch-CS. — same source
- **Common Voice has no Tunisian subset.** — same source

### Inferences
- Expected accuracy for this patient: the ~15% NADI figure comes from TEDx-style talks with GPU-heavy ensembles. The LinTO and Whisper-small 30–37% figures are closer to what a laptop demo will get on spontaneous audio. An elderly speaker on a phone mic in a noisy kitchen will likely do worse. Do not rely on verbatim transcripts. Design around intent and confirmation.
- Phone vs laptop: the Vosk/Kaldi android-model is the only one explicitly packaged for phones. Whisper-small int8 is feasible on a laptop CPU, and possibly on high-end phones via whisper.cpp or CT2 (not tested here).
- Licences: for anything commercial, the cleanest path is Apache-2.0 (LinTO model, TheBiggyBang, oddadmix 13-dialect). Treat no-licence models (FarukSTT, Whisperv3-tunisian-codeswitch) as all-rights-reserved until clarified.

### Gaps
- No Tunisian ASR evaluation on older speakers (65+), on health or medication vocabulary, or on telephone/far-field audio, other than LDC telephone data (paywalled).
- There is no common test set across the LinTO, Whisper-small, FarukSTT and NADI numbers, so they cannot be ranked directly.
- The cohere-transcribe-arabic-07-2026 licence and availability were not checked.

## 2. Tunisian Darija TTS: models, licences, quality evidence, voices, alternatives (pre-recorded clips; MMS aeb)

### Takeaway
No Tunisian TTS has both a commercial-friendly licence and published quality evidence for Tunisian. The only independent Tunisian TTS measurement (NADI 2026) shows open systems with ~34–45% WER when an ASR model transcribes their output. **Meta MMS has no Tunisian (`aeb`) TTS checkpoint.** For fixed care-plan replies, pre-recorded human Darija clips from a consenting female voice are the safest and best-sounding option. Use synthetic TTS only for variable slots, or skip it.

### Cited Findings
- **TunArTTS** (Elyadata, LREC-COLING 2024): 3+ h, **single male speaker**, 44.1 kHz, manually diacritized. Tacotron2 and FastSpeech2 baselines, best MOS 3.88. Repo licence CC BY-NC 4.0 (non-commercial). — [inventory SPEECH.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md); [ACL](https://aclanthology.org/2024.lrec-main.1467/)
- **silma-tts-derja series** (Ghazouaniwala):
  - F5-TTS fine-tunes of silma-ai/silma-tts on LinTO-TN, Apache-2.0.
  - v2 is single-speaker (`AbdelAzizErwi`, apparently male) with SNR ≥ 15 dB filtering and 40 epochs. v3a and v4a are multi-speaker.
  - **No evaluation published** (no MOS, no synthesis-WER).
  - The card has a responsible-use clause requiring speaker consent for cloning.
  
  — [inventory MODELS.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md). **[unverified current availability]**: on 3 Dec 2026 the HF API returned 401 ("Invalid username or password") for `Ghazouaniwala/silma-tts-derja-v2`. That usually means the repo was deleted, renamed or made private. — [HF API](https://huggingface.co/api/models/Ghazouaniwala/silma-tts-derja-v2)
- **oddadmix/lahgtna-omnivoice-v2**:
  - Multi-dialect Arabic TTS on OmniVoice (612M parameters per NADI). Tunisia is on its roadmap. Supports diacritized input. Zero-shot voice cloning.
  - **No licence tag on the repo**; the card has no licence line.
  
  — [HF card](https://huggingface.co/oddadmix/lahgtna-omnivoice-v2); [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md)
- **NADI 2026 TTS task, Tunisia row** **[independent, automatic metrics only, no human MOS]**. Tunisian evaluation had 623 text samples. The task paper itself warns that these metrics are "largely insensitive to dialectal identity" and that the TTS evaluation "should be redesigned".

| System | UTMOS | NISQA-MOS | NISQA-TTS | WER | CER |
|---|---|---|---|---|---|
| lahgtna-omnivoice-v2 (KAND CA) | 3.04 | 2.74 | 3.20 | 44.52% | 12.23% |
| XTTS-v2 baseline (one reference speaker, no dialect conditioning) | 3.13 | 4.30 | 3.94 | 34.18% | 7.75% |

  — [NADI 2026 Table D.3, Table B.1, §5.3](https://arxiv.org/html/2609.27086)
- **Habibi-TTS**: Tunisian (TUN) is a supported inference dialect ID but not one of its 7 benchmark subsets. Licence from the README: "All code is released under MIT License. The unified, SAU, and UAE models are licensed under CC-BY-NC-SA-4.0 … The rest specialized models (ALG, EGY, IRQ, MAR, MSA) are released under Apache 2.0 license." So the unified model, which covers TUN, is non-commercial. — [Habibi-TTS README](https://github.com/SWivid/Habibi-TTS); [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md)
- **XTTS-based community Tunisian fine-tunes:**
  - lahouarsamir/xtts-tunisian-derja (created 30 Nov 2026). Its card says the upstream Coqui Public Model License is non-commercial.
  - Nouira-Oussema/Tunisian-TTS lists MIT, which conflicts with the XTTS-v2 base licence.
  - amenIKh/Tunisian_TTS reports only training loss, no licence.
  - Mui17/tunisian-xtts-v1 says Apache-2.0, with no eval.
  
  — [HF search API](https://huggingface.co/api/models?search=tunisian&filter=text-to-speech); [lahouarsamir card](https://huggingface.co/lahouarsamir/xtts-tunisian-derja); [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md)
- **Academic female voice**: "A Fully Neural Tunisian Arabic TTS System" (PMLR v302, DLI 2025) built a newly recorded **Tunisian female** speech dataset, using Tacotron 2 with WaveRNN or Griffin-Lim. I did not find a public release of the weights or data. — [PMLR](https://proceedings.mlr.press/v302/ben-hajhmida26a.html)
- **Commercial**: SpeechGen offers ar-TN voices (e.g., Hedi, Reem). It is a cloud service, and I did not evaluate its quality. — [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md)
- **Meta MMS**: the HF API returns 200 for `facebook/mms-tts-ara` and `facebook/mms-1b-all`, but 401 (repo does not exist) for `facebook/mms-tts-aeb` and `facebook/mms-tts-ary`. **There is no Tunisian MMS-TTS checkpoint.** `mms-tts-ara` is generic Arabic, not Tunisian. — [HF API check, 3 Dec 2026](https://huggingface.co/api/models/facebook/mms-tts-ara)

### Inferences
- For a care-plan app whose replies are a fixed, clinician-approved set (for example "مليح، سجّلت اللي خذيت الدواء", "نكلّم بنتك توّا"), the best approach is to record each reply once with a native female voice actor or a nurse, with written consent. This gives perfect intelligibility, a warm and older-friendly voice, no licence risk, and no hallucinated dose. Templated slots (time, pill name) can be stitched from recorded fragments.
- Synthetic TTS is acceptable for the hackathon demo only. Use XTTS-v2 or F5/silma with a consented reference voice, label it non-commercial, and keep a human recording fallback for every safety-critical message.
- The independent intelligibility WERs (34–45%) are a warning against generating free-form medical speech. With a 68-year-old listener, a mispronounced dose or number is a safety issue.

### Gaps
- No human MOS or intelligibility test of any Tunisian TTS with older listeners.
- I found no openly licensed female Tunisian TTS voice with weights available.
- The SpeechGen and Habibi TUN output quality was not tested.

## 3. Intent recognition for Tunisian speech (SLURP-TN, TARIC-SLU, end-to-end vs cascade, robustness to noisy ASR)

### Takeaway
With fine-tuning, intent accuracy on Tunisian speech reaches about 67–87% on in-domain dev data. The best blind-test results (NADI 2026) are ~76% accuracy, and they come from a simple **ASR → TF-IDF classifier** cascade, not from giant omni models. Zero-shot omni LLMs reach only 29–53%. For the app's six narrow intents, a small cascade (ASR → keyword/TF-IDF or a tiny classifier trained on ~50–200 Derja paraphrases per intent) plus an explicit "I didn't understand" fallback and spoken confirmation is supported by the evidence.

### Cited Findings
- **SLURP-TN** (LREC 2026, pp. 1544–1552):
  - 55 native speakers, 4,165 sentences, ~5 h, six SLURP domains.
  - HF splits: 2,677 train / 595 validation / 893 test.
  - Fields: audio, tun_transcription, tun and eng SLU annotation, intent.
  - **Licence: "CC BY-NC-ND 4.0 license"**, "for research-only activities".
  
  — [HF dataset card](https://huggingface.co/datasets/Elyadata/SLURP-TN); [ACL Anthology](https://aclanthology.org/2026.lrec-1.119/); [arXiv 2603.21940](https://arxiv.org/abs/2603.21940)
- SLURP-TN covers 6 scenarios (alarm, email, general, news, takeaway, weather) with a 23-label intent inventory. — [Aslema paper](https://arxiv.org/html/2608.18689). (A search snippet mentioned 21 classes in the HF viewer **[unverified]**.) Baseline SpeechBrain recipes: [elyadata/SLURP-TN-baselines](https://github.com/elyadata/SLURP-TN-baselines). There are **no health or medication intents**.
- **NADI 2026 Task 5.1 blind test** **[independent]**: 989 new utterances, ~1 h, 12 speakers aged 23–28, four zero-shot domains.

| Rank | Team | Weighted F1 | Accuracy |
|---|---|---|---|
| 1 | Lynx | 76.86 | 75.73 |
| 2 | CIS-OpenSLU | 71.54 | 72.50 |
| 3 | A3da2 Messi | 69.92 | 70.07 |
| 4 | Aslema | 66.93 | 66.13 |
| 5 | FARABI-Fraunhofer | 64.69 | 65.93 |
| — | Whisper-small encoder baseline | 11.08 | 13.35 |

  - "Lynx and CIS-OpenSLU both using an ASR-to-TF-IDF feature pipeline."
  - Lynx filtered unknown-category inputs with a MARBERTv2 model trained on MASSIVE.
  - CIS-OpenSLU's paper title emphasizes "Confidence-Based Rejection for Open-Set" intents.
  - Slot filling is much harder: the best CoER was 59.53%.
  
  — [NADI 2026 Table D.5, D.6, §3.5, §5.5, B.3](https://arxiv.org/html/2609.27086)
- **Aslema (QCRI)**, results on the SLURP-TN dev-test (23 labels):
  - **Zero-shot omni LLMs:** Qwen2.5-Omni-3B 29.2%, Qwen2.5-Omni-7B 42.3%, Qwen3-Omni-30B 52.5%, Gemma-4-E4B-it 53.1% intent accuracy.
  - **Fine-tuned:** a **fully fine-tuned Whisper-small reaches 67.4%**, beating all zero-shot omni models. LoRA-fine-tuned omni models reach 80.4–82.9%. Qwen3-Omni-30B with real + synthetic data reaches 86.8%.
  - Quote: "task-specific fine-tuning with fewer than three hours of Tunisian Derja speech is more effective than direct zero-shot inference with recent omni models."
  - **Blind test:** accuracy dropped to 30.4% because of a label-space mismatch (unseen intents). Mapping out-of-scope predictions to `unknown` raised it to 66.1%.
  - The synthetic Derja augmentation set was generated with Gemini 3.1 Pro / 3.6 Flash and voice cloning, and is released as QCRI/Aslema-Synth-TN.
  
  — [arXiv 2608.18689](https://arxiv.org/html/2608.18689)
- **TARIC-SLU**: railway dialogues, ~8 h, 60 slot concepts, CC BY-NC 4.0. — [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/SPEECH.md). A 2024 encoder study on TARIC-SLU reported best ASR 26.7% WER with w2v-BERT 2.0. — [arXiv 2407.04533](https://arxiv.org/pdf/2407.04533)

### Inferences
- An 11% → 76% jump with TF-IDF over ASR text suggests that bag-of-words keyword matching is robust to Tunisian ASR noise at ~15–35% WER, as long as each intent has distinctive lexical anchors. For example, "خذيت/شربت الدواء" for pills taken; "ما نجّمش/ما خذيتش" for can't take; "دوخة/نرعش/السكر طاح" for feeling low; "بنتي/كلّم" for call my daughter.
- The blind-test collapse (86.8 → 30.4) shows the main failure mode is out-of-scope utterances. The app needs an explicit reject class, a confidence threshold, and spoken confirmation ("تحب تقول اللي خذيت الدواء؟ قول إيه ولا لا").
- "I feel low" (possible hypoglycemia) should be biased toward recall: false alarms are cheap, misses are dangerous. It should escalate (call daughter or caregiver) rather than give advice.
- SLURP-TN cannot be used commercially (CC BY-NC-ND), but its audio is fine for research evaluation. The team should collect its own ~100–300 Derja utterances for the six intents, ideally including older speakers.

### Gaps
- No published Tunisian SLU results for health or medication intents, or for elderly speakers. The NADI test speakers were all 23–28.
- I found no direct measurement of keyword-spotting accuracy as a function of ASR WER for Tunisian.

## 4. Speech-to-speech / omni models handling Tunisian, and privacy (Law 2004-63, INPDP)

### Takeaway
I found no published evaluation showing that Gemini Live, GPT realtime or other commercial voice models handle Tunisian Derja speech reliably. Open omni models (Qwen2.5/3-Omni, Gemma-4) score poorly zero-shot on Tunisian SLU. Legally, Law 2004-63 makes **INPDP authorization mandatory for any transfer of personal data abroad (Art. 52)**. Health data is sensitive (Art. 14) and may only be processed by doctors or people bound by professional secrecy (Art. 63). A cloud audio API outside Tunisia is therefore a legal blocker for a real pilot. Local or on-premise processing is the practical path.

### Cited Findings
- **Open omni models on Tunisian intents (zero-shot):** Qwen2.5-Omni-3B/7B, Qwen3-Omni-30B-A3B and Gemma-4-E4B-it reached 29.2–53.1% intent accuracy. Even after LoRA fine-tuning, Qwen3-Omni-30B needed a single H200 GPU for serving in the study. — [Aslema](https://arxiv.org/html/2608.18689)
- **NADI 2026 TTS literature review:** Gemini-TTS and Qwen-Audio-3.0-TTS have advanced for high-resource languages, while multilingual models such as XTTS, SeamlessM4T and ElevenLabs "struggle with Arabic phonetic subtleties, orthographic ambiguity, and dialect-specific" features. — [NADI 2026 §A.3](https://arxiv.org/html/2609.27086)
- **Text-only evidence:** a late-2025 study found Gemini could reproduce Tunisian utterances in Arabic script. This is text, not speech. — [arXiv 2511.16683](https://arxiv.org/pdf/2511.16683) (search snippet only, **[unverified detail]**)
- **Law 2004-63, Art. 14:** "Est interdit le traitement des données à caractère personnel qui concernent … la santé", except with express consent leaving a written trace, among other exceptions. — [Loi 2004-63 PDF](https://legislation-securite.tn/wp-content/uploads/sites/5/2023/11/Loi-n°-2004-63-du-27-Juillet-2004-Fr.pdf)
- **Art. 51:** transfer abroad only to a country ensuring "un niveau de protection adéquat". **Art. 52:** "Dans tous les cas, l'obtention de l'autorisation de l'Instance pour effectuer le transfert des données à caractère personnel vers l'étranger est obligatoire". The INPDP must rule within one month. **Art. 50:** transfer is forbidden where it could harm public security or Tunisia's vital interests. — same PDF
- **Art. 62:** health data may be processed with the data subject's (or tutor's) consent, among other bases. **Art. 63:** "Le traitement des données à caractère personnel relatives à la santé ne peut être mis en oeuvre que par des médecins ou des personnes soumises … à l'obligation de garder le secret professionnel." **Art. 87:** violating Art. 14 ¶1 or Art. 63 ¶1 carries two years' imprisonment and a 10,000-dinar fine. — same PDF
- **Conflicting reading on authorization:** the law text says authorization of Art. 14 sensitive data is required "à l'exception des données relatives à la santé". In contrast, INPDP Decision No. 4 of 5 September 2018 organizes health data processing and requires healthcare establishments to appoint a DPO. DLA Piper (last modified 12 Feb 2026) says prior INPDP authorization applies to sensitive data and to transfers abroad. — [Loi PDF](https://legislation-securite.tn/wp-content/uploads/sites/5/2023/11/Loi-n°-2004-63-du-27-Juillet-2004-Fr.pdf); [DLA Piper Tunisia](https://www.dlapiperdataprotection.com/index.html?t=law&c=TN). The INPDP procedures manual lists separate authorizations for "transfert de données à l'étranger" and "traitement de données de santé". — [CoE/INPDP manual](https://rm.coe.int/manuel-procedures-inpdp/pdf/1680a297e2)
- A 2021 CoE document said a new organic data-protection law was being drafted. I found no confirmation that it has been adopted. — [CoE](https://rm.coe.int/sante-projet-final-post-com-tech-juillet-2021-pour-soumission-19-10-20/pdf/1680a457b0) (search snippet)

### Inferences
- A voice recording of a patient saying "I didn't take my insulin" is health data. Sending it to a US-hosted Gemini or OpenAI realtime endpoint is a transfer abroad requiring INPDP authorization, plus express written-trace consent. For a pilot, run ASR, intent and audio playback on the device or on a Tunisian or clinic server.
- For the hackathon demo, cloud use with synthetic or team-member voices (no real patient data) avoids the issue, but the pitch should state the local-first design.
- Omni speech-to-speech models also break the "no AI ever suggests a dose" rule, because they generate free-form replies. A closed reply set is safer and easier to audit.

### Gaps
- I found no public statement from Google or OpenAI listing Tunisian Arabic as a supported speech locale, and no benchmark of their realtime audio on Derja.
- The current status of the Tunisian data-protection reform bill is unknown.
- The INPDP's position on processors hosting abroad (e.g., EU cloud) was not found.

## 5. Evidence on voice interfaces for older adults / low-literacy users in health apps

### Takeaway
Evidence favors **voice-first, not strictly voice-only**. Older adults prefer to *speak* their input but value a simple visual or haptic cue alongside spoken output. Main problems are forming structured requests and setting reminders. I found no Arabic or North African study.

### Cited Findings
- **Real-world deployment study** (ASSETS 2023): 40 days, N = 16, mean age 82.5 (range 70–97), comparing voice assistants with and without a touchscreen. "While participants appreciated the visual outputs, they still preferred to respond via speech instead of touch." Older adults "often have challenges such as constructing structured requests and perceiving how such devices operate." — [arXiv 2307.07723](https://arxiv.org/html/2307.07723)
- **CHI 2025 design study**, "Voice Assistants for Health Self-Management: Designing for and with Older Adults":
  - Visual materials hinder engagement as vision declines, so non-visual voice interaction should be supported.
  - Older adults find it hard to create and manage medication and appointment reminders by voice.
  - Voice + haptic cues were preferred over visual-only reminders.
  - Multimodal designs must avoid cognitive overload.
  
  — [arXiv 2409.15488](https://arxiv.org/html/2409.15488v1); [ACM DL](https://dl.acm.org/doi/pdf/10.1145/3706598.3713839) (summarized via search snippets; **[partially verified]**)
- **Feasibility study**: 15 older adults with pain. Voice reminders may cue medication use, but in 5 participants with bottle-cap monitoring the mean delay from reminder to dose was 55 minutes. — [PMC8512193](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8512193/)
- **Literacy**: limited health literacy was associated with needing help managing medications (OR 2.97, 95% CI 1.26–6.97). — [PMC8969957](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8969957/)
- **Systematic review** of AI medication tools for older adults: multimodal features (voice activation, large icons, touch-friendly UI) were linked with higher satisfaction and usability. — [PMC13163944](https://pmc.ncbi.nlm.nih.gov/articles/PMC13163944/) (search snippet)

### Inferences
- Recommended pattern for a 68-year-old low-literacy Darija speaker:
  - **Input:** voice-only input with one big push-to-talk button. No free-form wake word.
  - **Output:** voice output that is short, slow and in a familiar voice, plus a large icon or colour as a non-text cue (pill icon, phone icon) for redundancy.
  - **Confirmation:** a spoken yes/no confirmation for every state-changing intent.
  - **Recovery:** after 2 failed attempts, offer a fixed menu ("قول 1 … ولا اضغط على التصويرة") or call the daughter.
- Reminders should be initiated by the system (the app asks "خذيت دواك؟") rather than asking the user to create them. This turns open intent recognition into easier yes/no or short-answer recognition, which also sidesteps ASR weakness.
- Text should never be the only channel. Icons are not "text" and help with mishearing.

### Gaps
- No Arabic, Maghrebi or Tunisian study of voice health assistants with older adults was found.
- No controlled trial comparing voice-only with voice + visual for medication adherence in low-literacy populations was found.

## 6. Recommended minimal stack: 2-day hackathon demo and real pilot

### Takeaway
**Demo:** use a system-initiated dialogue. Run on-device or laptop ASR (Whisper-small Derja CT2 int8, or Vosk LinTO), then a keyword/TF-IDF intent matcher with a reject class, then a care-plan rule table, then **pre-recorded Darija audio clips** (female voice). Use no LLM in the reply path. **Pilot:** keep the same architecture. Fine-tune ASR and intent on collected elderly Derja audio, host locally in Tunisia, record the full reply bank with consented voices, and obtain INPDP authorization plus clinician sign-off.

### Cited Findings
- Whisper-small Derja CT2: 250 MB, Apache-2.0, CPU int8 RTF 0.889, WER ~31% **[self-reported]**. — [HF](https://huggingface.co/TheBiggyBang/whisper-small-tunisian-derja-ct2)
- LinTO Vosk: Apache-2.0, Android/RPi model, WER 16–38% depending on test set **[self-reported]**. — [HF](https://huggingface.co/linagora/linto-asr-ar-tn-0.1)
- The best blind intent systems use ASR → TF-IDF with unknown rejection. — [NADI 2026](https://arxiv.org/html/2609.27086)
- Fine-tuning on fewer than 3 h of Derja beats zero-shot omni models. — [Aslema](https://arxiv.org/html/2608.18689)
- Open Tunisian TTS has 34–45% synthesis WER and no commercial-clean female voice. — [NADI 2026 Table D.3](https://arxiv.org/html/2609.27086); [inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md)
- Art. 52 requires INPDP authorization for transfer abroad. Art. 63 requires health-data processing by people bound by professional secrecy. — [Loi 2004-63](https://legislation-securite.tn/wp-content/uploads/sites/5/2023/11/Loi-n°-2004-63-du-27-Juillet-2004-Fr.pdf)

### Inferences
- **Hackathon demo (2 days):**
  1. Push-to-talk capture at 16 kHz mono.
  2. faster-whisper running `TheBiggyBang/whisper-small-tunisian-derja-ct2` on the laptop CPU (`language="ar"`), with Vosk LinTO as the fallback or phone path.
  3. Normalize the transcript (alef/ya/ta-marbuta, as the card's normalized WER does).
  4. Score six intents plus `unknown` with a keyword lexicon (with Arabizi and French variants: "dwa", "médicament", "nhabet", "dawkha"). Optionally add a TF-IDF + logistic-regression model on ~30 paraphrases per intent written by Tunisian team members.
  5. A state machine: confirm by yes/no, then act. "Feel low" and symptom intents always escalate (play the care-plan clip and offer to call the daughter). The dose question plays the clinician-recorded dose clip from the care plan; nothing is generated.
  6. Play `.wav` clips recorded by a female team member or relative. Optional: XTTS-v2 or lahgtna, labelled as a prototype, for names and times only.
  7. Measure: run 20 scripted utterances per intent from 3–4 speakers, including an older relative if possible. Report intent accuracy and confirmation-turn rate. Compare voice-only against voice + icon on task completion and on the user's own rating.
- **Real pilot:**
  - Fine-tune Whisper-small/medium or a NADI-top-style Whisper-large-v3 LoRA on LinTO + TunSwitch + TuniFra (check NC terms) + 2–5 h of consented elderly patient audio. Host in Tunisia.
  - Train the intent classifier on collected data with confidence-based rejection.
  - Keep the full reply bank human-recorded and versioned against the care plan.
  - Get the INPDP health-processing authorization; avoid transfer abroad, or get Art. 52 authorization if unavoidable.
  - Run a small usability study (N ≈ 10–15 older Derja speakers) comparing voice-only with voice + icon, given that no Maghrebi evidence exists.
- **Voice vs text verdict:** for a low-literacy user, text output is not viable, so voice output is required. Voice input is the better default, but it needs confirmation and a non-voice fallback (big icon buttons or caregiver call), because single-turn ASR + intent accuracy will realistically be ~70–90% on in-scope phrases and lower out of scope.

### Gaps
- I did not benchmark latency or accuracy of either ASR on actual hackathon hardware or on a phone.
- TunChat, TounsiBench, Labess-7B and ESPRIT-Derja-Qwen3-8B-v2 were not evaluated here. Under the "no AI generates replies" constraint they are optional, useful at most for generating paraphrase training data offline. Labess-7b-chat is Apache-2.0 and ESPRIT-Derja-Qwen3-8B-v2 is Apache-2.0 per the inventory ([MODELS.md](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources/blob/main/MODELS.md)).
