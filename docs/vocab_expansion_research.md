# SignBridge v2 — vocabulary expansion research (stage 1 of 3)

**Scope:** the 60 candidate glosses in `docs/vocab_expansion_scope.md` (numbers 0–10;
animals; school; home-new; societal needs incl. doctor/toilet revisits).
**Output contract:** `docs/INTERFACES.md` pose format. Origin between shoulders,
+Y up, +Z toward viewer, +X avatar-left. Right/dominant hand targets have x<0.
Every target below was reach-checked from the same-side shoulder (±0.19, 0, 0):
all are ≤0.40 m (≤~75% of the 0.54 m rig reach), most ≤0.35 m — inside the
≤~90% rule with margin. Implementer adds the usual `REST()` keyframe at start/end
(existing `signDictionary.js` helpers) to every timeline below.
**Avatar durations** are compressed ≈0.5× from clip time (clip holds of 1–1.5 s
become 400–600 ms holds, matching the existing 40 signs). Clip timestamps are
given so the stage-3 verifier can compare phase-by-phase.

## Method and honesty rules

- **Local clip check (a):** every candidate gloss exists in
  `reference/signs_v1.json`; the indexed clip was located in
  `D:\signbridge_project\CISLR_dataset\cislr_h264\CISLR_v1.5-a_videos\<uid>.mp4`,
  frames extracted at **8 fps** with the local `imageio_ffmpeg` binary
  (frames only in `C:\Users\Admin\AppData\Local\Temp\opencode\vocab_frames\`),
  read as timestamped contact sheets, **plus full-resolution native-res hand
  crops at peak frames** (300×300 source cropped and enlarged — enlargement adds
  no detail, and several entries below say so where 300 px is insufficient).
  All 60 clips are **300×300, 25 or 30 fps** (actual durations 2.0–6.0 s;
  note the `duration` field in `signs_v1.json` does **not** match the files —
  ffprobe/ffmpeg durations were used). `training_data\` contains only the five
  INCLUDE greeting folders (Hello/How are you/Alright/Good Morning/Good
  afternoon) — no candidate clip there.
- **Dataset lists (b):** INCLUDE 263-label map and FDMSE-ISL 2,002-title list
  were fetched and checked programmatically this session:
  INCLUDE `https://raw.githubusercontent.com/AI4Bharat/INCLUDE/master/label_maps/label_map_include.json`;
  FDMSE `https://cs.rkmvu.ac.in/~isl/assets/words.json` (project page
  `https://cs.rkmvu.ac.in/~isl/`). Codes below: `INC✓/✗`, `FDMSE✓/✗` = exact
  gloss present/absent as a standalone title (FDMSE numbers appear as
  `0/zero`, `1/one`, …; `house` only inside the merged `Home/House` title;
  `exam` only as `examination`; `phone` only as `telephone`/`smart phone`).
  Local `dataset_research/word_coverage.csv` covers only doctor/toilet/hospital
  of these candidates and agrees with the above.
- **Web (c):** ISL number system from Zeshan (2000) via
  `https://en.wikipedia.org/wiki/Indo-Pakistani_Sign_Language` (§Numbers);
  SpreadTheSign-IN (`https://www.spreadthesign.com/en.in/`) videos were
  downloaded and frame-checked as a **second signer** for six, eight, ten,
  doctor, toilet, money (video URLs in those entries); STS-IN has **no video**
  for seven/nine (word pages state no video for this language yet).
  CISLR dataset card: `https://huggingface.co/datasets/Exploration-Lab/CISLR`.
- **Confidence vocabulary (never "verified"):** `frame-checked` = form read
  from the CISLR clip frames named (single signer, 300×300 limits stated);
  `frame-checked ×2 signers` = CISLR + STS-IN agree; `sourced-text` = text/dataset
  source confirms the gloss/system but the form comes from frames;
  `inferred` = component reading is my interpretation; `unresolved` = excluded
  from the implementable list with the exact check a human must do.
  Every entry stays `confidence: "needs-review"` for the implementer.

## Special section 1 — how ISL forms numbers (research this first)

**System [sourced-text].** Zeshan (2000), summarised at
`https://en.wikipedia.org/wiki/Indo-Pakistani_Sign_Language`:
*"The numbers from zero to nine are formed in IPSL by holding up a hand with the
appropriate handshape for each number. From one to five the corresponding number
of extended fingers forms the numeral sign, whereas for zero and the numbers
six to nine special handshapes are used that derive from written numbers. Ten
may either be expressed by two 5-hands or by '1+0'."*

**Clip confirmation (all 11 CISLR number clips frame-checked; same male signer,
black ISLRTC polo, grey background, unless noted).** The clips match Zeshan's
system exactly, with one refinement the text does not state: **ten is performed
as a temporal sequence 1→0 in a single hand** (index-point held briefly, then
the same hand curls into the zero ring) — confirmed in both the CISLR clip and
the independent STS-IN signer. There is **no sequential finger-extension
counting-in** (no 1-2-3 finger-by-finger build-up inside any clip): each number
is one held handshape (ten: two shapes in sequence), palm forward, at
face/chest height on the signer's right. FDMSE lists all as `0/zero`…`10/ten`
video titles; INCLUDE has **no** number labels at all. Regional variants: the
Delhi/ISLRTC (CISLR) and STS-IN forms agree for six/eight/ten; seven/nine have
no STS-IN video to compare. The written-digit derivation also explains the
shapes: 0 = ring (the digit 0); 7 = index hooked over the thumb making the
angular top of "7"; 8 = two-fingers-up + thumb-out silhouette; 9 = one finger
diagonal + thumb down (the tail of "9"). Exact finger identities for 6–9 are
at the limit of 300×300 (see six = unresolved).

## Special section 2 — doctor and toilet revisits (what the signers actually do)

**Doctor — `CISLR_v1.5-a_videos\-5lgXJQG0EM_1.mp4` (3.52 s, woman, navy polo;
signs_v1 duration field says 7 — file is 3.52 s).**
The quarantined ASL-transfer guess (two fingers tapping the opposite wrist,
pulse-taking) is **wrong for this clip**. What she actually does:
(1) 0.62–0.88 s right index points horizontally toward her left at chest height
(brief entry/phase-1); (2) **1.00–2.12 s both hands meet at low waist centre:
left hand below (fist/flat palm-up), right flat hand palm-down resting on it,
fingers extended pointing to her left, with a small back-and-forth rubbing/
patting slide (×~3 small oscillations)** — full-res low crop confirms the right
palm-down hand lying over the left hand at the waist. Then hands drop to rest.
So the CISLR doctor is a **two-handed waist-rub** sign. **Conflict:** the
STS-IN "doctor" video (https://media.spreadthesign.com/video/mp4/29/130430.mp4,
frame-checked) shows a *different* form: one-handed right fist at the chest with
index pointing down-left, held still. CISLR (ISLRTC-origin) is adopted below;
which variety is "the" target is a human decision (listed under Unresolved).

**Toilet — `CISLR_v1.5-a_videos\8gg1c5ZzWQc_1.mp4` (3.0 s).**
The placeholder sitting-mime is **wrong**. What the signer actually does
(note: frame 1 is a leftover frame of a different signer — cream shirt — the
clip is edited; the toilet signer is the navy-polo woman from frame 2):
(1) 0.50–0.75 s right flat hand, palm down, horizontal at waist height;
(2) **0.88–1.88 s the flat hand sweeps down along her right side, arm extending
down-out to below waist level (hand exits the 300×300 frame bottom-right),
palm down, held low**; (3) return. No squat/sitting mime, no two-handed action.
**Conflict:** STS-IN "toilet"
(https://media.spreadthesign.com/video/mp4/29/131537.mp4, frame-checked) shows
both index points up at the chest coming together palm-to-palm — a different
form again. CISLR form adopted; variety choice flagged unresolved.

---

## Numbers (11)

Common: dominant = **right hand only**, left at rest throughout; palm **forward**
(except where noted); location = face/chest height beside the signer's right
cheek; non-manuals neutral (zero: mouth pursed "o" during the hold).
Entry 320–380 ms, hold as listed, return to rest. All `fingers:` values are
rig curls (0 = extended, 1 = fully curled); table values referenced are
`avatar.js` HANDSHAPES.

### zero — quantity
- **Evidence:** clip `pwGHjBM_o0A.mp4` (3.28 s; signer with glasses). Rise
  0.62–0.88 s; ring held 0.88–1.88 s at right eye/forehead height; lower
  2.00–2.25 s. Full-res peak crop: thumb–index ring (large O), remaining fingers
  curled over the top of the ring. INC✗; FDMSE✓ (`0/zero`); Zeshan system above.
- **Spec:** R `oShape` (table curls thumb .45/index .78/middle .82/ring .9/pinky .92,
  pinch .9; if the ring reads too closed add `pinch:0.75`), palm forward,
  target **[-0.14, 0.22, 0.24]**, spread 0. Finger movement: static shape, no
  wiggle/rub. Timeline: entry 380 ms → hold 500 ms → rest. Non-manual: mouth `o`
  during hold (signer purses lips), brow neutral, head 0.
- **Confidence:** frame-checked (single signer; ring shape clear at peak crop).

### one — math
- **Evidence:** clip `lH6pT7nQb9A.mp4` (3.2 s). Index point up beside face held
  0.75–1.38 s; rise 0.62 s, lower by 1.62 s. Peak crop: index vertical, other
  fingers curled, thumb curled across fingers. INC✗; FDMSE✓ (`1/one`).
- **Spec:** R `point`, palm forward (index up by default coupling), target
  **[-0.13, 0.16, 0.26]**. Fingers static (point table). Entry 350 ms → hold
  450 ms → rest. Non-manuals neutral.
- **Confidence:** frame-checked.

### two — quantity
- **Evidence:** clip `MhHOduyqKv4.mp4` (2.16 s). Two fingers up (index+middle,
  spread V) held 0.38–1.12 s at chest/face height. INC✗; FDMSE✓ (`2/two`).
- **Spec:** R `two` (index/middle 0, thumb .85, ring/pinky 1, spread .38 — raise
  spread to 0.55 to match the open V), palm forward, target **[-0.12, 0.13, 0.27]**.
  Fingers static. Entry 320 ms → hold 450 ms → rest. Neutral face.
- **Confidence:** frame-checked.

### three — math
- **Evidence:** clip `Sh3P9rHIKOM.mp4` (3.6 s). Three fingers up (index+middle+
  ring spread, pinky held down by thumb) held 1.00–1.88 s. INC✗; FDMSE✓ (`3/three`).
- **Spec:** R `three` (existing rig shape: index/middle/ring 0, pinky 1,
  thumb .85 holding pinky down, spread .3 — set spread 0.6 for the filmed splay),
  palm forward, target **[-0.12, 0.14, 0.27]**. Static fingers. Entry 340 ms →
  hold 480 ms → rest.
- **Confidence:** frame-checked.

### four — math
- **Evidence:** clip `ouQmvo795rE.mp4` (4.4 s). Four fingers up spread
  (index→pinky), thumb curled across the palm front, held 1.38–2.62 s; at
  2.75 s the thumb begins to open as the hand lowers (exit, not part of the sign).
  Three-frame zoom series confirms 4 extended fingers + thumb folded in front.
  INC✗; FDMSE✓ (`4/four`).
- **Spec:** R `flat` with override `fingers:{thumb:1,index:0,middle:0,ring:0,pinky:0}`,
  spread 0.55, palm forward, target **[-0.12, 0.14, 0.27]**. (Rig-name option:
  new `four` handshape = exactly those values — see proposals.) Static fingers.
  Entry 340 ms → hold 550 ms → rest.
- **Confidence:** frame-checked.

### five — math
- **Evidence:** clip `BYnUpQfk3Ts.mp4` (4.04 s). Full open hand, all five digits
  extended and spread, palm forward, held 1.12–2.25 s. INC✗; FDMSE✓ (`5/five`).
- **Spec:** R `openSpread` (table spread 1.0; set spread 0.85 to match filmed
  splay), palm forward, target **[-0.12, 0.14, 0.27]**. Static fingers.
  Entry 340 ms → hold 550 ms → rest.
- **Confidence:** frame-checked.

### six — quantity — **UNRESOLVED (excluded from implementable list)**
- **Evidence:** clip `T6vd9Criu48.mp4` (3.28 s) **and** STS-IN six
  (https://media.spreadthesign.com/video/mp4/29/132045.mp4), two signers agree on
  the *movement*: hand rises briefly to face height palm-forward (0.38–0.62 s,
  a small thumb-to-pinky loop visible in the STS-IN frames), then moves **down
  to chin height and rotates horizontal (knuckles/dorsum toward viewer), held
  0.62–1.62 s**, then lowers. INC✗; FDMSE✓ (`6/six`).
- **Why unresolved:** the held chin-height handshape (which digits touch, thumb
  position across the curled fingers) is **not readable at 300×300** in either
  clip — the hand is a motion-blurred fist edge-on to camera. Encoding a guessed
  fist would be inventing the distinctive parameter. **Human must check:** a
  higher-resolution ISLRTC/FDMSE `6/six` video (FDMSE title `6/six`,
  https://cs.rkmvu.ac.in/~isl/) frame-by-frame at the chin hold, or a deaf
  consultant's fingers. Movement/location spec above is firm; handshape is not.

### seven — math
- **Evidence:** clip `MZZ52lsCfSw.mp4` (3.24 s). Held 0.88–1.88 s at right cheek
  height: **index finger hooked/curved over (flexed ~90° at the base) with its
  side/tip touching the raised thumb, forming an arch (∩); middle/ring/pinky
  curled into the fist below**. Three-frame zoom series identical. INC✗;
  FDMSE✓ (`7/seven`). STS-IN: no video exists (word page checked).
- **Spec:** R `hook` with overrides `fingers:{thumb:0.3,index:0.55,middle:1,ring:1,pinky:1}`,
  `pinch:0.55, thumbOut:-0.2`, palm forward, target **[-0.13, 0.17, 0.25]**.
  Finger movement: static arch (no wiggle). Entry 360 ms → hold 550 ms → rest.
  (Optional rig name `sevenArch` = those values.)
- **Confidence:** frame-checked silhouette (single signer; exact index-flex
  angle approximate at 300×300 — verifier compares the arch silhouette).

### eight — math
- **Evidence:** clip `l_QL6DBEeFk.mp4` (3.84 s) **and** STS-IN eight
  (https://media.spreadthesign.com/video/mp4/29/147301.mp4, different signer,
  woman): **same form** — palm forward, **two fingers extended up in a V on the
  outer (pinky-side) of the hand, thumb extended sideways toward the midline
  (horizontal, pointing at the chin), the other two fingers curled down in front
  of the palm**. Held 1.12–2.25 s (CISLR) / 0.88–1.62 s (STS). STS signer also
  holds mouth open "o" during the hold; CISLR signer mouth neutral.
  INC✗; FDMSE✓ (`8/eight`).
- **Spec:** R palm forward, target **[-0.12, 0.14, 0.27]**, with curls by filmed
  *position*: outer two fingers open, inner two curled, thumb open sideways —
  rig values for the palm-forward right hand: `fingers:{thumb:0,index:1,middle:1,ring:0,pinky:0}`,
  spread 0.45, `thumbOut:1.0`. (Optional rig name `eightShape` = those values.)
  Static fingers. Entry 340 ms → hold 550 ms → rest. Non-manual: mouth neutral
  (CISLR) — do not copy the STS mouth-o without a variety decision.
- **Confidence:** frame-checked ×2 signers (silhouette); anatomical finger
  identity (ring/pinky vs index/middle) is position-read from the pumps at
  300×300 and stated as such — verifier compares silhouette + thumb direction.

### nine — math
- **Evidence:** clip `-NQKa7Pmhx4.mp4` (3.8 s). Held 1.12–2.12 s: **one finger
  extended diagonally up-and-outward (toward avatar-right-up), thumb extended
  hanging down, middle/ring/pinky curled** between them — the "9" silhouette.
  Three-frame zoom series stable. INC✗; FDMSE✓ (`9/nine`). STS-IN: no video.
- **Spec:** R `point` with override `fingers:{thumb:0.05,index:0,middle:0.9,ring:1,pinky:1}`,
  palm forward, `fingerDirection:[-0.65,0.75,0.1]` (normalized by rig; index aims
  up-outward), target **[-0.15, 0.15, 0.26]**. Static fingers. Entry 360 ms →
  hold 550 ms → rest. **Rig risk:** whether the thumb hangs down (vs points up)
  under this palm+fingerDirection pair must be screenshot-checked by stage 3;
  if it points up, this entry needs the `nineShape` thumbOut proposal below.
- **Confidence:** frame-checked silhouette (single signer, 300×300 limit).

### ten — math
- **Evidence:** clip `eSFyfkFVTIU.mp4` (3.0 s) **and** STS-IN ten
  (https://media.spreadthesign.com/video/mp4/29/144273.mp4): **sequential
  1→0 in one hand** — index point up held briefly (CISLR 0.62–1.00 s; STS
  0.62–1.00 s), then the fingers curl into the zero ring/fist at the same spot
  (CISLR 1.12–1.75 s; STS 1.12–1.88 s), then lower. This is Zeshan's "1+0"
  variant performed as one continuous movement (the "two 5-hands" alternative
  is *not* what either signer does). INC✗; FDMSE✓ (`10/ten`).
- **Spec:** Phase 1 (300 ms entry): R `point` palm forward target
  **[-0.12, 0.16, 0.26]**, hold 250 ms. Phase 2 (curl progression, 300 ms):
  same target, morph to `oShape` (curls lerp over the leg = the filmed closing),
  hold 400 ms. Then rest. Finger movement is exactly this open→ring curl
  progression; no wiggle, no tap. Non-manuals neutral (CISLR signer mouth
  slightly open during phase 2 — optional `mouth:"open"` on phase 2 only).
- **Confidence:** frame-checked ×2 signers.

---

## Animals (14)

Signers: navy-polo woman (cow/goat/hen/duck/bird/fish), black-polo ISLRTC men
(dog/cat/elephant), cream-polo man (lion/tiger/monkey/snake). INC/FDMSE as noted.

### dog — flora and fauna
- **Evidence:** clip `7O43NW_PICc.mp4` (3.6 s). Both hands rise to chest height
  1.25–1.38 s; **both hands claw/cup shape — fingers curled and spread, palms
  facing forward/down toward viewer, thumbs extended sideways — held
  1.50–2.38 s** with a very slight bounce; head bowed looking down at the hands;
  mouth pursed "o" at entry. Peak crop confirms curled-spread claws on both hands.
  INC✓; FDMSE✓; STS-IN word page exists (not framed).
- **Spec:** 2H both `cup` with overrides `fingers:{thumb:0.15,index:0.55,middle:0.55,ring:0.6,pinky:0.65}`,
  spread 0.7, palm forward, targets R **[-0.16,0.02,0.32]** / L **[0.16,0.02,0.32]**.
  Movement: rise 380 ms → hold 550 ms (one small 2 cm y-bob via a repeat:2 on a
  mid keyframe if desired — filmed bob is ≤1 cycle) → rest. Finger movement:
  static claw curls (curls lerp in from rest only). Non-manual: head pitch 8
  (look down), mouth `o` on entry keyframe then neutral.
- **Confidence:** frame-checked.

### cat — flora and fauna
- **Evidence:** clip `Rc4vFhGRgIs.mp4` (3.84 s; bearded ISLRTC signer — note this
  is a later ISLRTC batch, black polo). **Phase 1 (0.50–1.25 s):** both hands
  rise to the mouth/cheeks, fingertips strokes outward from the mouth toward the
  cheeks ×2 (whisker stroke; peak crop f8 shows backs of hands at the cheeks,
  thumbs extended up/out, fingers curled). **Phase 2 (1.38–2.88 s):** hands lower
  to waist; **right flat hand strokes/slides down over the left forearm ×3**
  (low crop: right palm-down hand hanging over left forearm). INC✓; FDMSE✓.
- **Spec:** Phase 1 (entry 380 ms): both hands `flatThumbsUp`-like — use `cup`
  overrides `fingers:{thumb:0.1,index:0.5,middle:0.5,ring:0.55,pinky:0.6}` spread 0.4,
  palm back (fingertips toward cheeks), targets R **[-0.08,0.12,0.22]** /
  L **[0.08,0.12,0.22]**; stroke outward+down 3 cm ×2 (explicit out-and-back
  keyframes, 220 ms each). Phase 2: L `flat` palm down forearm base
  **[0.10,-0.16,0.30]** static; R `flat` palm down slides down the left forearm
  (target y -0.10 → -0.22 at x 0.10) ×3 strokes (explicit keyframes, 260 ms
  per stroke, no repeat). Non-manual neutral; mouth open on phase-1 entry only
  (signer mouth open in f5–f10).
- **Confidence:** frame-checked motion (both phases); the *reading* "whisker
  stroke + petting stroke" is inferred — encode the filmed motion either way.

### cow — flora and fauna
- **Evidence:** clip `9gARyCGe8sY_1.mp4` (3.0 s). **Both hands rise beside the
  head (0.38–0.62 s) into index-up + thumb-pointing-inward-to-temple horns;
  held 0.75–1.88 s; lower.** Full-res peak crop is unambiguous: index vertical,
  thumb horizontal touching each temple (an L/Y shape per hand). INC✓; FDMSE✓.
- **Spec:** 2H both `point` with override `fingers:{thumb:0.05,…point table}`,
  palm forward, targets beside temples R **[-0.24,0.26,0.22]** / L **[0.24,0.26,0.22]**
  (wrist reach: dx .05/dy .26/dz .22 ≈ 0.35 m ✓). Hold 600 ms. Finger movement:
  static (index up, thumb in — the thumb override is the distinctive parameter;
  default `point` thumb curl 0.75 would hide it). Non-manual: mouth open smile
  during hold (signer smiles/laughs in clip — use `mouth:"smile"`), head 0.
- **Confidence:** frame-checked (peak crop clear).

### goat — flora and fauna
- **Evidence:** clip `5NZ2WDtePsU_1.mp4` (3.0 s). **Right fist rises to the right
  jaw/neck (0.38–0.75 s) with the thumb extended pointing outward-back over the
  shoulder; held 0.88–1.88 s; head tilts toward the fist** (beard-at-jaw reading).
  Peak crop confirms thumb sticking out sideways from the fist at the jaw.
  INC✗; FDMSE✓.
- **Spec:** R `fist` with override `fingers:{thumb:0.05,index:1,middle:1,ring:1,pinky:1}`,
  palm inward, `fingerDirection:[-0.8,0.35,0]` (curled fingers aim out-up; thumb
  reads outward), target **[-0.15,0.10,0.22]**. Entry 380 ms → hold 600 ms →
  rest. Finger movement static. Non-manual: head `{pitch:6, tilt:12}` toward the
  hand during hold, mouth neutral.
- **Confidence:** frame-checked (thumb direction is the rig-risk parameter —
  stage 3 screenshot must confirm the thumb points outward, not up).

### hen — flora and fauna
- **Evidence:** clip `Nb7os_UNC0o_1.mp4` (2.5 s). **Right hand at mouth height
  (0.50–1.62 s), index extended horizontally pointing toward the signer's left
  (avatar-left), thumb up — a one-finger "beak" pointing sideways; head turned
  in profile following the beak; one small pecking bob.** Peak crop: index
  horizontal, thumb raised, head yawed. INC✗; FDMSE✓ (Hen; Chicken is a
  separate FDMSE title — do not substitute).
- **Spec:** R `point` with thumb override `fingers:{thumb:0.1,…}`, palm down-ish:
  use palm `inward` + `fingerDirection:[1,0,0]` (index → avatar-left),
  target **[-0.06,0.10,0.24]** (wrist near chin, fingertips reach sideways).
  Entry 360 ms → hold 450 ms with one 2 cm forward peck dip (explicit keyframe)
  → rest. Left hand rest. Non-manual: head `{yaw:18}` during hold (profile),
  mouth open.
- **Confidence:** frame-checked.

### duck — flora and fauna
- **Evidence:** clip `AJ0hvy4jJXY_1.mp4` (3.5 s). Same signer/setup as hen.
  **Right hand at mouth (0.62–2.12 s) with index+middle extended horizontally
  pointing to signer's left — a two-finger flat "bill"; the two fingers spread
  slightly apart then together (bill opening) around 0.88–1.25 s, then held;
  head in profile.** Contrast with hen (1 finger) is filmed in both clips.
  INC✗; FDMSE✗ (no Duck title — gloss existence rests on the CISLR clip itself).
- **Spec:** R `two`, palm inward + `fingerDirection:[1,0,0]`, target
  **[-0.06,0.10,0.24]**, spread 0.25 → bill-open keyframe spread 0.5 (180 ms) →
  spread 0.3 hold 450 ms. Finger movement: the spread pulse only; curls static
  (`two` table). Non-manual: head `{yaw:18}`, mouth open.
- **Confidence:** frame-checked (gloss existence: CISLR clip only — flagged).

### bird — flora and fauna
- **Evidence:** clip `ThLhLlan5Yo_1.mp4` (3.0 s; frame 1 near-black fade-in).
  **Both flat hands flap like wings at waist/chest height: rise out to the sides
  palms forward (0.62–0.88 s), rotate/sweep down palms-down with fingertips
  toward centre (1.00–1.38 s), rise again (1.50–1.62 s), sweep down again
  (1.75–2.12 s) — two full flap cycles — then lower to rest.** INC✓; FDMSE✓.
- **Spec:** 2H both `flat` spread 0.5. Up pose: palms forward, targets
  R **[-0.32,0.08,0.30]** / L **[0.32,0.08,0.30]** (reach ≈0.34 m ✓).
  Down pose: palms down, targets R **[-0.18,-0.06,0.30]** / L **[0.18,-0.06,0.30]**
  with `fingerDirection` inward-down (fingertips toward centre:
  R `[0.7,-0.3,0]`, L `[-0.7,-0.3,0]`, palm `down`). Timeline (explicit, no
  repeat): entry→up 300 ms → down 300 ms → up 280 ms → down 300 ms → rest.
  Finger movement: static flat (flap is wrist/palm rotation). Non-manual:
  mouth open during flaps, head 0.
- **Confidence:** frame-checked (2 cycles clear in contact sheet).

### fish — foods and drinks (CISLR category)
- **Evidence:** clip `G3noibPzJ1w_1.mp4` (3.0 s). **Right hand at chest
  (0.25–1.62 s): thumb extended up, index extended horizontally pointing to
  signer's left, other fingers curled (an L/gun sideways); the whole hand
  oscillates/rotates slightly side-to-side (swimming wiggle, ~3 small cycles)
  while staying at the chest.** Peak crop confirms thumb-up + index-sideways.
  INC✓; FDMSE✓.
- **Spec:** R `point` with overrides `fingers:{thumb:0.05,index:0,middle:1,ring:1,pinky:1}`,
  palm inward + `fingerDirection:[1,0,0]` (index → avatar-left; thumb rides up),
  target **[-0.05,0.02,0.32]**. Swim wiggle: yaw the hand by alternating
  targets x -0.09 ↔ -0.01 (3 oscillations, 220 ms legs, explicit keyframes) —
  *not* a finger wiggle; fingers static. Entry 340 ms → wiggle → rest.
  Non-manual neutral.
- **Confidence:** frame-checked.

### elephant — flora and fauna
- **Evidence:** clip `LlpSiou4X7w.mp4` (4.0 s). **Right flat hand rises to the
  nose/face (1.38–1.62 s), palm toward face, fingers up spread covering the
  nose (trunk base); then slides straight down in front of the face to chin/
  upper-chest (1.88–2.12 s); lowers.** Peak crops confirm flat palm-back at nose,
  then downward trunk stroke, single stroke. INC✗; FDMSE✗ (no Elephant title —
  CISLR clip is the gloss evidence).
- **Spec:** R `flat` palm `back`, target peak **[-0.09,0.18,0.20]** (fingertips
  up beside nose/forehead), then slide to **[-0.09,0.02,0.24]** (420 ms),
  hold 300 ms → rest. Finger movement static flat. Non-manual: mouth `open`
  during slide (signer's mouth opens 1.25–2.12 s), head 0.
- **Confidence:** frame-checked (gloss existence CISLR-only, flagged).

### lion — flora and fauna
- **Evidence:** clip `C5DI23vAhYo_1.mp4` (3.0 s). **Both claw hands rise above/
  beside the head touching the head sides (0.38–0.62 s, mane), then sweep
  outward and down to shoulder height framing the head/shoulders (0.88–1.88 s,
  palms down, fingers curled spread), hold, lower.** INC✗; FDMSE✓.
- **Spec:** 2H both `cup` claw overrides as dog (spread 0.6). Phase 1 targets
  above head sides R **[-0.20,0.30,0.20]** / L **[0.20,0.30,0.20]** palm forward
  (300 ms); Phase 2 sweep down-out to R **[-0.30,0.10,0.28]** / L **[0.30,0.10,0.28]**
  palm down (420 ms), hold 450 ms → rest. Finger movement static claw curls.
  Non-manual neutral, mouth slightly open on phase 1 (signer).
- **Confidence:** frame-checked (phase-1 frames motion-blurred; phase-2 clear).

### tiger — flora and fauna
- **Evidence:** clip `ZlEsSpNpRWc_1.mp4` (2.0 s — shortest in set; **clip opens
  already mid-sign**: both claw hands are at centre chest fingertips nearly
  touching in frame 1). **Hands separate outward to the chest sides (0.75–1.12 s)
  palms down, fingers curled (claw stripes/scratch), hold to 1.38 s, lower.**
  INC✗; FDMSE✓. Contrast lion (starts high at head) vs tiger (starts centre
  chest, separates once) is in the clips.
- **Spec:** Entry to centre: both `cup` claw (dog overrides, spread 0.5),
  palm down, targets R **[-0.05,-0.02,0.32]** / L **[0.05,-0.02,0.32]**
  (entry 300 ms — note the clip's missing entry is a trim artefact, implementer
  still starts from rest). Separate to R **[-0.22,-0.04,0.32]** / L **[0.22,-0.04,0.32]**
  (340 ms), hold 350 ms → rest. Finger movement static claw.
- **Confidence:** frame-checked with stated trim limit (entry phase not filmed).

### monkey — flora and fauna
- **Evidence:** clip `8gs46_Woylk_1.mp4` (2.51 s). **Both hands at waist height,
  elbows out, fingers curled (fists/claws), small repeated inward-outward
  bobbing/pulling motion at the waist (0.62–1.62 s, ~3 small cycles).** INC✗;
  FDMSE✓.
- **Spec:** 2H both `fist`+thumb override 0.3 (loose fist), palm inward/down.
  Out pose targets R **[-0.26,-0.18,0.30]** / L **[0.26,-0.18,0.30]**;
  in pose R **[-0.18,-0.18,0.32]** / L **[0.18,-0.18,0.32]**; alternate
  out→in→out→in (explicit keyframes, 240 ms legs). Finger movement: static
  loose-fist curls (the motion is wrist bobbing; no per-finger gait filmed).
  Non-manual neutral.
- **Confidence:** frame-checked (cycle count ~3 at 8 fps; ±1 cycle margin).

### snake — flora and fauna
- **Evidence:** clip `AdV7Zn6p0yg_1.mp4` (2.5 s). **Right hand rises beside the
  right cheek into a thumb–index ring (`oShape`), palm forward, held
  0.75–1.25 s with a slight side-to-side sway; left flat hand palm-up supports
  under the right elbow/wrist at waist. Lower.** Peak crop: clear ring at cheek.
  INC✗; FDMSE✓.
- **Spec:** R `oShape` palm forward target **[-0.16,0.20,0.24]**; L `flat`
  palm up target **[0.02,-0.14,0.30]** (under right elbow, static). Sway: R
  target x -0.19 ↔ -0.13 ×2 (200 ms legs). Finger movement static ring.
  Non-manual neutral.
- **Confidence:** frame-checked (ring clear; sway amplitude small — verifier
  checks ring-at-cheek + left support hand).

### horse — flora and fauna
- **Evidence:** clip `MtnXC9CWB6I_1.mp4` (3.0 s). **Both hands thumbs-up fists at
  chest height (0.88–1.88 s) with a galloping/trotting bounce — both hands bob
  up-down together ~2–3 times; mouth open "o" throughout the hold.** INC✓; FDMSE✓.
- **Spec:** 2H both `thumbsUp` palm forward targets R **[-0.14,0.02,0.32]** /
  L **[0.14,0.02,0.32]**; bounce: y 0.02 → -0.03 → 0.02 ×2 cycles (explicit
  keyframes, 200 ms legs, both hands synchronous). Finger movement static
  thumbsUp. Non-manual: mouth `o` during bounce, head 0.
- **Confidence:** frame-checked.

---

## School (12)

### school — organisation
- **Evidence:** clip `OvDIlDiFmnU.mp4` (2.6 s). **Both flat hands rise to chin
  height, palms facing each other (medial), fingers up together, thumbs out,
  tips near the chin (0.62–1.50 s); then separate and rotate palms-up at chest
  height (1.62–1.75 s) and lower.** Peak crop confirms palms-inward pair at chin.
  INC✓; FDMSE✓.
- **Spec:** Phase 1: both `flat` spread 0.3, R palm `inward` target
  **[-0.09,0.10,0.26]**, L palm `inward` target **[0.09,0.10,0.26]** (palms face
  each other across the midline; fingers up by coupling). Hold 500 ms.
  Phase 2: rotate to palm `up`, targets ±x 0.16, y 0.0 (presenting) 320 ms →
  rest. Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked. Note collision risk with `read` (both palms-in
  at face) — school is at chin + opens palms-up; read is at mouth + lowers apart.

### book — readable
- **Evidence:** clip `iCZL3lk119A.mp4` (3.48 s). **Both flat hands rise palms-up
  together at centre (0.88 s), palms meet palm-to-palm in the centre (1.00–1.12 s,
  closed book), then open apart palms-up holding an open book (1.25–2.50 s),
  slight presentation, lower.** INC✓; FDMSE✓.
- **Spec:** Phase 1 (300 ms): both `flat` palm `up` targets R **[-0.06,0.0,0.34]** /
  L **[0.06,0.0,0.34]**. Phase 2 (280 ms): palms rotate to face each other
  (`inward`) hands touching at centre (targets ±0.03). Phase 3 (340 ms): open to
  palms-up **[-0.18,-0.02,0.34]** / **[0.18,-0.02,0.34]**, hold 500 ms → rest.
  Finger movement static flat throughout (rotation is wrist). Non-manual neutral.
- **Confidence:** frame-checked (open-book hold clear).

### pencil — utility item
- **Evidence:** clip `-C18cQCkCcw.mp4` (3.16 s). **Phase 1 (1.00–1.38 s): right
  index point raised vertically beside the head (pencil held up). Phase 2
  (1.62–2.50 s): right index points down and scribbles small strokes on the left
  flat palm-up hand at chest.** Peak crop phase 2: index down onto left palm.
  INC✓; FDMSE✓.
- **Spec:** Phase 1: R `point` palm forward target **[-0.16,0.24,0.24]** hold
  300 ms (transition pose — filmed, keep it). Phase 2: L `flat` palm up base
  **[0.08,-0.04,0.32]** static; R `point` palm forward +
  `fingerDirection:[0.25,-1,0.1]` (index down onto palm) target
  **[0.02,0.06,0.32]**, scribble = 4 small x/y jiggle keyframes (±0.025 m,
  160 ms each) over the left palm. Finger movement: static point curls; the
  writing is wrist jiggle (no finger-flex filmed). Non-manual neutral, slight
  smile in clip (optional).
- **Confidence:** frame-checked.

### teacher — profession
- **Evidence:** clip `-PGXFLhDfS0_1.mp4` (2.72 s). **Both hands at chest,
  thumbs/index pointing up crossed over each other (right over left); right hand
  rises to tap the chin (0.75–0.88 s) while left index points sideways low;
  returns to crossed (1.00–1.38 s). One full cross→chin→cross cycle is clear;
  the clip's first second is a partial cycle (trimmed entry).** Peak crops:
  f6 chin-touch + left point; f9 crossed thumbs-up chest. INC✓; FDMSE✓.
- **Spec (simplified to the clear cycle):** Phase 1: both `thumbsUp` crossed at
  chest — R target **[-0.02,0.02,0.34]** palm forward, L target **[0.10,-0.04,0.31]**
  palm forward (right hand over/above left by +y offset), hold 300 ms.
  Phase 2: R `fist` (thumb override 0.4) rises to chin target **[-0.08,0.14,0.20]**
  palm back; L `point` palm down fingerDirection `[-1,0,0]` at **[0.12,-0.08,0.32]**
  (index points avatar-right), hold 300 ms. Phase 3: return to phase-1 crossed
  pose, hold 350 ms → rest. Finger movement: handshape switches only.
  Non-manual neutral, mouth slightly open in clip.
- **Confidence:** frame-checked cycle, **low detail** (300×300, hands overlap at
  chest; exact thumb/index assignment in the cross is approximate — verifier
  compares cross-at-chest + chin tap structure, not fingertip identity).

### student — profession (CISLR category)
- **Evidence:** clip `Y66DFt19PyE.mp4` (2.36 s). **Right flat hand touches the
  nose/lower face (0.50–0.88 s, palm toward face, fingers up), then slides/
  rotates down to a palm-down flat at chest height (1.12–1.62 s), held, then
  lowers.** Peak crop: flat hand covering lower face right side. INC✓; FDMSE✓.
- **Spec:** R `flat` palm `back` target **[-0.10,0.14,0.20]** (fingertips up at
  nose), entry 360 ms, hold 250 ms; slide/rotate to palm `down` target
  **[-0.10,-0.02,0.32]** (420 ms), hold 400 ms → rest. Finger movement static
  flat. Non-manual: mouth pursed during hold (signer), head 0.
- **Confidence:** frame-checked.

### learn — action
- **Evidence:** clip `BpDvz3q-6pU_1.mp4` (3.0 s). **Left flat palm-up hand held at
  waist throughout (0.25–1.50 s) as a base ("source"); right claw/hook hand
  picks up from the left palm (0.25–0.50 s), rises to the forehead and touches
  it with curled fingertips (0.62–1.25 s, knowledge into head); withdraws as a
  loose fist (1.38–1.50 s); lowers.** Peak crop: right hook fingertips at forehead.
  INC✗; FDMSE✗ (no Learn title — CISLR clip is gloss evidence).
- **Spec:** L `flat` palm up target **[0.04,-0.16,0.32]** static (appear with
  phase 1). R phase 1: `hook` palm down target **[-0.02,-0.06,0.32]** over left
  palm (250 ms); phase 2: rise to `hook` target **[-0.12,0.26,0.24]** with
  `fingerDirection:[0,-0.5,-0.85]` (fingertips down-back onto forehead), hold
  500 ms; phase 3: withdraw to loose fist `fist`+thumb 0.4 at **[ -0.14,0.14,0.28]**
  (250 ms) → rest (left hand returns with rest). Finger movement: hook curls
  static during hold; pick-up curls lerp in on phase 1.
  Non-manual: mouth open, brow neutral (signer), head slight pitch 5 at touch.
- **Confidence:** frame-checked.

### write — action
- **Evidence:** clip `Qt7PxYKRi7c_1.mp4` (3.0 s). **Left flat palm-up base at
  chest held 0.25–1.25 s; right pinch/curled fingers scribble small strokes on/
  just above the left hand (continuous small jiggle 0.38–1.25 s); head tilted
  down watching the hands.** Peak crop: right curled fingers over left flat hand.
  INC✗; FDMSE✗ (no Write title; CISLR clip evidence). Cf. `pencil` — write uses
  pinch/curl fingers (not a single index), pencil uses index point.
- **Spec:** L `flat` palm up **[0.06,-0.06,0.32]** static. R `pinch` (pinch 0.6,
  curls thumb .4/index .6/middle .8/ring .9/pinky .9) palm down +
  `fingerDirection:[0.2,-1,0.15]` target **[0.0,0.02,0.33]**; scribble = 5 small
  jiggle keyframes (±0.02 m x, ±0.012 m y, 170 ms each) — wrist scribble, fingers
  static pinch. Entry 340 ms → scribble → rest. Non-manual: head pitch 10
  (looking down at hands), mouth pursed.
- **Confidence:** frame-checked.

### read — action
- **Evidence:** clip `Dz2avlvSTYQ_1.mp4` (3.0 s; **opens already mid-sign** —
  both hands at the mouth in frame 2; at 2.62–3.0 s the hands rise to the mouth
  again, suggesting the clip loops or tails into a repeat). **Main form
  (0.12–1.25 s): both flat hands palms facing each other, fingers up spread,
  fingertips at/covering the mouth (reading close to face); then hands separate
  and lower apart (1.25–1.38 s).** Peak crop confirms palms-in pair at mouth.
  INC✗; FDMSE✗ (CISLR clip evidence).
- **Spec:** Entry (300 ms, from rest — clip entry is trimmed, implementer still
  starts at rest): both `flat` spread 0.5, palms `inward` (facing each other),
  targets R **[-0.07,0.13,0.23]** / L **[0.07,0.13,0.23]** (fingertips at mouth
  sides). Hold 550 ms. Separate+lower: targets ±0.18, y 0.0, palms rotating to
  `up` (300 ms) → rest. Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked with trim limit (start/end of clip unreliable;
  the mouth-hold + separate-lower is clear). Distinct from `school` by height
  (mouth vs chin) and exit (apart vs palms-up present) — both filmed.

### exam — education
- **Evidence:** clip `BUv48pwD90o.mp4` (5.44 s; long rest lead-in). **Right
  thumbs-up rises alone (1.50–1.75 s), left thumbs-up joins (2.12 s); both
  thumbs-up held at chest 2.25–3.88 s** with a slight alternating bob; then lower.
  Peak crop: both thumbsUp, palms inward/forward, unmistakable. INC✗;
  FDMSE✗ exact (title is `examination`; CISLR `exam` clip is the evidence).
- **Spec:** Phase 1: R `thumbsUp` palm forward target **[-0.10,0.02,0.32]**
  (350 ms, hold 250 ms). Phase 2: L joins `thumbsUp` palm forward target
  **[0.10,0.02,0.32]**; both hold 650 ms with one small synchronous y-bob
  (±0.015 m, 200 ms). → rest. Finger movement static thumbsUp both.
  Non-manual: mouth open (signer talking through the entry), neutral on hold.
- **Confidence:** frame-checked.

### friend — relation
- **Evidence:** clip `ElXP4DjT3H8_1.mp4` (4.5 s). **Both hands clasp/grasp each
  other in front of the lower chest/waist (from 0.75 s), held ~2 s with a slight
  squeeze/shake; signer smiles from ~1.5 s.** Peak/contact: hands interlocked
  centre, fingers curled around each other. INC✓; FDMSE✓.
- **Spec:** Both `fist` with thumb overrides 0.35 (loose grasp), palms inward,
  targets crossed-centre R **[0.02,-0.10,0.32]** / L **[-0.02,-0.13,0.30]**
  (right hand over left by y-offset; reach from own shoulders ≈0.36/0.39 m ✓ —
  note hands cross the midline by design, as filmed). Entry 400 ms → hold
  700 ms (one small squeeze: targets ±0.01 m, 250 ms) → rest.
  Non-manual: mouth `smile` during hold, head 0.
- **Confidence:** frame-checked.

### question — abstract
- **Evidence:** clip `Owp1cwVnCok.mp4` (3.12 s). **Right pinch hand touches the
  chin/mouth (0.75–1.12 s), then thrusts forward toward the viewer in the same
  pinch (1.25–1.62 s), held pointing at addressee; brows raised, eyes wide,
  mouth open during the chin phase.** Peak crops: chin pinch, then forward pinch.
  INC✗; FDMSE✓ (Question). Cf. existing `what/who` wh-signs — this is the noun
  "question", filmed as chin-pinch → forward pinch.
- **Spec:** Phase 1: R `pinch` palm down + `fingerDirection:[0,0,0.6]`-forward
  coupling — simpler: palm `back` at chin target **[-0.06,0.10,0.20]** (pinch
  fingertips at chin), entry 380 ms, brow `raised`, mouth `open`.
  Phase 2: thrust to palm `down` target **[-0.04,0.06,0.40]** (index/pinch
  toward viewer), 320 ms, hold 350 ms (brow raised → neutral on thrust per clip:
  eyes stay wide; keep brow `raised` through phase 2, mouth neutral).
  Finger movement static pinch curls. → rest.
- **Confidence:** frame-checked.

### answer — action
- **Evidence:** clip `BMzjPIvzVfU.mp4` (2.92 s). **Both hands loose fists with
  index fingers extended toward each other; fingertips meet/touch at centre
  chest (0.62–0.88 s), separate, meet again higher at chin height
  (1.00–1.38 s), separate, meet at chest-front once more (1.50–1.62 s) —
  three fingertipmeetings (taps) rising chest→chin→chest.** Peak crop: index
  tips touching centre under chin, rest curled. INC✗; FDMSE✗ (no Answer title;
  CISLR clip evidence).
- **Spec:** Both `point` but index direction medial: R palm `inward` +
  `fingerDirection:[1,0,0]`, L palm `inward` + `fingerDirection:[-1,0,0]`;
  meet targets R **[-0.06,0.0,0.32]** / L **[0.06,0.0,0.32]** (tips at centre),
  apart targets ±0.13. Timeline: meet (340 ms) → apart (220 ms) → meet at chin
  height y 0.10 (**[-0.06,0.10,0.30]** / **[0.06,0.10,0.30]**, 260 ms) → apart
  (220 ms) → meet chest-front (260 ms) → rest. Finger movement static point
  curls (taps are fingertip meetings). Non-manual neutral.
- **Confidence:** frame-checked (3-tap count clear at 8 fps).

---

## Home — new (11) (`home` already exists; do not duplicate/touch it)

Family-system note [sourced-text]: Zeshan (via IPSL Wikipedia) — IPSL family
relationship signs are **preceded by MAN or WOMAN** signs (man+sibling=brother,
woman+sibling=sister). The CISLR clips below are consistent with compound
structure (mother/father single-phase holds; brother/sister multi-phase) — the
clips were encoded **as filmed**; the component gloss analysis remains
`inferred` (see sister/brother).

### mother — relation
- **Evidence:** clip `0t5NaJwemgI_1.mp4` (4.0 s). **Right loose fist touches the
  right cheek/jaw (knuckles/fist at cheek), held still 0.88–2.38 s (~1.5 s);
  slight head tilt toward fist; eyes downcast then soften to a smile at release.**
  Peak crop: curled-fist at cheek, no extended digit. INC✓; FDMSE✓.
- **Spec:** R `fist` with thumb override 0.45 (loose), palm `inward` +
  `fingerDirection:[-0.3,0.2,-0.9]` (fist toward cheek/back), target
  **[-0.17,0.16,0.20]** (wrist just off the cheek; fist contacts cheek).
  Entry 400 ms → hold 650 ms → rest. Finger movement static. Non-manual:
  head `{pitch:6, tilt:8}` toward hand during hold, mouth neutral → `smile`
  on final hold keyframe (signer's soft smile at release), brow neutral.
- **Confidence:** frame-checked (single long hold, handshape clear).

### father — relation
- **Evidence:** clip `Gm2HCSz7Jqg_1.mp4` (4.5 s). **Right hand at the right
  cheek/mouth corner with the INDEX extended horizontally pointing medially
  (toward/into the cheek-mouth corner), other fingers curled in a fist; held
  0.88–2.38 s; then lowers.** Contrast with mother (fist only, no extended
  index) is filmed in both clips. Peak crop confirms horizontal index at mouth
  corner. INC✓; FDMSE✓.
- **Spec:** R `point` palm `inward` + `fingerDirection:[1,0.1,-0.2]` (index →
  avatar-left/medial), target **[-0.16,0.12,0.22]** (index tip reaches mouth
  corner). Entry 400 ms → hold 650 ms → rest. Finger movement static point.
  Non-manual neutral, head 0 (signer upright; do not copy mother's tilt).
- **Confidence:** frame-checked (mother/father contrast is the filmed evidence).

### sister — relation
- **Evidence:** clip `Rj6pX9wzxqA_1.mp4` (6.0 s, longest family clip). Three
  filmed phases: **(1) 0.88–1.88 s both flat hands stacked at waist/chest —
  right flat palm-down over left flat palm-up (the sister-clip "woman/base"
  stack, cf. woman-precursor in Zeshan); (2) 2.00–2.88 s right index points
  medially at the cheek (same form as father's phase); (3) 3.00–5.25 s right
  arm flexes out to the side at shoulder height, loose fist/hook, sweeping
  outward and down (the shared "sibling" arm-out seen in brother).** INC✓; FDMSE✓.
- **Spec:** Phase 1 (380 ms entry, hold 400 ms): R `flat` palm down
  **[-0.02,-0.08,0.31]**, L `flat` palm up **[0.02,-0.11,0.31]** (stacked centre).
  Phase 2 (340 ms, hold 400 ms): R `point` palm inward +
  `fingerDirection:[1,0.1,-0.2]` target **[-0.16,0.12,0.22]** (father-form),
  L returns to rest. Phase 3 (420 ms): R loose fist/hook (`fist` thumb 0.4)
  flexed at shoulder **[-0.30,0.10,0.26]**, then sweep out-down to
  **[-0.34,-0.08,0.26]** (420 ms), hold 400 ms → rest. Finger movement static
  per phase (handshape switches only). Non-manual neutral throughout.
- **Confidence:** frame-checked sequence; component reading (woman+father-form+
  sibling) = **inferred** — verifier compares the three filmed phases in order.

### brother — relation
- **Evidence:** clip `UDcg2skGRXM_1.mp4` (5.5 s). Two filmed phases:
  **(1) 0.62–2.12 s right loose fist at right cheek (identical form to mother's
  hold); (2) 2.25–5.25 s right arm flexes out to the side at shoulder height,
  loose fist/hook, sweeping outward-down (same arm-out as sister phase 3),
  long hold at the side.** INC✓; FDMSE✓.
- **Spec:** Phase 1: R `fist` thumb override 0.45, palm inward +
  `fingerDirection:[-0.3,0.2,-0.9]`, target **[-0.17,0.16,0.20]** exactly as
  mother (entry 380 ms, hold 550 ms). Phase 2: R loose fist/hook flexed
  **[-0.30,0.10,0.26]** (380 ms) → sweep to **[-0.34,-0.08,0.26]** (420 ms),
  hold 500 ms → rest. Finger movement static per phase. Non-manual neutral.
- **Confidence:** frame-checked sequence; why brother contains the mother-form
  fist is **unresolved component analysis** (listed in Unresolved) — encode as
  filmed regardless.

### family — group
- **Evidence:** clip `7swvJrXBA3I_1.mp4` (4.5 s; fades in from black).
  **Phase 1 (1.25–2.12 s): both index fingers point down/inward, fingertips
  meeting/tapping at centre waist. Phase 2 (2.25–3.50 s): both hands rise to
  chest as loose cup/claw palms-up apart (fingers curled), held.** Peak crops
  confirm phase-1 index-down meeting and phase-2 cupped rise. INC✓; FDMSE✓.
- **Spec:** Phase 1: both `point` palm `down` + `fingerDirection:[±0.3,-1,0]`
  (inward-down; R `[ -0.3,-1,0]` mirrored L), meet targets R **[-0.04,-0.14,0.32]** /
  L **[0.04,-0.14,0.32]**, two small taps (meet→apart ±0.03→meet, 220 ms legs),
  entry 360 ms. Phase 2: both `cup` (dog claw overrides, spread 0.45) palm `up`
  targets R **[-0.16,-0.02,0.32]** / L **[0.16,-0.02,0.32]** (360 ms), hold
  500 ms → rest. Non-manual neutral, mouth open on phase 1 (signer).
- **Confidence:** frame-checked (two-phase structure clear).

### baby — stage
- **Evidence:** clip `DPQ-TcGykDw_1.mp4` (4.0 s). **Both hands cupped palms-up
  apart at waist height (0.75–2.88 s) holding an (imagined) baby, with a gentle
  rocking oscillation — hands tilt/bob alternately left-right in small cycles
  (~3 rocks); head still, mouth neutral.** (A pale object in the right hand in
  some frames is in the signer's hand throughout — treated as part of the cup
  hold, not a prop to model.) INC✓; FDMSE✓.
- **Spec:** Both `cup` palm `up` targets R **[-0.17,-0.16,0.31]** /
  L **[0.17,-0.16,0.31]**, spread 0.35. Rocking: alternate targets y ∓0.02 with
  slight palm roll (`[±0.25,1,0]` array palms) ×3 cycles (explicit keyframes,
  260 ms legs: R-up/L-down, neutral, R-down/L-up, neutral…). Entry 360 ms →
  rock → rest. Finger movement static cup curls. Non-manual neutral.
- **Confidence:** frame-checked (rocking count ±1 cycle at 8 fps).

### kitchen — foods and drinks (CISLR category)
- **Evidence:** clip `EzA7vpG_mnw.mp4` (5.76 s). Three phases:
  **(1) 1.25–1.88 s right flat hand palm-down sweeps horizontally across at chin
  height (right-to-left across the body) over a left palm-up base;
  (2) 2.00–2.25 s right elbow lifts out, left palm-up base held;
  (3) 2.50–4.00 s both index fingers point up at chest and wiggle/bob rapidly
  (flickering — cooking/flame reading inferred), mouth pursed.** Peak crop
  phase 3: both index-up with motion blur (small fast bob). INC✓; FDMSE✓.
- **Spec:** Phase 1: L `flat` palm up **[0.05,-0.12,0.32]** base (static);
  R `flat` palm down target sweep **[-0.14,0.08,0.28] → [0.14,0.08,0.28]**
  (two keyframes, 300+300 ms). Phase 2: brief R elbow-out pose (target
  **[-0.22,0.04,0.30]**, 200 ms — may be merged into phase 3 entry).
  Phase 3: both `point` palm forward targets R **[-0.12,0.06,0.32]** /
  L **[0.12,0.06,0.32]**; wiggle = alternating y ±0.018 keyframes ×4 legs
  (170 ms each, hands synchronous as filmed — blur prevents per-finger
  sequencing; do **not** invent finger-by-finger wiggle). → rest (L base
  returns). Finger movement: static point curls; wiggle is wrist bob.
  Non-manual: mouth `pursed` on phase 3.
- **Confidence:** frame-checked phases 2–3; phase-1 sweep is brief (3 frames)
  — encoded as filmed, flagged low-detail.

### room — construction
- **Evidence:** clip `hHLoe4rXNNk_1.mp4` (4.0 s). **Both index fingers point up,
  fingertips meeting at centre chest (0.88–1.38 s); hands separate outward to
  the sides with indexes pointing diagonally out (1.50–2.12 s); return to centre
  meeting (2.25–3.12 s), hold.** (Out-and-back "walls of a room" reading
  inferred; motion filmed.) Peak crops confirm centre-meet → out → centre.
  INC✗; FDMSE✓.
- **Spec:** Both `point` palm forward. Centre: targets R **[-0.04,0.02,0.33]** /
  L **[0.04,0.02,0.33]** (index tips near centre). Out: R **[-0.24,0.06,0.32]** /
  L **[0.24,0.06,0.32]** with `fingerDirection` diagonal out (R `[-0.6,0.7,0]`,
  L `[0.6,0.7,0]`). Timeline: centre (360 ms entry) → out (340 ms, hold 250 ms)
  → centre (340 ms, hold 450 ms) → rest. Finger movement static point.
  Non-manual neutral.
- **Confidence:** frame-checked.

### door — construction
- **Evidence:** clip `EXJmDDFi-5g.mp4` (3.6 s). **Both flat hands vertical,
  palms forward/facing, fingers up at face/chest height: together near centre
  (1.12 s), swing open apart to the sides (1.50–1.62 s), together again
  (1.88 s), open again (2.12–2.25 s) — double-door open-close ×2 — then lower.**
  Peak crop: flat vertical hands wide apart, palms forward. INC✓; FDMSE✓.
- **Spec:** Both `flat` palm forward spread 0.4. Closed targets R **[-0.07,0.12,0.28]** /
  L **[0.07,0.12,0.28]**; open targets R **[-0.30,0.12,0.28]** / L **[0.30,0.12,0.28]**
  (reach ≈0.33 m ✓). Timeline: closed (360 ms entry) → open (320 ms) → closed
  (280 ms) → open (320 ms) → closed (280 ms) → rest. Explicit keyframes (do not
  use `repeat` — three positions). Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked (×2 cycles clear).

### sleep — action
- **Evidence:** clip `e4lux9dnPcw_1.mp4` (3.5 s). **Both flat hands together at
  the right cheek (palms together, hands stacked) forming a pillow (0.75 s);
  head tilts strongly onto the hands toward signer's right and holds
  0.88–2.12 s; head lifts, hands lower.** INC✗; FDMSE✗ (no Sleep title; CISLR
  clip evidence).
- **Spec:** Both `flat` palms facing each other (R palm `inward` rotated,
  L palm `inward`) stacked at right cheek: R target **[-0.16,0.14,0.20]**,
  L target **[-0.10,0.12,0.22]** (left hand crosses to the right cheek as filmed;
  reach from left shoulder ≈0.34 m ✓). Entry 400 ms. Non-manual is the sign:
  head `{pitch:10, tilt:22}` (tilt toward avatar-right — verify sign of tilt in
  rig test; film tilts to signer's right = avatar's right = -X side) during
  600 ms hold, mouth neutral, brow neutral. → rest.
- **Confidence:** frame-checked (head-tilt direction must be screenshot-checked:
  tilt sign convention is the only risky parameter).

### house — construction
- **Evidence:** clip `9in2Hz7k60U_1.mp4` (4.0 s; fades in). **Phase 1
  (1.50–2.12 s): both index fingertips meet at the nose bridge forming a peak
  (roof apex at face centre). Phase 2 (2.25–3.12 s): hands slide outward and
  down to chest sides, indexes now pointing outward-down (roof/walls tracing),
  held.** Peak crop: index tips touching at nose. INC✓; FDMSE✗ exact (merged
  `Home/House` title — **do not merge with existing `home`**; existing `home`
  is a flat-hand roof from chin, this clip is index-peak-at-nose → outward
  trace: different filmed forms, keep both, flag the pair for human variety
  check).
- **Spec:** Phase 1: both `point` palm `inward` + `fingerDirection` toward
  centre-up (R `[0.55,0.5,-0.2]`, L `[-0.55,0.5,-0.2]`), targets R **[-0.10,0.16,0.22]** /
  L **[0.10,0.16,0.22]** so index tips meet at nose centre (400 ms, hold 350 ms).
  Phase 2: slide to R **[-0.24,0.0,0.30]** / L **[0.24,0.0,0.30]** indexes pointing
  out-down (`fingerDirection` R `[-0.7,-0.5,0]`, L `[0.7,-0.5,0]`, 420 ms),
  hold 450 ms → rest. Finger movement static point. Non-manual neutral.
- **Confidence:** frame-checked (peak-at-nose clear in crop).

---

## Societal needs (12)

### doctor — profession — see Special section 2
- **Evidence:** CISLR `-5lgXJQG0EM_1.mp4` as detailed above (index-point phase
  0.62–0.88 s → waist rub 1.00–2.12 s). INC✓ (14 videos, per dataset_research);
  FDMSE✓ (Doctor). STS-IN variant conflicts (one-handed chest fist) — flagged.
- **Spec (CISLR form):** Phase 1 (300 ms): R `point` palm down +
  `fingerDirection:[1,-0.15,0]` (index → avatar-left) target **[-0.05,0.0,0.32]**.
  Phase 2: L `fist` (thumb 0.5, loose) palm up base **[0.03,-0.15,0.31]**;
  R `flat` palm down/resting on L hand target **[0.03,-0.11,0.31]** (right palm
  over left hand, fingers pointing avatar-left `[1,0,0]` coupling via palm down
  + fingerDirection `[0.9,0,0.2]`); rub = small x-slide ±0.03 m ×3 legs
  (220 ms each, explicit keyframes), hold-integrated. → rest.
  Finger movement static flat/fist (rub is wrist slide; no finger rub filmed
  at zoom — right fingers extended flat on the left hand).
  Non-manual neutral.
- **Confidence:** frame-checked CISLR form; **variant conflict with STS-IN
  unresolved** (human variety decision — see Unresolved). The old quarantined
  wrist-pulse-tap must NOT be used.

### toilet — construction — see Special section 2
- **Evidence:** CISLR `8gg1c5ZzWQc_1.mp4` as detailed above (flat palm-down at
  waist 0.50–0.75 s → sweep down right side, held low 0.88–1.88 s). Frame 1 is a
  different-signer leftover (edited clip — verifier should ignore t=0 frame).
  INC✗ (`bathroom` only); FDMSE✓ (Toilet). STS-IN variant conflicts.
- **Spec:** R `flat` palm `down`. Phase 1 target **[-0.10,-0.10,0.32]** (300 ms,
  hold 200 ms). Phase 2 sweep down-out to **[-0.26,-0.34,0.28]** (420 ms; reach
  from right shoulder: dx .07/dy .34/dz .28 ≈ 0.45 m ≈ 83% ✓ — keep z ≤0.28),
  hold 500 ms → rest. Finger movement static flat. Left hand rest.
  Non-manual neutral.
- **Confidence:** frame-checked CISLR form; **STS variant conflict unresolved**
  (human variety decision). The old placeholder sitting-mime must NOT be used.

### hospital — construction
- **Evidence:** clip `Za7gQoC8eaA_1.mp4` (2.52 s). **Right flat hand extends
  across to touch/point at the left shoulder/upper arm (0.50–1.62 s): first a
  flat palm-down tap on the shoulder, then index/flat points at the shoulder
  repeatedly (small tapping ×2–3), held at the left shoulder.** Peak crop:
  right flat hand horizontal, fingers pointing avatar-left, contacting left
  shoulder. INC✓; FDMSE✓ (class 21).
- **Spec:** R target **[0.14,0.08,0.28]** (cross-body to left shoulder; reach
  from right shoulder (-0.19,0,0): dx .33/dy .08/dz .28 ≈ 0.44 m ≈ 81% ✓ —
  implementer must not push z/x further). Phase 1: `flat` palm down +
  `fingerDirection:[1,0,0]` (fingers → avatar-left onto shoulder), tap down
  2 cm ×2 (explicit, 200 ms legs). Phase 2: hold flat at shoulder 400 ms →
  rest. Left hand rest (the shoulder target is the avatar's own left shoulder —
  left hand stays down). Finger movement static flat. Non-manual neutral.
- **Confidence:** frame-checked (cross-body reach is the constraint to verify
  on rig — 81% is inside the ≤90% rule but the elbow will be near-straight).

### medicine — substance
- **Evidence:** clip `9odwds_amPo_1.mp4` (3.52 s). **Phase 1 (0.88–1.38 s): left
  flat palm-up open at waist; right curled/pinch fingers touch/rub the left palm
  (taking/combining a pill). Phase 2 (1.50–2.25 s): right loose fist rises to
  the mouth/chin and holds (taking it).** Peak crops confirm both phases.
  INC✓; FDMSE✓.
- **Spec:** Phase 1: L `flat` palm up **[0.05,-0.14,0.32]** static; R `pinch`
  (pinch 0.7) palm down + `fingerDirection:[0.3,-1,0.1]` target
  **[0.02,-0.06,0.33]**, small rub jiggle ×3 (180 ms legs, ±0.015 m).
  Phase 2: R `fist` thumb 0.4 palm back target **[-0.07,0.08,0.20]** at mouth
  (360 ms), hold 450 ms → rest (L returns). Finger movement: pinch curls static
  in phase 1 (contact jiggle is wrist), fist static phase 2.
  Non-manual neutral.
- **Confidence:** frame-checked.

### police — profession
- **Evidence:** clip `20ZBNdEFT6c_1.mp4` (3.0 s). **Right flat hand pressed flat
  against the upper chest/left-shoulder area (badge/appearance), fingers
  pointing to signer's left, palm toward body; held 0.50–1.62 s with a slight
  press; mouth pursed "o".** Peak crops: flat hand on chest, fingers leftward.
  INC✓; FDMSE✓.
- **Spec:** R `flat` palm `back` + `fingerDirection:[1,0,0.15]` (fingers →
  avatar-left across chest), target **[0.02,0.04,0.22]** (hand flat on chest;
  reach from right shoulder ≈0.31 m ✓). Entry 380 ms → hold 600 ms (one 1.5 cm
  press-in keyframe mid-hold) → rest. Finger movement static flat.
  Non-manual: mouth `o` during hold (signer), brow neutral, head 0.
- **Confidence:** frame-checked.

### money — banking
- **Evidence:** clip `NZwNyVXvpTo_1.mp4` (2.52 s). **Right hand at chest height
  (0.50–1.25 s): thumb extended up, index/middle curled pinching against the
  thumb (thumb–fingertip rub posture), with a small thumb-rub oscillation
  (thumb flexes against index ×~3, small amplitude).** Peak crop: thumb-up pinch
  at chest. Zeshan (IPSL summary): money/pay/rich share one handshape, differing
  in place/movement — consistent with existing `how much` pinch-rub encoding.
  INC✓; FDMSE✓. **Conflict:** STS-IN money
  (https://media.spreadthesign.com/video/mp4/29/131093.mp4, frame-checked) shows
  a two-finger point — different form; CISLR adopted (variety flag below).
- **Spec:** R `pinch` with overrides `fingers:{thumb:0.12,index:0.55,middle:0.9,ring:1,pinky:1}`,
  `pinch:0.7`, palm forward, target **[-0.10,0.04,0.31]**. Rub pulse (the finger
  movement — encode explicitly, per finger-audit lesson): alternate
  `fingers.thumb` 0.12 ↔ 0.38 and `index` 0.55 ↔ 0.72 on explicit keyframes
  ×3 (200 ms legs; true sliding contact is a rig limit — pulse approximation as
  in existing `how much`). Entry 340 ms → rub → rest. Non-manual neutral.
- **Confidence:** frame-checked CISLR form; STS variant conflict noted.

### shop — action (CISLR category)
- **Evidence:** clip `2yJXBFhvqk0_1.mp4` (3.0 s). **Both flat hands rise to face
  height palms forward (1.00–1.12 s), then sweep outward and down wide to the
  sides (1.25–1.50 s, mouth open "o", brows furrowed), then lower to loose fists
  at the sides (1.62–2.25 s).** Peak frames motion-blurred during the sweep;
  start/end poses clear. INC✗; FDMSE✓ (Shop).
- **Spec:** Phase 1: both `flat` spread 0.6 palm forward targets
  R **[-0.14,0.16,0.26]** / L **[0.14,0.16,0.26]** (380 ms, hold 200 ms).
  Phase 2: sweep out-down to R **[-0.32,-0.02,0.30]** / L **[0.32,-0.02,0.30]**
  (360 ms). Phase 3: loose fists (`fist` thumb 0.5) at sides y -0.10 (300 ms),
  hold 300 ms → rest. Finger movement static per phase. Non-manual: mouth `o`
  + brow `furrowed` on phase 2 only (signer's expression), neutral otherwise.
- **Confidence:** frame-checked (sweep frames blurred; poses firm).

### bus — transport
- **Evidence:** clip `CX_0sOJ8AiI_1.mp4` (2.52 s). **Left flat hand vertical at
  chest (palm facing right/medial); right index+middle (`two`) extended
  horizontally pointing avatar-left, fingertips touching/pressing into the left
  hand's edge; held 0.75–1.50 s (small pressing jiggle), then both lower.**
  Peak crop confirms two-finger point into left flat hand. INC✓; FDMSE✓.
- **Spec:** L `flat` palm `inward` (facing the right hand) target
  **[0.14,0.02,0.30]**; R `two` palm `inward` + `fingerDirection:[1,0,0.1]`
  target **[-0.02,0.02,0.31]** (two-finger tips reach the left hand).
  Entry both 360 ms → hold 550 ms with one 1.5 cm press (R target x +0.015,
  200 ms) → rest. Finger movement static `two`. Non-manual neutral.
- **Confidence:** frame-checked.

### sick — medical
- **Evidence:** clip `NGJkhj4AWbA_1.mp4` (2.5 s). **Right flat hand pressed to
  the forehead (0.62–1.62 s), head bowed/tilted down onto the hand, eyes
  downcast/closed, brow furrowed — held still; then lifts.** Peak frames:
  forehead touch + bowed head throughout. INC✓; FDMSE✓ (Sick).
- **Spec:** R `flat` palm `back` target **[-0.12,0.22,0.20]** (fingertips up at
  forehead, palm to forehead). Entry 400 ms → hold 650 ms → rest.
  Non-manual (the sign): head `{pitch:16, tilt:10}` bowed toward hand for the
  whole hold, brow `furrowed`, mouth neutral-down (rig: neutral; no grimace
  enum — do not invent). Finger movement static flat.
- **Confidence:** frame-checked.

### pain — sensation
- **Evidence:** clip `B71wV1k7n4M.mp4` (3.44 s). **Right claw/C hand at
  chest-face height: fingers curled spread over the top, thumb extended
  medially horizontal (C silhouette), palm forward/inward; held still
  0.88–2.12 s while the face grimaces (brows furrowed, mouth tense/teeth).**
  Peak crop confirms claw + grimace. INC✗; FDMSE✓ (Pain).
- **Spec:** R `cup` with claw overrides `fingers:{thumb:0.1,index:0.6,middle:0.6,ring:0.65,pinky:0.7}`,
  spread 0.75, palm forward, target **[-0.13,0.08,0.28]**. Entry 380 ms →
  hold 650 ms → rest. Finger movement static claw curls. Non-manual (essential):
  brow `furrowed` for whole hold, mouth `pursed` (closest rig enum to the filmed
  grimace — flagged approximation), head pitch 4.
- **Confidence:** frame-checked (hand + face both clear).

### work — action
- **Evidence:** clip `FlZ8Xekr-JA.mp4` (2.48 s). **Left flat hand horizontal
  palm-down at chest/waist as a base; right flat hand palm-down slides
  back-and-forth rubbing over the left hand/forearm (~3 strokes, 0.75–1.88 s);
  mouth open.** Low crop: both flat horizontal, right sliding over left.
  INC✗; FDMSE✗ (no Work title; CISLR clip evidence).
- **Spec:** L `flat` palm down target **[0.08,-0.06,0.31]** static;
  R `flat` palm down target sliding x -0.02 ↔ 0.12 over the left hand
  (y -0.02, z 0.32), 3 strokes (explicit keyframes, 240 ms legs), fingers
  pointing avatar-left (`fingerDirection:[1,0,0]`). Entry 340 ms → rub → rest.
  Finger movement static flat (rub is wrist translation). Non-manual: mouth
  `open` during rub (signer), head 0.
- **Confidence:** frame-checked.

### phone — electronic and electrical (CISLR category)
- **Evidence:** clip `YhHAI3h-Pno.mp4` (5.32 s; long rest lead-in/out).
  **Right hand in classic telephone shape at the right side of the head:
  thumb up at the ear, pinky extended toward the mouth/chin, middle fingers
  curled; held 1.12–2.25 s.** Contact sheet unmistakable (Y-silhouette beside
  head). INC✗; FDMSE✗ exact (`telephone`/`smart phone` are separate titles —
  frame-check `telephone` uid `0vbtRdb9zTI_2` if a human wants that variant;
  this spec follows the CISLR `phone` clip as scoped).
- **Spec (needs new handshape `yPhone`, see proposals):** curls
  `{thumb:0,index:1,middle:1,ring:1,pinky:0}`, spread 0.35, thumbOut ~0.9.
  R target **[-0.24,0.18,0.20]** (wrist beside jaw), palm `inward`,
  `fingerDirection:[1,0,0]` (pinky → avatar-left toward mouth; thumb rides up
  beside ear). Entry 400 ms → hold 650 ms → rest. Finger movement static.
  Non-manual neutral, head 0.
- **Confidence:** frame-checked silhouette; rig-risk on thumb-up vs pinky-side
  axis (stage-3 screenshot must confirm Y orientation — if the rig puts the
  thumb sideways, adjust palm/thumbOut per proposals).

---

## 1. IMPLEMENTABLE LIST (implementer adds ONLY these)

All entries: `confidence: "needs-review"`, source = CISLR clip uid below +
dataset-list codes in the entry. Avatar timeline = phases listed + REST ends.
"FC" = frame-checked (CISLR clip); "FC×2" = CISLR + STS-IN agree.

| # | Gloss | One-line spec | Evidence |
|---|---|---|---|
| 1 | zero | R oShape ring at eye height, mouth-o, hold | FC |
| 2 | one | R point index-up beside face, hold | FC |
| 3 | two | R two (index+middle V) palm fwd, hold | FC |
| 4 | three | R three (index/middle/ring) palm fwd, hold | FC |
| 5 | four | R flat+thumb-folded 4-fingers-up palm fwd, hold | FC |
| 6 | five | R openSpread palm fwd, hold | FC |
| 7 | seven | R hook-arch (index over thumb) palm fwd at cheek, hold | FC silhouette |
| 8 | eight | R 2-fingers-up V + thumb out medial, other 2 curled, hold | FC×2 |
| 9 | nine | R index diagonal up-out + thumb down, others curled, hold | FC silhouette |
| 10 | ten | R point (hold) → curl to oShape (hold), sequential 1+0 | FC×2 |
| 11 | dog | 2H claw/cup palms fwd at chest, head down, hold | FC |
| 12 | cat | 2H whisker strokes at mouth → R flat strokes down L forearm ×3 | FC |
| 13 | cow | 2H index-up + thumb-in horns at temples, hold | FC |
| 14 | goat | R fist at jaw, thumb out-back, head tilt to hand, hold | FC |
| 15 | hen | R index sideways (beak ×1 finger) at mouth, head profile, peck | FC |
| 16 | duck | R two sideways (bill ×2 fingers) at mouth, spread pulse, profile | FC |
| 17 | bird | 2H flat wing-flap up/out ↔ down/in ×2 cycles | FC |
| 18 | fish | R thumb-up+index-sideways at chest, swim yaw ×3 | FC |
| 19 | elephant | R flat at nose → slide down face (trunk), mouth open | FC |
| 20 | lion | 2H claws above head (mane) → sweep down to shoulders, hold | FC |
| 21 | tiger | 2H claws centre chest → separate to sides once, hold | FC (trimmed entry) |
| 22 | monkey | 2H loose fists at waist, in-out bob ×3 | FC |
| 23 | snake | R oShape ring at cheek (sway ×2) + L flat support under elbow | FC |
| 24 | horse | 2H thumbsUp at chest, gallop bounce ×2, mouth-o | FC |
| 25 | school | 2H flat palms-in at chin → open palms-up present | FC |
| 26 | book | 2H palms-up together → palms meet → open book hold | FC |
| 27 | pencil | R index-up phase → index scribbles on L palm-up base ×4 | FC |
| 28 | teacher | 2H thumbsUp crossed at chest ↔ R fist tap chin ×1 cycle | FC low-detail |
| 29 | student | R flat at nose → slide/rotate to palm-down at chest, hold | FC |
| 30 | learn | L palm-up base; R hook picks from base → touches forehead, hold | FC |
| 31 | write | L palm-up base; R pinch scribbles over it, head down | FC |
| 32 | read | 2H flat palms-in at mouth (book close) → separate+lower | FC (trimmed) |
| 33 | exam | R thumbsUp → both thumbsUp at chest, long hold | FC |
| 34 | friend | 2H hands clasped centre waist/chest, hold+squeeze, smile | FC |
| 35 | question | R pinch at chin (brow raised, mouth-open) → pinch thrust fwd | FC |
| 36 | answer | 2H index tips meet centre ×3 (chest→chin→chest) | FC |
| 37 | mother | R loose fist at cheek, head tilt, long hold | FC |
| 38 | father | R index horizontal into cheek/mouth corner, long hold | FC |
| 39 | sister | flat-stack chest → index-at-cheek → arm-out sweep+hold | FC sequence |
| 40 | brother | fist-at-cheek → arm-out sweep+hold | FC sequence |
| 41 | family | 2H index-down tips meet/tap centre → 2H cup palms-up rise+hold | FC |
| 42 | baby | 2H cup palms-up at waist, rocking ×3 | FC |
| 43 | kitchen | R flat sweep at chin over L base → 2H index-up flicker wiggle | FC |
| 44 | room | 2H index-up centre meet → out to sides → centre meet, hold | FC |
| 45 | door | 2H flat vertical doors open-close ×2 at face height | FC |
| 46 | sleep | 2H flat pillow at R cheek, head tilts onto hands, hold | FC (tilt-sign check) |
| 47 | house | 2H index tips peak at nose → slide out-down to sides, hold | FC |
| 48 | doctor | R point-sideways → 2H waist rub (R flat over L fist) ×3 — **not** wrist tap | FC CISLR (STS conflict) |
| 49 | toilet | R flat palm-down waist → sweep down right side, hold low | FC CISLR (STS conflict) |
| 50 | hospital | R flat across to L shoulder, tap ×2 + hold (cross-body) | FC |
| 51 | medicine | R pinch rubs L palm-up → R fist to mouth, hold | FC |
| 52 | police | R flat pressed to upper chest (badge), fingers →L, mouth-o | FC |
| 53 | money | R pinch thumb-up at chest, thumb-rub pulse ×3 | FC CISLR (STS conflict) |
| 54 | shop | 2H flat at face → sweep out-down wide → loose fists at sides | FC |
| 55 | bus | R two-finger point into L flat vertical hand at chest, hold+press | FC |
| 56 | sick | R flat to forehead, head bowed onto hand, brow furrowed, hold | FC |
| 57 | pain | R claw/C at chest-face, hold + furrowed/pursed grimace | FC |
| 58 | work | R flat rubs back-forth over L flat forearm ×3, mouth open | FC |
| 59 | phone | R Y-phone (thumb ear, pinky mouth) beside head, hold | FC (new handshape) |

(59 implementable; **six excluded** — see Unresolved.)

## 2. UNRESOLVED LIST (do NOT implement; exact check a human must do)

1. **six** — movement/location firm (rise palm-forward → chin-height horizontal
   hold, corroborated CISLR + STS-IN), but the held handshape (thumb/finger
   contact) is unreadable at 300×300 in both clips. *Check:* FDMSE `6/six`
   video (https://cs.rkmvu.ac.in/~isl/, title `6/six`) or ISLRTC dictionary
   video for 6 at full resolution — frame the chin hold and record which digits
   are extended/touching. Then encode as a curls override; do not guess a fist.
2. **doctor / toilet / money — variety conflict.** CISLR (ISLRTC-origin) forms
   above conflict with STS-IN contributor forms (doctor: one-handed chest fist
   https://media.spreadthesign.com/video/mp4/29/130430.mp4; toilet: two index
   points → palms together https://media.spreadthesign.com/video/mp4/29/131537.mp4;
   money: two-finger point https://media.spreadthesign.com/video/mp4/29/131093.mp4).
   *Check:* a human/Deaf consultant must confirm the target variety (project
   precedent is CISLR/ISLRTC). Until then the CISLR specs are implemented as
   `needs-review` and flagged; if the STS-IN forms are chosen instead, these
   three entries must be re-specified from those videos.
3. **brother/sister/mother/father component analysis** — the filmed *sequences*
   are implementable, but why brother contains the mother-form fist phase and
   sister contains a father-form phase (vs Zeshan's man/woman+sibling analysis)
   is unresolved. *Check:* FDMSE/ISLRTC videos for mother/father/brother/sister
   side-by-side to confirm the component glosses (does not block encoding the
   filmed sequences).
4. **home vs house pair** — existing `home` (flat roof from chin) and new `house`
   (index peak at nose → outward trace) are different filmed forms; FDMSE merges
   Home/House in one title. *Check:* human variety check that both forms are
   wanted as separate glosses (does not block encoding `house` as filmed).
5. **nine thumb direction / seven arch angle / goat thumb axis / phone Y axis /
   sleep head-tilt sign** — silhouette specs are firm, but whether the *rig*
   renders thumb-down (nine), thumb-outward (goat), Y-orientation (phone) and
   tilt-to-avatar-right (sleep) correctly can only be settled by stage-3
   screenshots against the named CISLR clips (uids in entries). Not data
   problems — rig-verification items listed here so stage 3 checks them first.
6. **teacher cross handshape detail** — thumbs/index assignment inside the
   crossed-chest pose is approximate at 300×300 (hands overlap). *Check (only if
   stage 3 fails it):* FDMSE `Teacher` video close crop. The chin-tap cycle
   structure is firm.

## 3. New handshape proposals + pose-format needs (for the implementer)

Existing rig shapes cover most entries via `fingers:`/`spread:`/`pinch`/
`thumbOut` overrides (preferred — no rig change). Three named additions are
proposed only where an override string would otherwise be repeated/confusing.
Values are rig-table format (curls 0–1, spread 0–1, thumbOut radians, pinch 0–1):

```js
// phone: thumb up (ear) + pinky extended (mouth), middle fingers curled
yPhone:   { curls:{thumb:0, index:1, middle:1, ring:1, pinky:0}, spread:0.35, thumbOut:0.9,  pinch:0 },
// four: four fingers extended, thumb folded across palm front
four:     { curls:{thumb:1, index:0, middle:0, ring:0, pinky:0}, spread:0.55, thumbOut:0.3,  pinch:0 },
// eight: outer two fingers up (palm-forward right hand), centre two curled, thumb out sideways
eight:    { curls:{thumb:0, index:1, middle:1, ring:0, pinky:0}, spread:0.45, thumbOut:1.0,  pinch:0 },
// nine (only if point+thumb-override renders thumb-up): index diagonal, thumb hangs down
nine:     { curls:{thumb:0, index:0, middle:0.9, ring:1, pinky:1}, spread:0.2, thumbOut:-2.2, pinch:0 },
// sevenArch (optional name for the hook+pinch override in the seven entry)
sevenArch:{ curls:{thumb:0.3,index:0.55,middle:1,ring:1,pinky:1}, spread:0.1, thumbOut:-0.2, pinch:0.55 },
```

Pose-format needs (no format change required):
- `claw` (dog/cat-phase-2/lion/tiger/pain/family-phase-2) is expressible today
  as `cup` + `fingers` curls ~0.55–0.7 + `spread:0.6–0.75` overrides — do not add
  a rig shape unless screenshots show the cup reads too closed.
- Diagonal `fingerDirection` (nine, fish, hen) and array palms (bird down-flap,
  baby rock) are already supported per INTERFACES.md — use them as specified.
- Thumb-axis risks (goat, phone, nine, cow thumb-in, fish thumb-up): all are
  `fingerDirection`+`thumbOut` tuning items for stage 3 screenshots, listed in
  Unresolved §5. No new pose fields are needed. Shoulder-shrug and gaze fields
  are **not** needed by any entry above (bird flap is wrist rotation, filmed).

**Source index for this report:** CISLR clips in
`D:\signbridge_project\CISLR_dataset\cislr_h264\CISLR_v1.5-a_videos\` (uid per
entry; index `signbridge_v2_avatar/reference/signs_v1.json`);
https://huggingface.co/datasets/Exploration-Lab/CISLR ;
https://raw.githubusercontent.com/AI4Bharat/INCLUDE/master/label_maps/label_map_include.json ;
https://cs.rkmvu.ac.in/~isl/assets/words.json and https://cs.rkmvu.ac.in/~isl/ ;
https://en.wikipedia.org/wiki/Indo-Pakistani_Sign_Language (Zeshan 2000 numbers
+ family-recursion statements) ;
https://www.spreadthesign.com/en.in/ (videos 132045 six, 147301 eight, 144273
ten, 130430 doctor, 131537 toilet, 131093 money — frame-checked this session;
seven/nine word pages have no IN video).
