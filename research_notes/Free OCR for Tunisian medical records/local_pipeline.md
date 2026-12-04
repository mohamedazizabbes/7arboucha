# Local OCR / VLM pipeline: scanned patient record to validated JSON with confidence (GTX 1660 Ti 6 GB, Windows 11, late 2026)

Research date: 3 December 2026. Target: hackathon demo on 4 December 2026. Hardware: GTX 1660 Ti 6 GB (Turing, CC 7.5, no bf16, no FlashAttention 2), i7-9750H, 16 GB RAM, Python 3.13, existing local Python HTTP service.

## 1. Serving small VLM / OCR models on this hardware on Windows (Ollama, llama.cpp, transformers+bitsandbytes, vLLM, PaddleOCR)

### Takeaway
Ollama (native Windows, CUDA) is the lowest-risk way to serve a VLM on this laptop. The models that fit fully in 6 GB VRAM are `qwen3-vl:4b` (3.3 GB Q4_K_M), `qwen3-vl:2b` (1.9 GB), `glm-ocr` (0.9B), and `granite3.2-vision` (2.4 GB). llama.cpp `llama-server` with `--mmproj` is the fallback with finer control. vLLM is not a realistic option: it is Linux/WSL2-only officially, and Docker's Windows vLLM path needs CC 8.0+. PaddleOCR PP-OCRv5 is a fast classical detector and recognizer that returns per-line boxes and scores.

