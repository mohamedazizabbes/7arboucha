# Free / open-weight OCR and document-understanding models for scanned French medical records (printed + handwritten) -> JSON (state as of Dec 2026)

Research date: 2026-12-03. Most sources are 2025-2026 arXiv papers, model cards, and one aggregator article (Docsumo, 30 Sep 2026). Items marked **[background, not re-verified this session]** come from the researcher's prior knowledge and must be checked against the linked primary page before relying on them.

## Q1. Which models lead current OCR / document benchmarks (OmniDocBench, olmOCR-Bench, OCRBench v2, CC-OCR, IAM/RIMES)?

### Takeaway
The leading document-parsing benchmarks are now topped by small specialised VLMs (0.9B-1.2B models on OmniDocBench v1.6: TeleOCR, OvisOCR2, PaddleOCR-VL-1.6, MinerU2.5-Pro, GLM-OCR; 3B-9B models on olmOCR-Bench: Chandra 2, dots.ocr 1.5 / dots.mocr, olmOCR 2). However, none of these benchmarks measures French handwriting on forms: OmniDocBench is mostly printed Chinese and English pages, and olmOCR-Bench is English-only. So the leaderboard ranks are a weak predictor for a handwritten "fiche de suivi".

### Cited Findings
**OmniDocBench (overall score; higher is better)**
- v1.6 leaderboard (1,651 pages, updated 11 Sep 2026), as reported by an aggregator. TeleOCR 1.2B (Apache-2.0, Aug 2026) scores 96.91, OvisOCR2 0.8B (Apache-2.0, Jul 2026) 96.47, PaddleOCR-VL-1.6 0.9B (Apache-2.0, May 2026) 96.34, MinerU2.5-Pro 1.2B (May 2026) 95.75, GLM-OCR 0.9B (MIT, Feb 2026) 95.22, Gemini 3 Pro 92.91, DeepSeek-OCR 2 3B (Jan 2026) 90.25, Qwen3-VL-235B 89.78 and GPT-5.2 86.59. Ovis2.6-30B-A3B scores 93.70 and HunyuanOCR 89.95 (HunyuanOCR's licence grants no rights in the EU, UK or South Korea) — [Docsumo, 30 Sep 2026](https://www.docsumo.com/blog/best-ocr-models)
- v1.5: PaddleOCR-VL (0.9B, Oct 2025) scores 92.86, ahead of MinerU2.5-1.2B at 90.67 — [PaddleOCR-VL paper, arXiv 2510.14528](https://arxiv.org/pdf/2510.14528). PaddleOCR-VL-1.5 raises this to 94.50 — [PaddleOCR-VL-1.5, arXiv 2601.21957 (Jan 2026)](https://arxiv.org/pdf/2601.21957). The GLM-OCR card claims 94.62 on v1.5, "#1 overall" — [GLM-OCR model card](https://huggingface.co/zai-org/GLM-OCR)
- Qwen3-VL on OmniDocBench v1.5: 235B scores 89.15, 4B 86.78 and 2B 80.58 (in a third-party table) — [Qianfan-OCR, arXiv 2603.13398](https://arxiv.org/pdf/2603.13398). MinerU2.5 is reported at 92.98 (its own re-evaluation) vs 93.04 elsewhere, so scores vary with the evaluation setup — [MinerU2.5-Pro, arXiv 2604.04771](https://arxiv.org/pdf/2604.04771)
- **Photographed pages matter for this use case.** On Wild/Real5-OmniDocBench, PaddleOCR-VL falls from 91.93 to 72.19 and MinerU2.5 from 90.67 to 70.91. dots.ocr drops only about 10 points and Qwen3-VL-235B about 9 — [Docsumo](https://www.docsumo.com/blog/best-ocr-models); see also [Real5-OmniDocBench, arXiv 2603.04205](https://arxiv.org/pdf/2603.04205). PaddleOCR-VL-1.5 explicitly targets "robust in-the-wild" parsing — [arXiv 2601.21957](https://arxiv.org/pdf/2601.21957)

**olmOCR-Bench (English PDFs, unit-test pass rate)**
- Chandra 2 scores 85.8 ± 0.8, against the Datalab API at 86.7, dots.ocr 1.5 at 83.9, Chandra 1 at 83.1, olmOCR 2 at 82.4 and dots.ocr at 79.1. olmOCR v0.3.0 scores 78.5, Marker 76.5, DeepSeek-OCR 75.4, the Mistral OCR API 72.0, GPT-4o (anchored) 69.9, **Qwen3-VL-8B 64.6** and Gemini Flash 2 63.8 — [Chandra repo table (Datalab, Mar 2026)](https://github.com/datalab-to/chandra)
- In the "Old Scans" sub-score (closest to degraded paper), every model is weak: Chandra 2 51.1, dots.ocr 1.5 48.2, olmOCR 2 47.7, DeepSeek-OCR 33.3, Qwen3-VL-8B 37.5 — [Chandra repo](https://github.com/datalab-to/chandra)
- PaddleOCR-VL (v1) scores 80.0 ± 1.0. One leaderboard mirror lists DeepSeek-OCR-2 at 76.3, while another 2026 table says "not published". GLM-OCR scores 75.2 (excluding headers/footers, measured through the Z.ai API) — [search summary of benchmarklist / olmOCR repo](https://benchmarklist.com/benchmarks/olmocr_bench/); [GLM-OCR card](https://huggingface.co/zai-org/GLM-OCR)
- The olmOCR-Bench scores come from an "English-only OlmOCR Benchmark" — [HF blog, 21 Oct 2025](https://huggingface.co/blog/ocr-open-models)

**OCRBench / CC-OCR**
- Qwen3-VL-235B-A22B scores 875 on OCRBench and 81.5 on CC-OCR — [Qwen3-VL Technical Report, arXiv 2511.21631](https://arxiv.org/pdf/2511.21631). I could not retrieve the 2B/4B/8B rows (see Gaps).

**Newer 2026 models**
- Chandra OCR 2 (Mar 2026), dots.mocr 3B (MIT, Mar 2026), GLM-OCR (Feb 2026), DeepSeek-OCR 2 (Jan 2026), PaddleOCR-VL-1.6 (May 2026), MinerU2.5-Pro (May 2026), OvisOCR2 (Jul 2026), TeleOCR (Aug 2026) and PP-OCRv6 (classical; 1.5M/7.7M/34.5M parameters, Apache-2.0, Jun 2026) — [Docsumo](https://www.docsumo.com/blog/best-ocr-models)
- OCRia-1 is a 4B document-parsing VLM (Oct/Nov 2026). It scores a 0.87 ParseBench mean vs 0.75 for the next best, and runs at about 4,700 tok/s on one B200. The page states no licence for the weights and gives no French or handwriting results — [arXiv 2611.00092](https://arxiv.org/abs/2611.00092)
- Qianfan-OCR (Mar 2026) is an end-to-end "document intelligence" model — [arXiv 2603.13398](https://arxiv.org/pdf/2603.13398). I did not check its licence or size.

**Handwriting benchmarks**
- WildHandBench (24 Aug 2026) has 500 handwritten documents in 4 languages and evaluates 18 models. The best model reaches 71.85% overall vs 77.09% for humans, and 63-91% of model errors are "prior-driven", i.e. the model guesses from language priors instead of reading — [arXiv 2608.22959](https://arxiv.org/abs/2608.22959)
- On RIMES (French handwriting), Crosilla et al. (2025) measured Qwen2-VL-7B at roughly 58-76% CER depending on setting. That is very poor, but the figures come from a search snippet only — [Benchmarking LLMs for HTR, J. Documentation 81(7)](https://www.emerald.com/jd/article/81/7/334/1275080/Benchmarking-large-language-models-for-handwritten-text-recognition)
- HW-MLVQA (Jul 2025) is a multilingual handwritten-document VQA benchmark that names RIMES as a French source — [arXiv 2507.15655](https://arxiv.org/pdf/2507.15655)

**Paid API comparison points (brief)**
- Gemini 3 Pro scores 92.91 and GPT-5.2 86.59 on OmniDocBench v1.6. Mistral OCR 4.1 (Jul 2026) has no scores in that source — [Docsumo](https://www.docsumo.com/blog/best-ocr-models). On olmOCR-Bench, the Mistral OCR API scores 72.0 and GPT-4o (anchored) 69.9 — [Chandra repo](https://github.com/datalab-to/chandra)

### Inferences
- For printed headings, nearly any 2026 specialised model is good enough. The differentiator is the handwritten values on a phone photo, which no headline leaderboard measures. Shortlist on handwriting + French + licence + VRAM, not on OmniDocBench rank.
- General VLMs (Qwen3-VL-8B at 64.6) score far below OCR-specialised fine-tunes on full-page Markdown fidelity. For short key-value extraction, though, that gap matters less, because the task is closer to VQA (reading a few fields) than to page reconstruction.

### Gaps
- I found no published IAM/RIMES CER for Qwen2.5-VL, Qwen3-VL, PaddleOCR-VL, dots.ocr, Chandra, GLM-OCR or DeepSeek-OCR.
- I could not retrieve the OCRBench v2 / CC-OCR rows for Qwen3-VL-2B/4B/8B or Qwen2.5-VL-3B/7B. Check Table 3 of [arXiv 2511.21631](https://arxiv.org/pdf/2511.21631) and the [OCRBench v2 repo](https://github.com/Yuliang-Liu/MultimodalOCR).
- Several olmOCR/OmniDocBench numbers are self-reported by model authors or relayed by aggregators. Check the official OmniDocBench GitHub leaderboard.
- I found no data for GOT-OCR 2.0, SmolDocling, Florence-2, Surya, docTR, EasyOCR or TrOCR on these 2026 leaderboards (they are generally absent from or far below them).

## Q2. Which handle French handwriting well? Any evidence on doctors' handwriting / medical forms?

### Takeaway
Evidence on French handwriting is thin. Chandra 2 reports the best French score (93.7% on a mixed multilingual benchmark, not handwriting-only). Nanonets-OCR2, PaddleOCR-VL, dots.ocr, DeepSeek-OCR and Qwen3-VL claim handwriting support, but publish no French-handwriting numbers. Medical-form studies (MedDocBench, RxScribe, Nicora et al., MIRAGE) show that open VLMs are usable but far from reliable on handwritten clinical fields without fine-tuning and human review. Also, good transcription scores do not predict good JSON extraction.

### Cited Findings
- Chandra 2 scores **French 93.7%** (Chandra 1: 89.6%; Gemini 2.5 Flash: 86.1%; GPT-5 Mini: 91.1%) and Arabic 68.4% on Datalab's 43-language benchmark. The repo claims "excellent handwriting support" and accurate form reconstruction including checkboxes, but gives no numeric handwriting score — [Chandra repo](https://github.com/datalab-to/chandra)
- An HF comparison lists handwriting = yes for Nanonets-OCR2-3B (languages include French and Arabic), PaddleOCR-VL (109 languages), dots.ocr, DeepSeek-OCR (~100 languages) and Qwen3-VL (32 languages). Handwriting is not stated for olmOCR-2 (listed as English-only), Granite-Docling (English, Japanese, Arabic, Chinese) or Chandra 1 — [HF blog "Supercharge your OCR pipelines with open models", Oct 2025](https://huggingface.co/blog/ocr-open-models)
- Nanonets-OCR2 shows handwriting and checkbox examples — [Nanonets OCR2 research page](https://nanonets.com/research/nanonets-ocr-2/index.html)
- The Qwen3-VL card claims OCR in 32 languages (up from 19) and robustness to low light, blur and tilt. Handwriting is not mentioned — [Qwen3-VL-4B-Instruct card](https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct)
- PP-OCRv5's Latin recognition model (latin_PP-OCRv5_mobile_rec, which includes French) reaches 84.7% accuracy on PaddleOCR's own 3,111-image Latin set. The handwriting improvements it claims are illustrated with Chinese and English only — [PP-OCRv5 multilingual docs](https://paddlepaddle.github.io/PaddleOCR/main/en/version3.x/algorithm/PP-OCRv5/PP-OCRv5_multi_languages.html)
- On RIMES (French handwriting), Qwen2-VL-7B shows roughly 58-76% CER (snippet only) — [Crosilla et al. 2025](https://www.emerald.com/jd/article/81/7/334/1275080/Benchmarking-large-language-models-for-handwritten-text-recognition)
- WildHandBench finds that VLMs read handwriting mainly from language priors (63-91% of errors are prior-driven). That is a hallucination risk for doses and drug names — [arXiv 2608.22959](https://arxiv.org/abs/2608.22959)

**Medical forms / prescriptions**
- **MedDocBench** (ICML 2026) is a bilingual benchmark of real clinical forms (paper/scanned, handwriting, abbreviations, checkboxes) that tests 12 VLMs on transcription and structured JSON extraction. Its finding: "transcription performance does not reliably predict structured extraction quality", and evaluator post-processing (key mapping, normalisation, fuzzy matching) shifts weighted scores by 0.13-0.46 — [ICML 2026 page](https://icml.cc/virtual/2026/71758)
- **Nicora et al. 2026** compared Qwen 2.5 (VL), Mistral Small 3.1 and Granite 3.2 Vision on 80 smartphone photos of printed case-report forms with handwritten fields. Qwen was best on title (91%) and dates (75%); Mistral was best on record IDs (53%) and checkboxes (80%). Source is a search snippet — [IRIS UniPV record](https://iris.unipv.it/handle/11571/1551993)
- **RxScribe Bench** (Sep 2026) scores VLMs field by field on handwritten Indian outpatient prescriptions along 4 clinical-severity axes, and "no single model leads on all four axes" — [arXiv 2609.13280](https://arxiv.org/pdf/2609.13280)
- **MIRAGE** fine-tuned Qwen-VL, LLaVA 1.6 and Idefics2 on Indian prescriptions and reached 82% accuracy on medication name + dosage extraction — [arXiv 2410.09729](https://arxiv.org/html/2410.09729v1)
- An on-device prescription reader (Nov 2026 preprint) attributes most of its medication-extraction gain to switching to Qwen2-VL-2B. It is a single-pipeline case study — [arXiv 2611.18699](https://arxiv.org/pdf/2611.18699)
- A fine-tuned Qwen2.5-VL-7B outperformed zero-shot commercial systems on templated (typed) documents, with zero JSON parse failures — [arXiv 2609.15706](https://arxiv.org/pdf/2609.15706)

### Inferences
- The most defensible free shortlist for French handwriting is Qwen3-VL (4B/8B, Apache-2.0, general VLM), Chandra 2 (strongest French claim, but licence-restricted), Nanonets-OCR2 (handwriting + French claimed, licence unclear) and dots.ocr / dots.mocr (MIT). All need a pilot on 30-50 real Tunisian fiches.
- Doses ("18 UI", "21h") are exactly where prior-driven hallucination is dangerous. The app should validate them against a drug lexicon (Tunisian formulary: Lantus, Novorapid, Metformine, etc.) and use regexes for dose units, and should always show low-confidence fields to the doctor.

### Gaps
- I found no study of doctors' handwriting in French, or in Tunisia specifically.
- MedDocBench's languages and per-model scores were not visible on the abstract page.
- I found no French handwriting CER for any 2026 OCR-specialised model.

## Q3. Which can do key-value / schema-guided extraction to JSON directly?

### Takeaway
General instruction-following VLMs (Qwen2.5-VL, Qwen3-VL) and GLM-OCR can be prompted with a JSON schema and return filled fields in one pass. Most OCR-specialised models (olmOCR 2, PaddleOCR-VL, MinerU, dots.ocr, Chandra, DeepSeek-OCR, Granite-Docling) output page-level Markdown/HTML/layout JSON (blocks plus bounding boxes), not your schema, so they need a second LLM or rules step. Classical OCR (Tesseract, PP-OCR, docTR, EasyOCR) outputs text with boxes only.

### Cited Findings
- GLM-OCR supports an information-extraction mode in which the prompt carries a JSON schema and the output "must strictly adhere to the defined JSON schema". Its SDK (with PP-DocLayoutV3 layout) covers parsing, not extraction — [GLM-OCR card](https://huggingface.co/zai-org/GLM-OCR); Docsumo also says GLM-OCR "fills a JSON schema you provide" — [Docsumo](https://www.docsumo.com/blog/best-ocr-models)
- Output types: PaddleOCR-VL-1.6 gives Markdown and JSON with no schema extraction stated; MinerU2.5-Pro gives JSON converted to Markdown; dots.mocr gives JSON with layout boxes plus Markdown; olmOCR 2 gives Markdown only; Chandra 2 gives JSON with layout, Markdown and HTML; Tesseract gives plain text, hOCR, TSV, ALTO or PAGE and no JSON; PP-OCRv6 gives text with box coordinates — [Docsumo](https://www.docsumo.com/blog/best-ocr-models)
- Chandra writes `.md`, `.html`, `_metadata.json` and `_chunks.json` (layout blocks with bboxes and labels) — [Chandra repo](https://github.com/datalab-to/chandra)
- olmOCR-style models are trained on a long fixed full-page prompt and are weaker at other tasks. Granite-Docling supports prompt-based task switching (DocTags output). Qwen3-VL "isn't tuned for one universal OCR prompt", so prompting must be tuned — [HF blog](https://huggingface.co/blog/ocr-open-models)
- Lightweight open VLMs (≤7B, including Qwen2.5-VL-7B among the top 3) kept JSON validity at about 95-100% across datasets, while Donut often produced malformed JSON — [arXiv 2610.11818 (ICDAR 2026)](https://arxiv.org/pdf/2610.11818)
- MedDocBench warns that transcription quality does not predict JSON-extraction quality — [ICML 2026](https://icml.cc/virtual/2026/71758)

### Inferences
- There are two viable architectures:
  - (A) One-pass VLM extraction: Qwen3-VL-4B/8B or GLM-OCR with a JSON-schema prompt, plus constrained decoding (vLLM `guided_json` / llama.cpp GBNF grammar), which guarantees valid JSON.
  - (B) A parser such as PaddleOCR-VL, dots.ocr or PP-OCRv5 produces text with boxes, then a small text LLM or rules map it into the schema.
- (B) gives per-word OCR confidences and bounding boxes (good for highlighting fields in the UI) and is easier to debug. (A) handles the visual association between a heading and the handwritten value better. A hybrid also works: the VLM extracts, and classical OCR boxes are used to ground and score each field.
- With a fixed fiche layout, the printed headings act as anchors, so template- or zone-based cropping before recognition can sharply improve accuracy.

### Gaps
- I found no published KIE scores (e.g. SROIE, FUNSD, CORD) for GLM-OCR, Qwen3-VL small models or PaddleOCR-VL in this session.
- I did not confirm whether constrained decoding works with the mmproj vision path in every llama.cpp/Ollama build.

## Q4. Licence of each model — is commercial use allowed?

### Takeaway
Clearly commercial-friendly: Qwen3-VL (Apache-2.0), Qwen2.5-VL-7B (Apache-2.0), PaddleOCR / PP-OCRv5 / PaddleOCR-VL (Apache-2.0), GLM-OCR (MIT), dots.ocr / dots.mocr (MIT), DeepSeek-OCR (Apache-2.0 or MIT), Granite-Docling (Apache-2.0), Tesseract, docTR, EasyOCR (Apache-2.0) and TrOCR / Florence-2 (MIT). Restricted or unclear:
- Chandra and Surya weights: modified OpenRAIL-M, free only under $2M funding/revenue and not competitive with Datalab's API.
- Qwen2.5-VL-3B: Qwen Research licence, non-commercial.
- Nanonets-OCR2-3B: unclear, Qwen2.5-VL-3B-derived.
- olmOCR 2: conflicting statements.
- MinerU: toolkit carries extra terms.

### Cited Findings
- Qwen3-VL-4B-Instruct is Apache-2.0 — [HF card](https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct). Qwen3-VL-235B is Apache-2.0 — [Docsumo](https://www.docsumo.com/blog/best-ocr-models)
- Chandra's code is Apache-2.0. Its weights use a modified OpenRAIL-M licence that is free for research, personal use and startups under $2M funding/revenue and "cannot be used competitively with our API"; commercial self-hosting otherwise needs a licence — [Chandra repo](https://github.com/datalab-to/chandra)
- Licences per Docsumo: PaddleOCR-VL-1.6 Apache-2.0; MinerU2.5-Pro "Apache 2.0 for weights; toolkit adds terms"; GLM-OCR MIT (with the PP-DocLayoutV3 layout model Apache-2.0); dots.mocr MIT; DeepSeek-OCR 2 Apache-2.0; TeleOCR and OvisOCR2 Apache-2.0; PP-OCRv6 and Tesseract 5.5.3 Apache-2.0 — [Docsumo](https://www.docsumo.com/blog/best-ocr-models)
- olmOCR 2 is Apache-2.0, but "Ai2 card limits use to research and education" per [Docsumo](https://www.docsumo.com/blog/best-ocr-models). That conflicts with olmOCR's generally Apache-2.0 release, so verify on the [olmOCR-2 HF card](https://huggingface.co/allenai/olmOCR-2-7B-1025)
- Nanonets-OCR2-3B: the HF blog says "Nanonets license being unclear" and a Reddit commenter says it has no licence — [HF blog](https://huggingface.co/blog/ocr-open-models). Other secondary sources claim Apache-2.0 — [Voxel51 model zoo](https://docs.voxel51.com/model_zoo/models/nanonets_Nanonets_OCR2_3B.html)
- HunyuanOCR's licence grants no rights in the EU, UK or South Korea — [Docsumo](https://www.docsumo.com/blog/best-ocr-models)
- **[background, not re-verified this session]**
  - Qwen2.5-VL-3B-Instruct is under the Qwen Research licence (non-commercial), while Qwen2.5-VL-7B is Apache-2.0 — check [HF Qwen2.5-VL-3B card](https://huggingface.co/Qwen/Qwen2.5-VL-3B-Instruct). Nanonets-OCR2-3B is fine-tuned from Qwen2.5-VL-3B, which plausibly explains its unclear licence.
  - Surya: GPL-3.0 code, weights under a Datalab modified OpenRAIL-M with the same $2M limit as Chandra — [Surya repo](https://github.com/datalab-to/surya)
  - dots.ocr: MIT — [repo](https://github.com/rednote-hilab/dots.ocr)
  - DeepSeek-OCR v1: MIT — [repo](https://github.com/deepseek-ai/DeepSeek-OCR)
  - Granite-Docling-258M and SmolDocling-256M: Apache-2.0 — [HF](https://huggingface.co/ibm-granite/granite-docling-258M)
  - Florence-2: MIT
  - TrOCR: MIT
  - docTR: Apache-2.0
  - EasyOCR: Apache-2.0
  - MinerU code historically AGPL-3.0 — [repo](https://github.com/opendatalab/MinerU)
  - GOT-OCR 2.0: licence not confirmed.

### Inferences
- For a Tunisian startup or hackathon team, Chandra and Surya are free only while under $2M funding/revenue. That may be acceptable for a pilot, but it is a lock-in risk.
- Avoid Qwen2.5-VL-3B and Nanonets-OCR2-3B in production unless the licence is confirmed. Qwen3-VL-2B/4B (Apache-2.0) are the clean replacements.

### Gaps
- Licences for GOT-OCR 2.0, Qianfan-OCR and OCRia-1 weights were not confirmed. The olmOCR 2 conflict is unresolved.

## Q5. Parameter count, VRAM (fp16 / 4-bit), fit on a 6 GB Turing GPU (GTX 1660 Ti) or CPU-only with 16 GB RAM; speeds

### Takeaway
On a 6 GB GTX 1660 Ti (no bf16, no tensor cores, no FlashAttention 2), the realistic options are:
- sub-1.2B OCR VLMs in fp16 (PaddleOCR-VL 0.9B, GLM-OCR 0.9B, MinerU2.5 1.2B, Granite-Docling 258M);
- Qwen3-VL-2B in fp16, or Qwen3-VL-4B at 4-8-bit through llama.cpp/Ollama GGUF;
- classical OCR (PP-OCRv5, Tesseract, docTR, EasyOCR) on GPU or CPU.

7B-9B models (olmOCR 2, Chandra, Qwen2.5-VL-7B, Qwen3-VL-8B) only fit at Q4 with little room for image tokens. Published speeds come from H100-class GPUs and are not transferable.

### Cited Findings
- Sizes:
  - PaddleOCR-VL 0.9B, Granite-Docling 258M, Nanonets-OCR2-3B (listed as 4B), dots.ocr 3B, DeepSeek-OCR 3B, olmOCR-2 8B (Qwen2.5-VL-7B base), Chandra (1) 9B, Qwen3-VL listed at 9B (8B) — [HF blog](https://huggingface.co/blog/ocr-open-models)
  - Chandra OCR 2 5.3B, GLM-OCR 0.9B (card says 1B BF16), MinerU2.5-Pro 1.2B, TeleOCR 1.2B, OvisOCR2 0.8B, PP-OCRv6 1.5M/7.7M/34.5M — [Docsumo](https://www.docsumo.com/blog/best-ocr-models); [GLM-OCR card](https://huggingface.co/zai-org/GLM-OCR)
- Hardware notes:
  - olmOCR 2 needs an NVIDIA GPU with at least 12 GB.
  - MinerU2.5-Pro runs on CPU by default (`mineru[full]` for GPU).
  - dots.mocr's repo describes CPU inference.
  - PP-OCRv6 runs on CPU, Apple silicon or GPU.
  - Tesseract is CPU-only.
  - TeleOCR has community GGUF builds for llama.cpp.
  - GLM-OCR runs on vLLM, SGLang, Ollama or MLX.
  - Sources: [Docsumo](https://www.docsumo.com/blog/best-ocr-models)
- Qwen3-VL card examples use bf16 + `flash_attention_2` (which a Turing card cannot use), and 129 community quantisations are available for llama.cpp, Ollama and LM Studio — [Qwen3-VL-4B card](https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct). Official Qwen3-VL GGUFs exist (e.g. 2B) — [Qwen3-VL-2B-Thinking-GGUF](https://huggingface.co/Qwen/Qwen3-VL-2B-Thinking-GGUF)
- Qwen2.5-VL in llama.cpp = language-model GGUF + separate mmproj vision file. Qwen2.5-VL-7B Q2_K is 2.81 GB and Q5_K_S 4.95 GB (weights only; mmproj, KV cache and image tokens come on top), so 3B is the safer fit for 6 GB — [ggml-org Qwen2.5-VL-7B GGUF](https://huggingface.co/ggml-org/Qwen2.5-VL-7B-Instruct-GGUF); [Mungert 7B GGUF quant table](https://huggingface.co/Mungert/Qwen2.5-VL-7B-Instruct-GGUF)
- Speeds (datacentre GPUs):
  - Chandra 2: 1.44 pages/s with vLLM at 96 concurrent sequences on 1× H100 80 GB (average latency 60 s) — [Chandra repo](https://github.com/datalab-to/chandra)
  - GLM-OCR: 1.86 PDF pages/s and 0.67 images/s at single concurrency (hardware not named) — [GLM-OCR card](https://huggingface.co/zai-org/GLM-OCR)
  - DeepSeek-OCR: over 200k pages/day on one A100-40GB; olmOCR-2 about $178 per million pages on H100 — [HF blog](https://huggingface.co/blog/ocr-open-models)
  - OCRia-1: about 4,700 tok/s on a B200 — [arXiv 2611.00092](https://arxiv.org/abs/2611.00092)

### Inferences
- **Estimated VRAM** (rule of thumb: fp16 ≈ 2 bytes/param, 4-bit ≈ 0.55-0.65 bytes/param, plus about 0.5-1.5 GB for vision encoder, activations and KV at 1-2 MP page resolution):
  - Granite-Docling 0.26B: ~0.6 GB fp16
  - PaddleOCR-VL / GLM-OCR 0.9B: ~2-3 GB fp16
  - MinerU2.5 1.2B: ~3 GB
  - Qwen3-VL-2B: ~4.5-5.5 GB fp16 (tight), ~2 GB Q4
  - dots.ocr / DeepSeek-OCR / Nanonets-OCR2 3B: ~7-8 GB fp16 (does not fit), ~2.5-3 GB at 4-bit
  - Qwen3-VL-4B: ~9-10 GB fp16 (does not fit), ~3-3.5 GB Q4 + mmproj
  - Chandra 2 5.3B: ~11 GB fp16, ~4 GB Q4 (no official quant seen)
  - Qwen2.5-VL-7B / olmOCR-2 / Qwen3-VL-8B: ~16-18 GB fp16, ~5-6 GB Q4 (borderline or unusable on 6 GB with page-sized image tokens)
- **Turing constraints [background, not re-verified]:**
  - The GTX 1660 Ti (compute capability 7.5) has no bf16 or tensor cores, and FlashAttention 2 needs Ampere (8.0+). So load in fp16 with `attn_implementation="sdpa"` or `"eager"`. Some VLMs trained in bf16 can overflow in fp16 (NaN/garbage); if so, run the vision tower in fp32 or use llama.cpp GGUF.
  - llama.cpp's CUDA backend works on Turing without tensor cores. vLLM supports compute capability 7.0+, but bitsandbytes/AWQ kernels and memory headroom on 6 GB are limiting.
  - Cap image resolution (Qwen `max_pixels` ≈ 1-1.5 MP, i.e. ~1,000-2,000 visual tokens) to fit KV.
- **CPU-only, 16 GB RAM:**
  - PP-OCRv5/v6 mobile models, Tesseract, docTR and EasyOCR are practical: seconds per page [background].
  - MinerU and dots.mocr advertise CPU modes.
  - A 2B-4B Q4 VLM through llama.cpp on CPU is feasible in RAM, but likely takes tens of seconds to a few minutes per page, because image-token prefill dominates. That is acceptable for one fiche at a time and not for batches.

### Gaps
- I found no community benchmark of any of these models specifically on a GTX 1660 Ti or other 6 GB Turing card, and no measured CPU seconds/page for Qwen3-VL-2B/4B, PaddleOCR-VL or GLM-OCR.
- I found no report confirming or ruling out fp16 NaN issues for Qwen2.5-VL / Qwen3-VL on Turing.
- I did not verify official VRAM figures for PaddleOCR-VL, GLM-OCR, dots.ocr or DeepSeek-OCR.

## Q6. How to get per-field confidence (VLM logprobs, classical OCR confidences, self-consistency)?

### Takeaway
Raw token logprobs from a VLM are available (vLLM `logprobs`, HF `output_scores`, llama.cpp `n_probs`), but they are overconfident and weakly calibrated on their own. 2026 research shows that the best field confidence combines several signals: OCR word confidences in the value region, layout/grounding, logprobs and validation rules. A small calibration layer is then fit on a few hundred labelled fields.

### Cited Findings
- "Beyond Logprobs" (Jun 2026) argues that OCR confidence measures the *cause* of failure, while logprobs measure an orthogonal consequence. OCR value-region confidence is its top feature for correctness, and Lasso recalibration cuts ECE by 89% on CORD — [arXiv 2606.24420](https://arxiv.org/pdf/2606.24420)
- VERDICT (NeurIPS 2026) uses a small open-weight VLM to localise evidence for each field, then calibrates value and evidence confidence. Internal states beat output log-probabilities: value-confidence AUROC rises from 0.730 to 0.914 (the baseline definition was not visible) — [arXiv 2610.23933](https://arxiv.org/pdf/2610.23933)
- A calibration benchmark for KIE (1,346 degraded document variants) compares verbalised vs log-prob confidence across open and proprietary VLMs. It finds that OCR+image input yields better-calibrated confidence and that calibration varies widely by model — [HF papers 2608.01792](https://huggingface.co/papers/2608.01792) (attribution from search snippet)
- A financial-documents paper uses verbalised per-field scores from the VLM, then a calibration layer that grounds them in OCR word spans (text + bbox) — [arXiv 2609.20110](https://arxiv.org/pdf/2609.20110)
- Per-field selective risk control: a paper on "validity ladders" for when to auto-accept vs route to a human — [arXiv 2608.14639](https://arxiv.org/pdf/2608.14639)
- Patent literature notes that raw model confidence scores are "typically quite overly optimistic" — [USPTO 12361738](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12361738)

### Inferences
- **Recommended practical recipe:**
  1. Generate JSON with constrained decoding and request logprobs. Per field, take the min or geometric mean of token probabilities over the *value* tokens only (ignore keys and punctuation).
  2. Run a cheap classical OCR (PP-OCRv5 or docTR, both of which return per-word/line scores) and fuzzy-match each extracted value to OCR words. Agreement + OCR confidence becomes a second signal, and gives a bbox for highlighting in the UI.
  3. Self-consistency: 3-5 samples at temperature ~0.3-0.7, or two different models (e.g. Qwen3-VL-4B + GLM-OCR); field agreement rate becomes a third signal. This costs 3-5× latency, which may be acceptable for one page.
  4. Apply domain validators: drug name in the lexicon, dose within range, unit in {UI, mg}, time format, date in the future for the next appointment.
  5. Combine the signals with logistic regression (Platt scaling) fit on about 200-500 hand-labelled fields from real fiches. Below a threshold, flag the field for doctor confirmation.
- Classical engines expose confidences natively [background]: Tesseract via `image_to_data` (per-word conf 0-100), EasyOCR via `readtext` (box, text, conf), docTR (word/line confidence), PaddleOCR (rec score per line).

### Gaps
- I found no study of confidence calibration specifically on handwritten French medical fields.
- I did not verify whether Ollama exposes token logprobs for vision models in the current release. llama.cpp server `n_probs` and vLLM `logprobs` are the reliable routes [background].
