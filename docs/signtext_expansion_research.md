# SignBridge v2 sign-to-text expansion — research, extraction, candidate model

**Date:** 2026-12-15 · **Status:** candidate produced, **not installed** (live model untouched)
**Scope:** expand camera recognition beyond the current 6 classes
(`hello, how are you, alright, good morning, good afternoon, no sign`) with 12 CISLR starter
words → 18-class candidate. All batch artefacts live in the deletable folder
`D:\signbridge_signtext_datasets\` (manifest there: `MANIFEST.md`). Nothing was pushed to GitHub.

**Bottom line up front:** extraction from local CISLR succeeded for all 62 starter clips and a
protocol-clean 18-class candidate was trained, but the candidate is **weak on the new words**
(test 3/12 on one clip each; several words 0/2 across val+test). It should be treated as a
verified-loading baseline for the main agent to try on a real webcam, **not** as proven
18-word recognition. No external dataset was downloaded (decision + sizes in §2/§5) because
no ≤3 GB option covers the starter batch better than the local clips already on disk.

---

## 1. Best practices applied (and the limits of this batch)

### 1.1 Feature normalisation already in `sign_features.js` (unchanged, reused as-is)
Extraction for both old and new samples uses one code path — `sampleVideoTo30Frames` +
`initLandmarkers` in `sign_features.js` — so train/live features cannot drift apart:
30 uniformly-spaced frames × 162 dims (11 pose points ×3 + left hand 21×3 + right hand 21×3
+ 3 presence flags). Coordinates are centred on the shoulder midpoint and scaled by
shoulder width (`dist3` of pose 11/12) when both shoulders are visible; otherwise centre
(0.5, 0.5) / scale 1.0. Hands are placed in fixed left/right slots by MediaPipe handedness;
a missing hand is a zero vector (presence flags say so). Consequences to remember:
no rotation/tilt invariance (camera angle matters), no handedness-mirror invariance
(a left-dominant signer occupies the opposite slots), monocular `z` is the noisiest channel,
and a zero hand vector means "not detected", which the model can confuse with rest.

### 1.2 Augmentation that preserves sign meaning (what v2 does; what was avoided)
v2/v3 augmentation (`augment_clip`, train-only, ×8 copies per train clip) was kept verbatim:
temporal speed warp 0.82–1.22 (linear interpolation; flags by nearest frame), uniform scale
0.92–1.08 applied jointly to all coordinate dims, a single shared x/y shift ±0.05 for every
point, and Gaussian noise σ=0.008 only where coordinates are non-zero (missing hands stay
zero). These preserve handshape, location relative to the body, movement direction and
repetition count — the features that carry word identity.
Deliberately **not** used: horizontal flip (would swap hands and mirror body location —
unsafe for location-contrastive signs), rotation (tilt changes face-contact/read), temporal
reversal or frame shuffling (destroys movement and repetition, e.g. wave/wiggle signs),
large per-joint jitter (destroys handshape), and temporal cropping to the "active segment"
— tempting for CISLR's rest-padded clips (§3), but it changes the extractor contract that
live inference follows, so it must be validated as its own experiment, not folded in silently.
Skeleton-sequence augmentation is reported to help isolated-SLR models in the literature
(e.g. SL-TSSI-DenseNet, arXiv:2304.05403), and motion-preserving masking is used for
pose pretraining in CCL-SLR (arXiv:2503.12485) — both are large-data techniques; with
1–5 training videos per new word here, they would not be credible, and neither was attempted.

### 1.3 Signer-independent evaluation — ideal vs what is possible here
The credible standard is a **signer-disjoint** split (FDMSE-ISL's own protocol is exactly
that: 10 train / 2 val / 8 test signers, no signer in more than one partition — see §2).
It is **not achievable with the data on disk**: CISLR `dataset.csv` carries no signer ID,
and INCLUDE filenames are `MVI_####.MOV` with no signer labels (the `a`/`b` values in
`samples_106.json` are batch labels, and the new CISLR samples are `signer: "unknown"`).
The ceiling here is therefore a **video-grouped** split (all clips/augmentations/derived
`no sign` clips from one source video stay in one partition) — i.e. *unseen-video* accuracy,
which is an optimistic bound for an unseen signer. Every number in §4 must be read that way.
Class counts after splitting are tiny: original words get 3 val + 3 test videos, each new
word gets **1 val + 1 test** (water: only 3 usable clips total, §3). A new-word "0%" or
"100%" is a single clip; §4 always prints n alongside %.

