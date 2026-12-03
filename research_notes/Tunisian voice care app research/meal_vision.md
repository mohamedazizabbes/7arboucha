# Meal-photo estimation of carbohydrates, sodium and calories for Tunisian dishes (as of December 2026)

Research method note: done with web search on 2026-12-03. Direct page fetches to arxiv.org, github.com, fao.org and ncbi.nlm.nih.gov failed (network timeouts or blocks), so most figures below come from search-result extracts of primary sources, not from reading the full papers. Anything marked **[UNVERIFIED]** must be checked against the primary source before it goes on a slide. Licences are quoted only where a source showed them. Where a licence could not be confirmed, these notes say so and do not guess.

## 1. Open-source food recognition and nutrient estimation models: licences and reported errors

### Takeaway
No open model recognises Tunisian dishes, and none estimates carbs from a photo accurately enough to dose insulin. The best open nutrient regressors are trained on Nutrition5k, a set of US cafeteria dishes. Their calorie MAE is around 50 to 80 kcal (about 20 to 26%) on that set, and a 2026 preprint shows their gram scale breaks down on new datasets. Open VLMs such as Qwen2.5-VL can be prompted to estimate nutrition, but benchmarks put them at roughly 15 to 20% mean error at best, and only when they are given extra context (metadata).

### Cited Findings
**Nutrition5k (Google, CVPR 2021)**
- About 5,000 real cafeteria dishes, with video streams, depth images, per-component weights and lab-grade nutrition annotation (calories, mass, fat, carbs, protein). The authors also give a baseline that adds depth-sensor data. [Thames et al., arXiv 2103.03375](https://arxiv.org/abs/2103.03375); [CVPR 2021 paper](https://openaccess.thecvf.com/content/CVPR2021/papers/Thames_Nutrition5k_Towards_Automatic_Nutritional_Understanding_of_Generic_Food_CVPR_2021_paper.pdf)
- RGB-only "2D direct" baseline: calorie MAE of 70.6 kcal (26.1%) against a mean of 254.94 kcal per dish. **[UNVERIFIED: these numbers come from secondary Hugging Face model cards that cite Thames et al. Check them against the CVPR results table.]** [NutriIngredientNet v6 card](https://huggingface.co/arunapb/nutriingredientnet-v6)
- A separate depth-based method reports an average error of 13.29 kcal (13.57%). It is not comparable with the RGB baseline and needs a depth camera. [search extract, PMC10706621](https://pmc.ncbi.nlm.nih.gov/articles/PMC10706621/) **[UNVERIFIED: the paper was not opened]**
- Dataset licence: **NOT CONFIRMED.** No search result stated it, and github.com/google-research-datasets/Nutrition5k could not be fetched. (From memory it is CC BY 4.0. Treat that as **[UNVERIFIED]**.)
- Community model "CalorieK" reports a calorie MAE of 56.3 kcal on a locked test set of 606 dishes. The figure is self-reported and not peer reviewed. [Hugging Face: Dralkh/CalorieK](https://huggingface.co/Dralkh/CalorieK)
- Models pre-trained on JFT-300M "significantly outperform" models pre-trained only on Nutrition5k for estimating nutrients from 2D images. [arXiv 2508.03996](https://arxiv.org/html/2508.03996v1)

**Portion/mass transfer failure (key failure mode, 2026)**
- "Single-Image Food Mass Estimators Do Not Transfer Their Gram Scale Across Datasets" (arXiv 2610.29025) reports:
  - A fine-tuned DINOv2-base model reached a mass MAE of 24.78 g in-domain on Nutrition5k validation.
  - On new datasets it lost its gram scale, and without target-domain data it did no better than a zero-shot VLM.
  - Its scale shifted with photo framing and food type, and its ranking of portions was no better than counting food pixels.
  - Prediction intervals calibrated in-domain failed out of domain, and random Nutrition5k splits overstate accuracy.
  - The authors recommend validating and calibrating in the deployment setting. Code and models: GitHub yongshenglian/foodmass-transfer.

  [arXiv 2610.29025](https://arxiv.org/pdf/2610.29025)

**Segmentation: FoodSAM**
- FoodSAM is the official PyTorch implementation of "FoodSAM: Any Food Segmentation". It runs SAM zero-shot and adds class labels to SAM's masks. [GitHub jamesjg/FoodSAM](https://github.com/jamesjg/FoodSAM); [arXiv 2308.05938](https://arxiv.org/abs/2308.05938)
- Licence: the README says "the model is licensed under the Apache 2.0 license". This was seen in a third-party mirror of the README, and the LICENSE file was not opened. FoodSAM builds on SAM, UniDet, FoodSeg103 and mmsegmentation, each with its own licence. [ecosyste.ms mirror](https://awesome.ecosyste.ms/projects/github.com%2Fjamesjg%2FFoodSAM) **[partially verified]**
- Other SAM-for-food work exists, for example "Segment Anything in Food Images" at CVPRW 2024. Its licence and accuracy were not checked. [CVF open access](https://openaccess.thecvf.com/content/CVPR2024W/MTF/papers/Alahmari_Segment_Anything_in_Food_Images_CVPRW_2024_paper.pdf)

**Classifiers: Food-101 / Food2K**
- The Food-101 Hugging Face dataset card tags the licence as "unknown". Its licensing text starts with a "LICENSE AGREEMENT" stating: "The Food-101 data set consists of images from Foodspotting [1] which are not property of the Federal Institute of Technology Zurich (ETHZ)". [HF ethz/food101 README](https://huggingface.co/datasets/ethz/food101/blob/main/README.md?code=true)
- Whether Food-101 is "research only" could not be confirmed. Food2K's licence was not found. **[GAP]**
- Food-101 has no North African dishes beyond generic items. This is an inference from its known Western/Asian class list.

**Open vision-language models (VLMs)**
- Qwen2.5-VL-7B-Instruct: the model card metadata gives `license: apache-2.0`. [HF Qwen/Qwen2.5-VL-7B-Instruct](https://huggingface.co/Qwen/Qwen2.5-VL-7B-Instruct)
- Qwen2.5-VL-72B-Instruct: `license: other`, `license_name: qwen` (the custom Qwen licence). [HF 72B README](https://huggingface.co/Qwen/Qwen2.5-VL-72B-Instruct/raw/main/README.md)
- Qwen2.5-VL-3B: a Hugging Face discussion says its LICENSE points to the "Qwen RESEARCH LICENSE AGREEMENT", which conflicts with the Apache 2.0 GitHub repo. [HF 3B discussion](https://huggingface.co/Qwen/Qwen2.5-VL-3B-Instruct/discussions/12)
- LLaVA and Llama 3.2 Vision licences were not checked in this pass. **[GAP]** (From memory: Llama 3.2 Vision uses the Llama 3.2 Community License, which has an acceptable-use policy and has had EU restrictions on the multimodal models. **[UNVERIFIED]**)
- LMM nutrition benchmark (arXiv 2507.07048) evaluated 8 models, including Qwen2.5-VL-72B. Adding contextual metadata through simple prompting "can significantly reduce MAE and MAPE", to roughly 15 to 20% mean error. Per-model Qwen numbers were not obtained. [arXiv 2507.07048](https://arxiv.org/html/2507.07048v2)
- ODU study on Nutrition5k plus DonateAndLearn (78 test cases): Gemini 2.5 Flash's carbohydrate MAPE fell from 56.6% to 39.5% when it was given a predicted weight. [ODU Digital Commons](https://digitalcommons.odu.edu/computerscience_fac_pubs/417)
- A 10-model VLM benchmark (medRxiv preprint, Nutrition5k) found a best calorie MAE of 80.7 kcal, from Gemini 3.0 Flash. Its open-source model was Qwen2-VL-7B. [sciety listing](https://sciety.org/articles/activity/10.64898/2026.07.26.740845) **[preprint; details from search snippet only]**
- Other 2026 benchmarks not read: DiningBench (ACL 2026, 3,021 dishes) [ACL Anthology](https://aclanthology.org/2026.acl-long.1630.pdf); OmniFood-Bench [arXiv 2607.08423](https://arxiv.org/pdf/2607.08423); Open-KNEAD, "Knowledge-grounded Nutrition Estimation via Agentic Decomposition" [arXiv 2607.12911](https://arxiv.org/pdf/2607.12911). Open-KNEAD's title matches the recommended recognise, then look up, then compute pattern. Its contents were not read.

### Inferences
- For a Tunisian deployment, a Nutrition5k-trained regressor is the wrong tool. Its domain is US cafeteria plates, and the 2610.29025 result shows the gram scale does not transfer.
- Licence-wise, the safest open VLM to self-host is Qwen2.5-VL-7B (Apache 2.0 per its model card). The 3B and 72B variants carry Qwen-specific licences.
- The VLM's useful job is naming the dish and its components, not producing grams of carbohydrate.

### Gaps
- Exact Nutrition5k licence, and the CVPR results table (carb MAE in grams and %), were not confirmed.
- Per-model Qwen2.5-VL, LLaVA and Llama-Vision carb MAE values were not obtained.
- No benchmark includes North African dishes, so VLM accuracy on couscous, lablabi or mloukhia is unknown.

## 2. Accuracy of photo-based carb estimation versus dietitians and patients

### Takeaway
The best clinical evidence is for SNAQ, a commercial app that uses depth. In a 2024 study it beat adults with T1D: mean absolute carb error was 13.1 g (44%) for SNAQ versus 21 g (71%) for the patients, while Calorie Mama did worse than the patients at 24 g (81%). General chatbots (GPT-4o, GPT-5.1) sometimes miss by more than 40 g, and repeat photos of the same meal give unstable answers.

### Cited Findings
- **Baumgartner et al. 2024** compared SNAQ and Calorie Mama with 53 people with T1D aged 16 or over. Mean absolute errors:
  - Patients: 21 ± 21.5 g (71 ± 72.7%)
  - SNAQ: 13.1 ± 11.3 g (44.3 ± 38.2%)
  - Calorie Mama: 24 ± 36.5 g (81.2 ± 123.4%)

  Within-participant SD did not differ significantly between methods. SNAQ's volume feature then needed iPhone X/11/12-class depth hardware. [PubMed 39058316](https://pubmed.ncbi.nlm.nih.gov/39058316/); [BORIS PDF](https://boris.unibe.ch/199287/1/baumgartner-et-al-2024-carbohydrate-estimation-accuracy-of-two-commercially-available-smartphone-applications-vs.pdf)
- **Laesser et al., RCT, EClinicalMedicine 2025 (NCT05671679)** studied adults on automated insulin delivery. Short-term SNAQ use improved glucose control, but "post-discontinuation, the glycaemic benefits of SNAQ were not sustained." [PMC12538901](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12538901/); [ClinicalTrials.gov](https://clinicaltrials.gov/study/NCT05671679)
- **Earlier mobile system versus T1D self-estimates** (GoCARB-era comparative study). [PMC4880742](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4880742/) **[numbers not extracted]**
- **ChatGPT-4o, adolescents with T1D:** in several meals the error was over 40 g. One meal measured 132.5 g manually and was estimated at about 52 g. The model underestimated low-carb meals and overestimated meals of roughly 20 to 40 g. [JMIR Diabetes 2026 e102715](https://diabetes.jmir.org/2026/1/e102715); [Conexiant summary](https://conexiant.com/endocrinology/articles/ai-carb-estimates-from-chatgpt-a-glycemic-risk/)
- **GPT-4o versus GPT-5.1 precision (JMIR 2026):** 20 pairs of photos of the same meal showed variable predictions, with GPT-5.1 more variable than GPT-4o. Energy had a smaller relative error than the individual nutrients. [JMIR 2026 e117100](https://www.jmir.org/2026/1/e117100)
- **ChatGPT versus 7 dietitians, 114 meal photos (Nutrients 2025):** the human nutritionist was reported as more accurate, especially for protein. [PMC11858203](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11858203/) **[numeric results not extracted; the fetch failed]**
- **ChatGPT-5 cross-source evaluation:** error falls as more context is supplied. [PMC12655113](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12655113/) **[numbers not extracted]**
- **ChatGPT, Gemini, Claude and DeepSeek for carb counting in T1D** (Diabetes Obes Metab 2026). Whether it used photos or text is unclear. [PubMed 41969183](https://pubmed.ncbi.nlm.nih.gov/41969183/) **[UNVERIFIED design]**
- **NutriBench (text descriptions, not photos):** GPT-4o with chain-of-thought reached 66.82% accuracy at a 99.16% answer rate on carb estimation. [arXiv 2407.12843](https://arxiv.org/html/2407.12843v2)
- No study testing GPT-4V specifically was found. A Vivli data request proposes to test GPT-4 Turbo Vision but has no results yet. [Vivli](https://vivli.org/?p=13446)

### Inferences
- Even the best tool is off by about 13 g of carbs on average, with wide spread. The app must present carbs as an estimate the patient confirms, never as a dosing value. This is a safety-wording point for the pitch.
- Patients themselves are off by about 20 g, so the realistic claim is "comparable to or better than self-estimation, when the dish is correctly identified". It is not "accurate".
- Run-to-run variability in general VLMs argues for deterministic lookup after the VLM has identified the dish.

### Gaps
- No study evaluated carb estimation on North African meals, by apps or by LLMs.
- No trials in type 2 diabetes or hypertension populations were found in this pass.

## 3. Can any model estimate sodium from a photo?

### Takeaway
Essentially no. Salt is invisible in an image. The one AI sodium study found, a 2024 Korean hospital pilot with 25 analysable patients, recognised foods and estimated their quantity from images, then took sodium from known nutrition data. Its estimates correlated with 24-hour urine sodium but with a notable disparity. Sodium should come from a recipe or composition-table lookup multiplied by the confirmed portion.

### Cited Findings
- **JMIR Formative Research 2024 (e48690), hospital pilot:**
  - Pipeline: YOLOv4 detects food and dish areas, a custom ResNet-101 classifies the food, and a hyperspectral-imaging technique estimates quantity. Sodium is then derived from nutrition information.
  - Results: median AI-estimated intake was 2022.7 mg/day. 25 of 54 enrolled participants had complete data. Estimates correlated significantly with 24-hour urine sodium but showed a notable disparity, and the correlation varied with diuretic use.
  - The authors note that studies on specific nutrients such as salt are scarce.

  [JMIR Form Res 2024;8:e48690](https://formative.jmir.org/2024/1/e48690); [PMC10907947](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10907947/)

### Inferences
- Sodium in Tunisian dishes depends mostly on added salt, harissa, olives, canned tomato paste, preserved lemon and bread. None of these can be quantified visually. Bread in particular is a large hidden sodium source. (This last point is general nutrition knowledge **[UNVERIFIED in this pass]**.)
- The app should show sodium as "typical for this dish (recipe-based)", with a range. It can add a single patient question, for example "did you add harissa/salt?", to adjust the value.

### Gaps
- No review of image-based sodium estimation was found, and no Tunisian sodium-per-dish dataset was found apart from the composition table below.

## 4. Datasets and food composition tables covering Tunisian / Maghreb dishes

### Takeaway
The official source is the *Table de composition des aliments tunisiens* (2007), listed by FAO/INFOODS as freely accessible. Whether it includes cooked composite dishes such as couscous or lablabi, and whether it has a sodium column, could not be checked because the FAO page was blocked. For images, the only Tunisian-specific set found is a small, unlicensed-looking Roboflow detection project with 17 classes. A Moroccan dataset with 70 classes and 8,300 images exists.

### Cited Findings
- **Table de composition des aliments tunisiens (2007).**
  - Authors: El Ati J., Béji C., Farhat A., Haddad S., Cherif S., Trabelsi T., Danguir J., Gaigi S., with French co-authors including Delpeuch and Landais.
  - Listed in the FAO food composition database as Tunisia 2007 with free access.

  [FAO INFOODS listing](https://www.fao.org/food-composition/tables-and-databases/detail/table-de-composition-des-aliments-tunisiens/en); [IRD record](https://www.documentation.ird.fr/hor/fdi:010041597/bib); [IRD PDF](https://horizon.documentation.ird.fr/exl-doc/pleins_textes/divers20-05/010041597.pdf)
- INNTA (Institut National de Nutrition et de Technologie Alimentaire) is not named in the search results as publisher. Its link to the table is likely, given the authors (J. El Ati is associated with INNTA), but **[UNVERIFIED]**.
- Licence and reuse terms beyond "free access" were not found. **[GAP]**
- A World Bank microdata catalogue lists Tunisian dishes with per-100 g variables, for example several chakchouka variants (with potato and olive oil, and others), assida and cheptia. Its link to the 2007 table is unconfirmed. [World Bank microdata catalog 6399, V187](https://microdata.worldbank.org//catalog/6399/variable/V187)
- FAO/INFOODS West Africa table (2010), a possible supplement for staples. [FAO PDF](https://fao.org/fileadmin/templates/food_composition/documents/upload/W.Africa2010.pdf). FAO also publishes a Morocco-related document. [FAO y4705f](https://fao.org/docrep/pdf/010/y4705f/y4705f.pdf) **[contents not checked]**
- **Roboflow "detection tunisian food"** (user "pfa"): 17 classes including Couscous, Brik, Lablabi, Harissa, Kafteji and Chakchouka. It has no description, near-duplicate labels such as "Brik" and "brik", and is set up for detection with bounding boxes. Licence not confirmed. [Roboflow Universe](https://universe.roboflow.com/pfa-cpnnl/detection-tunisian-food)
- **Moroccan food dataset:** 70 categories, 8,300 images. [Mendeley Data b42f9bxz6g](https://data.mendeley.com/datasets/b42f9bxz6g/1) **[licence not checked; the identification as Moroccan comes from a search summary]**
- **Middle Eastern foods model**, 23 classes. Tunisian coverage unclear. [arXiv 2204.09432](https://ar5iv.labs.arxiv.org/html/2204.09432)

### Inferences
- For the demo, the team can hand-build a 10 to 15 dish lookup table: couscous with lamb, bread or khobz tabouna, brik, lablabi, ojja, mloukhia, chorba frik, salade mechouia, kafteji, makrouna. Each entry needs carbs, sodium and kcal per standard portion, sourced from the 2007 table where available and otherwise from standard recipes. Each value should carry a "source" field.

### Gaps
- Coverage and sodium column of the 2007 table were not verified, the table was not opened, and no machine-readable version was found.
- No Hugging Face or GitHub Maghreb food image dataset with a clear licence was found.

## 5. Recommended architecture, and where an LLM/VLM fits safely

### Takeaway
Recognise the dish (VLM or classifier, top-3 with confidence), let the patient confirm the dish and portion (less / normal / more), then compute carbs, sodium and kcal deterministically from a curated Tunisian composition table. Never let the VLM generate the numbers. This matches the literature: identification is the solvable part, portion and gram scale do not transfer, and sodium is invisible.

### Cited Findings (supporting evidence)
- Gram scale does not transfer across datasets, so calibrate in the deployment setting. [arXiv 2610.29025](https://arxiv.org/pdf/2610.29025)
- Metadata and context cut VLM error substantially (to about 15 to 20%), which supports adding a patient confirmation step. [arXiv 2507.07048](https://arxiv.org/html/2507.07048v2); [ODU](https://digitalcommons.odu.edu/computerscience_fac_pubs/417)
- Chatbot estimates vary between photos of the same meal. [JMIR 2026 e117100](https://www.jmir.org/2026/1/e117100)
- The sodium pilot also used recognise-then-lookup. [JMIR Form Res 2024](https://formative.jmir.org/2024/1/e48690)
- A knowledge-grounded, decomposition-based approach is an active 2026 research direction. [Open-KNEAD arXiv 2607.12911](https://arxiv.org/pdf/2607.12911) **[title only]**

### Inferences (recommendation)

**2-day demo**
- Keep it deterministic and honest.
- Step 1: send the photo to an open VLM (Qwen2.5-VL-7B-Instruct, Apache 2.0 per its card), self-hosted or through a hosted endpoint. Use a constrained prompt that returns JSON `{dish_id from a fixed list of ~12 Tunisian dishes, top3, confidence, visible_components}`.
- If time or GPU is short, a fallback is acceptable: a hard-coded dish picker, or the existing simulated example, labelled "demo".
- Step 2: look up a local JSON table of carbs (g), sodium (mg) and kcal per standard portion, cited to the 2007 Tunisian table or a recipe.
- Step 3: the patient confirms the dish and taps less / normal / more, with multipliers of about 0.7 / 1.0 / 1.3. Show carbs first, then sodium, then calories, with a "±" range and the label "estimate — not for insulin dosing".
- Step 4: ask one sodium modifier question (added harissa or salt, olives, bread count).

**Pilot**
- Collect around 1,000+ consented Tunisian meal photos with weighed portions. Fine-tune a lightweight classifier (for example a DINOv2 or EfficientNet head) or a LoRA on the VLM, for dish ID.
- Build a dietitian-validated recipe table, ideally with INNTA. Add mixed-plate segmentation (FoodSAM, Apache 2.0 per README, so check its dependencies) only if multi-dish plates matter.
- Measure in-setting carb MAE against weighed food, and compare it with patient self-estimates, following the Baumgartner design.
- Keep the VLM out of numeric generation. Log confidence, and route low-confidence results to manual selection.
- Regulatory note: if carb output feeds insulin decisions, the feature may count as a medical device (SaMD). This is a general inference, not researched here.

**Expected accuracy to quote**
- The realistic target is "about the level of the best commercial app (SNAQ, about 13 g / 44% MAE) once the dish is correctly identified and the portion confirmed".
- Untuned VLMs give carb MAPE of about 40 to 57% on Western datasets and can be off by more than 40 g on single meals. Accuracy on Tunisian dishes is unmeasured.

### Gaps
- No published accuracy for any pipeline on Tunisian dishes. The pilot must measure it.
- Hosting costs and latency of Qwen2.5-VL-7B on a hackathon budget were not researched.
