# INCLUDE zip → word map (Zenodo 4010759) — which part holds which word

**Date:** 2026-12-16 · **Source:** INCLUDE, Zenodo record 4010759, CC BY 4.0, direct download, no login
(`https://zenodo.org/records/4010759`)
**Method:** Zenodo zip-preview listings only — **no zip was downloaded** (see §1 budget).
**Status:** every category/part named in the task was successfully preview-listed, plus
`Places_*` (needed for `house`/`hospital`, which are not in any requested category).
There is therefore **no "preview unavailable" gap for the focus words** — the unmapped
list in §3 is words that are **absent from INCLUDE entirely**, which is a different thing.

**Already on disk (user-downloaded, verified locally):**
`Greetings_1of2.zip` (folders 48–52), `Greetings_2of2.zip` (53–56),
`Animals_1of2.zip` (1 Dog, 2 Cat, 3 Fish, 4 Bird, 5 Cow) in
`D:\signbridge_project\training_data\`.

---

## 1. How the mapping was obtained (and what does not work)

| Route tried | Result |
|---|---|
| `GET https://zenodo.org/records/4010759/preview/<filename>.zip` | **Works.** Returns an HTML file-tree of the zip: every folder (e.g. `17. Mother`-style headings, here `60. Mother`) and every `.MOV`/`.MP4` file with size. Folder clip counts below = files listed under each folder heading in this tree; cross-checked against the tree's internal item numbering. |
| `GET https://zenodo.org/api/records/4010759/files/<filename>/preview` | **404** (also 404 for `/records/4010759/files/<filename>/preview`). This pattern does not exist on Zenodo here — use the `/preview/<filename>` route above. |
| `GET https://zenodo.org/api/records/4010759/files/<filename>` | Works, but metadata only (size, md5, content link) — no contents listing. |
| 263-label map `https://raw.githubusercontent.com/AI4Bharat/INCLUDE/master/label_maps/label_map_include.json` | Fetched (~3 KB). Used only to confirm present/absent across the whole dataset; the preview trees above are authoritative for *which zip part* holds a word. |

Notes on reliability:

- One transient `504 Gateway Time-out` occurred on the first shell fetch of
  `Animals_2of2.zip`; the identical request succeeded immediately on retry (and via
  `webfetch`). This is presumably the timeout the previous attempt hit — it is a
  warm-up/gateway issue, not missing previews. All 32 zips in §4 were listed.
- **Download budget:** each preview page is ~23–40 KB of HTML. Total for ~35 preview
  fetches (including retries and full-text fetches) + the label map + API metadata is
  **≲2 MB**, i.e. comfortably under the 10 MB cap. Zero zip bytes were downloaded.
- Download URL for any file below (pattern verified in the Zenodo API metadata):
  `https://zenodo.org/api/records/4010759/files/<filename>/content`
  e.g. `https://zenodo.org/api/records/4010759/files/Adjectives_7of8.zip/content`.
  Preview URL (to inspect before downloading):
  `https://zenodo.org/records/4010759/preview/<filename>.zip`.

Caveats that affect reading §4:

- **Folder numbers are not a reliable sequence.** Most parts are contiguous, but
  `Adjectives_4of8.zip` jumps 36, 39, 78–81; `Society_2of3.zip` lists folder 9 last;
  `Adjectives_2of8.zip` lists folder 9 last. Trust the preview list, not the numbering.
- **`Extra` subfolders:** several word folders contain only an `Extra` subfolder
  (`19. House/Extra`, `5. Beautiful/Extra`, `4. Bird/Extra` locally). The tree nesting
  shows those clips belong to the parent word; counts below say so explicitly.
- **Variant risk (applies to every row):** INCLUDE clips are Chennai-recorded; the
  current rare-word classes are CISLR-trained. Prior project research warns the same
  gloss can differ regionally, so visually compare the INCLUDE form with the CISLR
  form (e.g. `good`, `mother`, `dog`) before mixing clips into an existing class.

---

## 2. Word → exact zip map (focus words)

32 of the 43 focus words are **confirmed present** in INCLUDE; 11 are absent (§3).