### 1.4 Protocol (fixed before training, no test peeking)
Stratified-by-word, video-grouped 70/15/15-style split (per word ≥1 val and ≥1 test where
count ≥3); augmentation on train only; checkpoint = best **validation** accuracy (ties
overwrite to the later epoch, as in v2); test evaluated **once**, after restoring that
checkpoint; per-class val+test reported with counts; derived `no sign` clips reported both
inside the overall number and excluded from it. One a-priori adaptation, decided from split
composition *before* training and documented in the training script: because CISLR clips have
long rest padding, many source videos yield two near-identical derived `no sign` clips —
training keeps at most one derived `no sign` clip per source video (31 raw → 29 used);
val/test keep all derived clips (7 and 5). No-sign is a derived rest class, not independent
videos — its 100% below is weak evidence, not a strength.

---

## 2. Dataset options evaluated (all checked 2026-12-15; full log in `D:\signbridge_signtext_datasets\MANIFEST.md`)

### 2.1 INCLUDE (Zenodo) — CC BY 4.0, no login, but wrong shape for this batch
Record: https://zenodo.org/records/4010759 (API-checked). 4,292 isolated-word videos,
263 labels, 15 categories, **56.8 GB** in 44 zips. Signers are deaf students at St. Louis
School for the Deaf, Chennai (exact signer count/IDs not published; official split files
have no signer IDs, so its split is not verifiably signer-disjoint).
Starter-word coverage from `label_map_include.json` (fetched): **present** — `thankyou`,
`mother`, `cat`, `dog`, `good` (5/12); **absent** — `name`, `understand`, `sorry`, `water`,
`why`, `sit`, `wait` (`waiter` is a different sign). Relevant category zips (bytes, Zenodo API):

| Category (needed word) | Parts | Sizes (bytes) |
|---|---|---|
| Greetings (`thank you`) | 1of2, 2of2 | 1,573,733,886 · 1,208,700,458 — preview-verified: 2of2 = folders 53 Good evening, 54 Good night, **55 Thank you**, 56 Pleased |
| Animals (`cat`, `dog`) | 1of2, 2of2 | 1,819,837,734 · 1,069,027,692 (part→word mapping not verified; preview timed out) |
| People (`mother`) | 1of5…5of5 | 1,327,653,833 / 1,251,273,463 / 1,586,966,004 / 1,303,778,856 / 1,301,122,063 (part not verified) |
| Adjectives (`good`) | 1of8…8of8 | 834,989,744–1,427,261,940 each (part not verified) |

