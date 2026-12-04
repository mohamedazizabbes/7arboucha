# Free / open text-to-speech for Tunisian Arabic (Darija / Tounsi), late 2026

Research date: 2026-12-03. Scope: TTS for a diabetes-care app mascot speaking Tunisian Darija to elderly patients. Targets: a local Windows laptop (GTX 1660 Ti 6 GB, 16 GB RAM) or a browser, with Modern Standard Arabic (MSA) and French as fallbacks.

Licence shorthand used below: **NC** = non-commercial only. **OK-commercial** = permissive (MIT / Apache-2.0 / CC-BY).

---

## 1. Which open TTS models, voices and datasets exist for Tunisian Arabic?

### Takeaway
A handful of small community fine-tunes for Tunisian Darija exist, built on XTTS-v2, F5-TTS / SILMA and SpeechT5. **Almost all are non-commercial (CC-BY-NC or Coqui CPML), and none publishes a MOS or CER evaluation.** The large multi-dialect Arabic models (Habibi, Lahgtna/OmniVoice) cover Algerian and Moroccan but do not clearly include Tunisian. No official Meta MMS-TTS "aeb" checkpoint could be confirmed. The only production-grade Tunisian voices found are Microsoft's cloud voices ar-TN-ReemNeural and ar-TN-HediNeural, which are not open or local.

### Cited findings

**Tunisian-specific TTS models on Hugging Face**