| Word | Zip file to download | Folder in zip | Clips |
|---|---|---|---|
| horse | `Animals_2of2.zip` | 7. Horse | 20 |
| bathroom | `Home_2of4.zip` | 32. Bathroom | 14 |
| bed | `Home_1of4.zip` | 26. Bed | 14 |
| kitchen | `Home_2of4.zip` | 31. Kitchen | 14 |
| door | `Home_1of4.zip` | 29. Door | 14 |
| house | `Places_1of4.zip` | 19. House (clips in `Extra` subfolder) | 21 |
| mother | `People_1of5.zip` | 60. Mother | 20 |
| father | `People_1of5.zip` | 61. Father | 20 |
| family | `People_3of5.zip` | 68. Family | 17 |
| brother | `People_2of5.zip` | 66. Brother | 21 |
| sister | `People_2of5.zip` | 67. Sister | 20 |
| baby | `People_2of5.zip` | 63. Baby | 20 |
| teacher | `Jobs_1of2.zip` | 84. Teacher | 14 |
| student | `Jobs_1of2.zip` | 85. Student | 14 |
| friend | `People_5of5.zip` | 81. Friend | 20 |
| doctor | `Jobs_1of2.zip` | 87. Doctor | 14 |
| police | `Jobs_2of2.zip` | 92. Police | 14 |
| hospital | `Places_3of4.zip` | 30. Hospital | 20 |
| medicine | `Society_1of3.zip` | 3. Medicine | 14 |
| today | `Days_and_Time_1of3.zip` | 73. Today | 14 |
| tomorrow | `Days_and_Time_2of3.zip` | 74. Tomorrow | 14 |
| yesterday | `Days_and_Time_2of3.zip` | 75. Yesterday | 14 |
| week | `Days_and_Time_2of3.zip` | 76. Week | 14 |
| month | `Days_and_Time_2of3.zip` | 77. Month | 14 |
| year | `Days_and_Time_2of3.zip` | 78. Year | 15 |
| we | `Pronouns_2of2.zip` | 45. we | 21 |
| he | `Pronouns_1of2.zip` | 42. he | 21 |
| she | `Pronouns_1of2.zip` | 43. she | 21 |
| they | `Pronouns_2of2.zip` | 47. they | 21 |
| happy | `Adjectives_1of8.zip` | 3. happy | 21 |
| sad | `Adjectives_1of8.zip` | 4. sad | **8 only** |
| good | `Adjectives_7of8.zip` | 94. good | 21 |

Nearest present neighbours for absent focus words (not equivalents — do not relabel
these clips as the missing word): `bedroom` (`Home_1of4.zip`, 30. Bedroom, 14) for
*room*; `bathroom` for *toilet*; `you`/`you (plural)` (`Pronouns_1of2.zip` 41. you,
21; `Pronouns_2of2.zip` 46. you (plural), 21) for *your*; `he/she/we/they/it` for
*his/her/their/our* (possessives do not exist in INCLUDE); `howareyou` (already local,
`training_data\49. How are you`) for *how*.

Sizes/md5 for the zips named above are in §4. Smallest useful parts:
`Days_and_Time_2of3.zip` 1,016,797,379 B (0.95 GiB) · `Pronouns_2of2.zip` 946,837,765 B ·
`Adjectives_8of8.zip` 834,989,744 B · `Home_4of4.zip` 873,459,938 B.

---

## 3. Not mapped / absent list (explicit)