Covering even the 5 INCLUDE words needs ≥4 zips totalling >5 GB — over the 3 GB cap —
plus .MOV→H.264 transcoding and mixing a Chennai variant into CISLR-labelled classes
without a frame-level variant check (§3/vocab docs warn about this). One zip fits the cap
but buys 21 clips of a single word (e.g. `thankyou` in `Greetings_2of2.zip`, 1.21 GB) and
badly unbalances classes (27 `thank you` vs 4 `sorry`). The user already has the five
Greetings folders 48–52 locally in `training_data\` — those are the source of the existing
106 samples; they contain none of the 12 starter words beyond what is already trained.
**Decision: deliberately not downloaded.** If the user later approves one zip as a targeted
upgrade, `Greetings_2of2.zip` (CC BY 4.0, md5 `2dd843662545b0ca57e79cff84562698`) is the
best-documented next buy — after a visual check that its `thank you` matches the CISLR form.

### 2.2 FDMSE-ISL (RKMVERI ARGISL) — the right dataset, not downloadable in this batch
https://cs.rkmvu.ac.in/~isl/ + `/dataset.html` (fetched 2026-12-15): 2,002 signs, 40,033
isolated videos, **20 deaf native signers** (10M/10F), three synchronised 60 fps views,
signer-independent paper splits (10/2/8 signers). Starter titles verified in the fetched
`words.json` index include Mother, Name, Thank You, Good, Water, Cat, Dog (Sorry /
Understand / Why / Sit / Wait are recorded in prior project research,
`docs/isl_sign_research.md`; re-check before requesting a word subset).
**Access constraint (decisive):** "available for research use upon request" — request by
email from an institution address (full name, institution, purpose), subject to approval.
There is no direct download to make within this batch's "no login-gated downloads" rule,
and no bulk size is published on the pages fetched. **Decision: not downloaded (request
would have to be sent by the user).** This remains the recommended future source: with
signer IDs it is the only option here that supports a true unseen-signer claim.

### 2.3 Hugging Face / other small direct downloads — none suitable under 3 GB
Checked via the HF API on 2026-12-15:
- `Exploration-Lab/CISLR` — same corpus as local, `gated: auto`, AFL-3.0, 1,588,844,303 B.
  Re-download would need login + term acceptance and adds nothing. **Not downloaded.**
- `Hemg/Indian_sign_language_dataset` — 292 MB parquet of **still images, labels 1–9/A–Z
  only**. Not word videos. Rejected.
- `LIGHTscrn/Indian-Sign-language-landmarks-30frames` — **empty** (only `.gitattributes`).
- `silentone0725/Indian_Sign_Language_Data.gov_Rencoded` (+ mirrors) — ~75 GB re-encoded
  video. Over cap by ~25×. Rejected.
- Image/fingerspelling sets (`akritRihal/…`, `suneetpaul/…`, etc. from the same search) and
  the previously evaluated continuous corpora iSign/ISLTranslate (CC BY-NC(-SA), HF-gated,
  sentence-level — `dataset_research/report.md`) do not provide isolated word videos.
  None downloaded.

### 2.4 Recommendation (as executed)
**Download nothing for this batch; local CISLR extraction suffices to produce and honestly
evaluate a candidate** — it is the only source covering all 12 starter words (4–8 clips
each) at zero download cost (62 clips = 8,981,637 B originals; 3,869,446 B as working
H.264). It does **not** suffice to make the new words reliable (§4) — that needs more
videos per word (best paths: an approved FDMSE-ISL subset, targeted INCLUDE zips per §2.1
after variant checks, or self-recorded webcam clips with signer IDs). Total dataset bytes
downloaded this batch: **0**.

---

## 3. Sample extraction (CISLR starter words)

Words chosen from `CISLR_dataset\dataset.csv` counts (verified by script; 62 clips total):
`thank you` 6, `mother` 8, `name` 7, `cat` 6, `good` 6, `understand` 5, `sorry` 4, `water` 4,
`dog` 4, `why` 4, `sit` 4, `wait` 4. UIDs per word are listed in
`D:\signbridge_signtext_datasets\clips_h264\_transcode_manifest.json` (and in
`training_report.json` split files).

Method: CISLR originals are mp4v (Chrome cannot decode them) and the pre-existing
`cislr_h264\` tree covers only 12 of the 62 UIDs, so the 62 clips were copied/transcoded
locally to H.264 with the already-installed `imageio_ffmpeg` ffmpeg into
`clips_h264\<word>\<uid>.mp4` (12 copied, 50 transcoded; no download). A temp page + server
(`work\harness.html`, `serve_extract.py`) imported the live `sign_features.js`
(`sampleVideoTo30Frames`, `initLandmarkers`) and a standalone CDP driver
(`work\extract_driver.mjs`, headless Chrome, 2 s polling, per-clip save, 25 min budget)
extracted all clips in 216 s with **0 errors**: every sample is 30×162, shoulders detected
29–30/30 frames in all clips.

Output: `D:\signbridge_signtext_datasets\samples_expanded.json` — 168 samples = the 106
originals copied value-verbatim (asserted by the builder script) + 62 new samples whose
keys exactly mirror `samples_106.json` (`id, word, filename, source, signer, durationSec,
handsDetectedFrames, leftHandFrames, rightHandFrames, shouldersDetectedFrames, flagged,
flagReason, included, frames`). New-sample conventions: `source: "cislr"`,
`signer: "unknown"` (the dataset exposes no signer identity), `id: "cislr-<uid>"`,
`filename: "<uid>.mp4"`. No schema fields are missing; the only invented values are the
deterministic ids. Top-level `version` is 2 and `words` is the 18-class list
(original 5, then the 12 starter words in task order, `no sign` last).

**Quality flags — read this before trusting the new classes.** Mean hands-detected frames:
new CISLR samples **15.0/30** vs original INCLUDE samples 26.5/30.
**25 of 62 new samples are flagged `handsDetectedFrames < 15`** (`flagged=true`,
`flagReason="Low hands (X/30)"`, mirroring the original file's convention — the original 3
flagged samples were likewise kept `included=true`, and so are 23 of the new flagged ones).
Per-frame analysis shows most low counts are **not detector failure**: the hand is present
in one contiguous mid-clip block (e.g. `thank you -4MbWP5T-cU`: `..........HHHHHHHHHHHH........`)
because CISLR dictionary clips pad the sign with rest at both ends, while uniform
30-frame sampling stretches that padding over the whole clip. Two samples are genuinely
bad — intermittent detection, hand dims zero for >73% of frames — and are the only ones
excluded from candidate training (`included=false`, still present and flagged):
`water 5FSC6Og1RBQ_2.mp4` (6/30, max 3 consecutive hand frames) and
`mother UbLgHH4sOtA_1.mp4` (7/30, max 4). Excluding them leaves `water` with only 3 usable
clips (1 train / 1 val / 1 test) — water is the weakest class by construction.
Flagged-sample placements per split are listed in `training_report.json`
(val includes 7 flagged new sign clips, test 3; several val/test errors below are on
flagged clips, several correct predictions are too — flagging is not a accuracy predictor
on its own). **Domain-mismatch warning:** live signing fills the 30-frame window
(~2.55 s at 85 ms sampling in `sign.js`), whereas CISLR samples are mostly rest with a
sign in the middle. That mismatch, as much as clip count, plausibly explains §4 and must
be checked on a real webcam before any install decision.

---

## 4. Candidate training (18 classes) — VAL-selected, test evaluated once

Script: `D:\signbridge_signtext_datasets\candidate_model\train_candidate.py` (adapts
`train_model_v2.py`/v3: same `SmallConv1DNet` Conv1D(32,k5)→GAP→Dense(32)→Dense(N),
train-only augmentation ×8, cosine LR, 80 epochs, seed 42). Splits (unique videos):
**train 112 / val 27 / test 27** — signers: train {a:30, b:46, unknown:36},
val {a:6, b:9, unknown:12}, test {a:6, b:9, unknown:12} (a/b are the original batch labels;
`unknown` = all CISLR clips). Augmented train clips: 1,269 (141 raw incl. capped derived
`no sign`). Best checkpoint: **epoch 80, val 79.4%** (val plateaued at 79.4% from epoch 9;
ties overwrite to the later epoch, per v2). Full detail:
`candidate_model\training_report.json` + `training_log.txt`.

| Class | Val (n=1–3/clips) | Test (n=1–3/clips) |
|---|---|---|
| hello | 100% (3/3) | 66.7% (2/3) |
| how are you | 100% (3/3) | 100% (3/3) |
| alright | 100% (3/3) | 100% (3/3) |
| good morning | 100% (3/3) | 100% (3/3) |
| good afternoon | 100% (3/3) | 100% (3/3) |
| thank you | 0% (0/1) | 0% (0/1) |
| mother | 100% (1/1) | 100% (1/1) |
| name | 0% (0/1) | 0% (0/1) |
| cat | 100% (1/1) | 0% (0/1) |
| good | 100% (1/1) | 100% (1/1) |
| understand | 100% (1/1) | 0% (0/1) |
| sorry | 0% (0/1) | 0% (0/1) |
| water | 0% (0/1) | 0% (0/1) |
| dog | 0% (0/1) | 100% (1/1) |
| why | 0% (0/1) | 0% (0/1) |
| sit | 100% (1/1) | 0% (0/1) |
| wait | 0% (0/1) | 0% (0/1) |
| no sign (derived) | 100% (7/7) | 100% (5/5) |
| **Overall** | **79.4% (27/34)**; excl. derived no-sign 74.1% (20/27) | **68.8% (22/32)**; excl. 63.0% (17/27) |
| New words only | 41.7% (5/12) | **25.0% (3/12)** |
| Original 5 words only | 100% (15/15) | 93.3% (14/15) |

**Honest reading:** the original five words survive expansion (test 14/15). The new words
do not yet work: `mother` and `good` are the only new words correct in both val and test
(1 clip each — no statistical weight); `thank you`, `name`, `sorry`, `water`, `why`, `wait`
are 0/2 across val+test and are the weakest classes (`water` additionally has a single
training video). Treat every new-word percentage as "0 or 1 clip", not a rate.

**Confusable pairs.** Errors repeated in both splits (only pairs worth naming, still n=1+1):
`why → good` (val `m4fQZijBvjo`, test `7bqtiz4KRnE`) and `water → name` (val `ZanVx78hi-g_1`,
test `vWkwy9ebsQg_1`). Single-split test errors: `hello → good morning`, `thank you → name`,
`name → thank you` (mutual pair, 1 clip each way), `cat → sorry`, `understand → mother`,
`sorry → thank you`, `sit → dog`, `wait → mother`. Val-only: `thank you → sorry`,
`name → good`, `sorry → why`, `dog → no sign` (the flagged 9/30 `fVnCA91Bvwo`),
`wait → why`. Several wrong predictions are confident (e.g. val `name → good` at p=0.9999),
so the UI's 0.60 confidence threshold will not rescue them. Per-item probabilities and
filenames are in `training_report.json:evaluation.*.items`.

## 5. Download decision (summary; evidence in §2 + `MANIFEST.md` in the datasets folder)

**Deliberate non-download of every external dataset; 0 dataset bytes downloaded.**
Local CISLR extraction covers all 12 starter words and fits the batch; the only open,
≤3 GB options (single INCLUDE zips) cover 1–2 words each, would need >5 GB in total to
cover even INCLUDE's 5 available starter words, and introduce an unvalidated
regional-variant mix. FDMSE-ISL is the right long-term source but is request-only.

## 6. What the main agent must do to install (and what to verify first)

Candidate files: `D:\signbridge_signtext_datasets\candidate_model\sign_model.json` (18-class
metadata) + `sign_model.weights.bin` (110,408 B; TF.js load-verified in headless Chrome:
input `[null,30,162]` → output `[1,18]`, probabilities sum to 1.0).

1. **Verify on a real webcam first** (sign.html with the candidate temporarily swapped in,
   or served from the candidate folder): perform the 5 original signs (must not regress)
   and each new word several times, ideally with a signer who appears in no training clip.
   Given §4, expect the new words to fail often; do not install on the strength of the
   offline numbers alone. Note the rest-padding domain mismatch in §3 when judging failures.
2. Back up the live `sign_model.json/.weights.bin`, then copy the two candidate files over
   `signbridge_v2_avatar\sign_model.json` + `sign_model.weights.bin`.
3. **Word list is only partly data-driven — 3 edits are required:**
   - Prediction labels *are* data-driven: `sign.js:loadTrainedModel` reads
     `signbridgeMetadata.words` into `modelWords`, and captions/speech use it
     (`sign.js` line ~100). The 18-word candidate will speak the right labels with no
     code change.
   - But the word pills are built from the static `SIGN_WORDS` in `sign_features.js`
     (`sign.js` line ~43), and `sign.html`'s heading hard-codes "(6 Classes)".
     Update `SIGN_WORDS` to the exact 18-word metadata order
     (`hello, how are you, alright, good morning, good afternoon, thank you, mother, name,
     cat, good, understand, sorry, water, dog, why, sit, wait, no sign`) and change the
     heading to "(18 Classes)". `SIGN_WORDS` also feeds `record.js` sample-export metadata,
     so stale values would corrupt future exports.
4. Reload `sign.html` via the existing `serve.py` (port 8127; no server restart needed for
   static swaps, but hard-refresh). Confirm: status banner "Trained TensorFlow.js model
   loaded", 18 pills, and a live `hello` judged with a spoken caption.
5. Revert path = restore the two backed-up live files and the original `SIGN_WORDS`/heading
   (item 3's edits are the only code touchpoints).

## 7. Integrity checks

- Live model untouched: SHA-256 of `sign_model.json`
  (`84594def…f6620`, 3,260 B) and `sign_model.weights.bin`
  (`d3fd6d22…5ffd8`, 108,824 B) identical before and after this batch
  (`work\live_model_hashes_before.txt` in the datasets folder).
- Candidate weights file size exactly matches its topology (110,408 B) and it loads in
  TensorFlow.js (§6).
- `samples_expanded.json` first 106 samples value-identical to `samples_106.json`
  (asserted in `work\build_expanded.py`); all 168 samples are 30×162.
- Nothing downloaded to C: as a dataset; the datasets folder totals ≈17 MB and can be
  deleted wholesale. No git commit/push was made by this batch (this doc is the only
  project-side addition).
