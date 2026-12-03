# Realistic 3D body model and injection-site precision for the injection-site map (as of Dec 2026)

Context: the doctor view shows a 3D heatmap over 6 zones (right/left belly, right/left thigh, back of right/left upper arm). The body is currently an SDF + marching-cubes blob. The pen cap is simulated: a Hall sensor reports cap on/off and time, not position. The patient taps a zone to record the site.

Research limits: several primary licence pages (makehumancommunity.org, smpl-x.is.tue.mpg.de, patents.justia.com, the PMC full text) could not be fetched from this environment. The licence wording below comes from search-engine extracts of those pages and is marked where I could not quote verbatim. Re-check every licence on the live page before shipping.

## 1. Which body model can the team legally ship and load in three.js?

### Takeaway
Use a MakeHuman / MPFB2-generated mesh (CC0 assets, glTF export from Blender) for a realistic adult or older female body, or the Quaternius "Universal Base Characters" pack (CC0, ships as glTF, about 13k triangles) for a ready-made, lighter option. Avoid SMPL/SMPL-X, which need a paid Meshcapade licence for commercial use. Mixamo is royalty-free but forbids redistributing the raw files. Z-Anatomy is CC BY-SA, so its share-alike terms add obligations.

### Cited Findings
**MakeHuman / MPFB2 (recommended for realism and age/sex control)**
- MakeHuman uses a split licence. Wikipedia summarises it as source code and database under GNU AGPL, with "Models exported from an official version ... released under an exception to this, CC0" — [Wikipedia: MakeHuman](https://en.wikipedia.com/wiki/Makehuman)
- In September 2020 the licence was "clarified and made more permissive". Assets (targets, proxies, base mesh) are now CC0 by default and treated as graphical assets rather than AGPL code — [MakeHuman FAQ: what changed in 2020](https://static.makehumancommunity.org/oldsite/faq/what_changed_regarding_the_license_in_2020.html) (seen via search extract; the page was not fetchable here)
- MPFB2 (the Blender plugin) code is GPL v3 or later, and its core assets are CC0 — [MakeHuman license page](https://static.makehumancommunity.org/about/license.html); [Blender Extensions: MPFB](https://extensions.blender.org/add-ons/mpfb/)
- Not every asset pack is CC0. Some packs (for example certain eye materials) are CC-BY — [MakeHuman asset packs](https://static.makehumancommunity.org/assets/assetpacks/index.html)
- A 2026 community statement says characters generated with MPFB2 and the CC0 base mesh can be treated as CC0. This is not an official ruling — [x3d-public mailing list, Mar 2026](https://web3d.org/pipermail/x3d-public_web3d.org/attachments/20260331/a3959f8e/attachment-0001.html)
- MPFB2 exports glTF (as well as Alembic and USD) and requires Blender 4.2 or newer — [CGChannel, Mar 2025](https://www.cgchannel.com/2025/03/check-out-open-source-blender-character-generation-plugin-mpfb-2)
- Export tips from a community guide: switch materials to PBR, enable "apply modifiers" in the glTF export, and expect white or grey output when the shader nodes are complex — [x3d-public, Mar 2024](https://www.web3d.org/pipermail/x3d-public_web3d.org/2024-March/020300.html)

**Quaternius Universal Base Characters (recommended for speed)**
- 6 characters in Superhero, Regular and Teen proportions, male and female, in .FBX and .glTF. Licence: "free-to-use ... personal, educational and commercial projects (CC0 License)". Average triangle count about 13k. Rigged and compatible with Quaternius' Universal Animation Library — [Quaternius](https://quaternius.com/packs/universalbasecharacters.html); [itch.io listing](https://quaternius.itch.io/universal-base-characters)
- Other CC0 human base meshes exist on OpenGameArt, for example a stylised rigged humanoid, and a low-poly base made from a MakeHuman mesh — [OpenGameArt YW base](https://opengameart.org/content/base-rigged-stylized-humanoid-character-yw); [OpenGameArt low poly base](https://opengameart.org/content/low-poly-base-character)

**SMPL / SMPL-X (avoid)**
- The MPI licence allows free use only for non-commercial scientific research, education or artistic projects. It prohibits use in commercial products or services and prohibits training networks for commercial use. Commercial use needs a sub-licence from Meshcapade, MPI's exclusive sub-licensor — [SMPL-X model license](https://smpl-x.is.tue.mpg.de/modellicense.html) (search extract only; could not fetch for verbatim quote); [Meshcapade body models](https://meshcapade.com/assets/body-models)
- Meshcapade lists commercial use at €2,000 per year for micro enterprises and €10,000 per year for SMEs. R&D licences (€600 and €3,000) "do not allow the commercialization of any products" — [Meshcapade avatar tech](https://meshcapade.com/assets/avatar-tech). A blog says pricing is negotiated privately, which conflicts with the published figures — [dev.to](https://dev.to/arkadiuss/a-3d-body-scan-for-nine-cents-without-smpl-4me1)
- UNVERIFIED: one developer blog claims Epic Games acquired Meshcapade in 2026. I found no corroborating source — [dev.to](https://dev.to/arkadiuss/a-3d-body-scan-for-nine-cents-without-smpl-4me1)

**Mixamo (usable, with redistribution caveat)**
- Official FAQ: characters and animations may be used "royalty free for personal, commercial, and non-profit projects". Credit is not required — [Adobe Mixamo FAQ](https://helpx.adobe.com/ca/creative-cloud/faq/mixamo-faq.html)
- Community answers (not official) say redistributing the raw Mixamo character or animation files is prohibited, as is training AI models on them. Embedding the files in a product is accepted — [Adobe Community Mixamo licensing FAQ](https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775). A GLB served publicly from a web app is downloadable, so the redistribution rule is a grey area (see Inferences).

**Anatomy datasets (Z-Anatomy, BodyParts3D)**
- Z-Anatomy: "All the code and content shared by 'Z-Anatomy' is under Creative Commons Attribution-ShareAlike 4.0 International License" — [Z-Anatomy GitHub](https://github.com/Z-Anatomy/Models-of-human-anatomy)
- BodyParts3D: the current DBCLS README asks for attribution under CC BY 4.0. Older listings say CC BY-SA 2.1 Japan — [BodyParts3D README](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html); [Wikipedia: Anatomography](https://en.wikipedia.com/wiki/Anatomography)
- Informal report that Z-Anatomy is no longer active — [3D Slicer forum](https://discourse.slicer.org/t/open-source-human-anatomy-atlas/17734?page=2)

### Inferences
- Best fit for "an older woman": MakeHuman/MPFB2. The age, weight and proportion sliders are the tool's core purpose. Export from Blender as GLB with Draco compression. A default MakeHuman body is about 13–14k vertices (from my own knowledge; unverified here), which is light enough for mobile WebGL.
- Quaternius is the fastest path to a CC0 glTF, but the bodies are stylised and young adult, with no older female.
- Anatomy datasets (Z-Anatomy, BodyParts3D) are skeleton and organ meshes. They are heavy, and their skin surface is not designed for this purpose. CC BY-SA also requires releasing derived models under the same licence.
- Sketchfab: every model carries its own licence (CC0, CC-BY, CC-BY-NC, and others). CC-BY-NC models cannot be used in a commercial app. A CC-BY model needs on-screen attribution.
- Mixamo: serving a GLB to the browser arguably counts as distributing the file. Prefer the CC0 options to avoid that question.

### Gaps
- Verbatim text of the current MakeHuman licence page and the SMPL-X licence page (both unreachable from this environment).
- I did not verify the licences of specific Sketchfab CC0 female body models or NIH 3D human models.
- MakeHuman vertex count and GLB size were not verified from a source.

## 2. What do the red points in the reference render mean, and how do zones map in three.js?

### Takeaway
The red dots in the reference are the mesh's own vertices drawn as a point cloud. They detect and measure nothing. Their density depends only on how the mesh was modelled. The app does not need them. If wanted, they are a purely visual style: `new THREE.Points(mesh.geometry, new THREE.PointsMaterial({size, color}))`.

### Cited Findings
- `Points` is "a class for displaying points or point clouds", built from a `BufferGeometry` and a material (default `PointsMaterial`): `new Points(geometry, material)` — [three.js docs: Points](https://threejs.org/docs/pages/Points.html)
- `Points.raycast` "computes intersection points between a casted ray and this point cloud". The hit threshold is set on the Raycaster (`raycaster.params.Points.threshold`) — [three.js docs: Points](https://threejs.org/docs/pages/Points.html) (the threshold detail comes from the Raycaster docs and my own knowledge, not fetched)

### Inferences
- Reusing the same geometry makes every vertex in the position attribute a point. The spacing is therefore whatever the modeller chose: dense on the face and hands, sparse on the torso. It carries no clinical meaning.
- Zone mapping options, in order of effort:
  1. **Per-vertex zone ID.** In Blender, paint vertex groups or vertex colours for the 6 zones. Export as a custom attribute or vertex colour. At runtime, read the zone of each face hit by a raycast and colour the vertices by injection count, interpolated per vertex. Resolution equals vertex spacing, roughly 1–3 cm on a 13k-vertex adult body (estimate).
  2. **UV mask texture.** Paint the zones into a texture and look up the hit UV with `raycaster.intersectObject(mesh)` (the result includes `uv`). Resolution is limited by the texture: at 1024 px across the body that is well below 1 cm. Heatmap via a DataTexture or a splat shader.
  3. **Separate zone meshes.** Six decal-like patches overlaid on the body. Simplest to raycast and colour.
- For a heatmap of recorded taps, store a 3D point or UV per injection and splat a Gaussian, for example 2 cm radius, into a texture or per-vertex weights.
- No machine-learning model is needed. Zone lookup is deterministic geometry: a raycast plus a lookup table. ML would only matter if site position were inferred from camera or IMU data (see section 3), and the app has no such sensor.

### Gaps
- I did not fetch the Raycaster docs or official three.js examples (for example `webgl_interactive_points`) for exact parameter names.

## 3. How precisely can an injection site actually be known?

### Takeaway
With a cap-only Hall sensor, the app knows when an injection happened, not where. Location comes only from the patient's tap. The honest precision is zone-level (6 zones), or at best a patient-estimated point in a zone, accurate to a few centimetres. No marketed smart pen or cap (InPen, Tempo) records body location. Location-recording devices exist only as research prototypes (ROTO Track: an LED-guided clip-on for abdominal positions) and patents (IMU-based pen tracking). Clinical guidance works at the level of zones, quadrants and the "at least 1 cm (a finger-width) from the previous site" rule, which a phone tap cannot reliably verify.

### Cited Findings
**Clinical guidance (the precision that matters clinically)**
- FIT/FITTER 2016: "Within injection zones, try to inject at least one centimeter (approximately the width of an adult finger) away from previous injection sites." Suggested scheme: divide the abdomen into quadrants (thighs and buttocks into halves), use one quadrant per week, and rotate in a consistent direction — [PMC6250627](https://pmc.ncbi.nlm.nih.gov/articles/PMC6250627); [Frid et al., Mayo Clin Proc 2016 (PubMed)](https://pubmed.ncbi.nlm.nih.gov/20933208/) (note: that PubMed ID points to the earlier 2010 recommendations); [DRWF summary, Dec 2016](https://www.drwf.org.uk/news-and-events/news/proper-technique-is-key-new-insulin-injection-recommendations-published/)
- NOTE: the task brief says "2.5 cm finger-width". The sourced figure is **1 cm** (approximately one adult finger-width). I found no FIT or ADA source for 2.5 cm.
- FITTER Forward 2025 (Klonoff DC et al., Mayo Clin Proc 2025;100(4):682-699, doi:10.1016/j.mayocp.2025.01.004), per secondary summaries: divide into quadrants and rotate the quadrant every 3–4 days, keep each injection at least 1 cm from previous sites, use 4 mm needles for everyone, and have providers review rotation annually and when lipodystrophy appears. I did not verify this against the full text. FITTER is industry-sponsored (BD/embecta) — [Close Concerns memo](https://cckb.closeconcerns.com/r/290770ef/pdf); [Epocrates](https://www.epocrates.com/online/article/updated-guidelines-aim-to-improve-insulin-injection-techniques); [diaTribe](https://diatribe.org/diabetes-medications/optimizing-insulin-injection-expert-recommendations-fitter)
- Poor rotation and needle reuse are the most common factors associated with lipohypertrophy (LH). Injecting into LH reduces and destabilises absorption. Moving to healthy tissue can cut insulin needs by more than 20% — [PMC6250627](https://pmc.ncbi.nlm.nih.gov/articles/PMC6250627)

**Commercial smart pens and caps (time and dose only, no location)**
- Medtronic InPen records the amount and time of each dose. Its materials describe dose tracking, active insulin, dose calculation and reminders, with no body-site logging — [Medtronic InPen HCP](https://www.medtronicdiabetes.com/healthcare-professionals/inpen); [InPen user guide](https://origin.medtronicdiabetes.com/sites/default/files/library/download-library/user-guides/InPen-user-guide.pdf) (my search found no site-tracking feature; absence not fully verified)
- Lilly Tempo Smart Button (FDA 510(k) K212217, cleared 16 Sep 2022) snaps onto a Tempo Pen. It records dose amount, date and time, separates prime shots from doses, and sends data over Bluetooth. No body-site detection is described — [FDA K212217](https://fda.innolitics.com/device/K212217); [Lilly Tempo](https://lillytempo.com/)
- ADA Consumer Guide says the Tempo Pen was discontinued by the manufacturer in 2026 (Smart Button status unverified) — [ADA Consumer Guide](https://consumerguide.diabetes.org/products/tempo-pen)
- Apps that log sites (for example "Drop: Injection Tracker") do so through a manual body map, the same approach as this app — [App Store: Drop](https://apps.apple.com/us/app/drop-injection-tracker/id6748859148)

**Research devices that guide or record location**
- ROTO Track: a clip-on for disposable pens that acts as an electronic log of abdominal injection sites. LEDs suggest the next site and a vibration motor signals when the device is in the right area. Proof-of-concept open-label crossover in 35 people with T1D: rotation score 40.2% at baseline, 49.9% at 1 week (P = .012), 52.2% at 12 weeks (P < .001). The authors call for larger studies. Published in J Diabetes Sci Technol 2021 — [PubMed 32830524](https://pubmed.ncbi.nlm.nih.gov/32830524/); [PMC8442188](https://pmc.ncbi.nlm.nih.gov/articles/PMC8442188); [NCT03407677](https://clinicaltrials.gov/study/NCT03407677); [medwireNews EASD 2020](https://diabetes.medicinematters.com/easd-2020/devices-and-technology/clip-on-device-guides-insulin-injection-site-rotation/18447712). How the device localises itself on the abdomen was not confirmed (full text not fetched).
- Patents (no commercial products found):
  - pen-mounted accelerometer and gyroscope to "track its location in three dimensional space" and recognise body zones, with rotation recommendations — [US 12667674 "Injection site determination systems..."](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12667674)
  - pen with a transducer at the tip to detect lipohypertrophy — [US20220105282A1](https://patents.google.com/patent/US20220105282A1/en) (attribution of this specific claim to this number is from the search summary; unverified)
- Mobile intervention trial on site rotation (mCPN) — [NCT03914183](https://clinicaltrials.gov/study/NCT03914183)
- I found no peer-reviewed 2024–2026 study of camera/AR or ML-based automatic injection-site localisation. A broader search might find some.

**Lipohypertrophy detection (where the real "precision" lives)**
- 2018 systematic review: 16 studies, 1,722 patients. LH prevalence 14.5–88% (median 56.6%). Ultrasound and palpation comparisons were inconsistent — [Deng et al., Diabetes Ther 2018](https://link.springer.com/content/pdf/10.1007/s13300-018-0472-7.pdf)
- Head-to-head: inspection and palpation found LH in 52.5% of patients (134 lesions). Ultrasound found 74.1% (216 lesions, including all palpated ones). 21.6% had subclinical LH visible only on ultrasound — [PMC8655520](https://pmc.ncbi.nlm.nih.gov/articles/PMC8655520) (attribution of these figures to this PMC ID is from the search summary)
- Meta-analysis of 45 studies: pooled LH prevalence 41.8% (95% CI 35.9–47.6%). Ultrasound is described as the gold standard but too costly for screening — [Endocrine 2021, s12020-021-02904-w](https://link.springer.com/article/10.1007/s12020-021-02904-w)

### Inferences
Honest precision by approach:
| Approach | What it knows | Realistic spatial precision |
|---|---|---|
| Cap Hall sensor (current, simulated) | cap off/on time = probable injection time | none (no location) |
| Patient taps 1 of 6 zones | zone | zone-level (about 10–20 cm regions) |
| Patient taps a point on a realistic 3D or 2D body | approximate point within zone | several cm; patient recall and tap error dominate. Cannot verify the 1 cm rule |
| Quadrant/sub-zone grid (FIT-style) | quadrant per zone | quadrant-level, which matches clinical guidance |
| LED-guided clip-on (ROTO Track-like) | device-suggested position on abdomen | research only; not a sensed absolute position |
| IMU pen tracking (patents) | inferred body zone from motion | unproven; zone-level at best |
| Ultrasound or palpation by clinician | where LH actually is | gold standard for tissue damage, done in clinic |

- Pitch framing: "the heatmap shows patient-reported sites at zone or quadrant resolution, timestamped by the cap". A realistic mesh improves readability, not precision. Splitting each zone into 4 quadrants (24 cells) aligns with FIT rotation guidance and is the most clinically meaningful upgrade.
- A doctor-side "LH found here" marker (from palpation or ultrasound) overlaid on the patient's heatmap would be more clinically useful than finer tap precision.
- ML is not needed for the map. It would only be justified with a real sensing modality (camera or IMU), which the hardware lacks.

### Gaps
- Full text of FITTER Forward 2025 not read. The quadrant-every-3–4-days and 1 cm figures come from secondary summaries.
- ROTO Track's localisation mechanism and LH outcome numbers not confirmed.
- I found no data on patient self-report accuracy for injection sites. There is no source for the "several cm" estimate, which is my own inference.
- ADA Standards of Care 2026 rotation wording not retrieved.