**Absent from INCLUDE entirely** — not in the 263-label map, and in no previewed
folder tree. No download can fix these; they need self-recorded clips
(the app's `record.html` webcam pipeline is the in-project path):

| Focus word | Status in INCLUDE |
|---|---|
| toilet | Absent. Nearest label: `bathroom` (`Home_2of4.zip`). |
| room | Absent. Nearest label: `bedroom` (`Home_1of4.zip`). |
| your | Absent. Nearest: `you`, `youplural` (both Pronouns parts). |
| his | Absent. No possessive pronouns in the 263 labels. |
| her | Absent. As above. |
| their | Absent. As above. |
| our | Absent. As above. |
| this | Absent. No demonstrative labels; nearest pronoun is `it` (`Pronouns_1of2.zip`, 44. it, 21), not equivalent. |
| that | Absent. As above. |
| how | Absent as a standalone word. Only the phrase label `howareyou` exists (already downloaded). |
| which | Absent. In fact INCLUDE has **no** wh-words at all: `how`, `which`, `why`, `where` are all missing from the 263 labels. |

**Preview-unavailable list:** none for the requested categories. All of
Animals_2of2, Pronouns_1–2of2, Society_1–3of3, Home_1–4of4, Days_and_Time_1–3of3,
People_1–5of5, Jobs_1–2of2, Adjectives_1–8of8 (cheap, so mapped) and Places_1–4of4
(bonus) returned full preview listings. Categories **not** previewed in this pass
because they hold none of the focus words per the 263-label map: Clothes, Colours,
Electronics, Means_of_Transportation, Seasons (and Greetings, already known locally:
48 Hello, 49 How are you, 50 Alright, 51 Good Morning, 52 Good afternoon /
53 Good evening, 54 Good night, 55 Thank you, 56 Pleased).

---

## 4. Full contents of each mapped part

Format: `folder = clip count`. Sizes are exact Zenodo API byte counts (GB decimal in
parentheses); md5 from the same API metadata. Download URL pattern:
`https://zenodo.org/api/records/4010759/files/<filename>/content`.

### Animals (part 2 of 2; part 1 already downloaded)
- `Animals_2of2.zip` — 1,069,027,692 B (1.069 GB), md5 `4e97d1f3ba6907dc38faab1ea9c7f7ac`
  — 6. Mouse=20 | 7. Horse=20 | 8. Animal=20

### Pronouns
- `Pronouns_1of2.zip` — 1,419,853,451 B (1.420 GB), md5 `854b5510d0fd07b8c85cb4dda37492b6`
  — 40. I=21 | 41. you=21 | 42. he=21 | 43. she=21 | 44. it=21
- `Pronouns_2of2.zip` — 946,837,765 B (0.947 GB), md5 `5fdb1cc5266be67136aca15509c978ba`
  — 45. we=21 | 46. you (plural)=21 | 47. they=21

### Society
- `Society_1of3.zip` — 1,436,640,862 B (1.437 GB), md5 `3908f0b3fa504fe4856abb63302ddb8e`
  — 1. Religion=14 | 2. Death=14 | 3. Medicine=14 | 4. Money=14 | 5. Bill=14 | 6. Marriage=14 | 7. Team=14 | 8. Race (ethnicity)=14
- `Society_2of3.zip` — 1,358,587,307 B (1.359 GB), md5 `5b39c99ad8a20fa1369363952f776803`
  — 9. Technology=14 | 10. Energy=14 | 11. War=14 | 12. Peace=14 | 13. Attack=15 | 14. Election=14 | 15. Newspaper=14 | 16. Gun=14
- `Society_3of3.zip` — 1,105,579,609 B (1.106 GB), md5 `d982c072f03e581e3c90692c17a418ac`
  — 17. Sport=14 | 18. Exercise=14 | 19. Ball=15 | 20. Price=14 | 21. Sign=14 | 22. Science=14 | 23. God=14

Note: `hospital` is **not** in Society — it is in `Places_3of4.zip` (§2).

### Home
- `Home_1of4.zip` — 1,248,459,133 B (1.248 GB), md5 `af23a9589ad569a75c54782622601393`
  — 24. Table=14 | 25. Chair=14 | 26. Bed=14 | 27. Dream=14 | 28. Window=14 | 29. Door=14 | 30. Bedroom=14
- `Home_2of4.zip` — 1,338,509,691 B (1.339 GB), md5 `05bc37979fa5226506cefbef90bede69`
  — 31. Kitchen=14 | 32. Bathroom=14 | 33. Pencil=14 | 34. Pen=14 | 35. Photograph=14 | 36. Soap=14 | 37. Book=14 | 38. Page=14
- `Home_3of4.zip` — 1,080,038,303 B (1.080 GB), md5 `c3c5a6fd6524dca5fcfd26abcb98cdcb`
  — 39. Key=14 | 40. Paint=15 | 41. Letter=14 | 42. Paper=14 | 43. Lock=14 | 44. Telephone=14 | 45. Bag=14
- `Home_4of4.zip` — 873,459,938 B (0.873 GB), md5 `6cbd32c268c94fc7143c0b710c889187`
  — 46. Box=14 | 47. Gift=14 | 48. Card=14 | 49. Ring=14 | 50. Tool=14

Note: no `house`, `room` or `toilet` folder anywhere in Home (see §2/§3).

### Days_and_Time
- `Days_and_Time_1of3.zip` — 1,244,115,203 B (1.244 GB), md5 `a8b4b6b9cb0dd49baa8bd1e7c7c9f14d`
  — 66. Sunday=14 | 67. Monday=14 | 68. Tuesday=14 | 69. Wednesday=14 | 70. Thursday=14 | 71. Friday=14 | 72. Saturday=14 | 73. Today=14
- `Days_and_Time_2of3.zip` — 1,016,797,379 B (1.017 GB), md5 `59f623e6b96513f2ff0d03f64611e5e0`
  — 74. Tomorrow=14 | 75. Yesterday=14 | 76. Week=14 | 77. Month=14 | 78. Year=15 | 79. Hour=14 | 80. Minute=14
- `Days_and_Time_3of3.zip` — 852,955,661 B (0.853 GB), md5 `c452f0e3a4a8584a1cd35782d9dc0776`
  — 81. Second=15 | 82. Morning=14 | 83. Afternoon=14 | 84. Evening=14 | 85. Night=15 | 86. Time=15

### People
- `People_1of5.zip` — 1,327,653,833 B (1.328 GB), md5 `5edbd0af6c5464c4235a09da0ebe47e9`
  — 58. Son=20 | 59. Daughter=20 | 60. Mother=20 | 61. Father=20 | 62. Parent=20
- `People_2of5.zip` — 1,251,273,463 B (1.251 GB), md5 `037c7b5cebf482b98e166a9c2848c9ee`
  — 63. Baby=20 | 64. Man=20 | 65. Woman=20 | 66. Brother=21 | 67. Sister=20
- `People_3of5.zip` — 1,586,966,004 B (1.587 GB), md5 `bf984fa782825974b3f4667a480ecdd1`
  — 68. Family=17 | 69. Grandfather=17 | 70. Grandmother=17 | 71. Husband=20 | 72. Wife=20 | 73. King=20
- `People_4of5.zip` — 1,303,778,856 B (1.304 GB), md5 `b658bcae21a70d323e65864205551bb0`
  — 74. Queen=20 | 75. President=20 | 76. Neighbour=20 | 77. Boy=21 | 78. Girl=20
- `People_5of5.zip` — 1,301,122,063 B (1.301 GB), md5 `d491f601b95f926bb5c9d3842f694a98`
  — 79. Child=20 | 80. Adult=20 | 81. Friend=20 | 82. Player=20 | 83. Crowd=20

### Jobs
- `Jobs_1of2.zip` — 1,503,117,419 B (1.503 GB), md5 `35a382630079c9d2379a39203dcff187`
  — 84. Teacher=14 | 85. Student=14 | 86. Lawyer=14 | 87. Doctor=14 | 88. Patient=14 | 89. Waiter=14 | 90. Secretary=14 | 91. Priest=15
- `Jobs_2of2.zip` — 1,650,647,791 B (1.651 GB), md5 `8793ec5786836ce89010d7367317e490`
  — 92. Police=14 | 93. Soldier=14 | 94. Artist=14 | 95. Author=14 | 96. Manager=14 | 97. Reporter=14 | 98. Actor=14 | 99. Job=14

⚠️ `89. Waiter` is a different word/sign from `wait`. It must never be relabelled as
`wait` training data (the 263-label map has `waiter`, and no `wait`).

### Adjectives (mapped because previews were cheap — ~35 KB each)
- `Adjectives_1of8.zip` — 1,303,983,457 B (1.304 GB), md5 `aaa8281b31454aab89ea73ac2536d87f`
  — 1. loud=21 | 2. quiet=21 | 3. happy=21 | 4. sad=8 | 5. Beautiful (Extra subfolder=9, 0 direct) | 6. Ugly=8 | 7. Deaf=8 | 8. Blind=8
- `Adjectives_2of8.zip` — 1,407,281,940 B (1.407 GB), md5 `3ab2ac5807fe618db236b1986f61518e`
  — 9. Nice=4 | 10. Mean=8 | 11. rich=8 | 12. poor=8 | 13. thick=8 | 14. thin=4 | 15. expensive=8 | 16. cheap=8 | 17. flat=8 | 18. curved=8 | 19. male=8 | 20. female=8 | 21. tight=8 | 22. loose=8
- `Adjectives_3of8.zip` — 1,425,808,613 B (1.426 GB), md5 `a39b68944aa8d0b64d794eb67c95d523`
  — 23. high=8 | 24. low=8 | 25. soft=8 | 26. hard=8 | 27. deep=8 | 28. shallow=8 | 29. clean=8 | 30. dirty=8 | 31. strong=8 | 32. weak=8 | 33. dead=8 | 34. alive=8 | 35. heavy=8
- `Adjectives_4of8.zip` — 1,214,968,173 B (1.215 GB), md5 `62e20ec505ff28424c57cc69b26828e4`
  — 36. light=8 | 39. famous=8 | 78. long=21 | 79. short=21 (Extra subfolder=1) | 80. tall=21 | 81. wide=21
  (numbering jump is real in the preview; folders 37–38 and 40–77 are not in this zip)
- `Adjectives_5of8.zip` — 1,310,663,669 B (1.311 GB), md5 `9388d6b0a0db9b0b8b0c44d1234a437a`
  — 82. narrow=21 | 83. big large=21 | 84. small little=21 (extra subfolder=1) | 85. slow=21 | 86. fast=21
- `Adjectives_6of8.zip` — 1,247,813,680 B (1.248 GB), md5 `5a8395d4b445dd3c98f1aab576f1be2c`
  — 87. hot=21 | 88. cold=20 | 89. warm=21 | 90. cool=21 | 91. new=21
- `Adjectives_7of8.zip` — 1,253,415,149 B (1.253 GB), md5 `161eef14bda5b075dd821fd2dcdb300d`
  — 92. old=21 | 93. young=21 | 94. good=21 | 95. bad=21 | 96. wet=21
- `Adjectives_8of8.zip` — 834,989,744 B (0.835 GB), md5 `5b0cfd4a2e686d76f691d51fc647091f`
  — 97. dry=21 | 98. sick=21 | 99. healthy=21

Note the clip-count cliff inside Adjectives: folders 1–35 mostly have 8 clips
(4 for `nice`/`thin`), folders 78+ have 21. `sad` (8 clips) is the weak exception
called out in §2.

### Places (bonus — not in the requested list, needed for house/hospital)
- `Places_1of4.zip` — 1,394,196,824 B (1.394 GB), md5 `abfc39ae673772bd944b0fd043317058`
  — 18. City=20 | 19. House (Extra subfolder=21) | 20. Street or Road=20 | 21. Train Station (Extra=22) | 22. Restaurant=20
- `Places_2of4.zip` — 1,355,857,452 B (1.356 GB), md5 `861c2ee728a919162d8bff1e461b8699`
  — 23. Court (Extra=23) | 24. School=20 | 25. Office=20 | 26. University (Extra=21) | 27. Park (Extra=22)
- `Places_3of4.zip` — 1,466,179,266 B (1.466 GB), md5 `69e0b24479b6c78632e75f3fa55ec380`
  — 28. Store or Shop (Extra=22) | 29. Library=20 | 30. Hospital=20 | 31. Temple (Extra=21) | 32. Market (Extra=21)
- `Places_4of4.zip` — 1,058,186,818 B (1.058 GB), md5 `579a62cb9789c753d6dfa5ae6f478ae3`
  — 33. India (Extra=21) | 34. Ground (Extra=21) | 35. Bank (Extra=22) | 36. Location (Extra=22)

---

## 5. The eight weak words: what INCLUDE can and cannot do

Current recogniser weak classes (from `docs/signtext_training_report.md` v6 and
`docs/signtext_expansion_research.md` v5): training counts are CISLR-only and tiny —
`water` 3 usable clips, `dog/sit/sorry/wait/why` 4, `understand` 5, `name` 7;
held-out scores were 0/2 for `sit/sorry/wait` (v6) and 0/2 for
`thankyou/name/sorry/water/why/wait` (v5), each on single clips.

| Weak word | In INCLUDE? | Direct INCLUDE gain | Nearest INCLUDE material (not a substitute) |
|---|---|---|---|
| sorry | **No — absent from the 263 labels. Plainly: no INCLUDE download teaches `sorry`.** | 0 clips at any GB | — |
| water | **No — absent. No download teaches `water`.** | 0 | `medicine`/`soap` are different signs; do not relabel. |
| sit | **No — absent. No download teaches `sit`.** | 0 | — |
| wait | **No — absent. `waiter` (`Jobs_1of2.zip`, 89. Waiter=14) is a different sign.** | 0 (and a mislabelling trap) | — |
| why | **No — absent (no wh-words in INCLUDE at all).** | 0 | — |
| dog | **Yes — but already downloaded.** `Animals_1of2.zip`, folder `1. Dog` (local `training_data\Animals\1. Dog`, 20 files) | 20 clips at **0 additional GB** — see §6 | — |
| understand | **No — absent. No download teaches `understand`.** | 0 | — |
| name | **No — absent. No download teaches `name`.** | 0 | — |

**Plainly: 7 of these 8 words do not exist in INCLUDE.** The only direct INCLUDE gain
available for the eight is `dog`, and it requires no download at all. Everything a
download can do for the other seven is indirect (sharpening neighbouring classes the
weak words get confused with), which is the basis of the ranking in §7. The real fix
for sorry/water/sit/wait/why/understand/name is multi-signer self-recording through
`record.html` (≥20–30 clips/word), exactly as the v6 training report recommends.

Confusions that a download could plausibly help (all n=1 clip per split — treat as
indications, not rates; sources: v5/v6 reports):

- `why → good` (v5, both splits — the one repeated pair), `name → good` (v5 val),
  `sit → good` (v6 test): `good` is a false-positive sink for three of the eight.
- `understand → mother` and `wait → mother` (v5 test); `mother → why` (v6 val):
  `mother`/`why` boundary involves three of the eight.
- `sorry → thank you`, `name → thank you` (v5), `dog → thank you` (v6 test):
  `thank you` is a sink — but its INCLUDE clips are **already on disk** (§6).
- `water → name` (v5, both splits) and `sit → name` (v6 val): `name` is a sink, but
  `name` itself is absent from INCLUDE, so no download strengthens that boundary
  from the `name` side.

---

## 6. Zero-download actions first (already-downloaded INCLUDE clips not yet trained on)

These cost 0 GB and should precede any new download:

1. **`dog` — `Animals_1of2.zip` folder `1. Dog` (20 clips, on disk).** The current
   `dog` class is 4 CISLR clips, 3 of them flagged low-hand; the v6 test clip was
   misclassified. Adding the existing INCLUDE `dog` clips (after the §1 variant
   check vs the CISLR form) quintuples the class. Also on disk from the same zip,
   unused so far: `2. Cat` (20) for the 6-clip CISLR `cat` class.
2. **`thank you` — `Greetings_2of2.zip` folder `55. Thank you` (21 clips, on disk).**
   Current `thank you` class is 6 CISLR clips, 4 flagged, and 0/2 held-out in v5.
   INCLUDE `thank you` also attacks the `sorry/dog/name → thank you` false positives.

Do **not** download `Animals_2of2.zip` for `dog` — `dog` is in part 1, already local;
part 2 holds only Mouse/Horse/Animal.

---

## 7. Ranked next downloads

Ranking criterion: accuracy gain per GB **for the eight weak words in §5**
(direct first, then documented-confuser/indirect value, then broader focus-word
value as tie-break). Because 7/8 are absent from INCLUDE, ranks 1–3 are indirect
boundary help, not new teaching signal for those words — stated openly rather than
oversold. Every pick below also contains focus words from §2, so none is wasted.

| Rank | Zip | Size | Why this rank |
|---|---|---|---|
| 0 (no download) | — use on-disk `Animals_1of2.zip` (`1. Dog`) + `Greetings_2of2.zip` (`55. Thank you`) | 0 GB | Only direct gain available for the eight (`dog`); also strengthens `thank you`, a documented false-positive sink for `sorry`/`dog`/`name`. §6. |
| 1 | **`Adjectives_7of8.zip`** — `94. good`=21 | 1,253,415,149 B (1.253 GB), md5 `161eef14bda5b075dd821fd2dcdb300d` | Indirect but targeted: `good` is the false-positive target for `why` (repeated in both v5 splits), `name` and `sit`. Current `good` class = 6 CISLR clips (1 flagged) — 21 INCLUDE clips more than triple it. `good` is also itself a focus word. Extract only `94. good` unless deliberately adding old/young/bad/wet as new classes. |
| 2 | **`People_1of5.zip`** — `60. Mother`=20, `61. Father`=20 | 1,327,653,833 B (1.328 GB), md5 `5edbd0af6c5464c4235a09da0ebe47e9` | Indirect: `mother` is the false-positive target for `understand` and `wait` (v5), and `mother → why` was the v6 val error for `mother` — this zip works on all three boundaries. Current `mother` = 7 CISLR clips. Bonus: `father` is a focus word (new class if vocabulary expands). |
| 3 | **`Days_and_Time_2of3.zip`** — Tomorrow=14, Yesterday=14, Week=14, Month=14, Year=15 | 1,016,797,379 B (1.017 GB), md5 `59f623e6b96513f2ff0d03f64611e5e0` | Zero benefit for the eight (say so plainly) — ranked third purely as the best broader buy: 5 confirmed focus words, 73 clips, smallest part in its category = **4.9 focus words/GB**, the highest density of any un-downloaded part. Pick this first instead if the goal is new vocabulary breadth rather than the eight. |

Deliberately not ranked for the eight: `Jobs_2of2.zip`/`Jobs_1of2.zip` for `wait`
(`waiter` ≠ `wait` — downloading Jobs to fix `wait` would be a category error, and
`Jobs_2of2.zip` at 1.651 GB is the most expensive part mapped); `Animals_2of2.zip`
for `dog` (wrong part — `dog` is already local); any Society part (no relevant
confuser class; Society's only focus word is `medicine` in part 1).

For reference, focus-word density (exact focus words per GB) of the main alternatives,
if the goal shifts to breadth: `Days_and_Time_2of3` 5/1.017 ≈ 4.9 ·
`People_2of5` (baby, brother, sister) 3/1.251 ≈ 2.4 · `Pronouns_2of2` (we, they;
+ you-plural as nearest to `your`) 2–3/0.947 ≈ 2.1–3.2 · `Jobs_1of2`
(teacher, student, doctor) 3/1.503 ≈ 2.0 · `Home_1of4` (bed, door; + bedroom)
2–3/1.248 ≈ 1.6–2.4 · `Adjectives_1of8` (happy 21, sad 8) 2/1.304 ≈ 1.5.

Practical notes for whichever zip is chosen: extract only the named folder(s);
visually compare INCLUDE vs CISLR sign form before mixing into an existing class
(§1 variant risk); `good`/`mother`/`dog` already exist as classes so ranks 1–2 and
§6 need no vocabulary/UI change, whereas `Days_and_Time_2of3` words are new classes
and would need the `SIGN_WORDS`/heading updates described in
`docs/signtext_expansion_research.md` §6.

---

## Single next file to download

**`Adjectives_7of8.zip`** —
`https://zenodo.org/api/records/4010759/files/Adjectives_7of8.zip/content`
(1,253,415,149 B, md5 `161eef14bda5b075dd821fd2dcdb300d`; preview:
`https://zenodo.org/records/4010759/preview/Adjectives_7of8.zip`).

Why: first do the free step (§6 — train on the already-downloaded INCLUDE `dog` and
`thank you` clips; no download can beat 0 GB). After that, this is the only
not-yet-downloaded zip whose contents attack a documented failure of the eight weak
words: its folder `94. good` (21 clips) feeds the `good` class that `why`, `name`
and `sit` are repeatedly misclassified into, and `good` itself is a focus word
currently supported by just 6 CISLR clips. It will **not** teach
sorry/water/sit/wait/why/understand/name — those are absent from INCLUDE and need
self-recorded multi-signer clips — but per GB it buys the most relevant boundary
improvement available from Zenodo, with no new-class/UI change required.
