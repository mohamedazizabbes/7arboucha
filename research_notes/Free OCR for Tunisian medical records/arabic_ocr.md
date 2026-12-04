# Free / open-weight OCR for Arabic (printed + handwritten, Maghrebi/Tunisian) and mixed Arabic-French documents (as of Dec 2026)

Scope note: research done 3 Dec 2026. General/French-only OCR comparisons are covered by another researcher; this file focuses on Arabic and mixed Arabic-French. Many numbers are self-reported by model authors; independent numbers are flagged as such. CER/WER values above 1.0 (or above 100%) are real and mean the model produced many inserted/hallucinated characters (insertions count in CER), not a typo.

## 1. Which open models perform best on Arabic OCR benchmarks (CER/WER with source and date)?

### Takeaway
No single open model wins everywhere. On the most relevant independent 2026 benchmark that mixes Arabic, French and English pages (Naseej, Oct 2026), **Surya** was the best self-hosted system (mean CER 0.199; Arabic print 0.203, Arabic handwriting 0.251, French print 0.096) and fits in about 2 GB of GPU memory, but its licence restricts commercial use above a revenue threshold. General VLMs (Qwen3-VL, dots.ocr, PaddleOCR-VL) have good median pages but occasional runaway/hallucinated outputs on Arabic. Arabic-specialised 3–4B fine-tunes (Baseer, Qari, AtlasOCR) beat their Qwen bases on printed Arabic, but on real handwriting zero-shot most open models score above 88% WER; only larger general VLMs (Qwen3.6-35B-A3B, 54.6% WER) or task-specific fine-tunes do well.

### Cited Findings