### Cited Findings
**Ollama**
- Qwen3-VL in Ollama requires Ollama 0.12.7 or later — [Ollama registry, qwen3-vl](https://registry.ollama.ai/library/qwen3-vl). A third-party changelog credits 0.12.8 and 0.12.9 with Flash Attention support for Qwen3-VL and a fix for transparent-background images — [x-cmd blog](https://www.x-cmd.com/blog/251105).
- `qwen3-vl` tag sizes ([Ollama tags page](https://ollama.com/library/qwen3-vl/tags)). Every tag has a 256K context and accepts text and image input.

  | Tag | Q4_K_M | Q8_0 | BF16 |
  |---|---|---|---|
  | `2b-instruct` | 1.9 GB | 2.7 GB | 4.3 GB |
  | `4b-instruct` | 3.3 GB | 5.1 GB | 8.9 GB |
  | `8b-instruct` (latest) | 6.2 GB | 9.9 GB | 18 GB |

  "Thinking" variants of each size are also listed.
- Other OCR-oriented models in the Ollama library:
  - `glm-ocr` has about 0.9B parameters; its bf16 tag is 2.2 GB — [Ollama glm-ocr](https://registry.ollama.ai/library/glm-ocr).
  - `deepseek-ocr:3b` is 6.7 GB (F16, ~3.34B parameters) and needs Ollama v0.13.0 or later — [Ollama deepseek-ocr](https://registry.ollama.ai/library/deepseek-ocr).
  - `granite3.2-vision` is 2.4 GB by default and 6.0 GB in fp16 — [Ollama granite3.2-vision](https://registry.ollama.ai/library/granite3.2-vision).
  - (Sizes come from search-result snippets of the registry pages. Verify them with `ollama pull`.)
- `qwen2.5vl:7b` is about a 6 GB download — [Simon Willison, May 2025](https://simonwillison.net/2025/May/18/qwen25vl-in-ollama/).
- Current Ollama docs use `qwen3-vl:8b` in their OpenAI-compatible vision examples and `gemma4` in the vision structured-output example. They also mention newer "Clef" models that require v0.35.1+, which suggests the current Ollama version is around 0.35.x — [Ollama docs llms-full.txt](https://docs.ollama.com/llms-full.txt).
- Context size is set with `options.num_ctx` on `/api/chat` or `PARAMETER num_ctx` in a Modelfile; the OpenAI-compatible API cannot set it. `keep_alive` controls how long the model stays loaded (for example `"5m"`, or `0` to unload immediately) — [Ollama /api/chat docs](https://docs.ollama.com/api/chat); [Ollama docs](https://docs.ollama.com/llms-full.txt).

**llama.cpp**
- `llama-server` serves multimodal models from a GGUF plus a projector: `llama-server -m model.gguf --mmproj mmproj.gguf`, or `llama-server -hf ggml-org/Qwen2.5-VL-7B-Instruct-GGUF`. `--no-mmproj-offload` keeps the projector on CPU, and `-c 8192` is suggested for some models — [llama.cpp docs/multimodal.md](https://github.com/ggml-org/llama.cpp/blob/master/docs/multimodal.md).
- Pre-quantized ggml-org GGUFs exist for Qwen2.5-VL 3B/7B, Qwen2-VL 2B, Gemma 3 4B, SmolVLM, InternVL 2.5/3 1B–14B, Moondream2, and Gemma 4 E2B/E4B.
  - PaddleOCR-VL and DeepSeek-OCR appear only as linked discussions, with a note that OCR models need specific prompts and input structure — [llama.cpp multimodal.md](https://github.com/ggml-org/llama.cpp/blob/master/docs/multimodal.md).
- The server README describes multimodal support as "currently an experimental feature" on the OAI-compatible chat endpoint.
  - `/completion` accepts `multimodal_data`, an array of base64 strings.
  - `-fa` (Flash Attention) defaults to `auto`, so it can be forced `off` on Turing; `-ngl` defaults to `auto`.
  - Source: [llama.cpp server README](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).

**vLLM**
- vLLM is officially Linux-native, and WSL2 is the supported Windows route — [vLLM forum, 2026](https://discuss.vllm.ai/t/window10-wsl2-vllm/2735).
- Docker Model Runner's vLLM on Windows (Dec 2025) requires Docker Desktop 4.54+, WSL2, and an NVIDIA GPU with compute capability 8.0 or higher. That excludes the GTX 1660 Ti (CC 7.5) — [Docker blog](https://www.docker.com/blog/docker-model-runner-vllm-windows).
- Native Windows builds exist only as community ports with missing kernels — [dev.to aivrar](https://dev.to/aivrar/running-vllm-natively-on-windows-4ahm).

**transformers + bitsandbytes**
- bitsandbytes NF4/FP4 needs CC 6.0+, and LLM.int8() needs CC 7.5+, so Turing is covered. Newer releases list Windows pre-built wheels via `pip install bitsandbytes` — [bitsandbytes installation docs](https://huggingface.co/docs/bitsandbytes/main/installation); [v0.47.0 docs](https://huggingface.co/docs/bitsandbytes/v0.47.0/en/installation).
- Older doc pages say Windows is unsupported, so the sources conflict. The most likely explanation is that the older page is stale.

**PaddleOCR 3.x**
- PaddleOCR 3.x requires PaddlePaddle 3.0 or later. GPU wheels come from CUDA-specific indexes (examples for paddlepaddle-gpu 3.2.0 on cu118 and cu126), and the Windows driver minimum for the cu118 build is 452.39 — [PaddleOCR installation docs v3.3.x](https://www.paddleocr.ai/v3.3.2/en/version3.x/installation.html).
- PaddleOCR 3.0.2 with paddlepaddle-gpu 2.6.2 fails on GPU, so the framework version must match — [GitHub issue #15846](https://github.com/PaddlePaddle/PaddleOCR/issues/15846).
- The base `pip install paddleocr` gives detection and recognition; the `[all]` extra adds document parsing — [PaddleOCR install docs](https://www.paddleocr.ai/v3.3.2/en/version3.x/installation.html).
- PP-OCRv5 latency in ms (inference only, standard / high-performance mode). Tests ran on a Tesla T4 GPU and a Xeon Gold 6271C CPU — [PaddleOCR OCR pipeline docs](https://www.paddleocr.ai/latest/en/version3.x/pipeline_usage/OCR.html).

  | Model | GPU (T4) | CPU (Xeon) |
  |---|---|---|
  | `PP-OCRv5_mobile_det` | 10.67 / 6.36 | 57.77 / 28.15 |
  | `PP-OCRv5_mobile_rec` | 5.43 / 1.46 per line | 21.20 / 5.32 per line |
  | `PP-OCRv5_server_det` | 89.55 | 383.15 |
  | `PP-OCRv5_server_rec` | 8.46 | 31.21 |

  - `PP-OCRv5_mobile_rec` is 16 MB and `PP-OCRv5_server_rec` is 81 MB.
- Inference engine options listed in the parameter table: `paddle`, `paddle_static`, `paddle_dynamic`, `transformers`. CLI examples also show `--engine onnxruntime`.
- Other pipeline options: `enable_hpi`, `use_tensorrt`, `precision` (default fp32), and `enable_mkldnn` (default True) for CPU — [PaddleOCR OCR pipeline docs](https://www.paddleocr.ai/latest/en/version3.x/pipeline_usage/OCR.html).

**Speed evidence**
- I found no published seconds-per-page figure for any small VLM on a GTX 1660 / 6 GB card.
- Closest data points:
  - A Mac M4 Pro benchmark recommends gemma4:26b where OCR accuracy is critical and "~10 s per image" is affordable — [simianer.de OCR benchmark](https://p.simianer.de/blog/ollama-generated-captions-with-photoprism-vision/ocr-clarapapa-qwen-vs-gemma.md).
  - An unsourced Docker config claims 3–8 s/page with ~8–10 GB VRAM for a Qwen2.5-VL-3B OCR fine-tune — [code.foss.global](https://code.foss.global/host.today/ht-docker-ai/commit/b58bcabc764e88d58a949dfdb8de7d7c17319503). Low reliability.
- Hugging Face notes that Qwen3-VL is a general document-understanding VLM, "not optimized for a single, universal OCR prompt", unlike OCR fine-tunes such as olmOCR — [HF blog, Supercharge your OCR pipelines](https://huggingface.co/blog/ocr-open-models).

### Inferences
- **Recommended primary stack:**
  1. Install Ollama for Windows.
  2. `ollama pull qwen3-vl:4b`: Q4_K_M at 3.3 GB leaves about 2.5 GB for the vision encoder activations and KV cache within 6 GB.
  3. Call it from the existing Python service over `http://127.0.0.1:11434/api/chat` with `images` set to a base64 string, `format` set to a JSON schema, `temperature: 0`, and a moderate `num_ctx` (4096–8192).
- **Models to avoid on this GPU:**
  - `qwen3-vl:8b` (6.2 GB) and `deepseek-ocr:3b` (6.7 GB) will not fit entirely in 6 GB; Ollama will split them to CPU and they will be much slower.
  - bf16 tags are unsuitable because Turing has no native bf16. Prefer Q4_K_M or Q8_0 tags.
- **Python 3.13:** keep it for the HTTP service and run Ollama as a separate process. This avoids CUDA, PyTorch and Paddle wheel compatibility problems inside the service.
  - If PaddleOCR or PaddlePaddle wheels are unavailable for Python 3.13, run PaddleOCR in a separate Python 3.10–3.12 venv, or use CPU-only PaddleOCR mobile models, which are fast enough per the T4/Xeon numbers above.
- **Expected latency on a 1660 Ti (unverified):**
  - A 4B Q4 VLM on one page image with roughly 300 output tokens of JSON should take tens of seconds, not minutes. This is extrapolated from typical Turing token throughput, not measured.
  - PaddleOCR mobile det+rec on a single page on GPU or CPU should take well under 2–3 s.
  - The team should time 3–5 real pages on the laptop before the demo.
- **Demo resilience:** pre-load the model with `keep_alive` (for example `"30m"`) at service start, so the first doctor upload does not pay the multi-second load cost.

### Gaps
- No measured seconds-per-page for qwen3-vl:2b/4b, glm-ocr, or granite3.2-vision on GTX 1660 Ti or any 6 GB Turing card.
- I did not verify whether PaddlePaddle 3.x publishes Windows wheels for Python 3.13 (check paddlepaddle.org.cn before installing).
- I did not verify whether `glm-ocr` or `deepseek-ocr` in Ollama support the `format` JSON-schema parameter well. They are OCR-prompted models and may be designed to emit markdown, not arbitrary JSON.
- I found no official bitsandbytes statement on whether the Windows wheel targets sm_75. Run `python -m bitsandbytes` to check.

## 2. Constrained / structured JSON output

### Takeaway
Both Ollama (`format: <JSON schema>`) and llama.cpp (`json_schema` / GBNF `grammar` / OpenAI `response_format`) enforce JSON at decode time, including for vision models. Define the schema once in Pydantic, pass `model_json_schema()` to Ollama, set temperature to 0, and re-validate the output with Pydantic.

### Cited Findings
- **Ollama:**
  - "Provide a JSON schema to the `format` field." The docs show Pydantic `model_json_schema()` (Python) and Zod (JS).
  - "Vision models accept the same `format` parameter".
  - The docs advise lowering temperature (for example to 0) for determinism.
  - Via the OpenAI-compatible API, structured output works through `response_format`.
  - Ollama's cloud does not support structured outputs (irrelevant for local use).
  - Source: [Ollama docs, structured outputs](https://docs.ollama.com/llms-full.txt).
- **Ollama `/api/chat` fields:** `format` is "`json` or a JSON schema". `think` controls thinking output (`false` disables it, which matters for qwen3-vl "thinking" variants) — [Ollama /api/chat](https://docs.ollama.com/api/chat).
- **llama.cpp `/completion`:** accepts `json_schema` ("Set a JSON schema for grammar-based sampling") and `grammar` (GBNF) — [llama.cpp server README](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).
  - README mirrors say the OAI-compatible endpoint supports `response_format` with `json_object` or `json_schema` (converted to GBNF) — [Debian mirror of server README](https://sources.debian.org/src/llama.cpp/7965%2Bdfsg-1/tools/server/README.md).
  - A llama.cpp issue reports errors when combining `response_format` json_schema with `n_probs` — [llama.cpp #11847](https://github.com/ggml-org/llama.cpp/issues/11847). The cause was not visible.

### Inferences
- **Schema design:** use one object per field, `{value, unit?, source_text, page_bbox?, model_conf?}`.
  - Allow `null` for absent fields so the model is not forced to hallucinate (grammar constraints force *some* output, so nullability matters).
  - Keep enums short, for example dose unit ∈ {mg, g, µg, UI, mL, comprimé, ...}.
  - Use arrays for medicines.
- **Constrained decoding:** it guarantees parseable JSON, not correct values. Always run Pydantic validation plus clinical range checks afterwards (see section 5).
- **Thinking mode:** disable it (`think: false`, or use `-instruct` tags) for extraction. Thinking tokens add latency on a slow GPU and complicate logprob mapping.
- **Outlines / xgrammar:** these only matter for a transformers or vLLM path. Since vLLM is out on this hardware and Ollama/llama.cpp already ship grammar-constrained decoding, they add no value for the demo. (I did not separately research them.)

### Gaps
- I found no 2025–2026 study quantifying extraction accuracy of small VLMs under JSON-schema constraints versus free-form output then parsing.
- I did not verify whether Ollama's schema enforcement supports every JSON-Schema keyword (`pattern`, `minimum`, and so on). Assume only types, required fields, and enums are enforced, and validate everything else in Python.

## 3. Per-field confidence and bounding boxes

### Takeaway
Ollama's native `/api/chat` now returns token `logprobs` and `top_logprobs`, so per-field confidence can be computed from the tokens of each JSON value. llama.cpp offers `n_probs` / `completion_probabilities`. PaddleOCR gives per-line `rec_scores` and pixel polygons. Qwen-family VLMs can output grounding boxes: absolute pixels for Qwen2.5-VL, a 0–1000 normalized grid for Qwen3-VL.

### Cited Findings
**Ollama logprobs**
- `/api/chat` accepts `logprobs` (boolean) and `top_logprobs` (integer) — [Ollama /api/chat docs](https://docs.ollama.com/api/chat).
  - The response contains a `logprobs` array of `{token, logprob, bytes, top_logprobs: [{token, logprob, bytes}]}`.
- The Ollama v0.12.11 release candidate notes that the API and the OpenAI-compatible API "now supports Logprobs" — [newreleases.io v0.12.11-rc1](https://newreleases.io/project/github/ollama/ollama/release/v0.12.11-rc1).
- This conflicts with the OpenAI-compatibility feature list in the current docs, which shows logprobs unchecked for `/v1/chat/completions` — [Ollama docs](https://docs.ollama.com/llms-full.txt). Use the native `/api/chat` endpoint to be safe.

**llama.cpp probabilities**
- `/completion` with `n_probs > 0` returns `completion_probabilities` with nested `top_logprobs`.
- `post_sampling_probs: true` returns `prob` (0–1) after the sampling chain.
- Source: [llama.cpp server README](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).

**PaddleOCR boxes and scores**
- The PaddleOCR 3.x `predict()` result contains:
  - `rec_texts` and `rec_scores` (per-line recognition confidence);
  - `rec_polys` (4-point polygons after score filtering);
  - `rec_boxes` (int16 `[x_min, y_min, x_max, y_max]`);
  - `dt_polys` and `dt_scores` (all detections and their scores).
- `text_rec_score_thresh` (default 0.0) filters low-score lines. `res.save_to_json()` and `res.save_to_img()` export results.
- Source: [PaddleOCR OCR pipeline docs](https://www.paddleocr.ai/latest/en/version3.x/pipeline_usage/OCR.html).

**docTR**
- docTR returns a Page→Block→Line→Word hierarchy, exportable with `result.export()`. `export_as_straight_boxes=True` gives axis-aligned boxes — [docTR README](https://github.com/mindee/doctr).
- Releases mention adding `objectness_score` to results — [docTR releases](https://github.com/mindee/doctr/releases). I could not confirm the exact word-level confidence key from the docs.

**Qwen grounding**
- Qwen2.5-VL supports grounding in "absolute coordinate and JSON formats". Its documented output looks like `{"bbox_2d": [x1, y1, x2, y2], "label": ...}` — [Qwen2.5-VL blog](https://qwenlm.github.io/blog/qwen2.5-vl); [PyImageSearch tutorial, June 2025](https://pyimagesearch.com/2025/06/09/object-detection-and-visual-grounding-with-qwen-2-5/).
  - Its absolute coordinates refer to the internally *resized* image, so boxes must be rescaled — [QwenLM/Qwen3-VL issue #1616](https://github.com/QwenLM/Qwen3-VL/issues/1616).
- Qwen3-VL's default changed to relative coordinates on a 0–1000 grid. Convert with `x / 1000 * original_width`, without needing the resized size — [DeepWiki Qwen3-VL grounding](https://deepwiki.com/QwenLM/Qwen3-VL/5.2-spatial-understanding-and-2d-grounding); [CSDN write-up](https://adg.csdn.net/694cf2fa5b9f5f31781a9f5b.html). These are secondary sources; some report a 0–999 variant.
- One benchmark found raw coordinate grounding by small Qwen VLMs much weaker than box-choice grounding: 8.3–25.1% versus 52.9–59.3% — [arXiv 2511.21631](https://arxiv.org/pdf/2511.21631v2). VLM-emitted boxes are therefore unreliable.

### Inferences
- **Per-field confidence from logprobs (practical recipe):**
  1. Call `/api/chat` with `format=schema`, `logprobs=true`, `top_logprobs=3`, `temperature=0`.
  2. Concatenate the returned tokens, tracking character offsets.
  3. Parse the JSON and locate each value's character span.
  4. Field confidence = the minimum (or mean) token probability `exp(logprob)` over the value's tokens. The minimum is a stricter signal for doses and digits.
  5. Flag a field when the top-1/top-2 margin on any digit token is small, for example "5" versus "8" in "850 mg".
  - Caveat: grammar masking renormalizes probabilities. Structural tokens look near-certain, so compute confidence only on value tokens.
- **Use classical OCR for boxes, not the VLM:** PaddleOCR line polygons are pixel-exact and scored. A robust way to get bounding boxes:
  - Give the LLM/VLM the OCR lines with IDs, and ask it to return `source_line_ids` per field.
  - The field bbox is the union of those lines' `rec_boxes`.
  - Fuzzy-match the field value against the line text (for example with rapidfuzz) to verify the link.
- **Combined confidence score:** `conf = min(VLM value-token prob, mean rec_score of source lines, fuzzy-match ratio)`.
  - Add a two-pass agreement signal: run the VLM directly on the image, run the LLM on OCR text, and lower confidence when they disagree.
  - Show fields below about 0.85 (to be tuned on a few samples) as "needs review".
- **Qwen3-VL bboxes:** if used, treat them as approximate highlight regions only, and convert from the 0–1000 grid to original-image pixels.

### Gaps
- I found no study calibrating token-logprob confidence against field-level accuracy for small VLMs on medical forms. The thresholds above are heuristics.
- I did not confirm whether Ollama returns logprobs when `format` (schema) and `images` are used together. Verify with one test call.
- The exact docTR word-confidence key name is unconfirmed (likely `confidence` per word in `export()`, unverified).

## 4. Pipeline pattern (hybrid vs single VLM) and preprocessing for phone photos

### Takeaway
For a one-page record with mixed print and handwriting, a hybrid pipeline gives the best combination of boxes, confidences and fallback: PaddleOCR PP-OCRv5 for boxes and scores, a small VLM in Ollama for reading the image and structuring the fields, and Python validation. PaddleOCR's built-in orientation classifier and UVDoc unwarping handle phone-photo skew.

### Cited Findings
- PaddleOCR 3.x pipeline preprocessing:
  - `use_doc_orientation_classify` classifies 0/90/180/270° (PP-LCNet_x1_0_doc_ori, 99.06% top-1).
  - `use_doc_unwarping` uses the UVDoc model (30.3 MB, CER 0.179; ~19 ms on T4 GPU, ~870 ms on CPU in high-performance mode).
  - `use_textline_orientation` handles 0/180° text lines.
  - Source: [PaddleOCR OCR pipeline docs](https://www.paddleocr.ai/latest/en/version3.x/pipeline_usage/OCR.html).
- Language models: `arabic_PP-OCRv5_mobile_rec` for Arabic, and `latin_PP-OCRv5_mobile_rec`, which supports "most Latin alphabet languages" (French) — [PaddleOCR OCR pipeline docs](https://www.paddleocr.ai/latest/en/version3.x/pipeline_usage/OCR.html).
- Fine-tuned OCR VLMs (for example olmOCR, built on Qwen2.5-VL) tend to beat general VLMs on plain OCR prompts. General VLMs like Qwen3-VL are better for document understanding — [HF blog](https://huggingface.co/blog/ocr-open-models).

### Inferences
- **Recommended demo flow (single local Python service):**
  1. **Upload:** the React frontend posts the image to the Python service.
  2. **Preprocess:** with OpenCV, apply EXIF-orientation fix, downscale so the long side is about 1600–2000 px, convert to grayscale, apply CLAHE contrast, and optionally use PaddleOCR's orientation and unwarping options.
  3. **PaddleOCR:** run PP-OCRv5 mobile det plus latin rec to get lines, boxes and scores. Arabic rec is optional, if records contain Arabic.
  4. **VLM extraction:** `qwen3-vl:4b` via Ollama `/api/chat` with three inputs: the image, the OCR lines as `[id] text` in the prompt, and the JSON schema. Ask for `{value, source_line_ids}` per field; collect logprobs.
  5. **Python post-processing:** Pydantic validation, unit normalization, range checks, bbox union from source lines, and confidence fusion.
  6. **Response:** return JSON plus each field's `needs_review` flag to the frontend. The frontend overlays boxes on the image for doctor review.
- **Why hybrid rather than a single VLM:**
  - Handwriting: PaddleOCR on cursive handwriting is weak, and the VLM reading the image directly is usually better.
  - Boxes and scores: OCR lines give pixel boxes and independent scores that a VLM alone does not reliably provide.
  - Fallback: if the VLM times out, the OCR text plus regex extraction still gives a partial result.
- **Single-VLM fallback:** if PaddleOCR installation fails on Windows/Python 3.13, run the VLM alone with logprobs. Ask for Qwen3-VL `bbox_2d` per field (0–1000 grid) and present boxes as approximate. This is still a valid demo.
- **Time guard:** if a page takes too long, cap image resolution (fewer vision tokens) and `num_predict`.

### Gaps
- No source compared hybrid and single-VLM pipelines specifically on handwritten French/Arabic medical forms on low-end GPUs.
- I did not research deskew algorithms beyond PaddleOCR's built-ins. Standard OpenCV techniques (minAreaRect on text mask, CLAHE) are general knowledge, not sourced here.

## 5. Validation of extracted medical values and human-in-the-loop review

### Takeaway
Treat model output as a draft. Enforce types and enums with the schema, then apply deterministic Python checks: unit whitelist, numeric ranges, dose-format regex, a drug-name dictionary, and date sanity. Route any field that fails a check or falls below the confidence threshold to the doctor review UI, with the source image region highlighted.

### Cited Findings
- Ollama's documented pattern is a Pydantic model → `model_json_schema()` → `format`, then `Model.model_validate_json(response)` — [Ollama docs, structured outputs](https://docs.ollama.com/llms-full.txt).
- PaddleOCR `text_rec_score_thresh` can drop low-confidence lines at source — [PaddleOCR docs](https://www.paddleocr.ai/latest/en/version3.x/pipeline_usage/OCR.html).
- I found no authoritative open-source "medical OCR validation" library in this pass. The rules below are design inferences.

### Inferences
- **Validation rules to implement.** The clinical ranges are illustrative and must be confirmed by the team's clinician:
  - **Dose:** regex `^\d+([.,]\d+)?\s?(mg|g|µg|mcg|UI|U|mL)$`. Normalize the comma decimal used in French. Flag doses that need explicit units, such as insulin, when "UI/U" is missing.
  - **Frequency:** map common French and Latin abbreviations ("1 cp x 2/j", "matin/soir", "bid") to a structured `{times_per_day}`. Flag anything unmapped.
  - **Glucose targets:** accept g/L or mmol/L and convert (1 g/L ≈ 5.55 mmol/L). Flag values outside a plausible band.
  - **Drug names:** fuzzy-match against a local list of drug names (for example a small CSV of common Tunisian diabetes drugs). Mark low-similarity names for review.
  - **Next visit:** parse DD/MM/YYYY (the Tunisian/French convention). Must be a future date relative to the record date.
  - **Doctor:** a non-empty string. Optionally match it to the logged-in doctor.
- **Review UI pattern:**
  - Sort fields by confidence and pre-focus the lowest.
  - Show the cropped bbox next to each editable field.
  - Use a colour per state: green auto-accepted, amber low confidence, red validation failed.
  - Require explicit confirmation of every medication and dose regardless of confidence, because these are safety-critical.
  - Log original value, edited value and reviewer for audit. Edits can also be used to tune thresholds.
- **No silent write-back:** never auto-commit extracted data to the patient record without doctor confirmation. This also fits the law, since health data may only be processed by doctors or people bound by professional secrecy (Art. 63; section 6).

### Gaps
- I did not find authoritative Tunisian prescribing-format references or the Tunisian national drug list (DPM/PCT) in machine-readable form in this pass.
- I did not source clinical glucose-target ranges or hypoglycaemia-plan conventions. These need clinician input.

## 6. Privacy: fully offline operation and Tunisian Organic Law 2004-63 / INPDP

### Takeaway
Law 2004-63 treats health data as specially protected. It may be processed only on the legal grounds in Art. 62, and only by doctors or people bound by professional secrecy (Art. 63). Any transfer abroad, which includes sending images to a foreign cloud OCR API, requires prior INPDP authorization (Art. 52), with criminal penalties (Art. 90). Running OCR fully on the local laptop avoids the transfer question entirely and is the strongest privacy position for the demo.

### Cited Findings
All quotations are from the French text of Loi organique n° 2004-63 du 27 juillet 2004 — [INS copy of the law](https://www.ins.tn/sites/default/files/2020-04/Loi%2063-2004%20Fr.pdf); [legislation-securite.tn copy](https://legislation-securite.tn/wp-content/uploads/sites/5/2023/11/Loi-n°-2004-63-du-27-Juillet-2004-Fr.pdf).

**Rules on health data**
- **Art. 14:** processing data on health is prohibited in principle, except with express written-trace consent, for vital interests, and so on. "Le traitement des données à caractère personnel relatives à la santé est régi par les dispositions du cinquième chapitre".
- **Art. 15:** sensitive data need INPDP authorization "à l'exception des données relatives à la santé". Health data instead follow Chapter V.
- **Art. 7:** every processing operation requires a prior declaration to the INPDP. Non-opposition within one month counts as acceptance.
- **Art. 62:** health data may be processed in five cases:
  1. with the consent of the person, heirs or guardian;
  2. when needed for purposes set by law or regulation;
  3. for public-health development and protection, including disease research;
  4. when beneficial to the person's health or necessary for preventive or therapeutic follow-up;
  5. for scientific health research.
- **Art. 63:** health data processing "ne peut être mis en œuvre que par des médecins ou des personnes soumises... à l'obligation de garder le secret professionnel". Doctors may communicate such data to persons or establishments only with INPDP authorization, decided within one month.
- **Art. 64:** processing may not exceed the duration needed for its purpose.
- **Art. 65:** the INPDP may impose protective measures and may prohibit dissemination of health data.

**Security obligations**
- **Art. 18–19:** the controller must take all necessary precautions to secure data.
  - Prevent unauthorized physical access to equipment.
  - Prevent media from being read, copied or moved by unauthorized persons.
  - Prevent unauthorized entry or deletion of data.
  - Keep a posteriori traceability of who accessed the system and what was entered.

**Third parties and transfers abroad**
- **Art. 47:** communication to third parties requires express written consent, with exceptions.
- **Art. 50:** transfers abroad are banned where they could harm public security or Tunisia's vital interests.
- **Art. 51:** transfers are allowed only to countries with an adequate level of protection.
- **Art. 52:** "l'obtention de l'autorisation de l'Instance pour effectuer le transfert des données à caractère personnel vers l'étranger est obligatoire". The INPDP decides within one month.

**Penalties**
- **Art. 86:** violating Art. 50 carries 2–5 years of imprisonment and a fine of 5,000–50,000 TND.
- **Art. 87:** violating Art. 63 §1 (non-doctor or non-secrecy-bound processing of health data) carries 2 years of imprisonment and a 10,000 TND fine.
- **Art. 90:** 1 year and 5,000 TND for any of the following:
  - processing without the Art. 7 declaration;
  - disseminating health data despite an INPDP ban;
  - transferring data abroad without INPDP authorization;
  - communicating data without consent or INPDP approval.

**INPDP practice**
- INPDP deliberation n° 4 of 5 September 2018 governs the processing of health data and is the practical reference for health professionals.
- Deliberation n° 3 of the same date concerns countries with adequate protection, relevant to transfers.
- Council of Europe guides cite Art. 7, 10, 11, 14, 15 and 62–65 as the core health-data provisions, and describe practical requirements: prior INPDP authorization, an internal ethics charter, and a clear legitimate purpose.
- Sources: [Council of Europe guide for health establishments](https://rm.coe.int/protection-des-donnees-personnelles-dans-les-etablissements-de-sante-o/1680a8dd32); [CoE guide "informer les patients"](https://rm.coe.int/protection-des-donnees-personnelles-informer-les-patients-2784-3672-19/1680a8dd34) (via search snippet; that page returned 403 when fetched).

### Inferences
- **Cloud OCR APIs:** sending a patient-record photo to Google, Azure, AWS or OpenAI OCR would almost certainly be a transfer abroad requiring INPDP authorization (Art. 52; penalty under Art. 90). It is also arguably a communication to a third party (Art. 47 / Art. 63 §2).
  - A fully local pipeline (Ollama/llama.cpp plus PaddleOCR on the doctor's machine, bound to `127.0.0.1`) avoids this. It is a strong, citable point for the pitch.
- **Make "offline" verifiable:**
  - Bind Ollama and the Python service to localhost; Ollama's `OLLAMA_HOST` defaults to localhost.
  - Download model weights ahead of time and then work with network disabled.
  - Disable any telemetry in PaddleOCR or HF downloads, and pre-cache the models.
  - Do not log raw images or OCR text to disk, or encrypt them if logged. Delete temporary images after extraction (Art. 64 limited duration; Art. 18–19 security).
  - Keep an access log of who reviewed or edited each record (Art. 19 traceability).
- **Production would additionally need:**
  - an Art. 7 declaration (and, per CoE guidance, INPDP authorization under deliberation n° 4/2018 for health data);
  - that the doctor or a secrecy-bound person is the operator (Art. 63);
  - a patient-information notice.
- **Demo scope:** a hackathon demo using synthetic or anonymized records sidesteps all of this. State that explicitly.
- *Not legal advice; the team should state that a lawyer or the INPDP should confirm.*

### Gaps
- I could not read the full text of INPDP deliberation n° 4 of 5 September 2018 (inpdp.tn was not fetched; the CoE page returned 403).
- Tunisia adopted a new data protection bill/reform discussion in recent years. I did not verify whether Law 2004-63 has been replaced or amended as of December 2026; the 2004 text above is the version found.
- No source found on whether a fully on-premise, doctor-operated processing tool still needs a separate INPDP authorization beyond the Art. 7 declaration. The CoE guidance suggests prior authorization for health processing, which partly conflicts with Art. 15's exemption of health data from the Art. 15 authorization. That apparent tension should be flagged for legal review.
