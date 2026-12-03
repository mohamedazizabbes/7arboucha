# Food and salt vision for diabetes: what Harboucha can honestly do

*Hack'N'Heal 2026. Prepared 3 Dec 2026. Full notes: `research_notes/Food and salt vision for diabetes/food_salt_vision.md`.*

## The short answer

A phone photo can tell us **which dish** Fatma is eating, and, after she confirms the portion, give a **rough carbohydrate estimate**. A photo **cannot** tell us how much salt is in it. Salt must come from the typical recipe for that dish plus two quick questions: "Did you add salt or harissa?" and "How much bread?". The meal log is for awareness and talks with her care team. It never suggests an insulin dose.

## What the evidence says

**Salt from photos is not solved.** The only study we found that estimates sodium from meal photos was run in a Korean hospital (2024). Only 25 patients had complete data. It underestimated sodium by about 1.1 g a day compared with 24-hour urine, and the authors called it "still inaccurate" ([Ryu et al., JMIR Form Res 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10907947/)). Salt-tracking apps rely on barcodes, labels and food databases ([example](https://apps.apple.com/us/app/id6714483738)). A validated 5-question salt-habit questionnaire exists for hypertensive patients ([D'Elia, EJCN, older](https://www.nature.com/articles/s41430-018-0204-0.pdf)).

**Carbs from photos are rough.** The best-studied commercial app, SNAQ, missed by about 13 g of carbs (44%) per meal on average. It was not clearly better than patients' own estimates ([Baumgartner 2024](https://pubmed.ncbi.nlm.nih.gov/39058316/)). General AI vision models miss carbs by about 40–57% ([Mu et al., BCB '25](https://digitalcommons.odu.edu/computerscience_fac_pubs/417)). Open models trail closed ones, and all of them get worse on mixed plates ([Romero-Tapiador 2025](https://arxiv.org/html/2504.06925v1)). Portion size causes most of the error, so the patient confirming the portion matters more than the model.

**Tunisian salt is high, and bread and the salt shaker are the main sources.** Adults in Bizerte eat about 8.1 g of salt a day, and 87% are over the WHO limit of 5 g. Bread supplies about a third to two-fifths of sodium, and salt added in cooking or at the table about 35% ([Doggui, El Ati et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8020952)). Tunisian bread had the highest salt of eight countries in the region ([WHO EMRO 2018](https://www.emro.who.int/emhj-volume-24-2018/volume-24-issue-1/assessment-of-salt-concentration-in-bread-commonly-consumed-in-the-eastern-mediterranean-region.html)). A pilot cut bread salt by about 35% (1.7 to 1.1 g/100 g) without customers noticing ([INNTA pilot](https://pmc.ncbi.nlm.nih.gov/articles/PMC7915252/)). WHO's limit is under 5 g of salt (2 g sodium) a day ([WHO](https://www.who.int/news-room/fact-sheets/detail/salt-reduction)). We found **no published sodium values per serving** for couscous, lablabi, brik, mloukhia, ojja or chorba. These must be calculated from recipes using the Tunisian food composition table.

**No Tunisian image dataset exists.** The closest is MENA-150: 150 Middle Eastern and North African dishes and about 53,000 web images. Its licence and dish list are still to be checked ([DataCite](https://commons.datacite.org/doi.org/10.5281/zenodo.10646736)). No food image dataset we found includes nutrients for Maghrebi dishes.

## Open models we can use (licence checked)

| Component | Use | Licence | Note |
|---|---|---|---|
| Qwen2.5-VL-7B / Qwen3-VL-8B | Pick a dish from a list | Apache-2.0 ([7B](https://huggingface.co/Qwen/Qwen2.5-VL-7B-Instruct/blob/main/README.md?code=true), [Qwen3-VL-8B](https://huggingface.co/Qwen/Qwen3-VL-8B-Instruct/blob/e766c28504dddf1cea2e8d0ab62072b98f19a5cf/README.md)) | Main choice |
| Qwen3-VL-2B | Fallback for a weak laptop or phone | Apache-2.0 ([Qualcomm](https://aihub.qualcomm.com/mobile/models/qwen3_vl_2b_instruct)) | Less accurate |
| Qwen2.5-VL-3B | Avoid | Research-only ([licence](https://huggingface.co/Qwen/Qwen2.5-VL-3B-Instruct/blob/main/LICENSE)) | Not for a pilot |
| FoodSAM / SAM 2 | Per-food masks (pilot only) | Apache-2.0 ([FoodSAM](https://github.com/jamesjg/FoodSAM)); SAM 2 believed Apache-2.0, not checked here | Can mask plates by mistake |
| Ultralytics YOLO | Avoid unless the project is AGPL | AGPL-3.0 ([Ultralytics](https://www.ultralytics.com/license)) | Licence also covers models you train |
| Gemma 3 | Possible, with care | Custom Gemma terms ([Google](https://ai.google.dev/gemma/terms?authuser=0)) | Not open source |
| Depth-based volume | Skip | n/a | About 21% carb error even in lab conditions ([DPF-Nutrition](https://pmc.ncbi.nlm.nih.gov/articles/PMC10706621/)) |

## Recommendation: demo vs pilot

| | **Demo (4 Dec 2026)** | **Pilot** |
|---|---|---|
| Recognition | Qwen2.5-VL-7B (or Qwen3-VL-8B) suggests top 3 of about 12 Tunisian dishes, plus "other / not sure" | Same model on a server. Test and possibly fine-tune on own photos and MENA-150 (if its licence allows) |
| Portion | Fatma taps small / usual / large on photos of a standard Tunisian plate or bowl | Same, plus a reference object (such as a standard plate) if testing shows it helps |
| Carbs | From the El Ati table recipe × portion, shown as a **range** | Same, checked against weighed meals |
| Salt | Recipe-typical salt plus "added salt / harissa?" and "how much bread?" taps, shown as a traffic light | Plus barcode lookup for packaged foods, a weekly 5-question salt-habit score, and 24-h urine checks in a sub-study |
| Safety | "For your log and your doctor, not for insulin dosing." Clinician reviews nothing in real time | Clinician-approved thresholds and messages; audit log |
| Claims | Only accuracy measured on our own test set | Validation study before any outcome claims |

## What Fatma sees after a photo

1. **"Couscous with lamb? ✓ / change"** (top 3 choices, plus "other").
2. **Portion:** three pictures to tap.
3. **Carbs first:** "About 70–90 g carbs (about 5 bread portions)". Then a gentle note: "Prednisone can raise your sugar in the afternoon. Follow your care plan."
4. **Salt light:** green, amber or red, with the main sources ("bread ~1.2 g, harissa ~0.5 g") and one tip in Tunisian Arabic. The thresholds (for example under 1.5 g, 1.5 to 2.5 g, over 2.5 g salt per meal, worked back from WHO's 5 g a day) are our design proposal and need the doctor's sign-off.
5. **One question:** "Did you add salt or harissa?" Yes or no changes the light.
6. We avoid suggesting salt substitutes, because potassium substitutes can be risky with kidney disease or common blood-pressure drugs. This is general clinical knowledge, not checked in this research, so the doctor should decide.

## How to test the demo honestly

Take 8 to 10 photos of each of the 12 dishes, in different plates and lighting, plus 10 photos of dishes that are not on the list. Report top-1 and top-3 accuracy, and how often the app says "not sure" on dishes outside the list. For 10 to 20 weighed plates, report carb error in grams with and without portion confirmation. **Do not report a salt accuracy figure**. Salt is a recipe-typical estimate, shown as such.

## Limits of this research

The earlier meal-vision note was not found on disk, so this report builds on the summary in the brief. The newest Tunisian salt survey we could find is from 2015 (Bizerte only). No 2024–2026 update on the national salt strategy was found. We did not verify the licences for SAM 2, Florence-2 or MENA-150.