**KITAB-Bench (MBZUAI, Feb 2025; ACL Findings 2025) — 8,809 samples, 9 domains, 36 subdomains incl. handwriting, tables, charts**
- Image-to-text OCR results (CER / WER, lower better; CHrF higher better): Gemini-2.0-Flash 0.13 / 0.32 (CHrF 77.95); GPT-4o 0.31 / 0.55; Azure 0.52 / 0.69; **AIN-7B 0.20 / 0.28 (CHrF 78.33, best open)**; Tesseract 0.54 / 0.84; EasyOCR 0.58 / 0.89; PaddleOCR 0.79 / 1.02; Gemma3 1.05 / 1.45; Qwen2.5-VL-7B 1.20 / 1.41; Qwen2-VL-7B 1.48 / 1.55; Qari 1.80 / 1.93; Arabic-Nougat 4.37 / 4.67; Surya 4.95 / 5.61 — [KITAB-Bench arXiv 2502.14949v2, Table 6](https://arxiv.org/html/2502.14949v2)
- Handwritten subsets (CER / WER, 200 samples each): Gemini-2.0-Flash KHATT 0.19/0.45, Muharaf 0.33/0.69, OnlineKHATT 0.17/0.44; GPT-4o KHATT 0.45/0.74, Muharaf 0.56/0.90; Azure KHATT 0.83/0.92; Qwen2-VL KHATT 1.12/5.04, Muharaf 3.57/2.87. The open-model columns of this handwriting table (Qwen2.5-VL, AIN, Qari, Tesseract, Paddle) are internally inconsistent with Table 6 in the paper, so do not rely on them — [KITAB-Bench, Table 9](https://arxiv.org/html/2502.14949v2)
- Paper's headline: VLMs (GPT-4o, Gemini, Qwen) beat traditional OCR (EasyOCR, PaddleOCR, Surya) by ~60% average CER; best PDF-to-Markdown accuracy only 65% (Gemini-2.0-Flash) — [KITAB-Bench abstract](https://arxiv.org/abs/2502.14949v1)
- Caveat: Misraj (Baseer authors) found the original KITAB-Bench ground truth contained hallucinated text, missing page numbers and omitted small-font text and published a corrected version — [Baseer paper, arXiv 2509.18174](https://arxiv.org/html/2509.18174v1)
- Note: Surya's 2025 KITAB-Bench result (CER 4.95) conflicts sharply with its 2026 Naseej result (CER 0.20 on Arabic print); Surya has had major version updates in between (the Falcon page lists "Surya OCR 2"), so the 2025 number likely reflects an older version — [KITAB-Bench](https://arxiv.org/html/2502.14949v2); [Naseej 2026](https://arxiv.org/pdf/2610.25235)

**Naseej Innovation Lab, "Evaluating Cloud and Self-Hosted OCR Systems for Arabic, English, and French Documents" (arXiv 2610.25235, 18 Oct 2026) — most directly relevant to an Arabic+French use case**
- 315 pages: 174 Arabic, 105 French, 36 English; reference transcription produced by Gemini 3.1 Flash-Lite (not human), so CER = agreement with a model reference — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- Mean CER (95% CI) / median: Datalab 0.145 / 0.038; Azure DI 0.145 / 0.051; Google Document AI 0.152 / 0.051; **Surya 0.199 [0.158–0.251] / 0.038**; olmOCR 2 0.241 / 0.096; Tesseract 0.333 / 0.250; Qwen3-VL (8B) 0.361 / 0.082; dots.ocr 0.376 / 0.061; KATIB 0.440 / 0.179; PaddleOCR-VL 0.634 [0.245–1.363] / 0.124 — [arXiv 2610.25235, Table 6](https://arxiv.org/pdf/2610.25235)
- Per-type mean CER, self-hosted systems (Surya / olmOCR 2 / Tesseract / Qwen3-VL / dots.ocr / KATIB / PaddleOCR-VL):
  - Arabic print (119 pp): 0.203 / 0.225 / 0.368 / 0.363 / 0.602 / 0.373 / 0.326
  - Arabic handwriting (10 pp): 0.251 / 0.373 / 0.759 / 0.504 / 0.483 / 0.307 / 0.444
  - Arabic tables (22 pp): 0.374 / 0.585 / 0.322 / 0.576 / 0.434 / 0.631 / 0.488
  - French print (86 pp): 0.096 / 0.054 / 0.195 / 0.056 / 0.056 / 0.522 / 1.386
  - French tables (19 pp): 0.118 / 0.223 / 0.190 / 0.086 / 0.211 / 0.283 / 0.081
  - Cloud comparison, Arabic handwriting: Datalab 0.170, Azure 0.171, Document AI 0.177 — [arXiv 2610.25235, Table 7](https://arxiv.org/pdf/2610.25235)
- Capping each page's CER at 1 drops PaddleOCR-VL from 0.634 to 0.260 and dots.ocr from 0.376 to 0.217 — i.e. their typical pages are decent but a few pages explode — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- Line bounding boxes: Surya "Good" on 46/48 pages (12 Good + 2 Usable of 14 Arabic/French pages); Qwen3-VL "Poor" on 12 of 14 Arabic and French pages; Tesseract weakest on handwriting, low-res forms and dense bilingual layouts. The French set includes forms and **prescriptions**; Arabic set includes a handwritten invoice and a visa form — [arXiv 2610.25235, Table 5 & §3.2](https://arxiv.org/pdf/2610.25235)

**Baseer (Misraj AI, arXiv 2509.18174, 17 Sep 2025) — Misraj-DocOCR, 400 expert-verified Arabic document images**
- WER / CER: **Baseer (3B) 0.25 / 0.53**; Gemini-2.5-pro 0.37 / 0.31; Azure DI 0.44 / 0.27; dots.ocr 0.50 / 0.40; Nanonets 0.71 / 0.55; Qari 0.76 / 0.64; Qwen2.5-VL-32B 0.76 / 0.59; GPT-5 0.86 / 0.62; Qwen2.5-VL-3B 0.87 / 0.71; Qwen2.5-VL-7B 0.92 / 0.77; Gemma3-12B 0.96 / 0.80; AIN 1.23 / 1.11 — [Baseer paper, Table 5](https://arxiv.org/html/2509.18174v1)
- Corrected KITAB-Bench PDF-to-Markdown (only 30 samples), open models: dots.ocr 0.39 / 0.28 (best); Baseer 0.61 / 0.40; Nanonets 0.51 / 0.40; Qari 0.65 / 0.48; Qwen2.5-VL-7B 0.76 / 0.63; AIN 1.18 / 1.08 — [Baseer paper](https://arxiv.org/html/2509.18174v1)
- Note the AIN contradiction: AIN is the best open model on original KITAB-Bench OCR (CER 0.20) but among the worst on Misraj-DocOCR full-page Markdown (CER 1.11) — [KITAB-Bench](https://arxiv.org/html/2502.14949v2); [Baseer](https://arxiv.org/html/2509.18174v1)

**ArEssays (arXiv 2611.32211, 24 Nov 2026) — real handwritten Arabic student essays, 34 models**
- Exact WER, zero-shot: Qwen3.6-35B-A3B 54.6%; Qwen3.5-35B-A3B 59.7%; gemma-4-31B-it 60.1%; Ketaba-OCR-LoRA 88.1%; Qwen3-VL-8B 92.9%; PaddleOCR-VL-1.5 101.7%; Baseer-Nakba 102.5%; Qari-OCR-0.4.0-VL-4B 109.8%; AIN 119.9%; dots.ocr 121.3%; Qwen3-VL-4B 128.1% — [ArEssays](https://arxiv.org/html/2611.32211)
- After LoRA fine-tuning on their data: Qwen3.5-4B 46.9% WER (CER 0.1631); Baseer-Nakba 51.0% WER — i.e. a small (4B) model fine-tuned on in-domain handwriting beat every zero-shot model — [ArEssays](https://arxiv.org/html/2611.32211)

**NAKBA-NLP 2026 shared task (LREC 2026) — Arabic handwritten manuscripts**
- Baseer-Nakba (3B) 1st on hidden test: CER 0.0790, WER 0.2440 (baseline 0.3683 / 0.6905; 2nd place 0.0925 / 0.3268) — [Baseer__Nakba model card](https://huggingface.co/Misraj/Baseer__Nakba); [ACL Anthology 2026.nakbanlp-1.27](https://aclanthology.org/2026.nakbanlp-1.27/)

**"When Do VLMs Help Arabic Manuscript OCR?" (Farazi et al., arXiv 2608.22366, 23 Aug 2026)**
- Zero-shot CER (no diacritics): KHATT modern handwriting — Tesseract 67.3%, best VLM (Qwen2.5-VL-7B) 40.9%; KITAB-Bench (3,760 samples) — Tesseract 40.2%, Qwen 38.7%, Tesseract→Qwen corrector 32.7%; SARD clean print — Tesseract 4.7%, Qwen 3.8%, corrector 2.6% — [arXiv 2608.22366, Table 8](https://arxiv.org/pdf/2608.22366)
- Muharaf line-level manuscripts: Tesseract 5 69.2% CER, Qwen2.5-VL-7B 70.4%, Fanar-2-Oryx 70.8%, QARI-OCR v0.4.0 167.2% (dominated by hallucinated text) — [arXiv 2608.22366, Table 4](https://arxiv.org/pdf/2608.22366)

**Falcon-OCR-Arabic (TII, vendor page, undated, 2026)**
- 270M-parameter model; 81.9% overall Arabic text accuracy over 11,974 samples / 12 categories, 2nd of 17 behind Gemini 3.5 Flash (84.3%); handwriting 78.0% on 947 samples. Same page scores open models: Chandra OCR 2 61.7%, Qwen 3.8 27B 59.7%, Surya OCR 2 59.4%, PaddleOCR VL 1.6 47.9%, DeepSeek OCR 38.8%, GLM OCR 17.4%. Licence and open-weight availability not stated (demo only) — [Falcon-OCR page](https://falconllm.tii.ae/falcon-ocr-asr.html)

### Inferences
- For an Arabic+French page, the Naseej 2026 study is the best proxy: Surya is the most balanced self-hosted option; Qwen3-VL-8B and dots.ocr are good on French print (CER ~0.056) but unreliable on Arabic print (0.36–0.60).
- Numbers across benchmarks are not comparable (different references, normalisation, line vs page input); rankings flip (AIN, Surya). The team should run a small in-house probe set (20–50 real Tunisian record pages, human-transcribed) before choosing.
- Small cheap models with in-domain fine-tuning (ArEssays: Qwen3.5-4B LoRA) outperform large zero-shot models on handwriting — suggests a fine-tune on a few hundred annotated Tunisian record crops is the realistic route to good handwritten-Arabic accuracy.

### Gaps
- No public benchmark covers Arabic+French on the same page with human references; Naseej uses a Gemini-generated reference and only 10 Arabic handwritten pages.
- No independent numbers found for DeepSeek-OCR or Chandra on Arabic handwriting apart from the vendor-run Falcon table.
- Could not read the AtlasOCR KITAB-Bench numbers (they are in figures only); a search snippet quoting "CER 1.43 / WER 1.47" could not be verified.

## 2. Arabic-specialised models: which handle handwriting, which handle Arabic+French on one page?

### Takeaway
Arabic-specialised open models are almost all 2–4B fine-tunes of Qwen-VL trained only on Arabic; none is documented as handling French on the same page, and their Arabic-only training means they may mistranscribe or drop Latin text. For handwriting, the candidates are Baseer-Nakba (manuscripts, non-commercial licence), Qari v0.3/v0.4 ("initial" handwriting), and a community Qwen2.5-VL-3B fine-tune claiming Maghrebi-script handwriting. For mixed Arabic-French pages, general multilingual models (Surya, Qwen3-VL, dots.ocr, PaddleOCR-VL, olmOCR) are the realistic choices.

### Cited Findings
- **Qari-OCR v0.1** (NAMAA-Space): Qwen2-VL-2B fine-tune; reported CER 0.019 / WER 0.068 on its own synthetic test (Tesseract 0.226 / 0.428; EasyOCR 0.617 / 0.908); "not trained to recognize handwritten text"; trained on 5 fonts, single font size 16, no diacritics, full pages only (tables/multi-column may be worse) — [Qari v0.1 card](https://huggingface.co/NAMAA-Space/Qari-OCR-0.1-VL-2B-Instruct)
- **Qari-OCR v0.3**: CER 0.300, WER 0.485, BLEU 0.545 (v0.2 had CER 0.061); claims full diacritics support and "initial" handwriting capability; Apache-2.0 — [Qari v0.3 card](https://huggingface.co/NAMAA-Space/Qari-OCR-v0.3-VL-2B-Instruct); paper: [QARI-OCR arXiv 2506.02295](https://arxiv.org/pdf/2506.02295)
- **Qari-OCR v0.4.0** is built on Qwen3-VL-4B + LoRA — [arXiv 2608.22366, Table 3](https://arxiv.org/pdf/2608.22366); independently it hallucinated heavily on manuscripts (CER 167%) and scored 109.8% WER on student handwriting — [arXiv 2608.22366](https://arxiv.org/pdf/2608.22366); [ArEssays](https://arxiv.org/html/2611.32211)
- **Baseer** (Misraj, Saudi Arabia): Qwen2.5-VL-3B-Instruct with decoder-only fine-tuning (vision encoder frozen); document-to-Markdown for printed Arabic; handwriting not evaluated — [Baseer paper](https://arxiv.org/html/2509.18174v1). Weights release for the printed Baseer model not confirmed (demo at baseerocr.com) — [Baseer__Nakba card](https://huggingface.co/Misraj/Baseer__Nakba)
- **Baseer-Nakba**: handwriting variant for historical cursive manuscripts, 1st at NAKBA-NLP 2026; Arabic only, no French mentioned; 644×644 input, 1200-token max — [Baseer__Nakba card](https://huggingface.co/Misraj/Baseer__Nakba). Off-the-shelf on modern student handwriting it scored 102.5% WER — [ArEssays](https://arxiv.org/html/2611.32211)
- **AIN (MBZUAI)**: ~7–8B Qwen2-VL-based Arabic/English bilingual LMM, MIT licence; no CER reported on card (CAMEL-Bench OCR score 72.35) — [AIN card](https://huggingface.co/MBZUAI/AIN)
- **Arabic-Nougat**: KITAB-Bench CER 4.37 / WER 4.67 (poor) — [KITAB-Bench](https://arxiv.org/html/2502.14949v2)
- **sherif1313/Arabic-English-handwritten-OCR-v3**: Qwen2.5-VL-3B fine-tune on 47,842 samples; self-reported 1.78% average CER on 2,519 mixed handwriting samples (intro elsewhere says 3.82% — conflicting), historical manuscripts 7.85%; "Training is currently limited to Naskh, Ruq'ah, and Maghrebi scripts"; Arabic + English, French not mentioned; card warns human verification required for medical documents; benchmarked Dec 2025 — [model card](https://huggingface.co/sherif1313/Arabic-English-handwritten-OCR-v3)
- **AtlasOCR** (AtlasIA, Morocco; arXiv 2604.08070, Apr 2026): first open Darija (Moroccan Arabic) OCR; QLoRA fine-tune of Qwen2.5-VL-3B (chosen after beating Qwen2-VL-2B, Qari 2B and ArabicNougat on 55 real Darija images); 30,092 training samples (86% synthetic); limitations: weak diacritic handling, complex layouts; handwriting listed as future work — [AtlasOCR paper](https://arxiv.org/pdf/2604.08070)
- **Ketaba-OCR**: LoRA fine-tune (reported built on Qari/Qwen2-VL-2B); per-line CER 0.082 at NAKBA-NLP 2026 per its GitHub; 88.1% WER on student essays — [search summary of GitHub listing](https://github.com/topics/arabic-ocr); [ArEssays](https://arxiv.org/html/2611.32211)
- **Fanar-2-Oryx-IVU** (Qatar): Qwen2.5-VL-7B Arabic fine-tune; best page-level manuscript CER 39.6% on Madinah, roughly equal to Qwen2.5-VL-7B — [arXiv 2608.22366](https://arxiv.org/pdf/2608.22366)
- **Traditional engines**: Tesseract (ara), EasyOCR (ar), PaddleOCR (arabic) — KITAB-Bench CER 0.54, 0.58, 0.79 respectively — [KITAB-Bench](https://arxiv.org/html/2502.14949v2). Tesseract on Arabic handwriting: 0.759 CER (Naseej) and 67.3% on KHATT — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235); [arXiv 2608.22366](https://arxiv.org/pdf/2608.22366)
- **Surya**: handles Arabic, French and English in one benchmark with lowest self-hosted CER in each Arabic category and strong line detection on Arabic/French pages — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- **Mixed-script pages generally**: Qwen3-VL was Poor at line localisation on 12/14 Arabic+French pages; PaddleOCR-VL had "language switching" failures on 6.3% of pages — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- Hybrid OCR + vision-LLM pipeline for scanned bilingual Arabic/French dictionaries exists as an open GitHub project (printed only) — [Mujam-OCR](https://github.com/Karim-DataScience/Mujam-OCR)

### Inferences
- Do not use Arabic-only fine-tunes (Qari, Baseer, AtlasOCR) as the single OCR engine for a mostly-French page: none was trained or evaluated on French. Better design: one multilingual engine (Surya, or a general VLM) for the whole page, then optionally route detected Arabic-script regions (Surya gives line boxes) to an Arabic specialist.
- For handwritten Arabic entries in Tunisian records (likely short: names, addresses, notes), line/field-level crops sent to a VLM are likely to work better than full pages, but this is untested for Tunisian hands.

### Gaps
- No open model card or paper found that explicitly evaluates French + Arabic on the same handwritten page.
- KATIB (in the Naseej study) — could not identify its origin or licence.
- Qalam (Arabic OCR + handwriting MLLM, 2024) is cited in literature but weight availability/licence not checked.

## 3. Specific evidence for Maghrebi / Tunisian script or medical documents in Arabic-speaking countries

### Takeaway
Evidence is thin. Maghrebi-script results exist only for historical manuscripts (RASAM 2), where zero-shot VLMs score ~64% CER and OCR-then-VLM correction makes things worse. IFN/ENIT (Tunisian town names, built with ENIT Tunis) is the classic Tunisian handwriting dataset but is word-level and old, with no 2025–2026 VLM results found. No benchmark of OCR on Tunisian or Maghreb medical records was found.

### Cited Findings
- RASAM 2 (historical Maghribi manuscripts, ~300 pages): Tesseract 72.2% CER, best VLM (Qwen2.5-VL-7B) 63.9%, Tesseract→Qwen corrector 75.8% (worse by 18.6%). Authors: "Maghribi script appears to produce an OCR prior that misleads the VLM" — [arXiv 2608.22366, Table 8 & §5.3](https://arxiv.org/pdf/2608.22366)
- Earlier Maghribī manuscript HTR work (RASAM / Calfa Vision) — [arXiv 2211.16147](https://arxiv.org/pdf/2211.16147)
- IFN/ENIT recent results are mostly word accuracy / WER, e.g. ADOCRNet (IEEE Access, Jan 2024) WER 1.09% on IFN/ENIT; a March 2025 CNN+Transformer ensemble reports 96.38% letter-classification accuracy — these are closed-vocabulary town-name tasks with supervised training, not general OCR — [DOAJ / IEEE Access](https://doaj.org/article/83ba6e1c8ae64ecd9a6c89df79ba41e6); [arXiv 2503.15023](https://arxiv.org/html/2503.15023v1)
- sherif1313 v3 model claims training on Maghrebi script handwriting (self-reported, no Maghrebi-specific score) — [model card](https://huggingface.co/sherif1313/Arabic-English-handwritten-OCR-v3)
- AtlasOCR targets Moroccan Darija text (printed), not handwriting; authors list "other North African Arabic dialects" as future work — [AtlasOCR](https://arxiv.org/pdf/2604.08070)
- Medical-adjacent: Naseej's French page set includes prescriptions and forms, but results are not broken out by document type — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- Model card for the Maghrebi-trained handwriting model explicitly says human verification is required for medical and legal documents — [sherif1313 card](https://huggingface.co/sherif1313/Arabic-English-handwritten-OCR-v3)

### Inferences
- Modern Tunisian handwriting in clinics is mostly everyday Naskh/Ruq'a-style cursive, not historical Maghribi calligraphy, so RASAM results are a pessimistic bound; KHATT-like modern handwriting (best open zero-shot ~41% CER, Qwen2.5-VL-7B) is a better proxy.
- Expect personal names and Tunisian place names (written in Arabic) to be the hardest fields; IFN/ENIT (Tunisian town names) could serve as a free fine-tuning / sanity-test set for place-name fields.

### Gaps
- No Tunisian medical-record OCR dataset or benchmark found; no Tunisian Arabic (Derja) OCR model found.
- No study of Eastern vs Western digit use in Tunisian handwriting OCR (Tunisia uses Western digits, which may help).

## 4. Licence and commercial use

### Takeaway
Several Arabic fine-tunes inherit a **non-commercial** licence: anything built on Qwen2.5-VL-**3B** is under the Qwen Research License, and Baseer-Nakba is CC BY-NC-SA 4.0. Surya's weights are free only below revenue/funding thresholds. Fully permissive options: Qari (Apache-2.0 card), AIN (MIT), Qwen3-VL-based models, Tesseract/EasyOCR/PaddleOCR.

### Cited Findings
- Qwen2.5-VL-3B-Instruct: Qwen RESEARCH LICENSE, "FOR NON-COMMERCIAL PURPOSES ONLY"; commercial use requires a separate licence from Alibaba Cloud — [Qwen2.5-VL-3B LICENSE](https://huggingface.co/Qwen/Qwen2.5-VL-3B-Instruct/blob/main/LICENSE). This affects Baseer, AtlasOCR and sherif1313's model, all built on Qwen2.5-VL-3B — [Baseer](https://arxiv.org/html/2509.18174v1); [AtlasOCR](https://arxiv.org/pdf/2604.08070); [sherif1313](https://huggingface.co/sherif1313/Arabic-English-handwritten-OCR-v3)
- sherif1313 v3 card itself says Apache-2.0 (conflicts with the base model's research licence) — [model card](https://huggingface.co/sherif1313/Arabic-English-handwritten-OCR-v3)
- Baseer-Nakba: CC BY-NC-SA 4.0 (non-commercial) — [Baseer__Nakba card](https://huggingface.co/Misraj/Baseer__Nakba)
- Qari v0.1 and v0.3: Apache-2.0 tag, card advises checking Qwen2-VL terms (Qwen2-VL-2B base) — [Qari v0.1](https://huggingface.co/NAMAA-Space/Qari-OCR-0.1-VL-2B-Instruct); [Qari v0.3](https://huggingface.co/NAMAA-Space/Qari-OCR-v0.3-VL-2B-Instruct)
- AIN: MIT — [AIN card](https://huggingface.co/MBZUAI/AIN)
- Surya: "Its model licence is free only for organisations below the stated revenue and funding thresholds; other use requires a commercial licence" — [arXiv 2610.25235 §6.4](https://arxiv.org/pdf/2610.25235)
- Falcon-OCR-Arabic: licence and weights not stated — [Falcon page](https://falconllm.tii.ae/falcon-ocr-asr.html)
- Baseer paper (not weights) is CC BY-NC-SA 4.0; AtlasOCR paper is CC BY 4.0 — [Baseer arXiv](https://arxiv.org/abs/2509.18174); [AtlasOCR arXiv](https://arxiv.org/pdf/2604.08070)

### Inferences
- For a hackathon prototype, non-commercial licences are fine; for a product, prefer Qwen3-VL (2B/4B/8B)-based models, Qwen2.5-VL-7B, AIN, or Apache-licensed engines, or fine-tune your own on a permissively licensed base.

### Gaps
- Did not re-verify licences of Tesseract (Apache-2.0), EasyOCR (Apache-2.0), PaddleOCR / PaddleOCR-VL (Apache-2.0), dots.ocr, DeepSeek-OCR in this session; the general-OCR researcher should confirm.
- Qari v0.4 (Qwen3-VL-4B base) card not fetched.

## 5. Size and whether each runs on a 6 GB GTX 1660 Ti or CPU with 16 GB RAM

### Takeaway
Classical engines (Tesseract, EasyOCR, PaddleOCR) and Surya (~2 GB VRAM) run comfortably. 2B VLMs (Qari v0.1–v0.3) fit in fp16 on 6 GB; 3–4B models (Baseer, AtlasOCR, sherif1313, Qari v0.4, Qwen3-VL-4B) need 8-bit or 4-bit quantisation to fit; 7–8B models (AIN, Qwen2.5-VL-7B, Qwen3-VL-8B, Fanar-2) need 4-bit and will be tight or slow. All VLMs can run on 16 GB CPU RAM with quantisation but at seconds-to-minutes per page.

### Cited Findings
- Surya ~2 GB GPU memory, 19.4 s/page (single-page, on RTX A6000); olmOCR 2 ~17 GB, 12.2 s/page — [arXiv 2610.25235, Table 11](https://arxiv.org/pdf/2610.25235)
- Qwen3-VL-8B line detection median 56.9 s/page vs Surya 0.16 s/page on an A6000 — [arXiv 2610.25235 §5.1](https://arxiv.org/pdf/2610.25235)
- sherif1313 v3: 3B params, 7.5 GB in BF16, quantised variants exist on the Hub; 0.32 s/image (hardware unspecified) — [model card](https://huggingface.co/sherif1313/Arabic-English-handwritten-OCR-v3)
- AtlasOCR: 4-bit vs 16-bit fine-tuning eval loss 0.2132 vs 0.2124 — quantisation cost negligible for this 3B Arabic OCR model (training-time result) — [AtlasOCR](https://arxiv.org/pdf/2604.08070)
- Qari v0.3: 2B, F16 — [card](https://huggingface.co/NAMAA-Space/Qari-OCR-v0.3-VL-2B-Instruct); AIN: ~8B params F32 on Hub, recommends flash_attention_2 + bfloat16 — [AIN card](https://huggingface.co/MBZUAI/AIN)
- Baseer-Nakba: 3B (Hub metadata says 4B BF16); vLLM/SGLang/Transformers supported — [card](https://huggingface.co/Misraj/Baseer__Nakba)
- Falcon-OCR-Arabic: only 270M params (would fit easily if weights become available) — [Falcon page](https://falconllm.tii.ae/falcon-ocr-asr.html)

### Inferences (not directly sourced; based on parameter counts and GPU architecture)
- GTX 1660 Ti is Turing (compute 7.5): no native bfloat16 and no FlashAttention-2, so run VLMs in float16 with SDPA/eager attention; some Qwen-VL fine-tunes produce NaNs in fp16 — test.
- Rough VRAM: 2B fp16 ≈ 4.5 GB weights + image tokens (fits, limit image resolution); 3–4B 4-bit ≈ 2.5–3.5 GB (fits); 7–8B 4-bit ≈ 5–6 GB (borderline, likely OOM with large images). Limit `max_pixels` for Qwen-VL to control image tokens.
- CPU (16 GB): Tesseract/EasyOCR/PaddleOCR are practical; 2–4B VLMs via llama.cpp GGUF Q4 are feasible but slow (estimate tens of seconds+ per page); 7–8B on CPU is too slow for interactive use.

### Gaps
- No measured benchmarks of any Arabic VLM on a 6 GB Turing GPU found.

## 6. Known failure modes (diacritics, RTL ordering, numbers/doses, mixed scripts)

### Takeaway
The main risks for medical extraction are: (1) VLM hallucination / "auto-correction" of hard handwriting into plausible standard Arabic; (2) runaway repetition loops and language switching on mixed pages; (3) digit rewriting (Eastern↔Western) and symbol substitution that aggregate CER hides; (4) RTL/LTR ordering errors; (5) table rows detached from labels. Dose and lab-value fields need separate validation.

### Cited Findings
- Digits/symbols: near-perfect page scores "could conceal a replaced Arabic variable or Eastern Arabic digits rewritten in Western form"; Gemini converted Eastern Arabic digits to Western; olmOCR 2 and Surya scored 0.993 while replacing an Arabic variable with a Latin letter — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- Runaway outputs: PaddleOCR-VL failed-page rate 9.5% (language switching 6.3%), dots.ocr 7.0% (repetition loops 4.1%), KATIB repetition loops 5.1% — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- Tables: values detached from row labels not penalised by CER; olmOCR 2 returned < half the text on 31% of table pages — [arXiv 2610.25235](https://arxiv.org/pdf/2610.25235)
- Hallucination/normalisation on handwriting: illegible handwriting "induce[s] severe base model hallucinations"; general VLMs "conflate visual transcription with implicit linguistic correction" — [ArEssays](https://arxiv.org/html/2611.32211); QARI v0.4 errors on manuscripts "dominated by hallucinated text" — [arXiv 2608.22366](https://arxiv.org/pdf/2608.22366)
- Diacritics: standalone Qwen has a 16.3% diacritics penalty; diacritics, preprocessing, generation budget and repetition loops all affect Arabic VLM-OCR — [arXiv 2608.22366](https://arxiv.org/pdf/2608.22366); Tesseract scores 15.3 CHrF on KITAB-Bench diacritics subset — [KITAB-Bench](https://arxiv.org/html/2502.14949v2); Qari v0.1 and AtlasOCR do not handle diacritics — [Qari card](https://huggingface.co/NAMAA-Space/Qari-OCR-0.1-VL-2B-Instruct); [AtlasOCR](https://arxiv.org/pdf/2604.08070)
- RTL: base Qwen2.5-VL-3B sometimes reverted to left-to-right output — [Baseer paper](https://arxiv.org/html/2509.18174v1); KITAB-Bench authors discarded 18% of synthetic outputs for RTL formatting errors and semantic inconsistencies — [KITAB-Bench](https://arxiv.org/html/2502.14949v2)
- Rotation/tilt: VLMs struggle with orientation changes (GPT-4o 13.1 CHrF on tilted subset) — [KITAB-Bench](https://arxiv.org/html/2502.14949v2)
- Numerals named as a challenge in KITAB-Bench but no per-model numbers — [KITAB-Bench](https://arxiv.org/html/2502.14949v2)
- Line crops vs pages: VLMs improved more than Tesseract when given full pages instead of line crops (Madinah vs Muharaf) — [arXiv 2608.22366](https://arxiv.org/pdf/2608.22366)
- Practical recommendation from the authors: probe a small sample comparing Tesseract, 1–2 VLMs, and an OCR-conditioned corrector, and route pages by script and failure indicators — [arXiv 2608.22366](https://arxiv.org/pdf/2608.22366)

### Inferences
- For a diabetes app, extract numeric fields (glucose, HbA1c, insulin units, dates) with constrained post-processing (regex, unit and range checks) and show the source crop to a clinician for confirmation; never accept a VLM-"corrected" dose without human review.
- Detect and cap repetition loops (max_new_tokens, repetition checks) and flag empty or language-switched outputs, as Naseej's failed-page checks do.

### Gaps
- No study found on OCR errors in handwritten drug names or doses in Arabic or bilingual prescriptions.
