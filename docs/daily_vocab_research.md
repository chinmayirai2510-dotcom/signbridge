# SignBridge v2 — daily-vocabulary expansion research (stage 1 of 3)

**Scope:** every candidate in `docs/daily_vocab_scope.md` — pronouns/question (15),
time/day (10), verbs (38 incl. `tell` as the `say` variant check), adjectives (22),
daily nouns (22), lexicalised phrases (`good night`, `welcome`, `excuse me`), and the
absent-gloss variant checks (`fruits`, `vegetables`, `cloth`, `cycle` present;
`fruit/vegetable/clothes/bicycle/look/say/dance/later/daily/whom` absent as standalone
CISLR glosses — see Unresolved). 114 clips frame-checked in total.
**Output contract:** `docs/INTERFACES.md` pose format. Origin between shoulders,
+Y up, +Z toward viewer, +X avatar-left. Right/dominant targets have x<0 (exception:
`beautiful`, filmed left-dominant — specified on the left hand). Every target below
was reach-checked from the same-side shoulder (±0.19, 0, 0): all ≤0.45 m (≤~83% of
the 0.54 m rig reach, most ≤0.38 m) — inside the ≤90% rule. The implementer adds the
usual `REST()` keyframe at start/end (existing `signDictionary.js` helpers) to every
timeline below. `palm`+`fingerDirection` pairs are perpendicular by construction
(rig orthogonalises non-perpendicular pairs silently — INTERFACES.md).
**Avatar durations** are compressed ≈0.5× from clip time (clip holds of 1–1.5 s become
400–650 ms holds, matching the existing signs). Clip timestamps are given so the
stage-3 verifier can compare phase-by-phase.

## Method and honesty rules