- **Nouira-Oussema/Tunisian-TTS**
  - XTTS-v2 fine-tune on Tunisian Derja, trained on the dataset `fbougares/TUNIFRA`.
  - Input must be Tunisian dialect written in Arabic script.
  - Uses a 6–30 s reference clip for voice cloning and outputs 24 kHz audio.
  - Training settings: AdamW, learning rate 5e-6, fp16.
  - The repo is gated.
  - Licence conflict: the header says cc-by-nc-4.0 while the Notes section says MIT.
  - No MOS or CER reported. No date shown. Demo Space "TTS-Tounsi".
  - [HF card](https://huggingface.co/Nouira-Oussema/Tunisian-TTS)
- **amenIKh/Tunisian_TTS**
  - XTTS-v2 fine-tune on a custom Tunisian dataset of about 2 h 30 min.
  - Eval loss only (0.0274 / 0.0946). Trained 6 epochs at batch size 2.
  - No licence, speaker or script information. config.json has a JSON parse warning. 63 downloads last month.
  - [HF card](https://huggingface.co/amenIKh/Tunisian_TTS)
- **lahouarsamir/xtts-tunisian-derja**
  - XTTS fine-tune adapted from amenIKh/Tunisian_TTS, with a Colab notebook.
  - Inherits the Coqui Public Model License, which is non-commercial.
  - [HF](https://huggingface.co/lahouarsamir/xtts-tunisian-derja), via [search summary](https://huggingface.co/lahouarsamir/xtts-tunisian-derja)
  - A related search summary says a Tunisian XTTS model's reference voice comes from TunArTTS (CC BY-NC 4.0). [Elyadata search result](https://github.com/elyadata/TunArTTS)
- **Ghazouaniwala/silma-tts-derja**
  - F5-TTS-architecture fine-tune, listed as "fine-tuned from SWivid/F5-TTS". It was also described as a fine-tune of silma-ai/silma-tts (F5-TTS v1.1.7).
  - Training data: LinTO Tunisian audio subsets OneStory, ApprendreLeTunisien, TunSwitchTO and MASC, resampled to 24 kHz, clips 1–15 s.
  - Explicitly keeps the Derja/French code-switching common in Tunisian speech.
  - **Licence: CC-BY-NC-4.0 (NC).**
  - Stated limitations:
    - The shipped reference clip is English; Derja prosody would improve with a native Derja reference.
    - The corpus is limited, so rare vocabulary and regional variation are unevenly covered.
    - "No formal MOS evaluation has been run."
    - CPU-bound in the author's deployment; a GPU roughly halves latency.
  - Use policy: voice cloning needs documented speaker consent, deception or impersonation is prohibited, and AI-generated audio must be disclosed.
  - [HF card](https://huggingface.co/Ghazouaniwala/silma-tts-derja); search summary of the same card: [link](https://huggingface.co/Ghazouaniwala/silma-tts-derja)
  - The README of the Tunisian-Derja NLP inventory describes "silma-tts-derja" as single-speaker, trained on LinTO-TN with SNR filtering for 40 epochs, added Sept 2026 by Amine Troudi, with no evaluation published. [jjlalli/Tunisian-Derja-NLP-Resources](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources)
  - Note: the author names differ between the HF repo (Ghazouaniwala) and the inventory (Amine Troudi). These may be different repos or forks; unverified.
- **Base SILMA TTS**
  - 150M-parameter Arabic/English bilingual TTS from SILMA AI. Code MIT, weights Apache-2.0, per a search summary of copies of the card.
  - [search result: SILMA TTS card copy](https://huggingface.co/scitechdude/silma-tts-v1-base-apache2-20260802); [pypi silma-tts](https://pypi.org/project/silma-tts/)
  - Use the official silma-ai/silma-tts, not third-party copies.
- **AVOiD/derja-tts** ("Silma TTS — Tunisian Derja")
  - HF Space running on ZeroGPU.
  - A search summary says it takes Derja text and can optionally clone a voice from a short recording plus its transcript, using an F5-TTS fine-tune.
  - The page itself did not show the base model or licence.
  - [Space](https://huggingface.co/spaces/AVOiD/derja-tts)
- **montachouig/f5-tts-tn**
  - F5-TTS fine-tune for the Tunisian dialect, cc-by-nc-4.0 (NC), "inherits the base model's license".
  - Training-data section is an unfilled placeholder.
  - Metadata wrongly lists the language as English.
  - Usage via `f5-tts_infer-cli` with reference audio and reference text.
  - [HF card](https://huggingface.co/montachouig/f5-tts-tn)
- **Arbi-Houssem/speecht5_ar_tn_1.8**
  - SpeechT5 fine-tune of MBZUAI/speecht5_tts_clartts_ar (an Arabic SpeechT5 model built on the ClArTTS corpus) on `Arbi-Houssem/Tunisian_dataset_STT-TTS15s_filtred1.0`.
  - **MIT licence.** 0.1B parameters.
  - Eval loss 0.4883 only. Card sections are placeholders.
  - [HF card](https://huggingface.co/Arbi-Houssem/speecht5_ar_tn_1.8)
  - An MMS-based variant also exists: `Arbi-Houssem/mms_tts_tun_Lang1.1`, licence not seen. [HF](https://huggingface.co/Arbi-Houssem/mms_tts_tun_Lang1.1/tree/main)
- **"tunisian-xtts"** is listed among five community Tunisian model releases in the Aug 2026 changelog of the inventory, with no details. [jjlalli inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources)

**Research systems and datasets**

- **TunArTTS (LREC-COLING 2024)**
  - Authors: Laouirine, Kammoun, Bougares (Elyadata).
  - About 3 hours, single male speaker, 44.1 kHz, 1,493 segments, manually diacritized text.
  - Licence **CC BY-NC 4.0**.
  - Best system: Tacotron2/FastSpeech2 with transfer learning from LJSpeech, **MOS 3.88**.
  - Sources: [ACL Anthology](https://aclanthology.org/2024.lrec-main.1467), [HF dataset](https://huggingface.co/datasets/Elyadata/TunArTTS), [GitHub](https://github.com/elyadata/TunArTTS)
  - Elyadata's HF org shows no released TTS model, mainly ASR and dialect-identification models. [Elyadata HF](https://huggingface.co/Elyadata)
- **"A Fully Neural Tunisian Arabic TTS System"**
  - Ben HajHmida, Haddad, Ben El Haj Mabrouk. DLI 2025, PMLR vol. 302, 2026.
  - Dedicated female-speaker Tunisian dataset. Tacotron 2 / WaveRNN.
  - The abstract says it beats concatenative and generative baselines on MOS but gives no numbers.
  - Dataset size, licence and model release not stated.
  - [PMLR](https://proceedings.mlr.press/v302/ben-hajhmida26a.html)
- **LinTO Tunisian datasets (LINAGORA, arXiv 2504.02604, Apr 2025)**
  - Audio with transcriptions, a voice-conversion-augmented audio set, and a text corpus, all **CC BY 4.0 (OK-commercial with attribution)**.
  - Built for ASR. Includes Tunisian–French/English code-switching.
  - [arXiv](https://arxiv.org/abs/2504.02604), [HF dataset](https://huggingface.co/datasets/linagora/linto-dataset-audio-ar-tn)
  - No dedicated LINAGORA TTS model was found.
- **TunSwitch** is a code-switched Tunisian–French ASR dataset. It is not TTS data but useful for round-trip ASR evaluation. [HF](https://huggingface.co/datasets/tunis-ai/TunSwitch)
- **NADI 2026 shared task (arXiv 2609.27086, Sept 2026)**
  - Introduces TTS tasks for the first time.
  - Its code-switched Tunisian ASR subtask was supplemented with TTS-synthesized Tunisian speech.
  - The abstract does not name the TTS system used.
  - [arXiv](https://arxiv.org/abs/2609.27086), [search summary](https://arxiv.org/pdf/2609.27086)

**Multi-dialect Arabic models (checked for Tunisian)**

- **Habibi (arXiv 2601.13802, Jan 2026, revised Mar 2026)**
  - F5-TTS fine-tunes, open checkpoints and code.
  - Per-dialect models: ALG, EGY, IRQ, MAR, MSA (**Apache-2.0**), plus unified, SAU and UAE (**CC-BY-NC-SA-4.0**).
  - **Tunisian is not listed.** Demo includes Algerian+French code-switching.
  - Claims to be competitive with ElevenLabs v3 (alpha).
  - Sources: [HF Habibi-TTS](https://huggingface.co/SWivid/Habibi-TTS), [project page](https://swivid.github.io/Habibi/), [arXiv](https://arxiv.org/abs/2601.13802)
  - Conflict: one search summary claimed Habibi "includes Tunisian in its benchmark". This could not be confirmed on the project page or the HF card. [search result](https://arxiv.org/html/2601.13802v2)
- **Lahgtna OmniVoice v2 (oddadmix/lahgtna-omnivoice-v2)**
  - About 0.6B parameters, OmniVoice architecture. Accepts diacritized text.
  - The dialect checklist covers Egypt, Saudi, Morocco, Iraq, Sudan, Palestine, Lebanon and Syria, **not Tunisia** per the search summary of the card.
  - The Tunisian inventory, however, says it "supports Tunisian" (added July 2026).
  - Unresolved conflict. [HF](https://huggingface.co/oddadmix/lahgtna-omnivoice-v2); [jjlalli inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources)

**General multilingual models**

- **Meta MMS-TTS**
  - MMS-TTS checkpoints are **CC-BY-NC 4.0**. [facebook/mms-tts-ara](https://huggingface.co/facebook/mms-tts-ara)
  - `facebook/mms-tts-aeb` returned HTTP 401, meaning there is no public repo at that ID. [attempted URL](https://huggingface.co/facebook/mms-tts-aeb)
  - The TunArTTS paper (2024) says no Arabic dialect, Tunisian included, appeared in the MMS inventory. [TunArTTS PDF](https://aclanthology.org/2024.lrec-main.1467.pdf)
- **Coqui XTTS-v2**
  - Weights are under the Coqui Public Model License, which allows only non-commercial use of the model *and its outputs*. Revenue-generating use, including government-grant-funded projects, does not count as non-commercial.
  - Coqui is reported to have shut down (Jan 2024, secondary source), so no commercial licence can be bought. The Coqui TTS code is MPL-2.0.
  - Sources: [XTTS-v2 LICENSE](https://huggingface.co/coqui/XTTS-v2/commits/v2.0.3/LICENSE.txt), [GitHub discussion #4145](https://github.com/coqui-ai/TTS/discussions/4145), [localaimaster blog](https://localaimaster.com/blog/xtts-coqui-commercial-license)
- **Chatterbox Multilingual (Resemble AI)**
  - **MIT licence.** Lists Arabic (ar) among 20+/23 languages, with zero-shot voice cloning.
  - Has no Arabic-specific fine-tune and no Tunisian.
  - Sources: [HF ResembleAI/chatterbox](https://huggingface.co/ResembleAI/chatterbox), [Resemble blog](https://resemble.ai/introducing-chatterbox-multilingual-open-source-tts-for-23-languages)

### Inferences

- No Tunisian TTS found is both permissively licensed and evaluated. The strongest local candidates for a prototype are silma-tts-derja (F5/SILMA, code-switch aware, NC) and the XTTS-v2 Tunisian fine-tunes (NC, voice-cloning friendly).
- For a non-commercial hackathon or research prototype, NC licences are acceptable. A commercial product would need one of three routes:
  - (a) fine-tune the Apache-2.0 SILMA base, or an Apache-licensed Habibi dialect checkpoint (e.g. ALG or MAR as the closest Maghrebi relatives), on CC-BY LinTO Tunisian audio or a consented in-house recording;
  - (b) use the MIT SpeechT5 Tunisian model, which is likely lower quality;
  - (c) pay for Azure ar-TN voices.
- **Check the base:** F5-TTS's own pretrained weights are commonly NC because of their training data. montachouig and silma-tts-derja both say they inherit an NC licence from SWivid/F5-TTS, so a "SILMA-based" fine-tune is only commercially clean if it really starts from the Apache SILMA weights and uses CC-BY data.
- None of the general open models checked (Kokoro, Parler-TTS, Fish-Speech, CosyVoice, Spark-TTS, Orpheus, MaskGCT, OpenVoice) has documented Tunisian support. Only Chatterbox and XTTS cover generic "Arabic", which in practice will sound MSA/Levantine-Gulf rather than Tounsi. This last point is an inference, untested.

### Gaps

- No MOS, CER or WER evaluations exist for any of the community Tunisian checkpoints. Quality must be judged by listening and by round-trip ASR, e.g. with `linagora/linto-asr-ar-tn-0.1` or the Whisper Tunisian fine-tune ([HF](https://huggingface.co/TuniSpeech-AI/whisper-tunisian-dialect)).
- Not verified in this pass: Kokoro, Piper (ar_JO is believed to be MSA-ish, not checked), Parler-TTS, Fish-Speech, CosyVoice 2/3, Spark-TTS, Orpheus, MaskGCT, OpenVoice, E2-TTS, ArTST. No source found indicating Tunisian support for any of them.
- The licence for OmniVoice/Lahgtna was not verified.
- Training data size for silma-tts-derja and the TUNIFRA dataset is unknown.
- I could not determine whether any instadeep Tunisian TTS exists; nothing surfaced.

---

## 2. Input script and code-switching

### Takeaway
All the Tunisian models found expect **Darija written in Arabic script**. None documents Arabizi (Latin/number spelling) input. Only silma-tts-derja explicitly claims French code-switching. Diacritization helps the older systems (TunArTTS, Lahgtna). The newer F5-based models (Habibi) work without diacritics.

### Cited findings
- Nouira-Oussema/Tunisian-TTS: input must be Tunisian "écrit en alphabet arabe" (written in Arabic script), passed with `language="ar"`. [HF](https://huggingface.co/Nouira-Oussema/Tunisian-TTS)
- silma-tts-derja: keeps Derja/French code-switching. [HF](https://huggingface.co/Ghazouaniwala/silma-tts-derja)
- TunArTTS text was manually diacritized. [HF dataset](https://huggingface.co/datasets/Elyadata/TunArTTS)
- Habibi synthesizes "without text diacritization" and demos ALG+French code-switching. [arXiv](https://arxiv.org/abs/2601.13802), [project page](https://swivid.github.io/Habibi/)
- Lahgtna accepts diacritized text to improve pronunciation. [HF](https://huggingface.co/oddadmix/lahgtna-omnivoice-v2)
- The LinTO data contains Tunisian–French/English code-switching. [arXiv 2504.02604](https://arxiv.org/abs/2504.02604)
- SLURP-TN reports code-switching in about 54% of its recorded material, showing how pervasive it is in real Tunisian speech. [arXiv 2603.21940](https://arxiv.org/pdf/2603.21940)

### Inferences
- Write mascot lines in Arabic-script Darija. Keep French medical terms such as "glycémie" and "insuline" either in Arabic-script transliteration or as separate French utterances sent to a French voice, then test each option.
- An Arabizi→Arabic-script converter would be needed if users or the LLM produce Arabizi. None was evaluated here.

### Gaps
- No model documents Latin-script French inside an Arabic-script sentence. Behaviour must be tested empirically.

---

## 3. Quality evidence, speed, size and licence

### Takeaway
Hard numbers are scarce. The only published Tunisian MOS is **3.88** (TunArTTS FastSpeech2/Tacotron2, 2024). All the newer checkpoints report no MOS or CER.

### Cited findings
- TunArTTS best MOS 3.88, from transfer learning off LJSpeech. [ACL Anthology](https://aclanthology.org/2024.lrec-main.1467)
- PMLR 2026 Tunisian system: beats baselines in MOS, no number given. [PMLR](https://proceedings.mlr.press/v302/ben-hajhmida26a.html)
- silma-tts-derja: no MOS; CPU-bound, and a GPU roughly halves latency. [HF](https://huggingface.co/Ghazouaniwala/silma-tts-derja)
- Model sizes:
  - SILMA base about 150M parameters. [pypi silma-tts](https://pypi.org/project/silma-tts/)
  - SpeechT5 Tunisian 0.1B. [HF](https://huggingface.co/Arbi-Houssem/speecht5_ar_tn_1.8)
  - Lahgtna about 0.6B. [HF](https://huggingface.co/oddadmix/lahgtna-omnivoice-v2)
- Habibi claims parity with per-dialect specialized models and is competitive with ElevenLabs v3 on WER and MOS, but has no Tunisian subset. [arXiv](https://arxiv.org/abs/2601.13802)

**Licence summary table**

| Option | Base | Licence | Commercial? |
|---|---|---|---|
| silma-tts-derja | F5/SILMA | CC-BY-NC-4.0 | No |
| montachouig/f5-tts-tn | F5-TTS | CC-BY-NC-4.0 | No |
| Nouira-Oussema/Tunisian-TTS | XTTS-v2 | CC-BY-NC header, "MIT" in notes, base CPML | No (CPML governs the base and its outputs) |
| amenIKh / lahouarsamir XTTS | XTTS-v2 | CPML | No |
| Arbi-Houssem speecht5_ar_tn | SpeechT5 (ClArTTS) | MIT | Yes (check ClArTTS data terms) |
| Habibi ALG/MAR/MSA | F5-TTS | Apache-2.0 | Yes (no Tunisian) |
| Habibi unified/SAU/UAE | F5-TTS | CC-BY-NC-SA-4.0 | No |
| Chatterbox Multilingual | — | MIT | Yes (generic Arabic only) |
| MMS-TTS | VITS | CC-BY-NC-4.0 | No; no aeb voice found |
| TunArTTS data | — | CC-BY-NC-4.0 | No |
| LinTO TN audio/text | — | CC-BY-4.0 | Yes, with attribution |

### Inferences
- On a GTX 1660 Ti (6 GB, no fast bf16), these should fit and run:
  - ~150M F5/SILMA and ~0.1B SpeechT5 models: comfortably.
  - XTTS-v2 (about 1.8 GB checkpoint, commonly run in about 3–4 GB VRAM): yes.
  - Use fp32 or fp16 rather than bf16 on Turing.
  - This is not benchmarked in the sources.
- Because the mascot's phrases are mostly fixed, **pre-rendering audio offline** removes latency and runtime-licence exposure for TTS-generated *outputs*. CPML, however, restricts outputs too, so pre-rendering does not escape the XTTS NC terms.

### Gaps
- No measured real-time factor (RTF) or VRAM figures on CPU or 6 GB GPUs for any Tunisian checkpoint.

---

## 4. Voice cloning for a warm, consistent mascot voice

### Takeaway
XTTS-v2 fine-tunes (6–30 s reference clip) and F5/SILMA-based models (short reference audio plus its transcript) both support zero-shot cloning. A consented native Tunisian reference clip is the main lever for natural Tounsi prosody.

### Cited findings
- XTTS Tunisian: `synthesize()` with a 6–30 s reference clip. [HF](https://huggingface.co/Nouira-Oussema/Tunisian-TTS)
- F5 Tunisian: CLI with reference audio plus reference text. [HF](https://huggingface.co/montachouig/f5-tts-tn)
- The Derja Space clones from a short recording plus its transcript. [Space](https://huggingface.co/spaces/AVOiD/derja-tts)
- silma-tts-derja: its English reference clip limits prosody, and a native Derja clip is advised. Its policy requires documented speaker consent, no impersonation, and disclosure of AI audio. [HF](https://huggingface.co/Ghazouaniwala/silma-tts-derja)
- Azure offers Custom Voice (Professional) and Personal Voice as paid tiers; rates are masked on the page. [Azure pricing](https://azure.microsoft.com/en-us/pricing/details/speech/)

### Inferences
- Record a consenting Tunisian voice actor in a quiet room: 10–30 s of clean, warm, slow Darija for the reference, ideally a few minutes for future fine-tuning.
- Get a written release covering synthetic use, scope, duration and withdrawal.
- Label the mascot as an AI voice. Never clone a real clinician or public figure.
- For elderly listeners, synthesize slower speech, or post-process the tempo, and test with real patients.

### Gaps
- No Tunisian-specific guidance was found on regulation of voice data or consent. Tunisia's personal-data law was not researched here.

---

## 5. Browser options (Web Speech API and cloud voices)

### Takeaway
**Do not rely on the Web Speech API for Tunisian.** Device-local voices on Windows, Android and iOS are generic Arabic, mostly ar-SA or ar-EG, if present at all. Microsoft's ar-TN Reem and Hedi voices are real, but they are **cloud** Azure neural voices. They are reachable via the paid/free-tier Azure API, and possibly via Edge's online "natural" voices on desktop Edge only.

### Cited findings
- Azure lists **ar-TN-ReemNeural (F)** and **ar-TN-HediNeural (M)**, Standard neural tier. No HD or multilingual Arabic voices exist, and every Arabic locale has one female and one male voice.
- Other Maghrebi Azure voices: ar-MA Mouna/Jamal, ar-DZ Amina/Ismael, ar-LY Iman/Omar.
- [Azure language support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts)
- Azure pricing:
  - Free tier F0: **0.5 million neural characters per month** free.
  - Paid per-1M-character rates are masked on the live page.
  - A 2023 Microsoft Q&A quoted **$16 per 1M characters** for neural (old, unverified for 2026).
  - Sources: [Azure pricing](https://azure.microsoft.com/en-us/pricing/details/speech/), [MS Q&A 2023](https://learn.microsoft.com/en-us/answers/questions/1337460/azure-cognitive-speech-tts-is-the-free-tier-includ)
  - A third-party source says SSML markup counts toward billable characters. [turbo360 playbook](https://azure-cost-management-playbook.turbo360.com/docs/ai-speech)
- The community `edge-tts` Python package (uses Edge's online TTS service) lists ar-TN-HediNeural and ar-TN-ReemNeural. Whether its use of Microsoft's service is permitted is undocumented, so it is grey-area terms of service. Sources: [edge-tts GitHub](https://github.com/rany2/edge-tts), [voice list file](https://huggingface.co/spaces/liyaodev/so-vits-svc-shengshuyan/blob/cc44d2da134e14c99abc847d9425932843358cfc/edgetts/tts_voices.py)
- Web Speech API by platform (Readium survey, as of April 2024):
  - **Edge desktop**: exposes 250+ online "natural" voices in 75 languages via the Web Speech API. No pitch control; some characters need escaping.
  - **Edge on Android**: returns an empty voice list.
  - **Chrome desktop**: 19 Google online voices in 15 languages, with a bug on utterances longer than 14 s.
  - **Chrome Android**: lists uninstalled languages and silently falls back to English.
  - **iOS**: all browsers use Safari's voices, and the best Siri voices are not exposed.
  - **Windows natural voices** show only in Edge.
  - [Readium WebSpeech doc](https://raw.githubusercontent.com/readium/speech/HEAD/docs/WebSpeech.md)
- A Microsoft Q&A reports Edge ignoring system-installed Arabic voices on Android. [via search summary](https://readium.org/speech/docs/WebSpeech.html)

### Inferences
- The most robust browser approach is to **ship pre-rendered audio files** (MP3/OGG) generated offline by the chosen TTS, plus a dynamic fallback:
  - (a) local server TTS on the laptop; or
  - (b) Azure ar-TN within the 0.5M chars/month free tier. That is roughly several thousand short replies per month; estimated, not sourced.
- Fallback chain: Web Speech `ar-*` voice (MSA-ish), then a `fr-FR` voice for French.
- Always call `getVoices()` after the `voiceschanged` event and filter by `lang.startsWith('ar')`. Never assume ar-TN exists locally.
- In-browser open models (e.g. ONNX/transformers.js) were not found for any Tunisian checkpoint.

### Gaps
- No source confirmed whether Edge's Web Speech "natural" voice list specifically includes ar-TN Reem/Hedi. It is likely, since Edge's online voices are Azure voices, but this was not verified.
- Exact names of the local Windows, Android and iOS Arabic voices were not confirmed; this needs on-device `getVoices()` testing.
- Google Cloud TTS Arabic voices (no ar-TN expected) were not researched.
- The current Azure 2026 paid rate was not confirmed.

---

## 6. Producing reply text in Darija

### Takeaway
Open LLMs remain weak at writing Tunisian Darija. **Template phrases written and reviewed by a native Tunisian speaker**, slotted with numbers and food names, are the safest approach for a medical app. LLM output, if used, needs constrained generation and human-reviewed phrase banks.

### Cited findings
- TounsiBench (EMNLP 2025), "Benchmarking Large Language Models for Tunisian Arabic":
  - The first benchmark judging LLM responses written in Tunisian.
  - It evaluated ten Arabic-claiming LLMs and found "most LLMs struggle in Tunisian".
  - Annotator agreement on "Tunisian usage" was low: 0.309 in round 1 and 0.493 in round 2.
  - Sources: [ACL Anthology PDF](https://aclanthology.org/2025.emnlp-main.1756.pdf), [jjlalli inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources)
- Tunisian-capable open LLMs listed in the community inventory (October 2026):
  - **ESPRIT-Derja-Qwen3-8B-v2**: Qwen3-8B based; its 7,013-example instruction set is not yet released.
  - **Labess LLM**: continually pretrained on LINAGORA's Tunisian_Derja_Dataset with SFT/DPO.
  - Licences and quality are not stated in the README.
  - [jjlalli inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources)
- The TunisianMMLU audit found 86% of a 400-item sample defective, so do not trust that benchmark's scores. [jjlalli inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources)
- Atlas-Chat (2B/9B/27B, Gemma-2 LoRA) targets *Moroccan* Darija, so it is only indirectly useful. [arXiv 2409.17912](https://arxiv.org/pdf/2409.17912)
- A vendor test (XAB AI, Nov 2026) of about 20 models found Tunisian Darija the hardest category. The methodology is undocumented, so treat it as low reliability. [khaledxab](https://solutions.khaledxab.com/en/test-ia-darija/)
- Further reading: arXiv 2511.16683, "How Well Do LLMs Understand Tunisian Arabic?" (not read). [via inventory](https://github.com/jjlalli/Tunisian-Derja-NLP-Resources)

### Inferences
- An 8B Qwen3 Derja fine-tune at 4-bit quantization (about 5 GB) would barely fit in 6 GB VRAM alongside nothing else. Running the LLM and the TTS together on the 1660 Ti is impractical; this is an estimate. Prefer templates plus a small LLM, or CPU offload.
- For safety-critical diabetes advice, the LLM should choose among clinician-approved template intents, not free-generate medical Darija.

### Gaps
- No per-model ranking from TounsiBench was retrieved.
- Licences for ESPRIT-Derja-Qwen3-8B and Labess were not verified.
- How well large proprietary models (GPT, Claude, Gemini) write Darija was not researched; that is out of scope for open models.
