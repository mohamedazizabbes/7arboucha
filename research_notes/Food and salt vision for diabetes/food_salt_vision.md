# Food and salt vision for a diabetic + hypertensive patient in Tunisia (Harboucha)

Research date: 2026-12-03. Scope builds on the earlier meal-vision plan (Qwen2.5-VL-7B picks one of about 12 Tunisian dishes, patient confirms dish and portion, nutrients from the Tunisian food composition table (El Ati 2007), salt cannot be seen, SNAQ carb error about 13 g).
Note for the writer: the earlier file `research_notes/Tunisian voice care app research/meal_vision.md` was **not found on disk** (searched the whole `Claude Code` folder). These notes use the summary in the brief as the baseline and do not repeat it.
Safety frame used throughout: the meal log never doses insulin. Nothing below supports dosing from a photo.

## 1. Sodium/salt from images: published methods, measured error, and what apps do

### Takeaway
Only one published study tries to estimate sodium from meal photos (Korea, 2024, 25 analysed patients), and its own authors call it "still inaccurate" (bias about -1.1 g sodium/day against 24-h urine). Apps that track salt work through barcode or label scanning, food databases and logging, not by seeing salt. For home-cooked Tunisian food, the only defensible approach is dish recognition plus a recipe or composition table, plus a question about added salt and harissa.