- **Local clip check (a):** every candidate gloss was looked up in
  `reference/signs_v1.json` (4,767 glosses); the indexed clip was located in
  `D:\signbridge_project\CISLR_dataset\cislr_h264\CISLR_v1.5-a_videos\<uid>.mp4`,
  frames extracted at **8 fps** with the local `imageio_ffmpeg` binary (frames only in
  `C:\Users\Admin\AppData\Local\Temp\opencode\daily_vocab\`), read as timestamped
  contact sheets, **plus full-resolution native-res hand crops at peak frames** for
  every handshape-ambiguous sign (300×300 source cropped and enlarged — enlargement
  adds no detail, and entries say so where 300 px is insufficient: `price`, `milk`,
  `bread`, `walk` gait, `excuse me` thumb contact). All clips are **300×300**;
  actual durations 2.0–5.4 s (the `duration` field in `signs_v1.json` does not match
  the files — frame counts/8 were used). Several clips open mid-sign or contain a
  leftover-frame splice at frame 1–2 (noted per entry: `it`, `fruits`, `birthday`
  title card, `cry`, `cook`, `village`, `listen`, `bad`-batch signers vary).
- **Dataset lists (b):** checked **locally** in `D:\signbridge_project\dataset_research\`:
  INCLUDE 263-label map (`metadata/label_maps_label_map_include.json`) and the FDMSE
  53-class subset (`metadata/fdmse_classes.txt`). Codes below: `INC✓/✗`,
  `FDMSE53✓/✗` = exact gloss present/absent in those **local** lists. The full
  2,002-title FDMSE list is **not** in local `dataset_research/` (previous stage
  fetched it remotely; not re-fetched here), so `FDMSE53✗` means only "not in the
  local 53-class subset" — gloss existence for those rests on the CISLR clip itself.
  `big` is merged as `biglarge` in INCLUDE (coded ✗ exact).
- **Confidence vocabulary (never "verified"):** `frame-checked` = form read from the
  CISLR clip frames named (single signer, 300×300 limits stated); `frame-checked
  low-detail` = movement/locations firm, one handshape detail unreadable at 300×300
  (stated per entry); `inferred` = component/reading is my interpretation (encode the
  filmed motion either way); `unresolved` = excluded from the implementable list with
  the exact check a human must do. Every entry stays `confidence: "needs-review"`
  for the implementer. No second signer was frame-checked this session — every spec
  below is single-signer CISLR.
- **Finger-movement rule (audit lessons applied):** every entry states finger movement
  explicitly — static / wiggle / rub / curl progression / tap / gait — with counts.
  Where the film shows a finger sequence (e.g. `walk` stepping, `evening` curl-close),
  the spec encodes it with alternating `fingers:` keyframes, not a wrist-only
  substitute. Where a rub is a true sliding contact the rig cannot solve (thumb-rub),
  the spec says so and uses the established pinch-pulse approximation.

## Special section 1 — the pronoun / deictic system (read first)

The 15 pronoun/question clips form one system. The filmed rules, per clip:

- **First/second person (existing entries, not re-specified here):** `i`/`me` index
  tap to own chest, `my` fist press at centre chest, `you` index point forward to
  addressee (existing dictionary forms).
- **YOUR — fist thrust forward.** Right fist (knuckles toward viewer) extends from
  centre chest toward the addressee, no face contact (`your` crop f13/f16: curled
  fingers, fist front-on). Possessive = forward fist.
- **WE — thumb-hand arc across the body.** Thumb-extended hand (fingers curled) starts
  at the signer's **right shoulder** (thumb pointing back/out over the shoulder),
  sweeps in an arc across the chest to the signer's **left** side. Inclusive "we/us"
  arc (`we` f4–f11; crop f8 shows thumb pointing along the arc at the left chest).
- **OUR — same arc, ends at own chest.** The thumb-hand arc (as `we`) finishes with a
  thumb-fist press at **centre chest** (`our` f8–f13; crop f8 thumb at sternum).
  Contrast `my` (fist, no arc, no extended thumb) and `their` (arc ends forward).
- **HE vs SHE — gender locus on the signer's RIGHT cheek, same exit.** Both start with
  contact on the signer's right cheek (avatar-right side of face), then withdraw to a
  **thumbsUp hand held forward at chest height** (thumb up, facing viewer).
  The distinctive phase is the cheek contact: `he` = **index point** touching the
  right jaw/cheek, sliding up toward the temple (crop f10: single index at cheek);
  `she` = **flat palm** stroking/covering the right cheek (crop f10: flat hand,
  fingers up, palm on cheek). Do not merge these — the index-vs-flat contrast is the
  filmed gender distinction in these two clips.
- **HIS vs HER — same gender loci, possessive exits differ.** `his` = **fist** touch
  at the chin (male locus, fist form; crop f11) → **fist thrust forward** (knuckles
  to viewer; crop f15) — i.e. HIS locus + YOUR exit. `her` = **flat stroke** down the
  right cheek/neck (female locus; crop f9) → hand thrust forward as an **L-shape:
  thumb up + index pointing forward toward viewer** (crop f12). Note the exit
  handshape differs from `he`/`she` (thumbsUp only) — her forward hand has the index
  extended as well. Encode `her` exit as `point` with thumb override (see entry).
- **THEY — point to the signer's LEFT side locus.** Right index points horizontally
  to avatar-left (signer's left signing space), head turns to look at the locus,
  slight lateral sweep (`they` f9–f16). Third-person plural is a **side point**, not
  a forward point — do not encode it like `you`.
- **THEIR — throat touch → fist forward-left.** ThumbsUp hand touches at the
  throat/upper chest (crop f8), then extends forward as a fist toward signer's
  left-forward (crop f12). Plural possessive = their-locus touch + forward fist
  (like `his` but the locus touch is thumb-at-throat, not fist-at-chin).
- **IT — point down-left to a non-person locus.** Right index points down and to the
  signer's left at low side space; head glances toward the locus (`it` f9–f16,
  signer after the frame-5 splice — frames 1–4 are a different signer, ignore).
- **THIS vs THAT — near-down vs far-forward.** `this` = index points **down** to the
  near space below the hand (at centre chest), thumb extended up (crop f10: index
  down-diagonal, thumb up). `that` = index points **forward** toward the viewer/far
  space, head looks down the point (crop f15). This generational pair (down=near,
  forward=far) is the filmed demonstrative contrast; existing `here` (flat palm-down
  present at centre) is a third, distinct form.
- **Question words in this batch:** `how` = fist with thumb pointing medially at the
  right shoulder (crop f7), furrowed; `which` = pinch at chin → open palm-forward
  present, head back (crops f11/f15); `whose` = fist at chin → index point **up**
  beside the chin (crop f16). `whom` has no CISLR clip and no local sourced form —
  unresolved (below).

Avatar-space summary for implementer: cheek/chin loci are on the avatar's **right**
side of the face (`he/she/his/her` phase targets x≈−0.12…−0.16, y≈0.12…0.20, z≈0.20
with `fingerDirection:[0,0,-1]` or palm-back so fingertips/palm contact the cheek);
`they/it` loci are avatar-**left** space (x≈+0.22…+0.28); forward thrusts end at
z≈0.36–0.42, x≈−0.04…+0.08 (reach-checked ≤0.45 m in each entry).

## Special section 2 — lexicalised phrases (filmed forms, do not compose)

- **good night** (`zxwuZPkYjrQ`, 3.0 s, black-polo woman): **three filmed phases** —
  (1) right **thumbsUp** at chest (the GOOD component, cf. existing `good`);
  (2) right **flat hand raised high beside the head, palm forward**, fingers up
  (the NIGHT height component); (3) hand lowers to a palm-down rest at the side.
  This is **not** the `good morning`/`good afternoon` fRing form — encode as filmed,
  as one phrase entry. Spec in Phrases section below.
- **welcome** (`UJHjwQ7yclM`, 2.75 s): single-phase greeting — right **flat palm-up
  hand extended forward low** (presenting/welcoming gesture), held ~1 s, head looks
  at the hand then forward. One gloss, not a composition. Spec in Phrases below.
- **excuse me** (`SMEVutE0yBw`, 3.62 s; long rest lead-in to 1.5 s): right **pinch
  hand at chest height** (index up, thumb–index pinch, other fingers curled), held
  still ~1 s with pursed mouth / apologetic face. Single-phase hold. Spec below.
  (`excuse` alone also exists in CISLR, uid `syXsQXIoZEI` — not in scope; do not
  substitute it for `excuse me`.)

---

## Pronouns / question words (15)

Entry 320–420 ms, holds as listed, return to rest. `R` = right/dominant hand unless
stated. Cheek/chin contacts: wrist targets are offset so the **fingertips/palm**
reach the face (see INTERFACES.md §5B pattern).

### your — relation
- **Evidence:** clip `7fdPaEyfc9Y_1.mp4` (3.0 s, navy-polo woman). Hand rises to
  centre chin/chest 0.88 s, extends forward as a fist toward viewer, held
  1.00–2.12 s (crops f13/f16: knuckles/fist front-on, no extended digit). INC✗;
  FDMSE53✗.
- **Spec:** R `fist` with thumb override 0.4 (loose fist), palm `forward`, target
  **[-0.04, 0.04, 0.40]** (fist thrust toward addressee; reach dx .15/dz .40 ≈ 0.43 m
  ≈ 80% ✓). Entry 380 ms → hold 600 ms → rest. Finger movement: static fist curls
  (curls lerp in from rest only). Non-manual neutral.
- **Confidence:** frame-checked (fist-vs-point settled by crop).

### we — group
- **Evidence:** clip `AzVqMQPhOWI_1.mp4` (2.5 s, young navy-polo man). Right
  thumb-extended hand starts at right shoulder (0.38 s, thumb over/outward), sweeps
  in an arc across the chest to the signer's left (0.62–1.25 s), lowers (crop f8:
  thumb pointing along arc at left chest, fingers curled). INC✓; FDMSE53✗.
- **Spec:** R `thumbsUp` (thumb is the pointing digit; overrides none), palm `down` +
  `fingerDirection:[-0.7,0.2,0.5]`-family along arc — implement as two keyframes:
  start target **[-0.20,0.10,0.26]** palm `inward` (thumb back over right shoulder),
  end target **[0.14,0.02,0.30]** palm `forward` (thumb pointing avatar-left at end
  of arc; reach from right shoulder dx .33/dz .30 ≈ 0.44 m ≈ 82% — keep z ≤0.30).
  Timeline: start (340 ms) → arc sweep (460 ms) → hold 300 ms → rest. Finger
  movement: static thumbsUp curls throughout (arc is wrist translation). Non-manual:
  mouth open on entry only (signer), then neutral.
- **Confidence:** frame-checked motion; exact thumb axis at arc endpoints is the
  rig-risk parameter (stage 3 compares thumb direction at both ends).

### he — language
- **Evidence:** clip `Qu5KH6X5dd8_1.mp4` (3.5 s, navy-polo woman). Phase 1:
  right **index point touches the right jaw/cheek** (0.75–1.25 s; crop f10 single
  index at cheek, other fingers curled), slides up toward temple (1.38–1.88 s).
  Phase 2: hand withdraws to a **thumbsUp held forward at chest** (2.00–2.38 s;
  crop f18). Mouth open (speaking) during phase 1. INC✓; FDMSE53✗.
- **Spec:** Phase 1: R `point`, palm `inward` + `fingerDirection:[0,0,-1]`, target
  **[-0.13,0.14,0.24]** (index tip at right cheek), entry 380 ms, hold 400 ms; slide
  to **[-0.16,0.22,0.24]** (300 ms, hold 250 ms). Phase 2: R `thumbsUp`, palm
  `forward`, target **[-0.10,0.04,0.34]** (340 ms), hold 450 ms → rest. Finger
  movement: static point curls in phase 1, static thumbsUp in phase 2 (handshape
  switch only). Non-manual: mouth `open` on phase 1, neutral on phase 2, brow neutral.
- **Confidence:** frame-checked (index-vs-flat contrast with `she` settled by crops).

### she — abstract
- **Evidence:** clip `BXw0xmFB8pQ_1.mp4` (3.0 s, same woman as `he`). Phase 1:
  right **flat hand, palm to the right cheek** (0.88–1.38 s; crop f10 flat hand
  covering cheek, fingers up). Phase 2: withdraws to **thumbsUp forward** identical
  to `he` phase 2 (1.50–2.12 s; crop f15). INC✓; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back`, target **[-0.11,0.14,0.20]** (palm flat on
  right cheek, fingers up beside face), entry 380 ms, hold 450 ms. Phase 2: R
  `thumbsUp` palm `forward` target **[-0.10,0.04,0.34]** (340 ms), hold 450 ms →
  rest. Finger movement: static flat, then static thumbsUp. Non-manual neutral.
- **Confidence:** frame-checked (flat-vs-index contrast with `he` is the evidence).

### they — relation
- **Evidence:** clip `7qLPwuH3tVw.mp4` (3.25 s, black-polo man). Right **index point
  extends horizontally to the signer's left** (1.00–2.00 s), head turns to look at
  the point, slight lateral sweep of the pointing hand. INC✓; FDMSE53✗.
- **Spec:** R `point`, palm `down` + `fingerDirection:[1,0,0.15]` (index → avatar-left;
  ⊥ to palm down ✓), target **[-0.02,0.08,0.34]** (wrist centre-chest, fingertip
  reaches left locus; reach ≈0.38 m ✓). Entry 380 ms → hold 550 ms with one small
  sweep to x +0.04 (260 ms) → rest. Finger movement static point. Non-manual: head
  `{yaw:16}` toward the locus during hold (yaw+ = avatar-left), mouth neutral.
- **Confidence:** frame-checked.

### his — language
- **Evidence:** clip `gxFroPz8ydI_1.mp4` (3.0 s, navy-polo woman). Phase 1: right
  **fist touches the chin** (0.62–1.12 s; crop f11 fist under chin). Phase 2: fist
  **thrusts forward** toward viewer, held (1.25–1.88 s; crop f15 knuckles forward).
  INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `fist`+thumb 0.45, palm `back`, target **[-0.10,0.08,0.20]**
  (fist at chin), entry 380 ms, hold 350 ms. Phase 2: same fist palm `forward` target
  **[-0.06,0.04,0.40]** (thrust; reach ≈0.42 m ✓), 320 ms, hold 500 ms → rest.
  Finger movement static fist curls. Non-manual neutral.
- **Confidence:** frame-checked.

### her — language
- **Evidence:** clip `qBNL8tfKk_8_1.mp4` (2.5 s, navy-polo woman — uid has `_8_` in
  index). Phase 1: right **flat hand strokes down the right cheek/neck**
  (0.38–1.00 s; crop f9 palm on cheek). Phase 2: hand thrusts forward as **thumb up +
  index forward** (1.12–1.88 s; crop f12 L-shape toward viewer). INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back` target **[-0.11,0.14,0.20]** → slide down to
  **[-0.10,0.04,0.24]** (entry 360 ms + slide 340 ms). Phase 2: R `point` with
  overrides `fingers:{thumb:0.05,index:0,middle:0.95,ring:1,pinky:1}`, palm `down` +
  `fingerDirection:[0,0,1]` (index toward viewer; thumb rides up — stage-3 check),
  target **[-0.04,0.04,0.38]** (340 ms), hold 500 ms → rest. Finger movement: static
  flat then static L-point curls. Non-manual neutral.
- **Confidence:** frame-checked motion; phase-2 thumb axis is the rig-risk parameter.

### their — relation
- **Evidence:** clip `qtblK4nxVok_1.mp4` (2.5 s, young navy-polo man). Phase 1:
  right **thumbsUp touches at throat/upper chest** (0.62–1.00 s; crop f8 thumb at
  throat). Phase 2: hand extends forward-left as a **fist** (1.12–1.88 s; crop f12
  knuckles forward-left). INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `thumbsUp`, palm `inward`, target **[-0.06,0.08,0.22]** (thumb
  at throat), entry 360 ms, hold 300 ms. Phase 2: R `fist`+thumb 0.45 palm `forward`
  target **[0.08,0.02,0.34]** (forward-left; reach dx .27/dz .34 ≈ 0.44 m ≈ 81% ✓ —
  do not push z further), 340 ms, hold 450 ms → rest. Finger movement static per
  phase. Non-manual neutral.
- **Confidence:** frame-checked.

### our — relation
- **Evidence:** clip `8mXwd_VuW1k_1.mp4` (2.5 s, young navy-polo man, mouth open "o" at
  entry). Right thumb-hand begins at right side (0.38 s), arcs across (0.62–0.88 s)
  and ends as a **thumb-fist pressed at centre chest**, held (1.00–2.00 s; crop f8
  thumb at sternum). INC✗; FDMSE53✗.
- **Spec:** Phase 1 (arc, as `we` start): R `thumbsUp` palm `inward` target
  **[-0.20,0.10,0.26]** (300 ms). Phase 2: sweep to centre chest **[-0.05,0.02,0.26]**
  palm `back` (380 ms), thumb-fist press hold 600 ms → rest. Finger movement static
  thumbsUp curls. Non-manual: mouth `o` on entry keyframe only.
- **Confidence:** frame-checked.

### it — language
- **Evidence:** clip `1R3n6vTHqzs_1.mp4` (3.0 s; **frames 1–4 are a different signer**
  — navy woman leftover; the `it` signer is the young navy man from frame 5).
  Right **index points down-left** to low side space (1.00–2.00 s), head glances
  toward the locus. INC✓; FDMSE53✗.
- **Spec:** R `point`, palm `down` + `fingerDirection:[0.85,-0.35,0.2]` (index → down-
  left; ⊥ to palm down ✓), target **[0.02,-0.06,0.32]**, entry 380 ms → hold 550 ms
  → rest. Finger movement static point. Non-manual: head `{yaw:12, pitch:6}` toward
  locus during hold.
- **Confidence:** frame-checked (splice noted; ignore frames 1–4).

### this — relation
- **Evidence:** clip `0oWHR36xnT8_1.mp4` (2.0 s, young navy-polo man). Right hand at
  centre chest: **index points down** (near space below the hand), **thumb extended
  up** (crop f10 clear L rotated). Small downward tap/bounce (0.88–1.38 s). INC✗;
  FDMSE53✗.
- **Spec:** R `point` with overrides `fingers:{thumb:0.05,index:0,middle:0.95,ring:1,pinky:1}`,
  palm `forward` + `fingerDirection:[0.15,-1,0.15]` (index down, slight forward;
  ⊥ ✓), target **[-0.06,0.02,0.34]**. Entry 360 ms → hold 400 ms with one 2 cm
  down-tap (explicit keyframe, 220 ms) → rest. Finger movement static L-curls.
  Non-manual neutral.
- **Confidence:** frame-checked (down-vs-forward contrast with `that` is the evidence).

### that — relation
- **Evidence:** clip `AEfFAtmkt6o.mp4` (4.75 s, black-polo man). Right **index points
  forward toward the viewer** (1.50–2.62 s; crop f15 index tip toward camera), head
  looks down along the point, slight forward thrust. INC✗; FDMSE53✗.
- **Spec:** R `point`, palm `down` (index → viewer by coupling), target
  **[-0.08,0.02,0.38]** → thrust **[ -0.08,0.02,0.42]** (entry 380 ms + thrust 240 ms;
  reach dz .42/dx .11 ≈ 0.44 m ≈ 81% ✓). Hold 500 ms → rest. Finger movement static
  point. Non-manual: head `{pitch:8}` (looking down the point) during hold.
- **Confidence:** frame-checked.

### how — quantity (CISLR category)
- **Evidence:** clip `gSoXECyR_-s_1.mp4` (2.5 s, young navy-polo man). Right **fist at
  the right shoulder/chest with thumb extended pointing medially** (toward centre;
  crop f7 thumb tip at shoulder), held 0.62–1.38 s. Brows furrowed, mouth open "o"
  at entry then pursed. INC✗; FDMSE53✓ (How).
- **Spec:** R `fist` with overrides `fingers:{thumb:0.05,index:1,middle:1,ring:1,pinky:1}`,
  palm `inward`, `fingerDirection:[1,0.1,0]` is NOT used (fist) — thumb direction
  rides via thumb override + palm inward; target **[-0.18,0.08,0.24]** (at right
  shoulder). Entry 380 ms → hold 550 ms (one small 1.5 cm press-in mid-hold) → rest.
  Finger movement static fist+thumb-out curls. Non-manual: brow `furrowed`, mouth
  `o` on entry then `pursed` during hold.
- **Confidence:** frame-checked (thumb-medial is the distinctive parameter; stage-3
  screenshot must confirm thumb points inward, not up).

### which — abstract
- **Evidence:** clip `H0G_jCcuCWU.mp4` (3.0 s, black-polo glasses man). Phase 1:
  right **pinch at the chin/mouth** (0.75–1.25 s; crop f11 thumb–index pinch at chin).
  Phase 2: hand **opens to flat, palm forward/up, fingers spread** at chest side
  (1.38–2.12 s; crop f15), head tilts back/up looking up. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `pinch` (pinch 0.8) palm `back` target **[-0.06,0.08,0.20]**
  (pinch at chin), entry 360 ms, hold 300 ms. Phase 2: open to `flat` spread 0.7 palm
  `forward` target **[-0.14,0.02,0.34]** (340 ms), hold 500 ms → rest. Finger
  movement: pinch curls → flat open curls (open progression over phase-2 leg — filmed
  opening). Non-manual: brow `raised` + head `{pitch:-8}` (look up) on phase 2,
  mouth `pursed` phase 1 → neutral phase 2.
- **Confidence:** frame-checked (two-phase structure firm).

### whose — abstract
- **Evidence:** clip `b03dkzGkDV4_1.mp4` (3.0 s, young navy-polo man). Phase 1: right
  **fist at chin/neck** (1.00–1.38 s). Phase 2: **index point up** beside the chin,
  held (1.50–2.50 s; crop f16 index vertical). Brows furrowed throughout. INC✗;
  FDMSE53✗.
- **Spec:** Phase 1: R `fist` palm `back` target **[-0.08,0.06,0.22]** (300 ms, hold
  250 ms). Phase 2: R `point` palm `forward` target **[-0.12,0.08,0.26]** (index up by
  coupling), 320 ms, hold 550 ms → rest. Finger movement static per phase.
  Non-manual: brow `furrowed`, mouth `pursed` throughout.
- **Confidence:** frame-checked.

---

## Time / day (10)

Common: dominant right hand unless stated. Clips are single-signer holds; entry
320–400 ms, holds as listed.

### today — time
- **Evidence:** clip `1XLi2MXWjGc_1.mp4` (2.5 s, navy-polo woman). Right **index
  points DOWN** at the signer's right side, elbow bent out (0.62–1.62 s; crop f8
  index vertical down, other fingers curled), with small repeated down-taps.
  Mouth open (speaking) during hold. INC✓; FDMSE53✓ (Today).
- **Spec:** R `point`, palm `back` + `fingerDirection:[0,-1,0.1]` (index down; ⊥ to
  palm back ✓), target **[-0.22,-0.10,0.28]** (reach dx .03/dy .10/dz .28 ≈ 0.30 m ✓).
  Entry 360 ms → hold with 2 down-taps (explicit keyframes y −0.06 ↔ −0.12, 200 ms
  legs) → rest. Finger movement static point. Non-manual: mouth `open` during hold.
- **Confidence:** frame-checked form; **distinctness from `now` unresolved** — see
  Unresolved (crops f8 today / f11 now are indistinguishable; tap count is the only
  possible difference and is ±1 at 8 fps).

### tomorrow — time
- **Evidence:** clip `0DYb-qL1t0A.mp4` (2.5 s, black-polo glasses man). Sequence:
  index point forward/up (0.50–0.62 s) → index points **down** (0.75 s, the today
  locus) → index points **out/back over the right shoulder**, head turned right
  (1.00 s; crop f9) → **pinch hand held at centre chest** (1.12–1.62 s; crop f12).
  Mouth open (speaking) on phases 1/3. INC✓; FDMSE53✓ (Tomorrow).
- **Spec:** Phase 1: R `point` palm `forward` target **[-0.14,0.14,0.28]** (280 ms).
  Phase 2: point down target **[-0.18,-0.02,0.30]** palm `back`+`[0,-1,0.1]` (280 ms).
  Phase 3: point out to right side **[-0.26,0.12,0.26]** palm `down`+`fingerDirection:[-1,0.1,0.2]`
  (index → avatar-right/back-over-shoulder), head `{yaw:-18}` (320 ms, hold 250 ms).
  Phase 4: R `pinch` palm `down` target **[-0.08,0.02,0.32]** (300 ms), hold 400 ms →
  rest. Finger movement static per phase (handshape switches only). Non-manual:
  mouth `open` phases 1/3, neutral else.
- **Confidence:** frame-checked sequence; component reading (today+future-point+pinch)
  = **inferred** — verifier compares the four phases in order.

### yesterday — time
- **Evidence:** clip `3fKtgE9aQso.mp4` (2.5 s, black-polo glasses man). Right **index
  point up beside the right cheek**, head turned to his right looking at the hand
  (0.62–1.88 s; crop f9 index vertical at face side), with repeated small up-down
  flicks of the hand. INC✓; FDMSE53✓ (Yesterday).
- **Spec:** R `point` palm `forward` target **[-0.20,0.18,0.24]** (index up by
  coupling; reach ≈0.33 m ✓). Flick: y 0.18 → 0.13 → 0.18 ×2 (explicit keyframes,
  200 ms legs) → hold 300 ms → rest. Finger movement static point (flick is wrist).
  Non-manual: head `{yaw:-16}` (toward hand, avatar-right) during hold, mouth `open`.
- **Confidence:** frame-checked (flick count ~2–3 at 8 fps; ±1).

### day — time
- **Evidence:** clip `11derBixy2I_1.mp4` (2.5 s, white-shirt young man). Phase 1:
  **left forearm held horizontal across the waist** as base; right **index points up
  high** beside the head (0.38–0.62 s; crop f5). Phase 2: right hand lowers and
  **drapes claw-like over the left forearm** (0.75–1.38 s; crop f9 right claw over
  left arm). INC✗; FDMSE53✗.
- **Spec:** L `flat` palm `down` base target **[0.04,-0.14,0.32]** (appears phase 1,
  static). R phase 1: `point` palm `forward` target **[-0.20,0.22,0.24]** (300 ms,
  hold 250 ms). R phase 2: `cup` claw overrides (curls ~0.6, spread 0.4) palm `down`
  target **[0.04,-0.08,0.32]** over left forearm (340 ms), hold 500 ms → rest (both
  hands return). Finger movement: point curls static, then claw curls static.
  Non-manual neutral.
- **Confidence:** frame-checked (two-phase structure; phase-1 index-up brief — 2 frames).

### night — time
- **Evidence:** clip `0vx6xWIEP_0_1.mp4` (3.0 s, navy-polo woman). Phase 1: right
  **flat hand wipes/sweeps across the forehead/eyes**, palm back, fingers spread
  (1.00–1.38 s; crop f11 hand covering right eye/forehead). Phase 2: hand withdraws
  to the side at shoulder height, **thumb up with index pointing out to the signer's
  right** (1.50–2.38 s; crop f15), head tilts toward the hand. Mouth open. INC✓;
  FDMSE53✓ (Night).
- **Spec:** Phase 1: R `flat` spread 0.6 palm `back` target **[-0.10,0.20,0.20]**
  (palm on forehead, fingers up-left across forehead), entry 380 ms, sweep to
  **[0.02,0.20,0.20]** (320 ms). Phase 2: R `point`+thumb override 0.1, palm `down` +
  `fingerDirection:[-1,0.15,0]` (index → avatar-right), target **[-0.24,0.10,0.24]**
  (340 ms), hold 500 ms → rest. Finger movement static per phase. Non-manual: mouth
  `open` throughout, head `{tilt:8,pitch:4}` on phase 2.
- **Confidence:** frame-checked.

### evening — time
- **Evidence:** clip `32OshNWYUgE_1.mp4` (3.0 s, navy-polo woman). Right **open hand
  (fingers spread) raised high beside the head, palm forward** (0.75–1.12 s; crop f9),
  then **descends to chest height while the fingers progressively curl** to a claw/fist
  (1.25–1.88 s; crop f14 fingers closing). Mouth open (speaking). INC✓; FDMSE53✓ (Evening).
- **Spec:** R phase 1: `openSpread` spread 0.9 palm `forward` target
  **[-0.22,0.26,0.24]** (entry 380 ms, hold 300 ms). Phase 2: descend to
  **[-0.16,0.02,0.30]** palm `forward` over 420 ms **with curl progression**
  (`fingers` lerp to thumb .3/index .6/middle .65/ring .7/pinky .75, spread 0.35 —
  the filmed open→claw close = the finger movement), hold 450 ms → rest. Non-manual:
  mouth `open` during descent.
- **Confidence:** frame-checked (curl-progression is the distinctive finger movement).

### week — time
- **Evidence:** clip `3SRqBpgSrqI_1.mp4` (2.5 s, white-shirt young man). Both hands
  rise **palms-up at shoulder height** (0.62–0.88 s), then **rotate to claw-like
  palms-down at chest height**, fingers curled spread (1.00–1.62 s; crop f11 both
  claws). INC✓; FDMSE53✗.
- **Spec:** Phase 1: both `flat` palm `up` targets R **[-0.22,0.12,0.28]** /
  L **[0.22,0.12,0.28]** (entry 360 ms). Phase 2: both `cup` claw overrides (curls
  ~0.6, spread 0.6) palm `down` targets R **[-0.18,0.02,0.32]** / L **[0.18,0.02,0.32]**
  (380 ms), hold 550 ms → rest. Finger movement static per phase (rotation is wrist).
  Non-manual neutral.
- **Confidence:** frame-checked.

### month — time
- **Evidence:** clip `9ZFVsuD_DOA_1.mp4` (2.5 s, white-shirt young man). Phase 1:
  **index fingertip touches the lips/chin** (0.62–0.88 s; crop f8 hand at mouth).
  Phase 2: hand held beside the chin as a **pinch** (thumb–index ring, index up),
  held (1.00–1.62 s; crop f11 small pinch). Mouth open at phase-1 touch. INC✓;
  FDMSE53✗.
- **Spec:** Phase 1: R `point` palm `inward` + `fingerDirection:[0,0,-1]` target
  **[-0.08,0.10,0.22]** (index tip at lips), entry 360 ms, hold 250 ms. Phase 2:
  R `pinch` (pinch 0.85) palm `forward` target **[-0.14,0.08,0.26]** (320 ms), hold
  500 ms → rest. Finger movement static per phase. Non-manual: mouth `open` phase 1,
  neutral phase 2.
- **Confidence:** frame-checked.

### year — time
- **Evidence:** clip `11derBixy2I_1.mp4`-batch companion `7usxzuFAysI_1.mp4` (2.0 s,
  white-shirt young man). **Left index points UP** diagonally (viewer-right hand);
  **right hand flat/point touches/counts the left index base** (0.50–1.25 s; crop f7:
  left index up, right fingers pointing at its base). INC✓; FDMSE53✗.
- **Spec:** L `point` palm `forward` target **[0.20,0.04,0.28]** (index up by coupling,
  static base). R `point` palm `inward` + `fingerDirection:[1,0.1,0]` (index →
  avatar-left onto left finger base) target **[0.02,0.02,0.30]** (reach from right
  shoulder dx .21/dz .30 ≈ 0.37 m ✓). Entry both 360 ms → hold 550 ms → rest. Finger
  movement static point both. Non-manual neutral.
- **Confidence:** frame-checked (counting-on-finger reading inferred; motion filmed).

### now — time
- **Evidence:** clip `b7EQniqN7rs_1.mp4` (3.0 s, navy-polo woman — same signer as
  `today`). Right **index points DOWN** at the right side, elbow out (0.88–1.62 s;
  crop f11 indistinguishable from `today` crop f8). INC✗ (263-list has no `now`);
  FDMSE53✓ (Now).
- **Spec:** R `point`, palm `back` + `fingerDirection:[0,-1,0.1]`, target
  **[-0.22,-0.10,0.28]** — identical placement to `today`. Entry 360 ms → single
  down-tap (roll: press keyframe y −0.14 with `repeat:2`, 240 ms) → rest. Finger
  movement static point. Non-manual: slight smile on entry (signer), then neutral.
- **Confidence:** frame-checked form; **distinctness from `today` unresolved** (see
  `today` entry + Unresolved). Implementer encodes both as filmed; stage 3 screenshots
  will show they render near-identically — that is faithful to these two clips.

---

## Verbs (38)

### sit — action
- **Evidence:** clip `2AGfP7x3obk_1.mp4` (3.0 s, cream-polo mustache man). **Both loose
  fists at chest sides, elbows bent, press/sink downward** (0.62–2.00 s): hands rise
  to shoulder height then press down ~8 cm and hold, then lower. INC✗; FDMSE53✗.
- **Spec:** Both `fist`+thumb 0.4. Rise targets R **[-0.28,0.08,0.30]** / L
  **[0.28,0.08,0.30]** palm `inward` (340 ms). Press down to y −0.04 (360 ms), hold
  550 ms → rest. Finger movement static loose-fist curls (press is wrist/torso).
  Non-manual neutral; torso `{lean:3}` on press keyframe.
- **Confidence:** frame-checked.

### stand — action
- **Evidence:** clip `1GJkBoBf-S0_1.mp4` (3.0 s, same man). **Left flat palm-up base
  at waist; right two-finger (index+middle) points DOWN onto the left palm** ("legs
  on ground"), right elbow lifted out high, held 0.50–1.88 s with slight press.
  INC✗; FDMSE53✗.
- **Spec:** L `flat` palm `up` target **[0.06,-0.12,0.32]** (static base). R `two`,
  palm `back` + `fingerDirection:[0.2,-1,0.1]` (two fingertips down onto left palm;
  ⊥ ✓), target **[0.02,-0.02,0.30]** (reach ≈0.38 m ✓). Entry 380 ms → hold 650 ms
  (one 1.5 cm press) → rest. Finger movement static `two` curls (legs static).
  Non-manual neutral.
- **Confidence:** frame-checked. Contrast `sit` (fists press) / `walk` (same two-down,
  traverses) — all filmed by this signer.

### drink — action
- **Evidence:** clip `6X8mSzwuKWw_1.mp4` (2.5 s, cream-polo long-hair man). Right
  **cupped hand rises to the mouth and tips back as if drinking** (0.62–1.62 s):
  head tilts back, eyes close, cup hand at lips held (crop f11 cup at mouth, head
  back). INC✗; FDMSE53✓ (Drink).
- **Spec:** R `cup` palm `up` target **[-0.06,0.04,0.30]** (entry 340 ms) → rise/tilt
  to **[-0.08,0.16,0.20]** palm `[0,0.7,-0.7]` + `fingerDirection:[0,0.7,0.7]`
  (cup tipping toward mouth; ⊥ ✓ — same values as existing `water` tilt), 380 ms,
  hold 550 ms → rest. Finger movement static cup curls. Non-manual: head
  `{pitch:-10}` (back) during hold, mouth `open`.
- **Confidence:** frame-checked. Cf. existing `water` (cup-to-mouth, no head-back) —
  `drink` adds the head-back tilt; encode both as filmed.

### walk — action
- **Evidence:** clip `ERX99VRsSPA_1.mp4` (4.0 s, cream-polo mustache man). Right
  **two-finger (index+middle) points DOWN and traverses slowly across the body**
  from signer's right to left at chest height (0.50–3.12 s), fingertips stepping —
  fingers alternately spread/together with small bobs (sheet f13 spread, f17 together,
  f21 spread). Left hand rest. INC✗; FDMSE53✗.
- **Spec:** R `two` palm `back`, `fingerDirection:[0,-1,0]` (two fingertips down).
  Traverse targets: start **[-0.18,0.02,0.30]** → end **[0.12,0.02,0.30]** (reach from
  right shoulder at end dx .31/dz .30 ≈ 0.44 m ≈ 81% ✓ — keep z ≤0.30). Gait
  (explicit, per audit): alternate `fingers:{index:0,middle:0.5}` ↔
  `{index:0.5,middle:0}` with ±0.015 m y-bob, 6 steps (240 ms legs) while traversing
  (steps distributed along the traverse keyframes). Entry 360 ms → traverse+steps
  (explicit keyframes, ~240 ms/step) → rest. Finger movement: **alternating
  index/middle gait** (the filmed stepping). Non-manual neutral, gaze down at hand
  (head pitch 6).
- **Confidence:** frame-checked motion/traverse; exact gait alternation is partially
  motion-blurred at 300×300 — step count ±2, flagged low-detail for the gait component.

### run — action
- **Evidence:** clip `TkWzFh1m6KU_1.mp4` (3.5 s, same man). **Both loose fists pump
  alternately** at chest (running arms, 0.88–3.12 s), torso turning slightly
  side-to-side with the pump, head turning with it. INC✗; FDMSE53✗.
- **Spec:** Both `fist`+thumb 0.4 palm `inward`. Right-up pose R **[-0.16,0.06,0.30]** /
  L **[0.16,-0.06,0.30]**; left-up pose swapped y. Alternate explicitly ×4 legs
  (220 ms each, hands anti-phase — explicit keyframes, no `repeat`), torso
  `{yaw:-6}` ↔ `{yaw:6}` synced. Entry 360 ms → pumps → rest. Finger movement static
  fist curls (pump is wrist/torso). Non-manual: mouth `pursed`, head yaw synced ±10.
- **Confidence:** frame-checked (pump count ~4 cycles at 8 fps; ±1).

### give — action
- **Evidence:** clip `Codai31kUpE_1.mp4` (2.5 s, cream-polo long-hair man). Right
  **flat hand extends forward palm-up presenting** from centre chest
  (1.25–1.88 s), head tilts, mouth speaking. Single presentation. INC✗; FDMSE53✗.
- **Spec:** R `flat` palm `up` (fingers forward by coupling) target
  **[-0.06,-0.02,0.36]** (entry from chest rest of hand **[ -0.06,0.02,0.28]** palm
  `down` 320 ms → present 340 ms), hold 450 ms → rest. Finger movement static flat.
  Non-manual: head `{tilt:8}` + mouth `open` on present keyframe.
- **Confidence:** frame-checked. Contrast `take` (flat→fist pull-in, same signer).

### take — action
- **Evidence:** clip `4WDhqg6s8lw_1.mp4` (2.5 s, same man). Right **flat/claw hand
  reaches out palm-down, fingers pointing avatar-left** (0.50–0.62 s; crop f6), then
  **closes to a fist and pulls back to the chest** (0.75–1.50 s). Effort grimace
  (squint/teeth) during reach+pull. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `cup` claw overrides palm `down` + `fingerDirection:[1,0,0.1]`
  target **[-0.04,0.0,0.32]** (300 ms). Phase 2: curl progression to `fist`
  (`fingers` lerp thumb .3→.7/index .5→1/… over the leg) while target pulls to
  **[-0.08,0.02,0.24]** palm `inward` (360 ms), hold 400 ms → rest. Finger movement:
  **open claw → fist close synced to pull-in** (explicit curl change — the grasp).
  Non-manual: brow `furrowed`, mouth `open` (grimace) phases 1–2.
- **Confidence:** frame-checked.

### bring — action
- **Evidence:** clip `JsdNgRcC4wU_1.mp4` (2.5 s, same man, black-trim polo). **Both
  flat hands together reach out forward to the signer's left** (0.75–1.25 s; sheet
  f7–f10 arms extended, palms together/fingers pointing avatar-left), then **draw
  both hands back clasped at centre waist** (1.38–2.12 s), head follows hands then
  forward. INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `flat` palm `down`+`fingerDirection:[1,0,0]`, targets
  R **[0.06,-0.04,0.34]** / L **[0.14,-0.07,0.33]** (hands together out to left;
  right-hand reach dx .25/dz .34 ≈ 0.42 m ✓). Phase 2: draw to clasped centre
  **[-0.02,-0.12,0.30]** / **[0.04,-0.15,0.30]** (400 ms), hold 450 ms → rest. Finger
  movement static flat. Non-manual: head yaw −12 (toward reach) phase 1 → 0.
- **Confidence:** frame-checked.

### buy — action
- **Evidence:** clip `wyu_qsxDouM_1.mp4` (3.5 s, navy-polo woman). **Three filmed
  phases:** (1) right **pinch at shoulder height** (0.88–1.38 s, thumb–index pinch —
  money component); (2) right **open flat palm-forward present** at chest
  (1.50–2.00 s; crop f15 open hand); (3) **both fists rise to shoulders and hold**
  closed/gripping (2.12–3.12 s; crop f20 both fists). Mouth speaking throughout.
  INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `pinch` palm `forward` target **[-0.18,0.14,0.26]** (320 ms,
  hold 300 ms). Phase 2: R `flat` spread 0.7 palm `forward` target
  **[-0.10,0.02,0.34]** (340 ms, hold 350 ms). Phase 3: both `fist` palm `inward`
  targets R **[-0.20,0.08,0.28]** / L **[0.20,0.08,0.28]** (360 ms), hold 550 ms →
  rest. Finger movement: pinch curls static → flat open (phase-2 leg) → fist curls
  static (phase-3 switch). Non-manual: mouth `open` phases 1–2, neutral phase 3.
- **Confidence:** frame-checked sequence (3 phases firm; phase-3 "grip goods" reading
  inferred — encode as filmed). Contrast `sell` (below) and `pay`.

### sell — action
- **Evidence:** clip `qbqRDmqdD3o_1.mp4` (2.5 s, navy-polo woman). **Both flat hands
  palm-down at waist rise to chest, then rotate palms-up/outward presenting at
  shoulder height** (0.50–1.38 s), grimace (teeth), then lower. INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `flat` palm `down` targets ±**[0.16,-0.08,0.32]** (320 ms).
  Phase 2: rotate to palm `up` targets ±**[0.24,0.06,0.30]** (360 ms), hold 450 ms →
  rest. Finger movement static flat (rotation is wrist). Non-manual: brow `furrowed`,
  mouth `open` (grimace) on phase 2.
- **Confidence:** frame-checked.

### pay — banking
- **Evidence:** clip `1h164VbpnFo_1.mp4` (3.0 s, cream-polo long-hair man). Right
  **fist at chest** (0.75–1.12 s; crop f9 fist), then **extends forward-down as a
  pinch** toward viewer (1.25–1.88 s; crop f14 pinch thrust), head looks down at hand.
  INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `fist` palm `inward` target **[-0.10,0.02,0.28]** (320 ms,
  hold 300 ms). Phase 2: R `pinch` (pinch 0.8) palm `down` + `fingerDirection:[0.3,-0.4,0.85]`
  target **[-0.06,-0.04,0.38]** (340 ms), hold 450 ms → rest. Finger movement: fist
  curls → pinch curls (handshape switch over phase-2 leg). Non-manual: head
  `{pitch:10}` (looking down at hand) phase 2, mouth `pursed`.
- **Confidence:** frame-checked. Cf. existing `money` (pinch thumb-rub static at
  chest) — `pay` is the thrust action; encode both as filmed.

### speak — action
- **Evidence:** clip `Yipdqci-cG4.mp4` (2.62 s, black-polo man). Right **flat hand
  vertical at the mouth/chin, palm facing medially (to signer's left), fingers up,
  index side touching chin/lips** (0.88–2.12 s), held **still, no repetition**.
  INC✗; FDMSE53✗.
- **Spec:** R `flat` palm `inward` target **[-0.08,0.10,0.22]** (hand at chin, fingers
  up beside mouth), entry 380 ms → hold 700 ms → rest. Finger movement static flat
  (the hold is the sign — no wiggle/rub filmed). Non-manual neutral, mouth neutral.
- **Confidence:** frame-checked. Minimal pair with `talk`/`tell` (index version,
  repeated/outward) — the flat-static vs index-repeated contrast is filmed.

### talk — action
- **Evidence:** clip `qXPZr651bTY_1.mp4` (5.0 s, cream-polo mustache man). Right
  **index touches chin/mouth corner, then points out to signer's right side, repeats**
  (0.88–4.50 s): mouth-touch → side-point cycle ×~4, head turning slightly to the
  side-point. INC✗; FDMSE53✗.
- **Spec:** Cycle A (mouth): R `point` palm `inward`+`[0,0,-1]` target
  **[-0.08,0.08,0.22]**. Cycle B (out): R `point` palm `down`+`fingerDirection:[-1,0.1,0]`
  target **[-0.24,0.08,0.28]**, head `{yaw:-14}`. Timeline: A (340 ms, hold 200 ms) →
  B (300 ms, hold 250 ms) → A (280 ms) → B (280 ms, hold 250 ms) → A (280 ms) → B
  (280 ms) → rest (3 full cycles, explicit keyframes). Finger movement static point
  (repetition is wrist). Non-manual: mouth `open` on A keyframes.
- **Confidence:** frame-checked (cycle count ~3–4 at 8 fps; ±1 — encode 3).
  Distinctness from `tell` (single cycle) is repetition only — see `tell` + Unresolved.

### listen — action
- **Evidence:** clip `0uvuluJqqAM.mp4` (2.88 s, black-polo man; **opens already
  mid-sign**, hand entering at frame 1). Right **flat open hand, palm forward, beside
  the right ear, fingers up spread** (cupping ear), held 0.38–1.38 s, head forward.
  INC✗; FDMSE53✗.
- **Spec:** R `flat` spread 0.6 palm `forward` target **[-0.22,0.16,0.22]** (hand
  beside ear; reach dx .03/dy .16/dz .22 ≈ 0.27 m ✓). Entry 360 ms → hold 600 ms →
  rest. Finger movement static flat spread. Non-manual neutral, head 0 (forward —
  contrast `hear` head-turned). Left rest.
- **Confidence:** frame-checked. Pair with `hear` (below): near-identical posture,
  difference is head orientation + hold length in these clips — flagged.

### see — action
- **Evidence:** clip `UMGZsGFUVcA_1.mp4` (4.0 s, cream-polo mustache man). Right
  **two-finger (index+middle V) touches at the right eye**, then **extends outward
  (up-forward to signer's right), returns to eye, repeats ×3** (0.88–3.12 s); head
  turned to look along the point. INC✗; FDMSE53✗.
- **Spec:** Eye pose: R `two` palm `back` + `fingerDirection:[0,0.2,-1]` target
  **[-0.14,0.16,0.20]** (fingertips at right eye). Out pose: R `two` palm `forward`
  target **[-0.20,0.16,0.34]** (fingers up-out). Timeline: eye (360 ms, hold 250 ms)
  → out (300 ms, hold 250 ms) → eye (260 ms) → out (280 ms, hold 250 ms) → eye
  (260 ms) → out (280 ms) → rest (explicit keyframes). Finger movement static `two`
  curls (oscillation is wrist). Non-manual: head `{yaw:-14}` toward out-point.
- **Confidence:** frame-checked. **No `look` clip exists** — do not create a separate
  `look` entry from this form (substitution). See Unresolved.

### hear — sound
- **Evidence:** clip `CXOPG4pJxDI_1.mp4` (4.0 s, same mustache man). Right **flat open
  hand beside the right ear, palm forward/medial, head turned in profile to his
  right** (listening intently), held long (0.88–2.62 s), then lowers with fingers
  beginning to curl. INC✗; FDMSE53✗.
- **Spec:** R `flat` spread 0.6 palm `forward` target **[-0.22,0.16,0.22]** (as
  `listen`), entry 380 ms → hold 700 ms → rest. Finger movement static flat.
  Non-manual (distinguishing): head `{yaw:-22}` (profile to avatar-right) + slight
  `{pitch:2}` during whole hold, mouth neutral.
- **Confidence:** frame-checked posture; **distinctness from `listen` is head-turn +
  duration only in these clips** — encode both as filmed, flagged pair (Unresolved).

### know — action
- **Evidence:** clip `6UkQusxL7SI_1.mp4` (3.5 s; long rest lead-in to 1.12 s,
  navy-polo mustache man). Right **index points up beside the head** (1.25 s), then
  **index taps/presses the forehead/temple repeatedly** (1.50–2.38 s; sheet f13–f19
  hand at forehead bobbing). Mouth open (speaking). INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `point` palm `forward` target **[-0.16,0.22,0.24]** (300 ms,
  hold 200 ms). Phase 2: R `point` palm `inward`+`[0,0,-1]` target
  **[-0.12,0.24,0.20]** (fingertip at forehead), tap = press↔hover ×2 (explicit,
  200 ms legs: z 0.20 ↔ 0.25), hold-integrated. → rest. Finger movement static point
  (taps are fingertip presses). Non-manual: mouth `open` phase 2, brow neutral,
  head slight pitch 4.
- **Confidence:** frame-checked taps (~2–3 presses at 8 fps). Head-place family with
  `think`/`understand`: `know`=forehead taps, `think`=temple press-hold,
  `understand` (existing)=temple tap+flick — screenshot-compare all three in stage 3.

### think — action
- **Evidence:** clip `-Em79Yvwac4_1.mp4` (3.0 s, cream-polo mustache man). Right
  **index pressed to the right temple/cheek side** (0.50–1.88 s), head **tilted
  toward the hand**, eyes narrowed/closed-ish, held still, then flicks away and
  lowers. INC✗; FDMSE53✗.
- **Spec:** R `point` palm `inward` + `fingerDirection:[0,0,-1]` target
  **[-0.15,0.20,0.20]** (index at temple). Entry 380 ms → hold 700 ms (one small
  press-in 1 cm mid-hold) → flick out to **[-0.18,0.10,0.30]** (260 ms) → rest.
  Finger movement static point (press is wrist). Non-manual: head
  `{tilt:14,pitch:4}` toward hand for whole hold, brow `furrowed`, mouth `pursed`.
- **Confidence:** frame-checked. Cf. `know` (forehead, repeated, no tilt) and existing
  `understand` (temple tap + upward flick, no sustained tilt) — tilt+hold distinguishes.

### like — comparator
- **Evidence:** clip `FCMh8YKvD-8_1.mp4` (3.0 s, navy-polo mustache man). Right
  **flat hand pressed open on the centre chest, fingers spread pointing avatar-left**
  (1.00–1.50 s), face animated (mouth wide open, excited), then hand lifts/slides off
  the chest outward and lowers (1.62–2.12 s). INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `flat` spread 0.65 palm `back` + `fingerDirection:[1,0,0.15]`
  (fingers → avatar-left across chest; ⊥ ✓) target **[0.02,0.02,0.20]** (hand flat on
  chest; reach ≈0.29 m ✓). Entry 380 ms → hold 450 ms. Phase 2: lift off to
  **[-0.12,-0.02,0.32]** palm `forward` (340 ms) → rest. Finger movement static flat.
  Non-manual: mouth `open` → `smile`, brow `raised` on phase 1 (excited face).
- **Confidence:** frame-checked. Contrast `love` (both fists crossed) — clear pair.

### love — emotion
- **Evidence:** clip `LZreqlssnWQ_1.mp4` (3.0 s, same man). **Both fists crossed over
  the chest** (arms crossed, each fist at the opposite upper chest), held long
  (0.75–2.12 s), smiling, eyes closing contentedly then opening. INC✗; FDMSE53✗.
- **Spec:** Both `fist`+thumb 0.4 palm `back`: R target **[0.10,0.08,0.26]** (right
  fist crossed to left chest; reach dx .29/dz .26 ≈ 0.39 m ✓), L target
  **[-0.10,0.05,0.24]** (left fist to right chest, right-under by −y offset). Entry
  420 ms → hold 700 ms (one small squeeze: targets ∓0.01 m, 260 ms) → rest. Finger
  movement static fist curls. Non-manual: mouth `smile` whole hold, head 0.
- **Confidence:** frame-checked.

### remember — action
- **Evidence:** clip `4w6FgMm-XfU_1.mp4` (3.0 s, navy-polo mustache man). Right
  **flat hand, palm back, sweeps/presses across the forehead** (0.88–2.12 s; crop
  f13 flat palm on right forehead, fingers up), held on forehead, then lowers;
  signer smiles at release. Mouth open (recalling) during sweep. INC✗; FDMSE53✗.
- **Spec:** R `flat` palm `back` target **[-0.08,0.22,0.18]** → sweep to
  **[0.04,0.24,0.20]** (entry 360 ms + sweep 400 ms), hold 400 ms → rest. Finger
  movement static flat (sweep is wrist). Non-manual: mouth `open` during sweep →
  `smile` on release keyframe, brow `raised` mid-sweep (recall effort).
- **Confidence:** frame-checked. Pair with `forget`: remember ends on forehead+
  smile+lower; forget flicks out to a side shrug (below) — exit distinguishes.

### forget — action
- **Evidence:** clip `DpoUiyIlk2k.mp4` (3.5 s, black-polo glasses man). Right **flat
  hand wipes across the forehead** (0.62–1.38 s; crop f10 palm on forehead, fingers
  pointing avatar-left across it), then **flicks/waves out to the side, palm up**
  (shrug) (1.50–2.50 s), head tilts, mouth pursed. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back` target **[-0.02,0.24,0.18]** sweeping
  (entry+sweep 700 ms total, two keyframes). Phase 2: flick out to `flat` palm `up`
  target **[-0.26,0.02,0.30]** (320 ms), hold 500 ms → rest. Finger movement static
  flat. Non-manual: head `{tilt:10}` phase 2, mouth `pursed`, brow `furrowed`.
- **Confidence:** frame-checked (wipe+exit-flick structure firm; wipe direction
  leftward-across-forehead from crop).

### ask — action
- **Evidence:** clip `QSg-1wqJezg_1.mp4` (3.0 s, navy-polo woman; **opens mid-action**
  frame 2). Right **pinch touches at the right eye/forehead** (0.12–0.50 s; crop f4
  thumb–index pinch at eye, mouth open), then **pinch thrusts forward toward viewer**
  (0.62–1.38 s; crop f8), held, lowers. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `pinch` palm `back` target **[-0.12,0.18,0.20]** (pinch at
  eye/forehead), entry 360 ms (from rest — clip entry trimmed, implementer still
  starts at rest), hold 300 ms, brow `raised`, mouth `open`. Phase 2: thrust to
  palm `down` target **[-0.06,0.08,0.40]** (pinch tip toward viewer), 320 ms, hold
  400 ms (brow raised kept, mouth neutral). → rest. Finger movement static pinch.
- **Confidence:** frame-checked. Cf. existing `question` (pinch at **chin** → thrust):
  `ask` starts at **eye/forehead height** — filmed distinction, encode both.

### open — action
- **Evidence:** clip `3fG2P5D8Jm0_1.mp4` (2.5 s, cream-polo long-hair man). **Both flat
  hands start together at centre chest, palms facing each other** (0.38–0.88 s), then
  **sweep apart wide, palms rotating forward/up** (1.00–1.50 s), mouth "o". INC✗;
  FDMSE53✗.
- **Spec:** Phase 1: both `flat` palm `inward` targets R **[-0.05,0.04,0.28]** /
  L **[0.05,0.04,0.28]** (palms facing across midline, entry 360 ms, hold 250 ms).
  Phase 2: sweep apart to R **[-0.26,0.06,0.30]** / L **[0.26,0.06,0.30]** palm
  `forward` (380 ms), hold 450 ms → rest. Finger movement static flat. Non-manual:
  mouth `o` on phase 2.
- **Confidence:** frame-checked. Reverse of `close` (same signer) — clean pair.

### close — action
- **Evidence:** clip `RJVa8OUU9pA_1.mp4` (2.0 s, same man). **Both flat hands wide
  apart palms forward** (0.25–0.62 s), then **come together palms meeting/clasping at
  centre chest** (0.75–1.38 s), grimace, held clasped. INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `flat` spread 0.5 palm `forward` targets
  R **[-0.26,0.06,0.30]** / L **[0.26,0.06,0.30]** (entry 340 ms, hold 250 ms).
  Phase 2: together to R **[-0.04,0.02,0.30]** / L **[0.04,0.02,0.30]** palm `inward`
  (360 ms), hold 550 ms → rest. Finger movement static flat. Non-manual: brow
  `furrowed`, mouth `open` (effort grimace) through phase 2.
- **Confidence:** frame-checked.

### start — stage
- **Evidence:** clip `QmWhfW8wyMs.mp4` (4.0 s, black-polo woman). Right **flat open
  hand rises to cover the mouth/chin area, palm toward face, fingers up spread,
  thumb out** (0.88–1.62 s; crop f10), left flat hand held below at chest palm-to-
  medial as base; held, then lowers. Mouth pursed. INC✗; FDMSE53✗.
- **Spec:** L `flat` palm `inward` target **[0.08,-0.02,0.28]** (base, appears with
  phase 1, static). R `flat` spread 0.7 palm `back` target **[-0.08,0.12,0.20]**
  (palm to lower face, fingers up), entry 400 ms → hold 600 ms → rest (both return).
  Finger movement static flat spread. Non-manual: mouth `pursed` during hold.
- **Confidence:** frame-checked. Contrast `stop` (raise-then-chop onto palm) below.

### stop — stage
- **Evidence:** clip `FEi50jcTxxI_1.mp4` (2.5 s, cream-polo long-hair man). Right
  **flat hand raised palm-forward beside the face** ("stop" palm, 0.50–0.75 s), then
  **chops/rubs down onto the left flat palm-up base at chest** (0.88–1.62 s), held
  pressed, grimace. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `forward` target **[-0.20,0.16,0.26]** (300 ms,
  hold 200 ms); L joins `flat` palm `up` base **[0.06,-0.04,0.30]**. Phase 2: R
  chops to palm `down` target **[0.06,0.00,0.30]** onto left palm (320 ms), hold
  550 ms (one small press) → rest. Finger movement static flat. Non-manual: brow
  `furrowed`, mouth `open` (insistent) phases 1–2.
- **Confidence:** frame-checked.

### finish — action
- **Evidence:** clip `7LIrmOTBAok_1.mp4` (2.0 s, cream-polo long-hair man). **Both flat
  hands start clasped/crossed at centre chest** (0.50–0.75 s), then **sweep apart
  wide and down, palms up/out** (0.88–1.50 s), mouth speaking. INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `flat` palm `inward` crossed-centre targets
  R **[0.04,-0.02,0.28]** / L **[-0.02,-0.05,0.28]** (hands crossed, entry 360 ms,
  hold 250 ms). Phase 2: sweep apart-down to R **[-0.28,-0.10,0.30]** /
  L **[0.28,-0.10,0.30]** palm `up` (400 ms), hold 450 ms → rest. Finger movement
  static flat. Non-manual: mouth `open` phase 2.
- **Confidence:** frame-checked. Similar sweep to `open` but starts crossed/clasped
  and ends wide-**low palms-up** (vs open ends wide at shoulder palms-forward) —
  filmed distinction, flagged pair.

### wash — action
- **Evidence:** clip `6SgubmEkZQM_1.mp4` (3.0 s, young navy-polo man). **Left cupped
  palm-up hand at waist; right fist/loaf rubs back-and-forth over it** (0.38–1.88 s;
  crop f8 right fist over left cup, small oscillation in place). Eyes closed then
  open, mouth open at entry. INC✗; FDMSE53✗.
- **Spec:** L `cup` palm `up` target **[0.04,-0.14,0.32]** (static base). R `fist`+
  thumb 0.45 palm `down` target **[0.02,-0.08,0.32]** resting on left hand; rub =
  small x-slide ±0.025 m ×3 legs (220 ms each, explicit keyframes). Entry 340 ms →
  rub → rest. Finger movement static fist/cup curls (rub is wrist translation; no
  per-finger rub filmed). Non-manual: mouth `open` entry only.
- **Confidence:** frame-checked. Contrast existing `work` (R flat rubs horizontally
  over L forearm, 3 long strokes) — `wash` is fist-over-cup small rub at waist.

### cook — foods and drinks (CISLR category)
- **Evidence:** clip `8DJVQADbpd0_1.mp4` (2.5 s, young navy-polo man; **opens
  mid-sign**, hand already moving frame 1). Right **claw hand, palm down, elbow out
  high, pats/stirs downward repeatedly** at chest-right (0.12–1.12 s; crop f3 claw
  pointing down). Mouth open (speaking). INC✗; FDMSE53✗.
- **Spec:** R `cup` claw overrides (curls thumb .2/index .65/middle .65/ring .7/
  pinky .75, spread 0.5) palm `down` + `fingerDirection:[0.2,-1,0.15]` target
  **[-0.14,0.02,0.32]** (entry from rest 340 ms — clip entry trimmed). Stir/pat:
  y 0.02 → −0.05 → 0.02 ×3 cycles (explicit, 220 ms legs). → rest. Finger movement:
  static claw curls (pat is wrist; fingers held hooked as filmed). Non-manual: mouth
  `open` during stirring.
- **Confidence:** frame-checked motion (entry trimmed). Cf. existing `kitchen`
  phase 3 (both index flicker) — `cook` is one-handed claw stir, distinct.

### call — action
- **Evidence:** clip `GiOVSFEP2UQ.mp4` (4.38 s, black-polo glasses man). Right hand
  rises into classic **telephone Y-shape at the right ear** (thumb up at ear, pinky
  toward mouth, middle fingers curled; 1.00–2.38 s), held still, mouth open "o".
  INC✗; FDMSE53✗.
- **Spec:** R `yPhone` (existing rig shape: curls thumb 0/index 1/middle 1/ring 1/
  pinky 0, spread 0.35, thumbOut 0.9), palm `inward` +
  `fingerDirection:[1,0,0]` (pinky → avatar-left toward mouth; thumb rides up beside
  ear), target **[-0.24,0.16,0.20]**. Entry 400 ms → hold 650 ms → rest. Finger
  movement static Y curls. Non-manual: mouth `o` during hold.
- **Confidence:** frame-checked. **Same filmed form as existing `phone`** (which was
  specified from its own clip with the same Y shape) — `call`/`phone` collision is
  inherent in these two clips; encode both as filmed, flagged pair. Stage-3 rig risk:
  Y-axis orientation (thumb-up vs pinky-side) as noted for `phone`.

### live — process
- **Evidence:** clip `ea8VG_U1OM4.mp4` (4.5 s; long rest lead-in to 1.62 s,
  black-polo young man). **Both hands at collar/chest height, index fingers pointing
  DOWN-inward to the chest** (thumbs up/out, other fingers curled; crop f20 both
  index-down at chest), held long (1.88–3.25 s). INC✗; FDMSE53✗.
- **Spec:** Both `point` with thumb overrides 0.1, palm `back` +
  `fingerDirection` down-inward (R `[0.35,-1,0]`, L `[-0.35,-1,0]`), targets
  R **[-0.16,0.10,0.28]** / L **[0.16,0.10,0.28]** (index tips aim at upper chest).
  Entry 400 ms → hold 650 ms → rest. Finger movement static point curls. Non-manual
  neutral.
- **Confidence:** frame-checked (two-handed index-down hold clear in crop).

### play — action
- **Evidence:** clip `5jDsH5VpFBo.mp4` (3.5 s, black-polo glasses man). **Both hands
  at chest: thumb extended UP, index extended DOWN** (other fingers curled — each
  hand an L/gun pointing down, "holding a controller"), small repeated bob/wiggle
  (0.88–2.88 s; crop f12 both hands thumb-up/index-down clear). Slight smile.
  INC✗; FDMSE53✗.
- **Spec:** Both hands `point` with overrides
  `fingers:{thumb:0,index:0,middle:0.95,ring:1,pinky:1}`, palm `back` +
  `fingerDirection:[0,-1,0]` (index down; ⊥ ✓; thumb rides up — stage-3 check),
  targets R **[-0.16,0.04,0.32]** / L **[0.16,0.04,0.32]**. Entry 380 ms → hold with
  small synchronous bob (y ±0.02 ×2 cycles, explicit, 240 ms legs) → rest. Finger
  movement static L-curls (bob is wrist). Non-manual: mouth `smile` (slight).
- **Confidence:** frame-checked (crop clear). Rig risk: thumb-up axis under
  palm-back+index-down — stage 3 must confirm thumbs point up, not sideways.

### sing — action
- **Evidence:** clip `4fPciu-8Bmw_1.mp4` (2.5 s, young navy-polo man). Right **flat
  hand at the mouth** (0.62–0.88 s, palm toward face), then **sweeps out to the side
  raised, palm forward, fingers up** beside the head (1.00–1.62 s), mouth open
  (singing), held, lowers. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back` target **[-0.08,0.08,0.20]** (at mouth,
  entry 340 ms, hold 200 ms). Phase 2: sweep out to palm `forward` target
  **[-0.24,0.14,0.26]** spread 0.5 (360 ms), hold 500 ms → rest. Finger movement
  static flat. Non-manual: mouth `open` throughout, head `{pitch:-4}` phase 2.
- **Confidence:** frame-checked. Contrast `speak` (flat at mouth, static, no sweep).

### laugh — gesture
- **Evidence:** clip `N0HOc0gJyRs_1.mp4` (3.0 s, navy-polo mustache man). **Both open
  hands rise palms-forward at chest sides, head throws back laughing** (0.62–1.38 s),
  hands **flutter/bob beside the face** (fingers spread, small rapid bounce,
  1.50–2.00 s), then settle smiling with hands lowering to chest sides. INC✗;
  FDMSE53✗.
- **Spec:** Both `openSpread` spread 0.85 palm `forward` targets
  R **[-0.24,0.10,0.28]** / L **[0.24,0.10,0.28]**. Entry 380 ms → raised hold with
  flutter: y ±0.025 alternating both hands together ×3 legs (200 ms each, explicit)
  → settle **[±0.20,0.02,0.30]** hold 300 ms → rest. Finger movement static spread
  curls (flutter is wrist bob; no per-finger sequence filmed at 8 fps — do not invent
  finger-by-finger wiggle). Non-manual: head `{pitch:-12}` (thrown back) + mouth
  `open` during flutter → head 0 + mouth `smile` on settle.
- **Confidence:** frame-checked (flutter count ~3 bobs; ±1).

### cry — behavior
- **Evidence:** clip `-oy6L89CeWU_1.mp4` (3.0 s, navy-polo mustache man; **opens
  mid-sign** — both hands already at cheeks frame 1). **Both index fingers touch the
  cheeks below the eyes** (tear tracks), held 0.12–1.62 s with scrunched face (brows
  furrowed, mouth downturned), hands slide slightly down cheeks then lower.
  INC✗; FDMSE53✗.
- **Spec:** Both `point` palm `inward` + `fingerDirection:[0,0,-1]`, targets
  R **[-0.10,0.12,0.20]** / L **[0.10,0.12,0.20]** (index tips at cheeks under eyes;
  entry from rest 380 ms — clip entry trimmed). Hold 600 ms, slide down 2 cm
  (280 ms), hold 200 ms → rest. Finger movement static point. Non-manual: brow
  `furrowed`, mouth `pursed` (downturned proxy — no grimace enum; flagged
  approximation), head pitch 6.
- **Confidence:** frame-checked (mid-sign trim noted).

### smile — action
- **Evidence:** clip `NoKq5zdDsQk.mp4` (3.12 s, black-polo glasses man). Right hand
  **index touches at the mouth corner, then slides outward along the jaw to the
  jaw corner** (smile-line trace; 1.00–2.25 s; crop f14 index horizontal along jaw,
  thumb up at cheek), held at jaw corner smiling broadly. INC✗; FDMSE53✗.
- **Spec:** R `point`+thumb override 0.15, palm `inward` + `fingerDirection:[1,0.05,0]`
  (index → avatar-left along jaw; ⊥ ✓). Phase 1 target **[-0.06,0.08,0.20]** (at
  mouth corner, entry 360 ms) → slide to **[-0.02,0.06,0.22]** (320 ms), hold 550 ms
  → rest. Finger movement static point (trace is wrist slide). Non-manual: mouth
  `smile` phase 2 (broad), brow neutral.
- **Confidence:** frame-checked.

### tell — action  (say-variant check: no `say` clip exists)
- **Evidence:** clip `3kbyPG13anw_1.mp4` (3.5 s, cream-polo mustache man — same signer
  as `talk`). Right **index touches chin/mouth, then points out to signer's right
  side and holds** (0.62–2.50 s): **one** mouth→out cycle, then lowers. Head turns
  with the out-point. INC✗; FDMSE53✗. **No standalone CISLR `say` gloss exists**
  (searched: only `essay`/`hearsay` contain the string) — `tell` is the filmed
  variant; `say` as a separate entry is unresolved (below).
- **Spec:** Phase A: R `point` palm `inward`+`[0,0,-1]` target **[-0.08,0.08,0.22]**
  (entry 360 ms, hold 300 ms). Phase B: point out R palm `down`+`fingerDirection:[-1,0.1,0]`
  target **[-0.24,0.08,0.28]**, head `{yaw:-14}` (320 ms), hold 600 ms → rest.
  Finger movement static point. Non-manual: mouth `open` on phase A.
- **Confidence:** frame-checked single cycle. Cf. `talk` (same trajectory ×3 cycles):
  tell/talk distinction in these clips is repetition count only — flagged pair.

---

## Adjectives (22)

Smiling/furrowing specs use the rig enums; where the signer grimaces beyond the enums
(`sad` downturn, `difficult` strain), the closest enum is stated and flagged.

### bad — quality
- **Evidence:** clip `4joUJiIztMI_1.mp4` (3.5 s, cream-polo mustache man). Phase 1:
  right **index points UP** beside the face (0.88–1.25 s; crop f9). Phase 2: hand
  lowers to chest as an **L/gun: index pointing avatar-left-down, thumb extended out**
  (1.38–2.62 s; crop f15). Brows furrowed, grimace throughout. INC✓; FDMSE53✓ (Bad).
- **Spec:** Phase 1: R `point` palm `forward` target **[-0.14,0.14,0.26]** (320 ms,
  hold 250 ms). Phase 2: R `point` with overrides
  `fingers:{thumb:0.05,index:0,middle:0.95,ring:1,pinky:1}`, palm `down` +
  `fingerDirection:[0.9,-0.3,0.1]` (index → left-down; thumb rides out), target
  **[-0.10,0.0,0.32]** (340 ms), hold 550 ms → rest. Finger movement static per phase.
  Non-manual: brow `furrowed`, mouth `pursed` throughout.
- **Confidence:** frame-checked. Trajectory (up→gun-at-chest) distinguishes from
  `fast` (fist→gun thrust) and `wrong` (index arc point-left) — flagged trio.

### happy — emotion
- **Evidence:** clip `Jarh1WMa868_1.mp4` (3.0 s, same man). **Both claw/cup hands rise
  from centre waist outward-up to chest sides, palms facing body, fingers spread**
  (0.62–2.12 s), held wide with elbows out; mouth open excited. INC✓; FDMSE53✓ (Happy).
- **Spec:** Both `cup` claw overrides (curls ~0.55, spread 0.65) palm `back`:
  centre start **[-0.06,-0.12,0.32]** / **[0.06,-0.12,0.32]** (entry leg) → wide
  **[-0.28,0.04,0.30]** / **[0.28,0.04,0.30]** (420 ms), hold 600 ms → rest. Finger
  movement static claw curls. Non-manual: mouth `open` → `smile`, brow `raised` on
  arrival (excited face).
- **Confidence:** frame-checked. Contrast `sad` (one hand, closes) / `big` (flat open).

### sad — emotion
- **Evidence:** clip `P3LobzeDo9E_1.mp4` (3.0 s, same man). Right **claw hand at chest,
  fingers spread** (0.75–1.12 s), then **fingers curl closed to a fist at centre
  chest while head tilts down** (1.25–2.50 s), held drooped. INC✓; FDMSE53✓ (Sad).
- **Spec:** R phase 1: `cup` claw (curls ~0.55, spread 0.65) palm `back` target
  **[-0.08,0.04,0.28]** (340 ms, hold 250 ms). Phase 2: curl progression to `fist`
  (`fingers` lerp to ~0.9 curls over leg) at same target (360 ms), hold 550 ms →
  rest. Finger movement: **open claw → fist close** (explicit curl change on phase-2
  leg — the closing-in). Non-manual: head `{pitch:10,tilt:10}` droop, mouth `pursed`,
  brow `furrowed` on phase 2.
- **Confidence:** frame-checked.

### angry — emotion
- **Evidence:** clip `1-wpwyfm1Mg_1.mp4` (3.0 s, same man). Right **flat hand wipes
  across the forehead** (0.75–1.12 s), then **sweeps out high to the side, palm
  forward raised beside the head** (1.38–2.12 s), angry face (furrowed, mouth open
  teeth). INC✓; FDMSE53✓ (Angry).
- **Spec:** Phase 1: R `flat` palm `back` target **[-0.08,0.22,0.18]** (entry 360 ms,
  hold 200 ms). Phase 2: sweep out to palm `forward` target **[-0.26,0.18,0.26]**
  spread 0.6 (360 ms), hold 550 ms → rest. Finger movement static flat. Non-manual:
  brow `furrowed`, mouth `open` throughout, head pitch 4 phase 2.
- **Confidence:** frame-checked. Cf. `remember`/`forget` (forehead wipe ends low/on
  forehead) — `angry` ends high palm-forward at the side.

### tired — sensation
- **Evidence:** clip `-SVSp2VtfRw_1.mp4` (3.12 s, young navy-polo man). **Both flat
  hands press on the shoulders/upper chest** (0.62–1.50 s), then **slide down the
  chest to the waist drooping** (1.62–2.00 s), head/eyes drooping. INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `flat` spread 0.5 palm `back` targets
  R **[-0.16,0.10,0.24]** / L **[0.16,0.10,0.24]** (on shoulders; entry 380 ms,
  hold 400 ms). Phase 2: slide down to y −0.14 (420 ms), hold 350 ms → rest. Finger
  movement static flat. Non-manual: head `{pitch:12}` droop phase 2, mouth `open`
  (slack) → neutral, eyes proxy = head pitch (no eye enum).
- **Confidence:** frame-checked. Contrast `difficult` (claw clutch + strain, no slide).

### hot — sensation
- **Evidence:** clip `-RTVD5tM__A_1.mp4` (2.5 s, young navy-polo man). Both flat hands
  palm-down at waist (0.88–1.12 s), then right hand **flicks up open palm-forward at
  shoulder height** (1.25–1.88 s; crop f13: right open hand raised, left flat claw
  low at waist), mouth wide "o". INC✓; FDMSE53✗.
- **Spec:** L `flat` palm `down` target **[0.14,-0.14,0.30]** (base, static from
  phase 1). R phase 1: `flat` palm `down` **[ -0.10,-0.12,0.32]** (300 ms). R phase 2:
  flick up to `flat` spread 0.7 palm `forward` **[-0.18,0.08,0.30]** (260 ms — quick
  flick leg), hold 500 ms → rest. Finger movement static flat (flick is wrist).
  Non-manual: mouth `o` phase 2, brow `raised`.
- **Confidence:** frame-checked (flick frames motion-blurred; end pose clear in crop).

### cold — sensation
- **Evidence:** clip `8FkwA1OENww_1.mp4` (2.5 s, young navy-polo man). **Both fists
  raised at shoulder height, hunched, with a small shiver tremble** (0.50–1.62 s),
  mouth pursed "o"/teeth. INC✓; FDMSE53✗.
- **Spec:** Both `fist` palm `inward` targets R **[-0.18,0.06,0.28]** /
  L **[0.18,0.06,0.28]**. Entry 360 ms → hold with shiver: alternate y ±0.012 m ×4
  legs (160 ms each, explicit, both hands synchronous) → rest. Finger movement static
  fist curls (tremble is wrist). Non-manual: torso `{lean:4}` hunch, mouth `pursed`,
  head pitch 6.
- **Confidence:** frame-checked (shiver count ~4 trembles at 8 fps; ±1).

### big — attribute
- **Evidence:** clip `BFYTOi2N1w8.mp4` (2.75 s, black-polo man). **Both open hands
  start centre waist, sweep UP and OUT wide to shoulder height sides, palms forward,
  fingers spread** (0.50–1.38 s), held wide. INC✗ exact (`biglarge` merged);
  FDMSE53✗.
- **Spec:** Both `openSpread` spread 0.9 palm `forward`: centre start
  **[-0.06,-0.08,0.32]** / **[0.06,-0.08,0.32]** → wide **[-0.34,0.14,0.28]** /
  **[0.34,0.14,0.28]** (420 ms; reach dx .15/dy .14/dz .28 ≈ 0.35 m ✓), hold 550 ms →
  rest. Finger movement static openSpread. Non-manual neutral.
- **Confidence:** frame-checked. Contrast `small` (palms-in close), `ready` (opens low).

### small — quality
- **Evidence:** clip `PZONaOEO8AQ_1.mp4` (3.0 s, young navy-polo man). **Both flat
  hands, palms facing each other, rise at waist sides then hold close together at
  chest** (~10 cm gap between palms, fingers up; 1.25–2.38 s). Mouth pursed "o".
  INC✗; FDMSE53✗.
- **Spec:** Both `flat` spread 0.4 palm `inward` (palms face each other across
  midline): start ±**[0.20,-0.10,0.30]** → close hold R **[-0.07,0.02,0.32]** /
  L **[0.07,0.02,0.32]** (400 ms), hold 600 ms → rest. Finger movement static flat.
  Non-manual: mouth `o`→`pursed` during hold.
- **Confidence:** frame-checked.

### new — quality
- **Evidence:** clip `fCC3_lRJ2es_1.mp4` (3.0 s, young navy-polo man). Right **flat
  hand sweeps up beside the head** (0.75–1.12 s), then **sweeps down across the chest,
  palm down** (1.25–1.88 s), mouth open (speaking). INC✓; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `forward` target **[-0.20,0.20,0.24]** (300 ms,
  hold 200 ms). Phase 2: sweep down-across to palm `down` target
  **[0.06,-0.02,0.30]** (`fingerDirection:[1,0,0]` fingers pointing avatar-left;
  ⊥ ✓) (380 ms), hold 400 ms → rest. Finger movement static flat. Non-manual: mouth
  `open` phases 1–2.
- **Confidence:** frame-checked.

### old — time (CISLR category)
- **Evidence:** clip `g8--b-O60kM.mp4` (3.62 s; long rest lead-in to 1.62 s,
  black-polo bearded man). Right hand raised beside head **oscillates between flat
  palm-up and fist-with-thumb-back-over-shoulder** (1.75–3.12 s; crop f18: thumb
  pointing back over shoulder, fingers curled), head tilted toward hand, eyes
  closed wearily. INC✓; FDMSE53✗.
- **Spec:** R base target **[-0.22,0.24,0.24]** beside head. Alternate explicitly ×3
  cycles (240 ms legs): A `flat` palm `up` (fingers forward) ↔ B `fist`+thumb 0.05
  palm `down` (fist back-flick — thumb axis rig-risk, stage-3 check). Entry 380 ms →
  oscillate → rest. Finger movement: flat-open ↔ fist+thumb curl switch per leg
  (the filmed flick). Non-manual: head `{tilt:16,pitch:4}` toward hand whole hold,
  mouth `pursed`.
- **Confidence:** frame-checked oscillation (~3 flicks at 8 fps); thumb-back direction
  is the rig-risk parameter.

### young — attribute
- **Evidence:** clip `OBHeVltjXT0_1.mp4` (3.0 s, young navy-polo man). Right **flat
  palm-down hand at chest height rises to head height** (height-measure; 0.62–1.62 s:
  hand horizontal palm-down moving up beside face), then lowers back to chest.
  Mouth open. INC✓; FDMSE53✗.
- **Spec:** R `flat` palm `down` (fingers forward): chest target
  **[-0.14,-0.02,0.30]** (entry 320 ms) → rise to **[-0.18,0.20,0.26]** (400 ms),
  hold 400 ms → lower to chest (320 ms) → rest. Finger movement static flat.
  Non-manual: mouth `open` during rise.
- **Confidence:** frame-checked. Contrast `old` (palm-up/thumb-back flick + tilt).

### beautiful — attribute
- **Evidence:** clip `QJDOHjM9eb8.mp4` (2.62 s, black-polo bearded man). **LEFT hand
  dominant:** left **flat hand strokes down the face/chin** (0.38–0.75 s, palm to
  lower face), then **left flat hand raises beside the face palm-forward, fingers
  up** presenting (0.88–1.62 s), smiling throughout. INC✓; FDMSE53✗.
- **Spec:** L `flat` spread 0.6 palm `back` target **[0.10,0.12,0.20]** (on lower
  face; entry 360 ms, hold 250 ms) → raise to palm `forward` target
  **[0.22,0.14,0.26]** beside face (340 ms), hold 550 ms → rest. Right hand rest
  throughout. Finger movement static flat. Non-manual: mouth `smile` whole sign.
- **Confidence:** frame-checked. **Left-dominant — implementer must use the `left:`
  hand pose, not mirrored right-hand defaults.**

### fast — attribute
- **Evidence:** clip `SGsTDG4Awfk_1.mp4` (3.0 s, young navy-polo man). Right **fist
  rises at the shoulder** (1.12–1.50 s), then **extends as an L/gun pointing
  avatar-left** (index to his left, thumb out; 1.62–2.00 s; crop f15 gun sideways).
  Quick single thrust. Mouth open. INC✓; FDMSE53✗.
- **Spec:** Phase 1: R `fist` palm `inward` target **[-0.18,0.12,0.26]** (300 ms,
  hold 200 ms). Phase 2: R `point` with overrides
  `fingers:{thumb:0.05,index:0,middle:0.95,ring:1,pinky:1}`, palm `down` +
  `fingerDirection:[1,0.1,0.2]` (index → avatar-left), target **[-0.10,0.04,0.32]**
  (240 ms — fast leg), hold 400 ms → rest. Finger movement static per phase.
  Non-manual: mouth `open` phase 2, brow `furrowed` (effort).
- **Confidence:** frame-checked. Cf. `bad` (index-up → gun at chest): trajectory
  distinguishes; end gun shape similar — flagged trio with `wrong`.

### slow — attribute
- **Evidence:** clip `BUt4lIrC0E8_1.mp4` (3.5 s, young navy-polo man). Right **flat
  hand, palm back, slides slowly DOWN the right cheek** (1.00–2.25 s; sheet f10–f17
  hand covering cheek descending to jaw), then pulls away palm-forward at chest
  (2.38–2.88 s). Mouth pursed (effort). The slowness is filmed (long slide).
  INC✓; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back` target **[-0.10,0.16,0.20]** (on cheek;
  entry 360 ms) → **slow slide** to **[-0.08,0.02,0.22]** over 700 ms (single long leg
  — do not shorten; duration is part of the sign). Phase 2: pull out to palm
  `forward` **[-0.12,-0.02,0.32]** (300 ms), hold 300 ms → rest. Finger movement
  static flat. Non-manual: mouth `pursed` during slide.
- **Confidence:** frame-checked.

### easy — comparator
- **Evidence:** clip `Q4WiRFOlOu0_1.mp4` (2.5 s, young navy-polo man). Right **flat
  palm-down hand at chest sweeps UP and OUT to the side, palm rotating forward,
  raised beside head** (0.88–1.88 s), grimace easing to relief smile. INC✗;
  FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `down` target **[-0.08,0.0,0.32]** (entry 320 ms).
  Phase 2: sweep up-out to palm `forward` target **[-0.24,0.14,0.28]** (400 ms),
  hold 450 ms → rest. Finger movement static flat. Non-manual: brow `furrowed` →
  neutral, mouth `pursed` → `smile` on phase 2 (effort→relief as filmed).
- **Confidence:** frame-checked. Contrast `difficult` (both-hands shoulder clutch).

### difficult — attribute
- **Evidence:** clip `JW9yPJ2REK0_1.mp4` (2.5 s, young navy-polo man). **Both claw
  hands clutch/press on the shoulders** (0.50–1.50 s), held with strain grimace
  (furrowed, teeth), then release. INC✗; FDMSE53✗.
- **Spec:** Both `cup` claw overrides (curls ~0.65, spread 0.5) palm `back` targets
  R **[-0.18,0.10,0.24]** / L **[0.18,0.10,0.24]** (on shoulders). Entry 380 ms →
  hold 650 ms with one squeeze press (targets y −0.015, 240 ms) → rest. Finger
  movement static claw curls. Non-manual: brow `furrowed`, mouth `pursed`
  (strain proxy), head pitch 5.
- **Confidence:** frame-checked. Contrast `tired` (flat hands slide down drooping).

### right — spatial position (DIRECTIONAL sense, as filmed)
- **Evidence:** clip `IOp7Ml6b4sk.mp4` (2.88 s, black-polo glasses man). **Left arm
  crosses the waist palm-down; right hand extends palm-up out to the signer's RIGHT
  side** (0.62–2.12 s; sheet f8–f18: right palm-up at far viewer-left = signer's
  right, left hand crossed below), head turned to his right looking at the right
  hand. INC✗; FDMSE53✓ (Right). **Sense note:** CISLR category is "spatial position"
  — this is directional RIGHT, not "correct". Encode as filmed; do not use for
  "correct" without human check (Unresolved).
- **Spec:** R `flat` palm `up` target **[-0.30,-0.08,0.28]** (out to avatar-right;
  reach dx .11/dy .08/dz .28 ≈ 0.31 m ✓). L `flat` palm `down` target
  **[0.02,-0.16,0.30]** crossed at waist (static base). Entry both 380 ms → hold
  650 ms → rest. Finger movement static flat both. Non-manual: head `{yaw:-18}`
  toward right hand.
- **Confidence:** frame-checked (directional sense). "Correct/right-answer" sense
  unresolved — see Unresolved.

### wrong — comparator
- **Evidence:** clip `LUwTvq8IlG8_1.mp4` (3.0 s, cream-polo mustache man). Right
  **index points up** beside face (0.62–0.88 s), then **sweeps horizontally pointing
  avatar-left across the face** (1.12–1.75 s; crop f13 index horizontal across),
  then lowers pointing down-left (1.88–2.50 s). INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `point` palm `forward` **[-0.14,0.14,0.26]** (280 ms).
  Phase 2: R `point` palm `down` + `fingerDirection:[1,0.05,0.1]` (index →
  avatar-left) target **[-0.02,0.08,0.30]** (340 ms), hold 350 ms. Phase 3: lower
  pointing down-left target **[-0.10,-0.06,0.30]** (300 ms) → rest. Finger movement
  static point. Non-manual: brow `furrowed`, mouth `pursed` throughout.
- **Confidence:** frame-checked (arc up→left→down firm; end index-point, thumb curled
  — distinguishes from `bad`/`fast` gun ends).

### ready — abstract
- **Evidence:** clip `1dsbO78Qh5I.mp4` (3.38 s, black-polo bald man). **Both claw/cup
  hands at centre chest rise slightly, then OPEN to flat spread wide at the sides,
  palms forward** (0.62–1.88 s), held wide low, then lower. INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `cup` (claw-ish curls ~0.5) palm `forward` targets
  R **[ -0.08,0.04,0.32]** / L **[0.08,0.04,0.32]** (320 ms). Phase 2: open to
  `openSpread` spread 0.9 palm `forward` wide-low R **[-0.30,-0.04,0.28]** /
  L **[0.30,-0.04,0.28]** (400 ms), hold 600 ms → rest. Finger movement: cup curls →
  open curls (opening progression over phase-2 leg). Non-manual neutral, mouth
  `pursed` (set face).
- **Confidence:** frame-checked. Cf. `free` (claw→open→claw-close again) and `big`
  (open hands expand up-wide) — `ready` ends wide-low held; flagged trio.

### busy — behavior
- **Evidence:** clip `C-rIgD-yIvg.mp4` (5.38 s; long rest lead-in to 1.62 s,
  black-polo woman). **Both flat hands, palms facing each other at centre
  waist/chest, rub back-and-forth palm-to-palm** (1.75–3.62 s; sheet f14–f29 hands
  vertical rubbing), mouth pursed. INC✗; FDMSE53✗.
- **Spec:** Both `flat` palm `inward` (palms facing across midline) targets
  R **[-0.04,-0.04,0.32]** / L **[0.04,-0.04,0.32]** (hands vertical centre). Rub:
  alternate targets ±x 0.015 m (hands slide against each other) ×4 legs (200 ms each,
  explicit, anti-phase micro-slide) integrated in hold 700 ms → rest. Finger
  movement static flat (rub is wrist slide; true palm-contact rub is rig-limited —
  encode slide as filmed). Non-manual: mouth `pursed`.
- **Confidence:** frame-checked (rub count ~4–5 slides at 8 fps; ±1).

### free — behavior
- **Evidence:** clip `EYWI_5mkrbc_1.mp4` (3.5 s, white-top woman). **Both claw hands
  at chest** (1.12–1.62 s), then **open outward to flat/fingers-spread beside the
  shoulders** (1.75–2.00 s), then **close back to claw** (2.12 s) and lower.
  INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `cup` claw (curls ~0.6, spread 0.5) palm `back` targets
  R **[-0.12,0.02,0.28]** / L **[0.12,0.02,0.28]** (340 ms). Phase 2: open to `flat`
  spread 0.7 palm `forward` wide R **[-0.26,0.08,0.28]** / L **[0.26,0.08,0.28]**
  (360 ms), hold 300 ms. Phase 3: close back to claw targets (320 ms) → rest.
  Finger movement: claw curls → open curls → claw curls (explicit open/close
  progressions — the release-and-regrip). Non-manual neutral.
- **Confidence:** frame-checked. Cf. `ready` (ends open-held) — `free` re-closes;
  flagged pair.

---

## Daily nouns (22) + variants (4)

### tea — foods and drinks
- **Evidence:** clip `XqH46D16YDI_1.mp4` (2.5 s, young navy-polo man). **Left flat
  palm-up "saucer" at waist/chest centre; right pinch/cup hand raised above it at
  mouth height** as if holding a cup (0.62–1.50 s; crop f10: left palm-up saucer,
  right pinch/cup above). Small bob of the cup hand. INC✗; FDMSE53✗.
- **Spec:** L `flat` palm `up` target **[0.04,-0.06,0.32]** (saucer base, static).
  R `pinch` (pinch 0.7, cup-ish curls thumb .4/index .6/middle .7/ring .8/pinky .85)
  palm `down` target **[-0.06,0.06,0.30]** above saucer (entry 360 ms), hold 550 ms
  with one small bob (y ±0.015, 220 ms) → rest. Finger movement static pinch/cup.
  Non-manual neutral, mouth slight open entry.
- **Confidence:** frame-checked (saucer+cup structure clear in crop).

### milk — foods and drinks
- **Evidence:** clip `3T5RJ1_NFrM_1.mp4` (2.5 s, young navy-polo man). **Both hands
  pinch/squeeze with alternating downward tugs at shoulder/chest height** (milking
  mime; 0.62–1.62 s; crop f10 hands blur-moving at shoulders, pinch posture).
  INC✗; FDMSE53✗.
- **Spec:** Both `pinch` (pinch 0.75) palm `down`: R-up pose R **[-0.16,0.08,0.28]** /
  L **[0.16,-0.02,0.30]**; alternate R-down/L-up (y ∓0.08 tug) ×2 full alternations
  (explicit, 260 ms legs). Entry 340 ms → tugs → rest. Finger movement: static pinch
  curls per hand (tug is wrist; squeeze pulse optional via pinch 0.7↔0.9 on tug legs
  — encode pulse, it is the squeezing). Non-manual neutral.
- **Confidence:** frame-checked **low-detail** (hands motion-blurred at 300×300;
  alternating tug motion firm, exact pinch-vs-fist contact unreadable — verifier
  compares alternating-tug silhouette at shoulders).

### rice — foods and drinks
- **Evidence:** clip `8tgBgXrOn6Y_1.mp4` (2.5 s, young navy-polo man). **Left cupped
  palm-up hand at waist; right flat/claw fingers rub/scoop over the left palm**
  (grains; 0.62–1.88 s; sheet f7–f16 right fingers over left cup), repeated small
  rub strokes, head down watching. INC✗; FDMSE53✗.
- **Spec:** L `cup` palm `up` target **[0.04,-0.12,0.32]** (base grain pile, static).
  R `flat`→claw (curls ~0.5, spread 0.4) palm `down` +
  `fingerDirection:[0.3,-1,0.1]` target **[0.02,-0.04,0.32]** over left palm; rub =
  small x-slide ±0.02 m ×3 legs (220 ms each, explicit). Entry 340 ms → rub → rest.
  Finger movement static claw curls (rub is wrist). Non-manual: head `{pitch:10}`
  (watching hands), mouth neutral.
- **Confidence:** frame-checked.

### bread — foods and drinks
- **Evidence:** clip `LWiXmjFqjIU_1.mp4` (2.5 s, young navy-polo man). Right **flat/
  fist hand slides/swipes across the LEFT upper arm/chest** (0.50–1.50 s; crop f8
  right hand blurred across left shoulder/arm — slicing/spreading mime), single
  sweep then hold at chest. INC✗; FDMSE53✗.
- **Spec:** R `flat` palm `down` target sweep **[0.16,0.10,0.26]** (at left shoulder)
  → **[0.0,-0.02,0.30]** across chest (entry 340 ms + sweep 380 ms), hold 400 ms →
  rest. Left hand rest (the left arm is the surface — avatar's own left arm stays
  down; hand targets the left-shoulder locus as filmed). Finger movement static flat.
  Non-manual neutral.
- **Confidence:** frame-checked **low-detail** (hand motion-blurred mid-sweep;
  sweep path firm, exact palm orientation ± rig-risk — verifier compares cross-body
  sweep silhouette).

### shirt — wearable
- **Evidence:** clip `EYhsfoO3_ME_1.mp4` (3.0 s, navy-polo woman). Right **flat hand
  tugs/pulls at the right collar/shoulder** (small downward tug hold; 0.75–2.62 s),
  face slightly strained. INC✓; FDMSE53✗.
- **Spec:** R `flat` palm `down`+`fingerDirection:[0.85,-0.2,0.1]` (fingers pointing
  avatar-left/down at collar) target **[-0.14,0.10,0.24]** (at right collar).
  Entry 380 ms → tug down 2 cm (300 ms) → hold 500 ms → rest. Finger movement static
  flat. Non-manual: brow `furrowed` slight, mouth `pursed`.
- **Confidence:** frame-checked.

### village — geography
- **Evidence:** clip `8yWcdPX31pM_1.mp4` (3.0 s, cream-polo long-hair man; **opens
  already mid-sign** — both hands raised frame 1). **Both flat hands palms-forward
  raised at shoulder/face height sides, fingers up, small bounce** (0.38–2.00 s),
  held, lower. INC✗; FDMSE53✗.
- **Spec:** Both `flat` spread 0.5 palm `forward` targets R **[-0.28,0.14,0.26]** /
  L **[0.28,0.14,0.26]** (reach ≈0.33 m ✓). Entry from rest 360 ms (clip entry
  trimmed — implementer still starts at rest; bounce from sheet) → hold 600 ms with
  one small synchronous y-bob (±0.02, 240 ms) → rest. Finger movement static flat.
  Non-manual neutral, mouth open entry (speaking).
- **Confidence:** frame-checked (trimmed entry noted). Contrast `city` (claw expand).

### city — geography
- **Evidence:** clip `4oJ4RzPUxyQ_1.mp4` (2.5 s, young navy-polo man). **Both claw
  hands start fingertips-meeting at centre chest, then open/spread outward wide to
  the sides** (0.12–1.12 s; sheet f5 centre claws → f8 wide claws), held, lower.
  INC✓; FDMSE53✗.
- **Spec:** Phase 1: both `cup` claw (curls ~0.6, spread 0.55) palm `forward`
  targets R **[-0.05,0.04,0.32]** / L **[0.05,0.04,0.32]** (entry 340 ms, hold 200 ms).
  Phase 2: expand to R **[-0.28,0.02,0.30]** / L **[0.28,0.02,0.30]** (400 ms),
  hold 450 ms → rest. Finger movement static claw curls. Non-manual neutral,
  mouth `pursed`.
- **Confidence:** frame-checked.

### market — geography
- **Evidence:** clip `zSXKZb2Frqc_1.mp4` (2.5 s, young navy-polo man). **Both flat
  hands palm-down at centre chest sweep OUT wide to the sides** (presenting stalls;
  0.62–1.62 s), hold wide with swoop return toward centre. INC✓; FDMSE53✗.
- **Spec:** Phase 1: both `flat` spread 0.6 palm `down` centre targets
  R **[-0.08,0.02,0.32]** / L **[0.08,0.02,0.32]** (entry 340 ms). Phase 2: sweep
  wide to R **[-0.32,0.04,0.28]** / L **[0.32,0.04,0.28]** (400 ms; reach ≈0.33 m ✓),
  hold 500 ms → rest. Finger movement static flat. Non-manual: mouth `pursed`.
- **Confidence:** frame-checked. Contrast `city` (claw, starts centre-meet).

### car — transport
- **Evidence:** clip `Rty4lN6R8LY_1.mp4` (2.5 s, young navy-polo man). **Left flat
  palm-up base low; right fist oscillates forward-back above it** (steering/driving;
  0.62–1.62 s; crop f8 right fist raised gripping, left palm-up base edge). INC✓;
  FDMSE53✗.
- **Spec:** L `flat` palm `up` target **[0.10,-0.10,0.30]** (base). R `fist`
  palm `down` target oscillating x −0.02 ↔ 0.08 at **[-0.02,-0.02,0.32]** over base
  (explicit ×2 legs, 240 ms each). Entry 340 ms → oscillate → rest. Finger movement
  static fist. Non-manual neutral, mouth slight open.
- **Confidence:** frame-checked.

### train — transport
- **Evidence:** clip `6ZaYY0vo6pk_1.mp4` (3.0 s, navy-polo mustache man). **Both flat
  hands vertical, palms facing each other at chest sides, fingers up, move
  together-apart repeatedly** (chugging/wheels; 0.38–2.38 s), mouth speaking.
  INC✓; FDMSE53✗.
- **Spec:** Both `flat` palm `inward` (palms face across midline): apart targets
  R **[-0.20,0.02,0.30]** / L **[0.20,0.02,0.30]**; together targets
  R **[-0.08,0.02,0.32]** / L **[0.08,0.02,0.32]**. Timeline: apart (340 ms) →
  together (240 ms) → apart (240 ms) → together (240 ms) → apart (240 ms), hold
  300 ms → rest (explicit keyframes; ~2.5 cycles as filmed). Finger movement static
  flat. Non-manual: mouth `open` (speaking) throughout.
- **Confidence:** frame-checked. Cf. existing `bus` (R two into static L flat) —
  `train` is two-handed chug both-move; distinct.

### road — transport
- **Evidence:** clip `wa6VGunvMoo.mp4` (3.12 s, black-polo glasses man). Phase 1:
  right **index touches/points at the temple** (0.38–0.88 s; crop f6 index at temple).
  Phase 2: **both flat hands palm-down extend forward/down at chest sides**
  (road plane stretching ahead; 1.00–2.12 s; crop f11 both palms-down forward),
  then thumbs rotate up briefly (2.12–2.25 s) and lower. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `point` palm `inward`+`[0,0,-1]` target **[-0.14,0.22,0.20]**
  (index at temple; entry 360 ms, hold 300 ms). Phase 2: both `flat` palm `down`
  targets R **[-0.24,0.02,0.34]** / L **[0.24,0.02,0.34]** (fingers forward by
  coupling; 400 ms), hold 600 ms → rest. Finger movement static per phase.
  Non-manual neutral.
- **Confidence:** frame-checked sequence (phase-1 temple component reading unknown —
  encode as filmed; do not interpret). Cf. `place` (same signer, face phase differs).

### place — spatial position
- **Evidence:** clip `xBLGhif1BWI.mp4` (3.12 s, black-polo glasses man — same signer
  as `road`). Phase 1: right **two-finger (index+middle) horizontal at the face**,
  fingers pointing avatar-left, left **flat palm-up below at chest** (0.62–1.38 s;
  crop f8). Phase 2: **both hands meet at centre — left palm-up base, right
  two-fingers crossing/tapping over it** (1.50–2.50 s; crop f16 fingers crossed over
  palm). INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `two` palm `down` + `fingerDirection:[1,0.1,0]` target
  **[-0.08,0.14,0.24]**; L `flat` palm `up` target **[0.06,-0.02,0.30]** (340 ms,
  hold 350 ms). Phase 2: R `two` palm `down`+`[0.7,-0.6,0.2]` target
  **[0.04,0.04,0.30]** crossing over left base (360 ms), hold 550 ms → rest. Finger
  movement static `two`/flat. Non-manual neutral.
- **Confidence:** frame-checked sequence (component readings inferred; encode phases).

### job — profession
- **Evidence:** clip `JSEGoqKaQM0.mp4` (4.88 s; long rest lead-in to 1.75 s,
  black-polo woman). Phase 1: **both pinch hands meet at centre chest** (1.88–2.25 s;
  crop f19 both pinches facing). Phase 2: **right pinch raises and holds at shoulder
  height**, left hand lowers to waist fist (2.38–3.62 s; crop f24 right pinch up).
  INC✓; FDMSE53✗.
- **Spec:** Phase 1: both `pinch` palm `down` targets R **[-0.06,0.04,0.32]** /
  L **[0.06,0.04,0.32]** (entry 360 ms, hold 350 ms). Phase 2: R `pinch` raises to
  **[-0.16,0.14,0.28]** (340 ms), L lowers to `fist` **[0.10,-0.10,0.30]**; hold
  550 ms → rest. Finger movement static pinch curls. Non-manual: mouth `o` on
  phase-2 lift only.
- **Confidence:** frame-checked.

### bed — utility item
- **Evidence:** clip `PWuJv2FHsvA_1.mp4` (4.0 s, cream-polo mustache man). Phase 1:
  right **flat palm-back on the right cheek, head tilts onto hand** (pillow;
  0.62–2.12 s). Phase 2: **both flat hands palm-down sweep out wide at waist**
  (bed surface; 2.62–3.38 s). INC✓; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back` target **[-0.12,0.14,0.20]** (palm on right
  cheek), entry 400 ms, head `{tilt:18,pitch:8}` toward hand, hold 600 ms. Phase 2:
  lift head/hand, both `flat` palm `down` sweep to R **[-0.28,-0.14,0.30]** /
  L **[0.28,-0.14,0.30]** (420 ms), hold 450 ms → rest. Finger movement static flat.
  Non-manual: mouth neutral; head tilt is phase-1 sign component → neutral phase 2.
- **Confidence:** frame-checked. Cf. existing `sleep` (both-flat pillow stack, no
  phase 2) — `bed` is one-hand pillow + surface sweep; distinct filmed sequence.

### bathroom — construction
- **Evidence:** clip `3uHfsQnqReY_1.mp4` (5.0 s, cream-polo mustache man). Phase 1:
  right **flat hand presses/washes over the top of the head** (0.88–1.88 s; crop f11
  palm on crown). Phase 2: **both index fingers point UP at chest sides**, held long
  with slight bounce (2.12–4.12 s; crop f22 both index-up), then pinch together and
  lower. INC✓; FDMSE53✓ (Bathroom).
- **Spec:** Phase 1: R `flat` palm `down` target **[-0.08,0.32,0.22]** (palm on crown;
  reach dy .32/dz .22 ≈ 0.39 m ✓), entry 400 ms, hold 550 ms. Phase 2: both `point`
  palm `forward` targets R **[-0.14,0.04,0.32]** / L **[0.14,0.04,0.32]** (index up),
  360 ms, hold 600 ms with one small y-bob (200 ms) → pinch-close **[±0.05,0.02,0.32]**
  `pinch` (280 ms) → rest. Finger movement static per phase. Non-manual neutral.
- **Confidence:** frame-checked sequence. **Pair with existing `toilet`** (flat sweep
  down right side): bathroom (wash-head + index-up) is a different filmed form —
  encode both, flag variety pair for human check.

### price — banking
- **Evidence:** clip `kfTE4DFPuN4_1.mp4` (2.5 s, white-shirt mustache man). Right
  **curled ball hand (loose fist/pinch) extended toward viewer at chest height**,
  held 0.62–1.62 s with tiny jiggle (crop f10 fist-ball foreshortened; pinch-vs-fist
  unreadable at 300×300). INC✓; FDMSE53✗.
- **Spec:** R loose `fist` with overrides `fingers:{thumb:0.4,index:0.8,middle:0.9,ring:1,pinky:1}`
  (reads as ball hand; do NOT use table `pinch` ring — crop shows curled ball),
  palm `forward`, target **[-0.08,0.02,0.36]** (extended toward viewer). Entry 380 ms →
  hold 600 ms with small rub pulse (thumb 0.4↔0.55 ×2 legs, 200 ms — money-rub
  family approximation, flagged) → rest. Finger movement: subtle thumb pulse only.
  Non-manual neutral.
- **Confidence:** frame-checked **low-detail** (extended ball-hand + hold firm;
  pinch-vs-fist + rub unreadable at 300×300 — stage 3 compares extended-ball
  silhouette at chest; human check listed in Unresolved). Cf. existing `money`
  (pinch thumb-up at chest, rub) — `price` hand is more extended/forward.

### birth — stage
- **Evidence:** clip `9yuJzZDgPRw_1.mp4` (4.5 s, navy-polo woman). **Both hands
  palm-up cupped at waist sides wide, fingers curled up cradling**, held long static
  (1.12–3.88 s; crop f15 both cupped hands low-wide). INC✗; FDMSE53✗.
- **Spec:** Both `cup` palm `up` targets R **[-0.20,-0.16,0.30]** /
  L **[0.20,-0.16,0.30]**, spread 0.35. Entry 400 ms → hold 700 ms (no rocking —
  static as filmed) → rest. Finger movement static cup curls. Non-manual neutral,
  head pitch 4 (looking down at hands).
- **Confidence:** frame-checked. Cf. existing `baby` (cup hands closer at waist,
  rocking ×3) — `birth` is wider/lower/static; flagged pair, encode both as filmed.

### birthday — event
- **Evidence:** clip `IUj1aN_hzQ8_1.mp4` (3.0 s; frames 1–2 are a title card
  "Calendar Items" — signer from frame 3, white-shirt young man). Phase 1: **both
  fists at centre chest** (1.00–1.25 s). Phase 2: **both flat hands press palm-to-
  palm together at centre chest** (namaste/wish; 1.38–2.38 s), held, lower.
  INC✗; FDMSE53✗ (no birthday title in local lists).
- **Spec:** Phase 1: both `fist` palm `inward` targets R **[-0.08,0.02,0.32]** /
  L **[0.08,0.02,0.32]** (entry 340 ms, hold 250 ms). Phase 2: both `flat` palm
  `inward` pressed together same targets (360 ms), hold 600 ms → rest. Finger
  movement static per phase. Non-manual neutral.
- **Confidence:** frame-checked (title-card frames ignored).

### god — religious
- **Evidence:** clip `SqjG2lMm-NU_1.mp4` (2.5 s, young navy-polo man). Phase 1: right
  **index points UP high beside the head**, signer looks up (0.62–1.00 s). Phase 2:
  **both hands press palm-to-palm (namaste) at chin/chest**, slight bow
  (1.12–1.88 s). INC✓; FDMSE53✗.
- **Spec:** Phase 1: R `point` palm `forward` target **[-0.20,0.26,0.24]** (300 ms,
  hold 250 ms), head `{pitch:-10}` (look up). Phase 2: both `flat` palm `inward`
  pressed targets R **[-0.04,0.06,0.26]** / L **[0.04,0.06,0.26]** (380 ms), hold
  550 ms with head `{pitch:6}` bow → rest. Finger movement static per phase.
- **Confidence:** frame-checked.

### temple — religious
- **Evidence:** clip `k8gt1UnMkR4_1.mp4` (3.0 s, young navy-polo man). Phase 1:
  **both hands namaste palm-to-palm at chin** (1.00–1.38 s). Phase 2: hands separate
  rising beside the head palms-forward (1.62–1.88 s), then **fingertips meet forming
  a peak/triangle over the forehead** (2.00–2.62 s), held. INC✓; FDMSE53✗.
- **Spec:** Phase 1: both `flat` palm `inward` pressed R **[-0.04,0.08,0.24]** /
  L **[0.04,0.08,0.24]** (entry 360 ms, hold 300 ms). Phase 2: both `flat` palm
  `forward` rise to **[-0.18,0.20,0.24]** / **[0.18,0.20,0.24]** (340 ms, hold 200 ms).
  Phase 3: fingertips peak — both `flat` palm `inward`+`fingerDirection` up-inward
  (R `[0.5,0.85,0]`, L `[-0.5,0.85,0]`; ⊥ to inward ±X palms ✓) targets
  R **[-0.10,0.24,0.22]** / L **[0.10,0.24,0.22]** (360 ms), hold 500 ms → rest.
  Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked sequence (peak phase firm).

### church — religious
- **Evidence:** clip `yHgMtQOPid4_1.mp4` (3.0 s, young navy-polo man). Phase 1: right
  **flat hand wipes across the forehead/eyes** (0.62–1.12 s). Phase 2: **both hands
  rise to the forehead, fingertips meeting in a peak** (1.62–2.25 s), held.
  INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back` sweep across forehead target
  **[-0.04,0.22,0.20]** (entry+sweep 600 ms, two keyframes). Phase 2: both `flat`
  peak at forehead exactly as `temple` phase 3 (R **[-0.10,0.24,0.22]** /
  L **[0.10,0.24,0.22]`, palm `inward` + up-inward fingerDirections), 400 ms,
  hold 550 ms → rest. Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked. **Pair with `temple`/`mosque`:** all three share the
  forehead-peak end; distinguish by phase 1 (church=forehead wipe, temple=namaste,
  mosque=chin-touch→peak→wide sweep) — encode sequences as filmed, flag trio.

### mosque — religious
- **Evidence:** clip `RQ02eJz61lk_1.mp4` (3.0 s, young navy-polo man). Phase 1: right
  hand **touches chin/mouth** (0.75–1.25 s). Phase 2: **both hands rise to forehead
  peak** (1.38–1.62 s). Phase 3: **hands sweep OUT wide to the sides, palms forward**
  (1.75–2.38 s), held wide. INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `back` target **[-0.08,0.08,0.20]** (at chin;
  entry 360 ms, hold 300 ms). Phase 2: both `flat` peak as `temple` phase 3
  (400 ms, hold 250 ms). Phase 3: sweep wide both `flat` spread 0.6 palm `forward`
  R **[-0.30,0.12,0.28]** / L **[0.30,0.12,0.28]** (400 ms), hold 500 ms → rest.
  Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked sequence (see `church` trio note).

### fruits — foods and drinks  (variant for absent `fruit`)
- **Evidence:** clip `Yu6K4sXguXs_1.mp4` (3.5 s; **frames 1–2 different signer +
  fade splice** — `fruits` signer is navy-polo woman from frame 5). Right **flat
  hand, palm back, pressed to the right cheek/jaw** (fingers up; 1.50–2.62 s; crop
  f17 flat palm on cheek), held, lowers. **No standalone CISLR `fruit` gloss**
  (only `fruits`, `jackfruit`, etc.). INC✗; FDMSE53✗.
- **Spec:** R `flat` palm `back` target **[-0.11,0.12,0.20]** (palm on right jaw/
  cheek, fingers up). Entry 380 ms → hold 650 ms → rest. Finger movement static flat.
  Non-manual neutral, mouth slight open (tasting mime as filmed — keep neutral;
  do not add eating mouth).
- **Confidence:** frame-checked. Implementer: gloss key `fruits`; singular `fruit`
  alias is a main-agent decision (Unresolved) — do not invent a distinct singular form.

### vegetables — foods and drinks  (variant for absent `vegetable`)
- **Evidence:** clip `8WAJ_vejYOo.mp4` (4.0 s, black-polo woman). Phase 1: both hands
  gesture open (1.12 s), then **both hands index+middle (`two`) point medially at
  each other at centre chest** (1.38–2.00 s; crop f16 two-fingers per hand pointing
  inward). Phase 2: **both index point UP wide at the sides** (2.12–3.00 s; crop f21
  index-up at side). Mouth pursed. **No standalone `vegetable` gloss** in CISLR.
  INC✗; FDMSE53✗.
- **Spec:** Phase 1: both `two` palm `back` + `fingerDirection` medial (R `[1,0.1,0]`,
  L `[-1,0.1,0]`; ⊥ ✓) targets R **[-0.10,0.04,0.30]** / L **[0.10,0.04,0.30]**
  (entry 380 ms, hold 400 ms). Phase 2: both `point` palm `forward` targets
  R **[-0.26,0.08,0.28]** / L **[0.26,0.08,0.28]** (index up; 380 ms), hold 550 ms →
  rest. Finger movement static per phase. Non-manual: mouth `pursed` throughout.
- **Confidence:** frame-checked (phase-2 second finger unreadable — single index up
  as cropped; motion firm). Singular alias = main-agent decision (Unresolved).

### cloth — wearable  (variant for absent `clothes`)
- **Evidence:** clip `GM5YzHlNbtQ_1.mp4` (4.0 s, navy-polo woman). Phase 1: right
  **flat hand sweeps/smooths across the chest** palm-down (0.88–2.12 s). Phase 2:
  **both hands open palm-up presenting wide at waist sides** (2.25–3.38 s).
  **No `clothes` gloss** (INCLUDE has `clothing`). INC✗ exact (`clothing` merged);
  FDMSE53✗.
- **Spec:** Phase 1: R `flat` palm `down`+`fingerDirection:[1,0,0]` sweep target
  **[-0.02,0.04,0.28]** (entry+sweep 700 ms total). Phase 2: both `flat` palm `up`
  targets R **[-0.20,-0.14,0.30]** / L **[0.20,-0.14,0.30]** (400 ms), hold 550 ms →
  rest. Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked. `clothes` alias = main-agent decision (Unresolved).

### cycle — transport  (variant for absent `bicycle`)
- **Evidence:** clip `I5A2blkb1T8_1.mp4` (2.5 s, young navy-polo man). **Both fists
  pedal alternately** (one up/one down circling at waist, like bicycle pedals;
  0.38–1.62 s), anti-phase ×~3 cycles. **No `bicycle` CISLR gloss** (only
  `bicycle shorts`); INCLUDE label `bicycle` exists but no local clip. INC✓
  (`bicycle` label, no clip checked); FDMSE53✗.
- **Spec:** Both `fist` palm `down`: pose A R **[-0.14,-0.06,0.32]** / L
  **[0.14,-0.16,0.30]**; pose B swapped y. Alternate explicitly ×3 cycles (220 ms
  legs, anti-phase — explicit keyframes). Entry 360 ms → pedals → rest. Finger
  movement static fist curls (pedalling is wrist circles). Non-manual neutral.
- **Confidence:** frame-checked. `bicycle` alias from `cycle` = main-agent decision
  (Unresolved) — do not invent a distinct bicycle form.

---

## Lexicalised phrases (3) — full filmed specs

### good night — greeting (phrase entry, do not compose)
- **Evidence:** clip `zxwuZPkYjrQ.mp4` (3.0 s, black-polo woman). **Phase 1 (GOOD):
  right thumbsUp at chest** (0.88–1.25 s). **Phase 2 (NIGHT): right flat hand raises
  HIGH beside the head, palm forward, fingers up spread** (1.38–1.88 s). **Phase 3:**
  hand lowers palm-down to rest at side (2.00–2.38 s). Slight smile throughout.
  INC✗; FDMSE53✗.
- **Spec:** Phase 1: R `thumbsUp` palm `forward` target **[-0.12,0.02,0.32]**
  (entry 340 ms, hold 300 ms). Phase 2: R `flat` spread 0.7 palm `forward` target
  **[-0.24,0.26,0.26]** (380 ms), hold 400 ms. Phase 3: lower to palm `down` target
  **[-0.20,-0.12,0.30]** (340 ms) → rest. Finger movement: thumbsUp curls → flat open
  (switch over phase-2 leg) → static flat. Non-manual: mouth `smile` phases 1–2.
- **Confidence:** frame-checked (three-phase structure firm; NOT fRing like
  good-morning/afternoon — do not copy those entries).

### welcome — greeting (phrase entry)
- **Evidence:** clip `UJHjwQ7yclM.mp4` (2.75 s, black-polo mustache man). Right
  **flat palm-up hand extends forward low presenting** (fingers pointing avatar-left,
  palm up; 0.75–2.00 s), slight bob, head looks at hand then forward. INC✗;
  FDMSE53✓ (Welcome).
- **Spec:** R `flat` palm `up` + `fingerDirection:[0.9,0,0.25]` target
  **[-0.04,-0.10,0.36]** (extended forward-low; reach dz .36/dx .15 ≈ 0.39 m ✓).
  Entry 380 ms → present hold 650 ms (one 1.5 cm bob) → rest. Finger movement static
  flat. Non-manual: head `{pitch:6}` (looking at hand) on entry → neutral hold.
- **Confidence:** frame-checked.

### excuse me — action (phrase entry, do not compose with `me`)
- **Evidence:** clip `SMEVutE0yBw.mp4` (3.62 s; rest lead-in to 1.50 s, black-polo
  woman). Right **pinch hand at centre chest height: index extended up, thumb–index
  pinch, middle/ring/pinky curled** (1.62–2.62 s; crop f17 index-up pinch clear,
  exact thumb contact at 300×300 limit). Mouth pursed, slight furrow (apologetic).
  INC✗; FDMSE53✗.
- **Spec:** R `pinch` with overrides
  `fingers:{thumb:0.35,index:0.25,middle:0.9,ring:1,pinky:1}`, `pinch:0.6`, palm
  `forward`, target **[-0.10,0.0,0.32]**. Entry 380 ms → hold 650 ms → rest. Finger
  movement static pinch curls. Non-manual: mouth `pursed`, brow `furrowed` slight
  during hold.
- **Confidence:** frame-checked **low-detail** (index-up pinch silhouette firm;
  thumb–index contact exactness unreadable at 300×300 like `six` — verifier compares
  index-up pinch silhouette at chest; human close-up listed in Unresolved).

---

## Daily sentences (scope list) — gloss sequences

Rules applied: components must be existing 101 glosses or implementable above;
ISl order notes give **wh-final** and **negation-before-verb** (precedent: existing
`where are you going` → [you, go, where]; `i don't understand` → [i, not, understand]).
Phrase-level non-manual scoping (question face spanning tokens) remains a known
app-level limitation (finger audit §4) — sequences below do not claim it. Confidence
per sentence = components frame-checked (FC) + order inferred (INF), unless flagged.
"Skipped" words follow INTERFACES tokeniser rules (a/an/the/is/am/are skipped;
do/does skipped in questions) — listed so the implementer/main agent sees them.

| Sentence | Gloss sequence (recommended ISL order) | Notes | Confidence |
|---|---|---|---|
| good evening | [good, evening] | Both components exist (good existing, evening new). **Not** parallel to lexicalised good-morning/afternoon fRing forms — composition only; no CISLR `good evening` clip exists. | FC components; INF order/form |
| sit down | [sit] + **down UNRESOLVED** | `sit` new covers the posture; standalone `down` was not frame-checked this session (FDMSE53 has Down, CISLR down clip unexamined). Do not invent. | sit FC; down unresolved |
| how old are you | [you, old, how] | Wh-final (`how` last, per existing where-correction precedent). Components: you existing, old new, how new. | FC components; INF order |
| where do you live | [you, live, where] | Wh-final. you existing, live new, where existing. | FC components; INF order |
| i don't know | [i, not, know] | Negation before verb (precedent [i, not, understand]). i/not existing, know new. | FC components; INF order |
| i know | [i, know] | i existing, know new. | FC components; INF order |
| thank you very much | [thank you] + **very/much UNRESOLVED** | `thank you` lexicalised existing. No standalone `very`/`much` gloss frame-checked (`how much` is a composite entry). | thank-you FC; very/much unresolved |
| you are welcome | [welcome] | `welcome` is itself the lexicalised greeting clip; `are` skipped by tokeniser. Adding [you, welcome] is possible but the filmed form is the single present-hand greeting. | welcome FC; composition INF |
| help me | [help, me] | Both existing. | FC (existing entries); INF order |
| give me water | [give, me, water] | give new, me/water existing. English imperative order kept (no phrase clip); ISL verb-final alternative [me, water, give] is possible — main-agent choice. | FC components; INF order |
| let's go | [go] + **let UNRESOLVED** | `go` existing. No `let`/`let's` gloss checked; do not invent. | go FC; let unresolved |
| happy birthday | [happy, birthday] | Both new/implementable; `birthday` alone is the lexicalised CISLR gloss (strongest match for the word birthday). Tokeniser longest-phrase: "happy birthday" → [happy, birthday]. | FC components; INF order |
| see you later | [see, you] + **later UNRESOLVED** | see new (eye two-finger), you existing. `later` has no CISLR clip (Unresolved). | see/you FC; later unresolved |
| take care | [take] + **care UNRESOLVED** | take new. No `care` gloss in scope/dictionary/clips checked. | take FC; care unresolved |
| be careful | **careful UNRESOLVED** (be skipped) | No `careful` gloss checked — sentence cannot be composed yet. | unresolved |
| don't worry | [not] + **worry UNRESOLVED** | not existing (don't→not, never skip not). No `worry` gloss checked. | not FC; worry unresolved |
| i love you | [i, love, you] | i/you existing, love new. S-V-O as typed; no phrase clip. | FC components; INF order |
| i like you | [i, like, you] | i/you existing, like new. | FC components; INF order |
| what is this | [this, what] | Wh-final recommended (`what` last, cf. what-is-your-name composite WHAT-final segment). this new, what existing; `is` skipped. English-order alternative [what, this] is the card form — main-agent choice, wh-final is the ISL-noted order. | FC components; INF order |
| where is … | […, where] | Template: content gloss(es) first, `where` sentence-final (existing precedent). `is` skipped. WHERE sign itself carries furrow/open/yaw internally. | FC components; INF order |

Sentences with **any unresolved component** (do not claim coverage): `sit down`
(down), `thank you very much` (very/much), `let's go` (let), `see you later` (later),
`take care` (care), `be careful` (careful), `don't worry` (worry). For these, the
tokeniser will correctly show "No sign: …" for the missing word once the implementable
components exist — that is the honest outcome, per project rules.

---

## 1. IMPLEMENTABLE LIST (implementer adds ONLY these)

All entries: `confidence: "needs-review"`, source = CISLR clip uid in the entry +
dataset codes there. Timeline = phases listed + REST ends. "FC" = frame-checked
(single signer); "FC-low" = frame-checked, handshape detail low at 300×300;
"pair" = filmed near-collision with the named sign (encode both as filmed).

| # | Gloss | One-line spec | Evidence |
|---|---|---|---|
| 1 | your | R fist thrust forward to addressee, hold | FC |
| 2 | we | R thumb-hand arc right-shoulder → left across chest | FC |
| 3 | he | R index at R cheek slide up → thumbsUp forward | FC (pair she) |
| 4 | she | R flat palm on R cheek → thumbsUp forward | FC (pair he) |
| 5 | they | R index point avatar-left side locus, head turns | FC |
| 6 | his | R fist at chin → fist thrust forward | FC |
| 7 | her | R flat stroke down R cheek → thumb-up+index forward L | FC (thumb-axis risk) |
| 8 | their | R thumbsUp at throat → fist forward-left | FC |
| 9 | our | R thumb-arc → thumb-fist press centre chest | FC |
| 10 | it | R index point down-left low locus | FC (splice noted) |
| 11 | this | R index DOWN near-space + thumb up, tap | FC |
| 12 | that | R index forward to viewer, thrust, head down point | FC |
| 13 | how | R fist+thumb-medial at R shoulder, furrowed | FC (thumb-axis risk) |
| 14 | which | R pinch at chin → open palm-forward present, head back | FC |
| 15 | whose | R fist at chin → index up beside chin | FC |
| 16 | today | R index DOWN at side + down-taps ×2 | FC (pair now) |
| 17 | tomorrow | R point fwd → down → back-over-shoulder → pinch chest | FC sequence |
| 18 | yesterday | R index up at cheek + up-down flicks ×2, head to hand | FC |
| 19 | day | L forearm base; R index-up → R claw drapes over L arm | FC |
| 20 | night | R flat wipe across forehead → index/thumb point to R side | FC |
| 21 | evening | R open hand high → descend with finger-curl close | FC |
| 22 | week | 2H palms-up shoulders → rotate claw palms-down chest | FC |
| 23 | month | R fingertip at lips → pinch held at chin | FC |
| 24 | year | L index-up; R point touches/counts L finger base | FC |
| 25 | now | R index DOWN at side (single tap) — same locus as today | FC (pair today) |
| 26 | sit | 2H loose fists sides press/sink down, hold | FC |
| 27 | stand | L palm-up base; R two-fingers DOWN onto L palm, hold | FC |
| 28 | drink | R cup to mouth + head-back tilt hold | FC (pair water) |
| 29 | walk | R two-down traverses body + alternating finger gait steps | FC (gait low-detail) |
| 30 | run | 2H fists alternate pump ×4, torso yaw synced | FC |
| 31 | give | R flat palm-up present forward low, hold | FC |
| 32 | take | R claw reach out → fist-close pull to chest (grasp curl) | FC |
| 33 | bring | 2H flat together reach out-left → clasp centre waist | FC |
| 34 | buy | R pinch → R open present → 2H fists at shoulders | FC sequence |
| 35 | sell | 2H flat down waist → rotate up/out present, grimace | FC |
| 36 | pay | R fist chest → pinch thrust forward-down | FC |
| 37 | speak | R flat vertical static at mouth/chin, long hold | FC (pair talk/tell) |
| 38 | talk | R index mouth ↔ side-point cycle ×3 | FC (pair tell) |
| 39 | listen | R flat spread beside ear hold, head forward | FC (pair hear) |
| 40 | see | R two-finger eye-touch ↔ out-point ×3 | FC |
| 41 | hear | R flat beside ear hold, head profile to hand | FC (pair listen) |
| 42 | know | R index up → fingertip taps forehead ×2 | FC (head-family) |
| 43 | think | R index press temple hold + head tilt, flick out | FC (head-family) |
| 44 | like | R flat press centre chest → lift off outward | FC |
| 45 | love | 2H fists crossed over chest hug hold | FC |
| 46 | remember | R flat sweep/press forehead hold → lower+smile | FC (pair forget) |
| 47 | forget | R flat wipe forehead → flick out palm-up shrug | FC (pair remember) |
| 48 | ask | R pinch at eye/forehead → pinch thrust forward | FC (pair question) |
| 49 | open | 2H flat palms-in centre → sweep apart wide | FC (pair close) |
| 50 | close | 2H flat wide → palms meet/clasp centre | FC (pair open) |
| 51 | start | R flat spread up at lower face + L flat base below | FC |
| 52 | stop | R palm-forward raise → chop onto L palm-up base | FC |
| 53 | finish | 2H clasped centre → sweep apart wide-low palms-up | FC (pair open) |
| 54 | wash | R fist small rub over L cupped palm-up ×3 | FC |
| 55 | cook | R claw palm-down pat/stir down ×3 at chest-R | FC (trimmed entry) |
| 56 | call | R Y-phone at ear hold (existing yPhone) | FC (pair phone) |
| 57 | live | 2H index DOWN-inward at chest hold | FC |
| 58 | play | 2H thumb-up + index-down L hands, bob ×2 | FC (thumb-axis risk) |
| 59 | sing | R flat at mouth → sweep out raised palm-forward | FC |
| 60 | laugh | 2H openSpread raised, head back, flutter bob ×3 | FC |
| 61 | cry | 2H index at cheeks under eyes hold + grimace | FC (trimmed entry) |
| 62 | smile | R index traces mouth-corner → along jaw, hold+smile | FC |
| 63 | tell | R index mouth → side-point single cycle hold | FC (pair talk; say unresolved) |
| 64 | bad | R index up → gun (index+thumb) at chest pointing left-down | FC (trio fast/wrong) |
| 65 | happy | 2H claws waist-centre → expand wide chest sides | FC |
| 66 | sad | R claw chest → curl-close fist + head droop | FC |
| 67 | angry | R flat forehead wipe → sweep high palm-forward side | FC |
| 68 | tired | 2H flat on shoulders → slide down chest drooping | FC |
| 69 | hot | R open flick up palm-forward; L flat claw low base, mouth-o | FC |
| 70 | cold | 2H fists shoulders hunch + shiver tremble ×4 | FC |
| 71 | big | 2H openSpread centre-waist → expand wide up, hold | FC |
| 72 | small | 2H flat palms-in close together chest hold | FC |
| 73 | new | R flat sweep up beside head → down across chest | FC |
| 74 | old | R raised beside head flat↔thumb-back flick ×3 + head tilt | FC (thumb-axis risk) |
| 75 | young | R flat palm-down chest → rise to head height → back | FC |
| 76 | beautiful | **L** flat stroke face → raise palm-forward beside face | FC (left-dominant) |
| 77 | fast | R fist shoulder → gun thrust pointing avatar-left (fast leg) | FC (trio bad/wrong) |
| 78 | slow | R flat slow slide down cheek (long leg) → pull out | FC |
| 79 | easy | R flat chest → sweep up-out palm-forward, relief smile | FC |
| 80 | difficult | 2H claws clutch shoulders + strain grimace hold | FC |
| 81 | right | R palm-up out to signer's right + L crossed waist (DIRECTIONAL) | FC (sense flagged) |
| 82 | wrong | R index up → point avatar-left across face → down-left | FC (trio bad/fast) |
| 83 | ready | 2H cup centre chest → open wide-low palms-forward hold | FC (trio free/big) |
| 84 | busy | 2H flat palm-to-palm centre rub slides ×4 | FC |
| 85 | free | 2H claw chest → open wide → re-close claw | FC (pair ready) |
| 86 | tea | L palm-up saucer; R pinch/cup above at mouth height | FC |
| 87 | milk | 2H pinch alternating down-tug squeezes ×2 (milking) | FC-low (blur) |
| 88 | rice | L cup base; R fingers rub/scoop over L palm ×3 | FC |
| 89 | bread | R flat sweep across L shoulder/arm across chest | FC-low (blur) |
| 90 | shirt | R flat tug at own R collar/shoulder hold | FC |
| 91 | village | 2H flat palms-forward raised sides + small bounce | FC (trimmed entry) |
| 92 | city | 2H claws centre-meet → expand wide sides | FC |
| 93 | market | 2H flat down centre → sweep wide sides present | FC |
| 94 | car | L palm-up base; R fist oscillate above ×2 (steering) | FC |
| 95 | train | 2H flat palms-in chest chug together-apart ×2.5 | FC |
| 96 | road | R index at temple → 2H flat palm-down forward plane | FC sequence |
| 97 | place | R two-finger at face + L palm-up → fingers cross over base | FC sequence |
| 98 | job | 2H pinches centre chest → R pinch raises hold shoulder | FC |
| 99 | bed | R flat cheek-pillow head-tilt → 2H flat sweep wide waist | FC (pair sleep) |
| 100 | bathroom | R flat wash crown → 2H index-up chest hold → pinch | FC (pair toilet) |
| 101 | price | R ball-hand extended toward viewer hold + rub pulse | FC-low (pinch/fist unreadable) |
| 102 | birth | 2H cup palms-up wide low cradle static hold | FC (pair baby) |
| 103 | birthday | 2H fists chest → palms pressed namaste chest hold | FC |
| 104 | god | R index up high (look up) → 2H namaste bow | FC |
| 105 | temple | 2H namaste chin → rise sides → fingertips peak forehead | FC (trio church/mosque) |
| 106 | church | R forehead wipe → 2H fingertips peak forehead | FC (trio) |
| 107 | mosque | R chin touch → peak → sweep wide palms-forward | FC (trio) |
| 108 | fruits | R flat palm-back pressed on R cheek/jaw hold | FC (fruit alias undecided) |
| 109 | vegetables | 2H two medial centre → 2H index-up wide sides | FC (vegetable alias undecided) |
| 110 | cloth | R flat sweep chest → 2H palm-up present wide waist | FC (clothes alias undecided) |
| 111 | cycle | 2H fists pedal alternate circles ×3 | FC (bicycle alias undecided) |
| 112 | good night | thumbsUp → flat high beside head → lower | FC phrase |
| 113 | welcome | R flat palm-up present forward-low hold | FC phrase |
| 114 | excuse me | R index-up pinch at chest hold, pursed/furrowed | FC-low (thumb contact) phrase |

(114 implementable. Absent-as-standalone glosses `whom/later/daily/look/say/dance`
and singular aliases excluded — see Unresolved.)

## 2. UNRESOLVED LIST (do NOT implement; exact check a human must do)

1. **today vs now distinctness** — crops (today f8, now f11, same signer) are
   indistinguishable point-down forms; only a possible tap-count difference (±1 at
   8 fps) separates the specs above. *Check:* ISLRTC dictionary or FDMSE full-list
   videos for `today`/`now` side-by-side at full resolution (FDMSE titles Today/Now,
   https://cs.rkmvu.ac.in/~isl/) — record tap count and hand height. Until then both
   entries render near-identically (faithful to these clips).
2. **hear vs listen distinctness** — both are flat-hand-at-ear holds; filmed difference
   is head-turn (hear profile) + duration only. *Check:* FDMSE/ISLRTC `hear` vs
   `listen` videos side-by-side — confirm whether head orientation is the intended
   contrast or the clips are one form under two glosses.
3. **tell vs talk distinctness** — identical trajectory (mouth index → side point);
   clips differ only in repetition (tell ×1 long hold, talk ×3). *Check:* ISLRTC/FDMSE
   `talk`/`tell`/`say` videos — confirm repetition is lexical or free variation; if
   free, main agent should merge/alias rather than keep three entries.
4. **bad / fast / wrong gun trio** — all end in index-extended sideways hands; specs
   distinguish by trajectory (bad: index-up→gun-at-chest; fast: fist→gun thrust;
   wrong: index arc, thumb curled). *Check (only if stage-3 screenshots confuse them):*
   FDMSE `Bad` video vs CISLR `fast`/`wrong` at full res — record thumb state per gloss.
5. **call vs phone (existing)** — identical Y-phone filmed form in both CISLR clips.
   *Check:* human/Deaf consultant confirms call=phone form is acceptable duplication
   (does not block encoding `call` as filmed; `phone` already implemented).
6. **tomorrow component reading** — 4-phase sequence is filmed, but what the final
   chest-pinch phase means (and whether phase 1 is a separate gloss) is inferred.
   *Check:* FDMSE `Tomorrow` video — confirm phase count/order. Does not block encoding.
7. **price handshape (pinch vs fist) + milk/bread blur details** — at 300×300 the
   `price` ball hand (pinch ring vs curled fist), `milk` squeeze contact, and `bread`
   palm orientation are unreadable (motion blur + foreshortening), like `six` in the
   previous expansion. *Check:* higher-resolution ISLRTC/FDMSE videos for `price`,
   `milk`, `bread` framed on the hands; record thumb/finger contact. Movement specs
   above are firm; handshape details are the flagged approximations.
8. **excuse me thumb contact** — index-up pinch silhouette firm, exact thumb–index
   contact unreadable at 300×300. *Check:* ISLRTC `excuse me` full-res close crop.
9. **walk gait exactness** — traverse firm; alternating index/middle stepping partially
   blurred (step count ±2). *Check (only if stage 3 fails it):* FDMSE/ISLRTC `walk`
   full-res — count steps and confirm finger alternation vs whole-hand bob.
10. **right (correct sense)** — implemented form is directional RIGHT (spatial-position
    clip). The "correct/right-answer" sense (needed e.g. "you are right") has no
    checked form. *Check:* ISLRTC dictionary for `right` (correct) vs `right` (side);
    FDMSE53 `Right` class video orientation. Do not reuse the directional entry for
    "correct" without that check.
11. **Singular/plural + synonym aliases (main-agent decisions, no new signs):**
    `fruit`→`fruits` (#108), `vegetable`→`vegetables` (#109), `clothes`→`cloth` (#110),
    `bicycle`→`cycle` (#111), `say`→`tell` (#63). Text-engine rules forbid silent
    substitution; if the main agent wants alias keys pointing at the implemented defs,
    that is a deliberate alias decision to record — the filmed forms above are the
    only evidence. *Check for bicycle specifically:* INCLUDE `bicycle` videos
    (label exists, no local clip) vs CISLR `cycle` — same form or distinct?
12. **Absent glosses with NO local evidence — omit until sourced:** `whom` (no CISLR
    clip; FDMSE53 has Who/Why/How only — check full FDMSE 2,002 list / ISLRTC `whom`),
    `later` (no CISLR clip or variant found — blocks `see you later`),
    `daily` (only compound `daily list` exists — do not extract a `daily` sign from it),
    `look` (no clip; `see` must not be substituted — check ISLRTC/FDMSE `look`),
    `say` as standalone (see #63/#11 — check ISLRTC `say` vs `tell`),
    `dance` (no CISLR clip or variant — check ISLRTC/FDMSE `dance`).
13. **Sentence-only components never frame-checked:** `down` (blocks `sit down`),
    `care` (`take care`), `careful` (`be careful`), `worry` (`don't worry`),
    `very`/`much` standalone (`thank you very much`), `let` (`let's go`).
    *Check:* frame-check the CISLR clips for `down` (exists in index? — verify uid
    first), `care`, `careful`, `worry`, `very`, `much`, `let` if present in
    `signs_v1.json`, else ISLRTC dictionary videos, before adding any of them.
14. **bathroom vs toilet; birth vs baby; temple/church/mosque trio; price vs money;
    bed vs sleep; drink vs water; ask vs question; know/think/understand family;
    remember vs forget exits; ready/free/big ends** — filmed distinctions above are
    the evidence; all are single-signer CISLR. *Check (stage-3, not blocking):*
    screenshot each pair side-by-side vs clips (uids in entries) — listed here so
    stage 3 checks pairs first. Variety (Delhi CISLR vs other ISL varieties) remains
    a human decision for all 114, as in previous expansions.
15. **Rig-axis risks for stage 3 (not data problems):** `her` L-forward thumb axis;
    `how` thumb-medial; `we`/`our` arc thumb endpoints; `play` thumb-up under
    palm-back+index-down; `old` thumb-back flick; `call` Y orientation (known risk
    from `phone`); `beautiful` left-hand side; head-tilt signs (`sleep`-pattern:
    `bed`, `think`, `sad`, `old` — tilt sign convention); `their` forward-left fist
    reach (81–85% — elbow near-straight, do not extend further).

## 3. New handshape proposals

**None required.** Every entry above is expressible with the existing rig shapes
(`flat, openSpread, fist, point, pinch, hook, cup, thumbsUp, thumbsDown, relaxed,
two, three, flatThumbsUp, oShape, fRing, yPhone, four, eight, nine, sevenArch`)
via `fingers:` / `spread:` / `thumbOut:` / `pinch:` overrides and
`fingerDirection:` — including the recurring "gun/L" shapes (`bad`, `fast`, `her`
exit, `play`): `point`-table curls with `fingers:{thumb:0.05,index:0,middle:0.95,ring:1,pinky:1}`
(thumb freed from the table 0.75 curl). No rig-table addition is proposed; if stage-3
screenshots show the gun thumb consistently mis-rendering, a named `gunL` shape
(`curls:{thumb:0,index:0,middle:0.95,ring:1,pinky:1}, spread:0.15, thumbOut:0.9, pinch:0`)
would be the fallback — but try overrides first.

Pose-format needs (no format change): alternating-finger gait (`walk`), curl
progressions (`evening`, `sad`, `take`, `ready`, `free`), anti-phase pumps
(`run`, `cycle`), palm-to-palm rub slides (`busy`, `wash`, `rice`), and slow-slide
duration (`slow`) are all explicit-keyframe patterns already supported. Static
holds with magnitude in the non-manuals (`sad`, `cold`, `tired`, `difficult`) need
no new fields. Shoulder-shrug/gaze fields are **not** needed (forget-exit flick and
head turns are wrist/head keyframes as filmed).

**Source index for this report:** CISLR clips in
`D:\signbridge_project\CISLR_dataset\cislr_h264\CISLR_v1.5-a_videos\` (uid per entry;
index `signbridge_v2_avatar/reference/signs_v1.json`);
https://huggingface.co/datasets/Exploration-Lab/CISLR ;
local INCLUDE map `dataset_research/metadata/label_maps_label_map_include.json` and
FDMSE 53-class list `dataset_research/metadata/fdmse_classes.txt` (full 2,002-title
FDMSE list at https://cs.rkmvu.ac.in/~isl/assets/words.json was **not** re-fetched
this session — `FDMSE53✗` codes mean "absent from the local subset" only).
