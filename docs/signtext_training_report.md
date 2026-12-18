# SignBridge sign-to-text training report — v6 (18 classes)

Date: 2026-12-15 · Trainer sub-agent run · Candidate folder:
`D:\signbridge_signtext_datasets\candidate_v6\` (separate, deletable)

The live model (`signbridge_v2_avatar\sign_model.json` / `.weights.bin`) was
**not** touched, overwritten, or installed over. Nothing was committed to Git.
No dataset was downloaded this run (0 bytes). The parallel main-agent
`candidate_v5\` folder was not touched.

## Headline results

| Arm (Run A, identical splits/augmentation) | Best epoch (VAL-selected) | VAL macro-recall | VAL sign-only acc. | VAL overall |
|---|---|---|---|---|
| 162-dim positions | 11 / 100 | 72.2% | **81.5% (22/27)** | 84.8% (28/33) |
| 324-dim positions+velocity | 8 / 100 | 70.4% | 77.8% (21/27) | 81.8% (27/33) |

**Velocity decision: keep 162-dim.** Pre-declared rule (written in the script
before training): adopt 324 only if its best-VAL macro-recall strictly beats
162 **and** its best-VAL sign-only accuracy is ≥ 162's. 324 lost on both
(macro 70.4% vs 72.2%; sign-only 77.8% vs 81.5% — a 1-clip difference on
27 val sign clips). The difference is within noise at this sample size, so
the parsimonious choice that also matches the live model's format wins.

Chosen Run A model (162-dim, VAL checkpoint @ epoch 11), **test evaluated once**:

| Split | Overall | Sign-only (excl. derived no-sign) | Macro-recall | No-sign |
|---|---|---|---|---|
| VAL (checkpoint selection) | 84.8% (28/33) | 81.5% (22/27) | 72.2% | 100% (6/6) |
| TEST (evaluated once) | 83.3% (30/36) | **77.8% (21/27)** | 74.1% | 100% (9/9) |

Final candidate (`candidate_v6\sign_model.json` + `.weights.bin`) is the
**Run B** model: retrained on all 166 included clips for exactly 11 epochs.
Run B has **no held-out estimate** (see §5) — the honest generalization
evidence is Run A above.

Architecture unchanged from v2/v5: Conv1D(32, k=5, same, relu) →
GlobalAveragePooling1D → Dense(32, relu) → Dense(18, softmax), pure-NumPy
Adam, batch 32, L2 1e-4, cosine LR 0.002 → 0.0002. Export is TF.js
LayersModel format identical in structure to the live model; input shape
`[null, 30, 162]`; metadata `words` = the 18-class order matching
`sign_features.js` `SIGN_WORDS`. `sign.js` therefore consumes this candidate
as-is (162-dim path, no velocity computation needed).

## 1. Data

Source file: `D:\signbridge_signtext_datasets\samples_expanded.json`
(SHA-256 `43161a5b…d77b`), 168 samples = 106 INCLUDE extractions (original
5 words) + 62 CISLR extractions (12 new words). Self-contained v6 script at
`candidate_v6\train_model_v6.py`.

`included:false` respected — **166 samples used**, 2 excluded:

- `mother :: UbLgHH4sOtA_1.mp4` — low hands (7/30), intermittent detection
- `water :: 5FSC6Og1RBQ_2.mp4` — low hands (6/30), intermittent detection

All 166 included samples are 30×162. Of these, 26 are flagged low-hand
(<15/30 hand frames) but `included:true`; they were retained (flagged ≠
excluded), and only the 2 clips above were dropped, per the file's own flags.

### Per-class composition (included clips)

| Word | Clips (= unique videos) | Source | Signer field | Flagged | Hand-active span mean [min–max] /30 | Derived no-sign clips |
|---|---|---|---|---|---|---|
| hello | 21 | dataset (INCLUDE) | a | 0 | 30.0 [30–30] | 5 |
| how are you | 21 | dataset (INCLUDE) | a | 0 | 30.0 [30–30] | 2 |
| alright | 21 | dataset (INCLUDE) | b | 1 | 29.9 [28–30] | 4 |
| good morning | 21 | dataset (INCLUDE) | b | 2 | 29.7 [25–30] | 6 |
| good afternoon | 22 | dataset (INCLUDE) | b | 0 | 30.0 [29–30] | 2 |
| cat | 6 | cislr | unknown | 0 | 18.2 [15–21] | 2 |
| dog | 4 | cislr | unknown | 3 | 13.2 [11–17] | 1 |
| good | 6 | cislr | unknown | 1 | 15.3 [10–17] | 1 |
| mother | 7 | cislr | unknown | 1 | 17.7 [16–22] | 3 |
| name | 7 | cislr | unknown | 1 | 15.9 [11–18] | 3 |
| sit | 4 | cislr | unknown | 1 | 17.0 [15–22] | 1 |
| sorry | 4 | cislr | unknown | 1 | 17.0 [13–19] | 3 |
| thank you | 6 | cislr | unknown | 4 | 13.8 [12–16] | 0 |
| understand | 5 | cislr | unknown | 4 | 18.2 [13–30] | 2 |
| wait | 4 | cislr | unknown | 3 | 13.5 [11–17] | 5 |
| water | 3 | cislr | unknown | 1 | 15.7 [12–18] | 0 |
| why | 4 | cislr | unknown | 3 | 15.0 [9–25] | 3 |
| no sign (derived) | 43 derived clips total across all 166 source videos (127 videos yield 0; tiled resting segments, see protocol) | — | — | — | — | 43 |

Read the signer column carefully: each original word comes from a **single
signer batch** (hello/how-are-you = signer `a` only; alright/good-morning/
good-afternoon = signer `b` only) and CISLR signer IDs are `unknown`.
Word identity is therefore confounded with signer for the original 5, and
signer-held-out accuracy cannot be estimated from this data at all.

### Re-extraction decision

**No re-extraction of `training_data\` folders 48–52 was performed.** Audit:
the .MOV filenames in `48. Hello` … `52. Good afternoon` match the 106
existing extracted samples *exactly* (21/21/21/21/22, set-equal per word),
shoulders are detected in essentially all frames, and hand-active spans are
healthy. No concrete defect was identified that re-running the
`sign_features.js` browser harness would fix.

## 2. Protocol

- **Trimming + resample:** each 30-frame sample is cut to first..last
  hand-active frame (flags = `frame[-2]` left hand, `frame[-1]` right hand,
  ±1 frame margin) and linearly resampled to 30 frames, flags re-rounded to
  0/1. This matches `sign.js trimAndResample()` at inference. CISLR clips
  are rest-padded (mean active span ≈15/30) while INCLUDE clips span ≈30/30,
  so without trimming the model would partly learn "source padding" instead
  of the sign.
- **Augmentation (train-only):** temporal jitter (random 85–100% sub-crop of
  the trimmed segment per copy) + speed warp 0.82–1.22×, x/y shift ±0.05,
  scale 0.92–1.08, Gaussian noise σ=0.008 (`train_model.py augment_clip`).
  Val/test clips are never augmented.
- **Class-balanced copy counts:** copies/sample = clamp(round(160/train
  count), 8, 32) per word (rare words get up to 32×). Run A augmented train
  = 2,228 clips (originals 176–180/word; rare words 33–165/word — the 32×
  cap still leaves e.g. water at 33 total from its single train video).
- **Derived no-sign balancing (fix vs v5):** v5 augmented *every* derived
  clip ×9, letting the easy derived class dominate. v6 subsamples derived
  train clips to at most 16 evenly-spaced clips ×8 copies = 144 total,
  comparable to sign-class totals. (Run A had 28 derived clips available
  from train videos; Run B, 43 from all videos.)
- **Splits:** video-grouped by `word::filename`, stratified 70/15/15,
  seed 42, disjointness asserted in code. Sign clips: **train 112 / val 27 /
  test 27**. Per word: originals train 15 (good afternoon 16) / val 3 /
  test 3; rare words val 1 / test 1 each (train: water 1, dog/sit/sorry/
  wait/why 2, understand 3, cat/good/thank-you 4, mother/name 5). Eval item
  counts including derived no-sign: val 33 (27 sign + 6 no-sign), test 36
  (27 sign + 9 no-sign). Full video keys per split are in
  `training_report_v6.json`.
- **Checkpointing:** best VAL macro-recall (tie-break: VAL sign-only, then
  VAL overall). Test was not used for checkpointing or for the velocity
  decision, and was evaluated **once**, for the chosen arm only.
- **Velocity comparison:** both arms trained from identical augmented
  162-dim clips (324 arm = same clips + per-frame diffs appended, first
  frame velocity 0 — matching `sign.js prepareModelInput`), same seed/config,
  100 epochs each. Decision rule pre-declared in the script header.
- **Run B:** retrain from scratch on train+val+test (all 166 clips,
  augmented = 2,862 clips, copy counts recomputed on all-data counts) for
  exactly Run A's best epoch count (11), cosine LR scaled to those 11
  epochs, final-epoch weights exported — no checkpoint selection.

## 3. Run A results

### VAL (33 items; checkpoint-selection split, 162-dim @ epoch 11)

| Word | Correct | Word | Correct |
|---|---|---|---|
| hello | 3/3 | mother | **0/1** → why |
| how are you | 3/3 | name | **0/1** → alright |
| alright | 3/3 | sit | **0/1** → name |
| good morning | 3/3 | sorry | **0/1** → wait |
| good afternoon | 3/3 | thank you | 1/1 |
| cat | 1/1 | understand | 1/1 |
| dog | 1/1 | wait | **0/1** → alright |
| good | 1/1 | water | 1/1 |
| why | 1/1 | no sign | 6/6 |

VAL sign-only 22/27 = 81.5%. All 5 errors are single-clip rare CISLR words
(mother `0t5NaJwemgI_1.mp4`† → why; name `ZlECIvK4NRU.mp4` → alright;
sit `FQYd1BVpZ54.mp4` → name; sorry `v7LOMsrEiVI_1.mp4`† → wait;
wait `Ukr__1TiaOo_1.mp4` → alright). † = flagged low-hand sample.

### TEST, evaluated once (36 items; 162-dim VAL checkpoint)

| Word | Correct | Word | Correct |
|---|---|---|---|
| hello | 2/3 (1 → no sign) | mother | 1/1 |
| how are you | 3/3 | name | 1/1 |
| alright | 2/3 (1 → how are you) | sit | **0/1** → good |
| good morning | 3/3 | sorry | **0/1** → name |
| good afternoon | 3/3 | thank you | 1/1 |
| cat | 1/1 | understand | 1/1 |
| dog | **0/1** → thank you | wait | **0/1** → dog |
| good | 1/1 | water | 1/1 |
| why | 1/1 | no sign | 9/9 |

TEST sign-only 21/27 = 77.8%, overall 83.3%, macro 74.1%. Test errors:
hello `MVI_9955.MOV` → no sign; alright `MVI_9923.MOV` → how are you;
dog `fVnCA91Bvwo.mp4`† (9/30 hand frames) → thank you;
sit `gz3bQ5GGfUQ.mp4`† → good; sorry `KXnSguJGdN8.mp4` → name;
wait `5WjkSj17yjE_1.mp4`† → dog.

Combined held-out picture (val+test, descriptive only): original 5 words
28/30 = 93.3%; rare 12 words 15/24 = 62.5%. **sit, sorry, wait scored 0/2**
on their held-out clips (2 train videos each in Run A) — with 1 clip per
rare word in val/test, each such class reads 0% or 100% on a single example,
so treat every rare-word percentage as ±1 clip.

Training-set sanity (clean, unaugmented train items, in-sample): 111/112
sign clips correct (99.1%) — the model essentially memorizes train videos;
the val/test gap is unseen-video generalization, not capacity.

### Velocity evidence in detail

162-dim val curve: macro peaks 72.2% @ epoch 11 (sign-only 81.5%), then
plateaus at sign-only 77.8% for most of epochs 8–100 (epoch-11 peak is
**+1 clip above the plateau** — checkpoint selection on 27 clips). 324-dim:
best macro 70.4% @ epoch 8 (sign-only 77.8%), degrading to 61–67% macro
later. At no point does 324 exceed 162's best on either metric. Conclusion:
no evidence velocity helps here; keep 162. (Single seed; a 1-clip margin
cannot exclude a small true velocity effect, but there is no positive
evidence for paying double input width and compute.)

Train loss falls to ≈0.015 (162) / ≈0.013 (324) by epoch 100 — heavy
memorization of augmented train clips, consistent with best epochs being
very early (≤11).

## 4. Run B recipe (the exported candidate)

- Data: all 166 included clips (train+val+test videos), trimmed/resampled,
  class-balanced jitter+augmentation (2,862 clips; copies recomputed:
  originals 8×/sample, cat/good/thank-you 27×, mother/name 23×, dog/sit/
  sorry/understand/wait/water/why 32×; no-sign 16 derived ×8 = 144).
- 162-dim features; fresh init seed 42; **11 epochs** (= Run A best epoch),
  cosine LR 0.002 → 0.0002 scaled to 11 epochs; final-epoch weights.
- Caveat: Run A's epoch-11 checkpoint sat on a 100-epoch cosine (LR still
  ≈0.002 at epoch 11); Run B's 11-epoch cosine decays LR to the floor by
  epoch 11. This is the "cosine scaled to best-epoch count" option — noted
  here because the schedules are not identical.
- **No held-out estimate exists for Run B.** In-sample sanity only
  (all 166 sign + 43 derived clips run through the exported candidate):
  overall 94.7% (198/209), sign-only 94.0% (156/166). Its 11 in-sample
  errors are mostly good-afternoon → good-morning (5 clips). Do not quote
  these as accuracy — Run B trained on these videos. Expected deployed
  accuracy is better estimated by Run A test (77.8% sign-only on unseen
  videos of the same sources), with Run B having seen 48% more sign videos
  (incl. the val/test ones) but noisier small-epoch schedule.

## 5. Export parity verification

- Exported weights reloaded from disk per the TF.js manifest into a fresh
  network and compared with the in-training Run B network on Run A test
  (36) and val (33) items: **max |Δprobability| = 0.0, argmax agreement
  100%** on both. Weights file size matches manifest exactly (110,408 B =
  Σprod(shape)×4; shapes conv [5,162,32], bias [32], dense [32,32]/[32],
  dense_1 [32,18]/[18]).
- Independent re-check script reloaded `candidate_v6\sign_model.json` +
  `.weights.bin`, recomputed Run B in-sample metrics from
  `samples_expanded.json` alone: overall 0.947368 / sign-only 0.939759 and
  the identical 11-error list as `training_report_v6.json` — match.
- A headless-browser TF.js load was **not** run this run (nothing installed;
  no browser harness invoked). The export format is structurally identical
  to the live model (same topology config/names keys) and the NumPy parity
  is exact; recommend the main agent do one browser load-check before
  installing this candidate live.

## 6. Honest accuracy limits

1. **Tiny counts.** Rare words have 3–7 clips total; Run A val/test hold
   exactly 1 clip per rare word. Headline sign-only test accuracy rests on
   27 clips (±1 clip = ±3.7 points). Water had a *single* train video in
   Run A.
2. **Unseen-video ≠ unseen-signer.** Splits are grouped by video only.
   Original words are single-signer-batch confounded (a/b) and CISLR
   signers are unknown, so signer-independent accuracy is unknown and will
   be lower — possibly much lower — than 77.8%.
3. **Webcam domain gap.** Training features come from dataset videos
   (INCLUDE .MOV / CISLR dictionary clips) extracted offline; live use is
   webcam MediaPipe landmarks at ~85 ms sampling with different framing,
   lighting, distance, and signing speed. Trimming aligns the two pipelines
   geometrically, but no webcam-recorded training samples were used.
4. **Single seed, val-peaked checkpoint.** Best epochs (11, 8) are peaks
   ~1 val clip above a plateau; the velocity verdict is "no evidence of
   benefit", not "proven useless".
5. **No-sign is an easy derived class.** Its eval clips are tiled resting
   segments from the same source videos (9/9 test). Judge the model by
   sign-only accuracy, not overall.
6. **Noisy CISLR features.** 26 retained samples are flagged low-hand;
   three of six test errors and two of five val errors are such clips.
   Trimming cannot repair intermittent hand detection.

## 7. Single most valuable next data addition

**Multi-signer isolated-word videos for the rare words** — water (3 clips),
dog/sit/sorry/wait/why (4), understand (5), cat/good/thank-you (6) — target
≥20–30 clips per word from ≥8–10 distinct signers, ideally recorded through
the app's own `record.html` webcam pipeline (closes the domain gap at the
same time). Rationale, grounded in results above: sit/sorry/wait scored
0/2 held-out with only 2 train videos each; the 12 rare words combined
score 62.5% held-out vs 93.3% for the originals; and the local CISLR subset
is already exhausted for these words (per `dataset.csv` counts in
`MANIFEST.md`: water 4 incl. 1 excluded, dog/sit/sorry/wait/why 4 each,
understand 5, cat/good/thank-you 6, mother 8, name 7).

For completeness on the pending download decision: INCLUDE
`Greetings_2of2.zip` (1,208,700,458 bytes, md5
`2dd843662545b0ca57e79cff84562698`, preview-verified to contain folder
`55. Thank you`) would add thank-you clips (currently 6, four flagged) and
more greeting tokens for words already at 21–22 clips — useful, but lower
value per word than the rare-word collection above, and it does nothing for
water/dog/sit/sorry/wait/why. It was **not** downloaded this run.

## 8. Files and reproducibility

In `D:\signbridge_signtext_datasets\candidate_v6\`:

| File | Size | Contents |
|---|---|---|
| `train_model_v6.py` | 41,246 B | Self-contained training script (no live-project imports) |
| `sign_model.json` | 3,457 B | TF.js candidate topology + metadata (162-dim, 18 words) |
| `sign_model.weights.bin` | 110,408 B | Run B weights |
| `training_report_v6.json` | 112,070 B | Full machine-readable report: composition, splits/keys, both arms' histories, Run A val/test/confusions/errors, Run B recipe, parity, limits |
| `training_log_v6.txt` | 7,710 B | Console log of the full run |

Reproduce (from the candidate folder, ~58 min total on this machine:
162-arm 884 s, 324-arm 2,256 s, Run B 324 s):

```
python train_model_v6.py --samples D:\signbridge_signtext_datasets\samples_expanded.json --out-dir D:\signbridge_signtext_datasets\candidate_v6 --epochs 100
```

Live model untouched — SHA-256 before/after this run identical:
`sign_model.json` `7237481F…BEBF0` (3,454 B),
`sign_model.weights.bin` `265DED44…9517` (110,408 B), mtimes unchanged.
No Git commit/push performed. Nothing installed.