### Cited Findings
- Ryu et al., JMIR Formative Research 2024 (Seoul National University Bundang Hospital). The pipeline was YOLOv4 to find food, ResNet-101 to classify food and estimate quantity, and RGB-to-31-band "hyperspectral" reconstruction with random-forest regression for sodium. Patients' trays were photographed before and after meals. Of 54 enrolled, 25 were analysed. — [PMC10907947](https://pmc.ncbi.nlm.nih.gov/articles/PMC10907947/)
  - Median AI sodium was 2022.7 mg/day against median 24-h urine sodium of 2783.0 mg (P=.02). The Bland-Altman bias was -1106.4 mg. Adjusted R² was 0.739, but only with a diuretic interaction term. No r value or sodium-specific accuracy metric is reported. — [PMC10907947](https://pmc.ncbi.nlm.nih.gov/articles/PMC10907947/)
  - Food detection reached 95% test mAP and quantity estimation 95.5% validation F1. The models had to be trained on a local dataset because models pretrained on other countries' food could not be used. The authors conclude "this method is still inaccurate". It also ignored cooking losses, and the reference nutrient values came from the hospital kitchen. — [PMC10907947](https://pmc.ncbi.nlm.nih.gov/articles/PMC10907947/); [JMIR record](https://formative.jmir.org/2024/1/e48690)
  - The authors state that most image work targets carbs, protein and fat, and studies on salt are scarce. — [JMIR Form Res 2024](https://formative.jmir.org/2024/1/e48690/PDF)
- Short behavioural salt questionnaires exist as an alternative to photos. The 5-item MINISAL-SIIA salt-behaviour questionnaire was validated against 24-h urinary sodium in hypertensive patients, with 95% specificity for "high urinary sodium" at a score of 10 (D'Elia et al., Eur J Clin Nutr; older source, about 2018–2019). — [Nature EJCN PDF](https://www.nature.com/articles/s41430-018-0204-0.pdf)
- An older South African 42-item tool (Charlton 2008) underestimated sodium, mainly because of salt added at the table. This illustrates why "added salt?" must be asked directly. — [Public Health Nutrition](https://www.cambridge.org/core/journals/public-health-nutrition/article/development-and-validation-of-a-short-questionnaire-to-assess-sodiumintake/D0A9F4010843348C760435EF7C87B6DE)
- Consumer sodium apps (App Store listings, not peer-reviewed) mostly use barcode and label scanning plus a daily sodium "budget" ring. Some now advertise an "AI camera scan". My DASH Diet users report unreliable barcode scanning. — [Sodium Tracker: Salt & BP Log](https://apps.apple.com/us/app/id6714483738); [My DASH Diet](https://apps.apple.com/us/app/id1032110739)
- A peer-reviewed content analysis of DASH apps (UK stores, Nov 2022) exists. I did not retrieve its findings. — [PMC10421018](https://pmc.ncbi.nlm.nih.gov/articles/PMC10421018)
- The gold standard for salt intake is repeated 24-h urinary sodium. — [Cambridge PHN](https://www.cambridge.org/core/journals/public-health-nutrition/article/development-and-validation-of-a-short-questionnaire-to-assess-sodiumintake/D0A9F4010843348C760435EF7C87B6DE)

### Inferences
- Claiming "salt from a photo" would be unsupported. The honest framing is "estimated salt for a typical recipe of this dish", adjusted by the patient's answers (extra salt, harissa, bread, olives, cheese, canned or packaged food).
- The Korean study's error (about 1.1 g sodium, or about 2.8 g salt/day bias, in a controlled hospital setting) is a ceiling on what to expect. Home-cooked food with variable salting will be worse.
- For packaged foods (canned tomato paste, cheese, harissa jars), barcode lookup via Open Food Facts is the realistic route in a pilot. Tunisian product coverage is unverified (see Gaps).

### Gaps
- No study found that validates a dish-recognition + recipe-table sodium estimate against urine or weighed salt for any Maghrebi cuisine.
- No independent accuracy test of the "AI camera scan" sodium features in consumer apps.
- I could not verify Open Food Facts coverage of Tunisian packaged foods. One Tunisian harissa entry exists, but the snippet showed no sodium value. — [OFF harissa Le Phare du Cap Bon](https://world.openfoodfacts.org/product/6194049100013/harissa-paste-le-phare-du-cap-bon)

## 2. Open pipeline: components, licences, sizes, accuracy

### Takeaway
For the demo, use one Apache-2.0 VLM (Qwen2.5-VL-7B or Qwen3-VL-8B) to pick from a closed list of dishes, with no detector or segmenter. Portion should come from the patient's choice (small / usual / large, shown with photos of a standard Tunisian plate or bowl). For the pilot, add SAM 2 or FoodSAM (Apache-2.0) only if per-item masks are needed. Avoid Ultralytics YOLO unless the project is AGPL-compatible, and avoid Qwen2.5-VL-3B (research licence). Even the best systems have 20–40% carb errors, so portion confirmation matters more than the model.

### Cited Findings
**VLMs**
- Qwen2.5-VL-7B-Instruct: Apache-2.0 per the official model card. — [HF model card](https://huggingface.co/Qwen/Qwen2.5-VL-7B-Instruct/blob/main/README.md?code=true)
- Qwen2.5-VL-3B-Instruct: Qwen Research License (non-commercial), even though some mirrors list Apache-2.0. Treat the official licence as controlling. — [HF LICENSE](https://huggingface.co/Qwen/Qwen2.5-VL-3B-Instruct/blob/main/LICENSE); [HF discussion](https://huggingface.co/Qwen/Qwen2.5-VL-3B-Instruct/discussions/12)
- Qwen3-VL-8B-Instruct (released Oct 2025): Apache-2.0. The 2B variant is also Apache-2.0 (Qualcomm AI Hub lists it for mobile and IoT). — [HF model card](https://huggingface.co/Qwen/Qwen3-VL-8B-Instruct/blob/e766c28504dddf1cea2e8d0ab62072b98f19a5cf/README.md); [Qualcomm AI Hub](https://aihub.qualcomm.com/mobile/models/qwen3_vl_2b_instruct)
- Community food fine-tunes exist (Food-R1 on the qwen3_vl architecture, Apache-2.0 tag; a Qwen3.5-2B nutrition MLX fine-tune). No benchmarks were found, and they are not validated. — [Food-R1](https://huggingface.co/zy12123/Food-R1); [Qwen3.5_2B_MLX_Nutrition](https://huggingface.co/alexsofonea/Qwen3.5_2B_MLX_Nutrition)
- Gemma 3 is under the custom Gemma Terms of Use (prohibited-use policy that must be passed downstream; Google may restrict usage), not OSI open source. Terms last modified 1 Apr 2026, and Gemma 4 has its own licence. — [Gemma Terms](https://ai.google.dev/gemma/terms?authuser=0)
- Benchmark (Romero-Tapiador et al., arXiv Apr 2025, FoodNExTDB, 9,263 expert-labelled Spanish/Mediterranean images): closed models beat open ones at every level. Gemini scored 85.8 at category level, 74.7 with subcategory and 50.0 with cooking style (expert-weighted recall). The best open model was Moondream-2B with 76.9 / 63.3 / 23.9. Single-item images exceed 90%, but multi-item plates drop sharply. Open models needed GPT-4o to fix their output format. Qwen was not tested. — [arXiv 2504.06925](https://arxiv.org/html/2504.06925v1)
- Mu, Sun & He (ACM BCB '25): 7 large multimodal models on Nutrition5k plus a phone dataset. For Gemini 2.5 Flash, carb MAPE fell from 56.6% to 39.5% when a predicted-weight step was added (78 cases). — [ODU Digital Commons](https://digitalcommons.odu.edu/computerscience_fac_pubs/417)
- Fridolfsson et al. 2025: ChatGPT and Claude had about 36–37% MAPE for weight and about 36% for energy. Gemini had 64–110% MAPE. — [PMC12513282](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12513282/)
- A 2026 VLM study on Nutrition5k found that models identify main components well but struggle to quantify nutrients, especially for composite or ambiguous dishes. — [Wang et al. 2026 PDF](https://ldu-iiplab.github.io/zh/publication/wang-2026101405/wang-2026101405.pdf)
- A JMIR 2026 news item reports a Scientific Reports study of 40 VLMs on meal photos where accuracy varied by model, portion and macronutrient. I could not access the primary paper. — [JMIR 2026 e117100](https://www.jmir.org/2026/1/e117100)
- 2026 study (Diabetes Obes Metab, text-based carb counting): clinicians' median was 30.32 g against ChatGPT 30.75 g, Gemini 30.40 g, DeepSeek 29.75 g and Claude 29.25 g. These are medians and say nothing about per-meal error. — [PubMed 41969183](https://pubmed.ncbi.nlm.nih.gov/41969183/)

**Segmentation / detection**
- FoodSAM (SAM + semantic segmenter + detector, built on FoodSeg103/mmseg): Apache-2.0 code, top on FoodSeg103 (with extra data). Known failures include missing food parts and segmenting plates or tables. It is 2023, so older. — [GitHub jamesjg/FoodSAM](https://github.com/jamesjg/FoodSAM); [arXiv 2308.05938](https://arxiv.org/abs/2308.05938); [limitations, arXiv 2509.19028](https://arxiv.org/html/2509.19028v2)
- Ultralytics YOLO: AGPL-3.0 by default, and this applies to the models you train as well. Closed-source use needs an Enterprise licence. Source is the vendor's own site. — [Ultralytics licensing](https://www.ultralytics.com/license); [blog](https://www.ultralytics.com/blog/is-yolo-free-for-commercial-use)

**Portion / volume**
- Nutrition5k (Google, CVPR 2021, older): 5,000 cafeteria dishes with RGB-D, video and component weights. Errors are reported as MAE and as a percentage of the mean. — [arXiv 2103.03375](https://arxiv.org/pdf/2103.03375)
- DPF-Nutrition (monocular, predicted depth) on Nutrition5k: PMAE of 14.7% calories, 10.6% mass and 20.7% carbohydrate, mean 17.8%. — [PMC10706621](https://pmc.ncbi.nlm.nih.gov/articles/PMC10706621/)
- Nutrition5k has been criticised for its standardised cafeteria settings. DiningBench (ACL 2026) proposes multi-view evaluation. — [ACL 2026](https://aclanthology.org/2026.acl-long.1630.pdf)
- SNAQ (Baumgartner et al. 2024): carb MAE 13.1 ± 11.3 g (44.3%) in 53 adults with T1D. It was not significantly better than patients' own estimates. Volume estimation needed iPhone X/11/12 depth hardware. — [PubMed 39058316](https://pubmed.ncbi.nlm.nih.gov/39058316/); [BORIS PDF](https://boris.unibe.ch/199287/1/baumgartner-et-al-2024-carbohydrate-estimation-accuracy-of-two-commercially-available-smartphone-applications-vs.pdf)
- SNAQ preclinical depth volume (2020, older): carb MAE 5.5 g (14.8%) in controlled conditions. — [JMIR mHealth 2020](https://mhealth.jmir.org/2020/3/e15294)

### Inferences
- A closed-list classification task (12 dishes) is much easier than open recognition. A 7–8B Apache VLM should do well on clear single-dish photos, but this must be measured on our own images (see Q5).
- Hardware: a 7–8B VLM in 4-bit quantisation typically needs a GPU with about 8 GB or more, or a fast laptop CPU with long latency. Qwen3-VL-2B is the fallback for a weak laptop. These are general estimates, not verified here.
- Portion is the dominant error for carbs. Depth-based volume adds hardware dependence (SNAQ) for limited gain over patient-confirmed portion photos. Skip depth for the demo.
- Florence-2 (Microsoft) is commonly listed as MIT and could serve as a small captioning or detection model. I did not verify this in this session, so check the model card.

### Gaps
- No published benchmark of Qwen2.5-VL or Qwen3-VL on food recognition or nutrient estimation was found.
- SAM 2 licence (believed Apache-2.0 for code and checkpoints) and Florence-2 licence (believed MIT) were not verified in this session.
- ISIA Food-500 and Food-101 fine-tune licences were not checked. Food-101 images come from foodspotting.com and have restricted terms (background knowledge, unverified).

## 3. Datasets with North African / Tunisian / Arabic dishes

### Takeaway
No public Tunisian food image dataset with nutrients was found. MENA-150 (2024, 150 Middle East and North Africa dishes, about 53k images, on Zenodo) is the closest, but I could not confirm its class list or licence. Other Arabic sets (MEFood, GCC-30, a Saudi set) are Gulf or Levant focused and have no nutrients. The demo needs a small self-collected Tunisian photo set.

### Cited Findings
- MENA-150: traditional dishes from the Middle East and North Africa, 150 fine-grained categories, more than 53,000 images (45,604 train, 7,500 human-verified test). It is web-collected. Zenodo DOI 10.5281/zenodo.10646736. It is used as a benchmark in AutoCleanDeepFood (Visual Computer 2024). — [DataCite](https://commons.datacite.org/doi.org/10.5281/zenodo.10646736); [Springer s00371-024-03560-7](https://link.springer.com/10.1007/s00371-024-03560-7)
- MEFood (IEEE Access 2023): a large benchmark of everyday Middle East foods. North African coverage was not confirmed. — [HBKU](https://elmi.hbku.edu.qa/en/publications/mefood-a-large-scale-representative-benchmark-of-quotidian-foods-/)
- Older Middle Eastern work: a 27-class set crawled from Google and Instagram, and GCC-30 (30 Gulf dishes). — [ar5iv 2204.09432](https://ar5iv.labs.arxiv.org/html/2204.09432)
- A Saudi traditional food dataset (13 classes, 3,000 images, on Hugging Face) appears in a 2026 preprint. I could not open it (403). — [Preprints 202610.2117](https://www.preprints.org/manuscript/202610.2117)
- FoodNExTDB (Spanish/Mediterranean) and Nutrition5k (US cafeteria) carry nutrient or ingredient labels but no Maghrebi dishes. — [arXiv 2504.06925](https://arxiv.org/html/2504.06925v1); [Nutrition5k](https://arxiv.org/pdf/2103.03375)

### Inferences
- MENA-150 likely includes couscous, shakshuka/ojja, tajine and brik, which would be useful for a pilot fine-tune or test set. Check its class list and licence before use.
- Nutrients must come from the Tunisian composition table, not from any image dataset.

### Gaps
- MENA-150 licence, hosting terms and exact Tunisian classes were not verified.
- No dataset found for lablabi, mloukhia, kafteji, chorba frik, or tabouna/mlawi bread.

## 4. Tunisian sodium data

### Takeaway
Tunisian adults (Bizerte, 2015) eat about 8.1 g salt/day, and 87% exceed the WHO 5 g limit. Bread is the largest single source (about 33–42% of sodium) and added salt about 35%. A bread salt reduction pilot cut bread salt about 35% (1.7 to 1.1 g/100 g) without consumers noticing. No dish-level sodium values for couscous, lablabi, brik and so on were found in open sources. These must come from the El Ati 2007 table or recipe calculation.

### Cited Findings
- Doggui, El Ati et al., Food Sci Nutr 2021 (INNTA; survey Jan 2015, Bizerte, n=194 with valid 24-h urine): mean urinary sodium 138.3 mmol/d, salt 8.1 ± 2.7 g/d (men 8.8, women 7.5), and 87.1% exceed 5 g/d. Sources: white bread 42.0% of sodium, added salt 35.5%, wholemeal bread 6.1%. The Discussion says 32.7% for bread, an internal inconsistency. The authors flag that salt reduction may interact with universal salt iodisation. — [PMC8020952](https://pmc.ncbi.nlm.nih.gov/articles/PMC8020952)
- Bread salt pilot (Bizerte, Feb 2015 to Jan 2018, part of a national plan, INNTA authors): mean bread salt went from 1.7 ± 0.2 to 1.1 ± 0.1 g/100 g, about a 35% cut, and 79% of tasters rated the 30%-reduced bread as normal. — [PMC7915252](https://pmc.ncbi.nlm.nih.gov/articles/PMC7915252/)
- WHO EMRO bread survey (EMHJ 2018, older): Tunisian bread had the highest salt of 8 countries at 12.41 g/kg, supplying an estimated 3.7 g salt/day (33.5%). — [EMHJ 2018](https://www.emro.who.int/emhj-volume-24-2018/volume-24-issue-1/assessment-of-salt-concentration-in-bread-commonly-consumed-in-the-eastern-mediterranean-region.html)
- WHO EMRO describes Tunisia's strategy as focused on reducing sodium in bread. — [EMRO salt page](https://www.emro.who.int/nutrition/resources/saltsodium.html); [EMHJ 2018 strategies](https://www.emro.who.int/emhj-volume-24-2018/volume-24-issue-12/salt-intake-reduction-strategies-in-the-eastern-mediterranean-region.html)
- WHO targets are under 2,000 mg sodium/day (under 5 g salt), with 1 g salt = 400 mg sodium. The global mean in 2021 was 4,278 mg sodium (about 11 g salt). WHO suggests potassium-containing salt substitutes. — [WHO fact sheet](https://www.who.int/news-room/fact-sheets/detail/salt-reduction)
- Conversion: urinary sodium mmol/24 h ÷ 17.1 = g salt/day. — [WASSH toolkit](https://www.worldactiononsalt.com/media/action-on-salt/resources/wassh-salt-toolkit-emr/WASSH-Salt-Reduction-Toolkit-Measuring-Population-Salt-Intake.pdf)
- Harissa (generic, non-Tunisian source): about 10% of the daily sodium value per tablespoon. — [Nutrition Advance](https://www.nutritionadvance.com/harissa-paste)

### Inferences
- Using the pilot's 1.1–1.7 g salt/100 g, a quarter baguette or a piece of tabouna (about 100 g, assumed) gives about 1.1–1.7 g salt. That is a large share of a 5 g day from bread alone, so the app should ask "how much bread?" with every meal.
- Because added salt is about 35% of intake, the "added salt / harissa / olives / cheese?" question carries as much information as the photo.
- Caution (background, not verified here): potassium salt substitutes can be unsafe with kidney disease or some blood-pressure drugs (ACE inhibitors, ARBs, spironolactone). These are common in diabetic hypertensive patients, so the app should not recommend substitutes without the doctor.

### Gaps
- No 2022–2026 national Tunisian salt survey or Ministry of Health salt strategy update was found. The most recent data is 2015 Bizerte (urban, one city).
- No open sodium values per serving were found for couscous, lablabi, brik, mloukhia, ojja, chorba or harissa (Tunisian). The El Ati 2007 table may have some ingredients. I could not access it to confirm which dishes have sodium entries.
- Whether the bread reduction was scaled nationally after 2018 is unknown.

## 5. Honest accuracy claims and how to evaluate the demo

### Takeaway
Claim only what you measure on your own small test set: dish top-1 and top-3 accuracy on about 10 photos per dish, and an end-to-end carb error after patient confirmation compared with weighed recipes. Literature anchors are about 13 g (about 44%) carb MAE for the best commercial app (SNAQ), 20–40% MAPE for VLMs and depth models, and no validated photo-based salt estimate.

### Cited Findings
- SNAQ carb MAE was 13.1 g (44%) and was not significantly better than patients. — [PubMed 39058316](https://pubmed.ncbi.nlm.nih.gov/39058316/)
- LMM carb MAPE was 39.5–56.6% (Gemini 2.5 Flash). — [ODU](https://digitalcommons.odu.edu/computerscience_fac_pubs/417)
- Best monocular depth carb PMAE was 20.7% on Nutrition5k (lab cafeteria). — [PMC10706621](https://pmc.ncbi.nlm.nih.gov/articles/PMC10706621/)
- VLM accuracy drops sharply on multi-item plates and cooking style. — [arXiv 2504.06925](https://arxiv.org/html/2504.06925v1)
- The only photo-to-sodium study showed a bias of -1.1 g sodium/day, and its authors judge it inaccurate. — [PMC10907947](https://pmc.ncbi.nlm.nih.gov/articles/PMC10907947/)
- Metrics used in the field: MAE in units and as a percentage of the mean (Nutrition5k), MAPE, and Bland-Altman bias with limits of agreement (Ryu 2024). — [Nutrition5k](https://arxiv.org/pdf/2103.03375); [PMC10907947](https://pmc.ncbi.nlm.nih.gov/articles/PMC10907947/)

### Inferences (proposed evaluation protocol)
- Demo test set: 12 dishes × 8–10 own photos (different plates, lighting, partly eaten) plus 10 "not on list" photos (pizza, salad, fruit).
- Report: top-1 and top-3 accuracy; "other / not sure" recall on non-list photos (the model must say "not sure" rather than guess); confusion pairs (for example ojja vs shakshuka-style dishes, mloukhia vs dark stews).
- Carbs: for 10–20 plates, weigh the portion and compute reference carbs from the El Ati table recipe. Report MAE in grams and % for "AI only" and for "after patient confirms portion". Expect the confirmed version to be better.
- Salt: do not report a salt accuracy number. Report only that the estimate is "recipe-typical" and show the range (low-salt vs typical vs salty recipe).
- Safe wording: "estimate for food logging and discussion with your care team; not for insulin dosing".

### Gaps
- No Tunisian-cuisine benchmark exists to compare against.

## 6. Recommendation: demo vs pilot, and on-screen display

### Takeaway
Demo: photo, then the VLM suggests the top 3 of 12 dishes, then Fatma confirms the dish and taps a portion picture, then carbs are shown first (grams plus "bread units") with a range, then a salt traffic light from the recipe table plus a one-tap "added salt / harissa / bread?" question. Pilot: adds a server-hosted Qwen3-VL-8B, a MENA-150-informed test set, barcode lookup for packaged foods, the 5-item salt questionnaire weekly, clinician review, and a validation study against weighed meals and, if possible, 24-h urine.

### Cited Findings
- Carb estimation remains error-prone (13 g MAE), so show ranges and never dose. — [PubMed 39058316](https://pubmed.ncbi.nlm.nih.gov/39058316/)
- Added salt is about 35% and bread 33–42% of Tunisian sodium, so ask about both. — [PMC8020952](https://pmc.ncbi.nlm.nih.gov/articles/PMC8020952)
- WHO daily limit is 5 g salt (2 g sodium), which suits a traffic-light threshold per meal (for example under a third of the day = green). — [WHO](https://www.who.int/news-room/fact-sheets/detail/salt-reduction)
- A validated 5-item salt behaviour score exists for hypertensive patients. — [EJCN](https://www.nature.com/articles/s41430-018-0204-0.pdf)
- Licence constraints: Qwen2.5-VL-7B and Qwen3-VL-8B/2B are Apache-2.0. Qwen2.5-VL-3B is research-only. Ultralytics is AGPL. Gemma has custom terms. FoodSAM is Apache-2.0. — sources in Q2.

### Inferences
- Display for Fatma (on insulin + prednisone): carbs first, as a range ("about 60–80 g carbs, about 4–5 bread-portions"), with a note that prednisone raises afternoon glucose and to follow her care plan. That is not a dose.
- Salt: a 3-colour badge (green under about 1.5 g salt, amber 1.5–2.5 g, red over 2.5 g per meal; thresholds are a design proposal derived from WHO's 5 g/day, not a clinical standard). Show the main contributors ("bread 1.2 g, harissa ~0.5 g") and one tip in Tunisian Arabic.
- Always show the "Not sure / other dish" path, and log uncertainty.

### Gaps
- Per-meal salt thresholds for a diabetic hypertensive patient are not standardised. They need clinician sign-off.
