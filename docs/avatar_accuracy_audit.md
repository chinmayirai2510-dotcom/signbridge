# SignBridge v2 — avatar accuracy audit (signs, palms, reach, research cross-check)

**Scope.** Audit only, no code/data changed. Read in full: `docs/INTERFACES.md`,
`docs/isl_sign_research.md`, `data/signDictionary.js` (all 43 `SIGNS` entries +
`PHRASE_SEQUENCES`), and the pose/palm/IK/handshape semantics in `avatar/avatar.js`.
Line numbers below are from the avatar file as re-read during this audit (a visual
rebuild landed in parallel; its header, lines 12–18, states pose/handshape/playback
semantics are unchanged, and the constants quoted here were re-verified after it).
If the rig is rebuilt again, re-check the quoted lines before applying fixes.

**What this audit can and cannot prove.** It checks (a) what the code actually
renders for each authored palm/handshape/target, (b) internal consistency between
each entry's `note` and its keyframes, and (c) consistency with the *proposals* in
`isl_sign_research.md` §3. It cannot prove any sign is correct ISL: research §3 marks
every spec `needs-review` (its §0/§4.2: no text phonology source was found), and the
dictionary likewise marks all 43 entries `needs-review`, 0 `verified` (grep: no
`confidence: "verified"` in `signDictionary.js`). ISL-correctness still requires
frame-by-frame comparison against the cited CISLR/INCLUDE/FDMSE clips.

**Severity key.** `blocking` = sign will look wrong/impossible, or ships an invented
form the research explicitly says to omit. `major` = likely misread / contradicts
the research proposal or the entry's own note. `minor` = polish, redundancy, or a
deviation that still reads correctly.

---

## 0. Method and rig constants used (evidence base)

Reach and collision numbers below were computed by executing the dictionary
(Node import of `SIGNS`, 43 entries) and re-implementing the rig's own IK
(`solveArmIK`, pole, palm/finger tables) over every non-rest hand pose
(152 hand poses: 43 signs × start/end REST keyframes excluded).

Rig constants quoted from `avatar/avatar.js`:

| Constant | Value | Line |
|---|---|---|
| `UPPER_ARM_LENGTH` | 0.28 | 22 |
| `FOREARM_LENGTH` | 0.26 | 23 |
| Total arm (shoulder→wrist max) | 0.54 (= 0.28+0.26); IK clamps to 0.539 | 251–262 (`solveArmIK`: `…, UPPER_ARM_LENGTH + FOREARM_LENGTH - 0.001`) |
| `SHOULDER_X` | 0.19 → shoulders at (±0.19, 0, 0) in neutral torso | 24; `HIP_PIVOT_Y = -0.52` line 25, `SHOULDER_LOCAL_Y = 0.52` line 26, torso group at y=−0.52 (line 804) |
| Rest wrist target | `(shoulderSign*0.27, -0.49, 0.04)` | 318 |
| Default elbow pole | `(shoulderSign*0.85, -1, -0.55)` (down/back/out) | 225–228 |
| Palm direction function | `directionFromName` | 166–206 |
| Finger-direction table | `tableFingerDir` | 299–314 |
| Hand basis | `xAxis = fingerDir × palmNormal`; local +Y = fingers, +Z = palm normal | 354–357 |
| Thumb-side mirror | `thumbSign = side==="right" ? 1 : -1`; finger x-offsets ±0.028/±0.0095, thumb x `thumbSign*0.038` | 538, 556–571 |
| Fingertip extension (extended) | finger base y = 0.091 (line 564) + segment sums: middle 0.038+0.029+0.021 = 0.088 → **0.179 from wrist**; index 0.034+0.026+0.019 = 0.079 → 0.170/0.169 | 556–559, 564 |
| Head volume (approx.) | centre (0, 0.195, 0) [= −0.52 + headGroup 0.565 (line 869) + head 0.15 (line 874)], radii (0.1008, 0.1176, 0.1029) [r 0.105 × scale (0.96,1.12,0.98), line 873]; chin sphere front z ≈ 0.072 at y≈0.097 (lines 877–878) | 869–879 |
| Torso volume (approx.) | lathe profile max radius 0.166 → scaled rx ≈ 0.203, rz ≈ 0.116, world y −0.52…0.07; shoulder yoke front z ≈ 0.109 at y≈−0.02; neck front z ≈ 0.054 | 810–823, 862 |

Consequences used throughout:

- **Reach %** = distance(target, same-side shoulder at neutral torso) / 0.54.
  Flag threshold per brief: **> 95% (> 0.513 m)**. > 100% is unreachable: IK
  clamps the wrist to 0.539 along the shoulder→target ray (lines 258–264), so the
  hand visually stops short and the elbow locks straight (IK elbow height → 0).
  `INTERFACES.md` line 11 says "radius 0.55" — that exceeds the rig's 0.539 hard
  limit; see fix F10.
- Torso lean/yaw keyframes move the shoulder ≤ ~0.04 m and were ignored except
  where noted (`go` yaw −6°, `help` lean 4°).
- **No wrist target is inside the head/torso**: minimum authored wrist z in the
  whole dictionary is 0.20, vs head front z ≤ 0.103 and chest front z ≤ 0.116.
  Sampling every forearm segment and hand centreline (wrist→extended fingertip),
  expanded by segment radii (forearm 0.04, hand 0.02), found **zero entries into
  the head ellipsoid or torso/neck volumes in any of the 152 non-rest poses**.
  The only torso-volume entries are the *upper-arm centreline* in 13 cross-body
  poses (e.g. `time` kf at [0.19,−0.15,0.35] t≈0.10–0.54; `where` crossed point;
  `repeat`/`again` far points; `sorry`/`please` midline points), where the segment
  grazes the chest-top/shoulder-yoke volume near the shoulder — both meshes are
  shirt material, so this is a minor visual risk, not hand-through-body.
  The real contact problem is the opposite: **floating** — face/chest "touches"
  are authored 8–15 cm in front of the body surface (see S6).

Palm/handshape usage counts in the dictionary (executed count, rest poses excluded):
palms — `forward` 32, `up` 37, `down` 54, `inward` 29, **`back` 0, `outward` 0,
`left` 0, `right` 0**. Handshapes — `flat` 46, `point` 32, `two` 16, `pinch` 12,
`thumbsUp` 11, `fist` 10, `cup` 10, `openSpread` 8, `flatThumbsUp` 4, `three` 3;
`hook`/`thumbsDown`/`oShape` defined in the rig (lines 59–95) but unused.
No entry uses `fingers:` overrides or `fingerDirection:` (grep: 0 hits).

---

## 1. Palm semantics: what the rig actually produces, per hand

Code path: `directionFromName(palm, side)` (166–206) → `palmNormal`;
`tableFingerDir(palm, target, side)` (299–314) → default `fingerDir`, unless an
explicit `pose.fingerDirection` is given (349–352, currently unused by the data);
both are then orthogonalised (208–222, 352) and
`basis = makeBasis(fingerDir × palmNormal, fingerDir, palmNormal)` (354–357).
`tableFingerDir` rules: palm `up`/`down` → fingers **forward** (+Z);
palm `inward`/`outward` → fingers **up** if `target.y ≥ −0.18`, else **down**;
everything else (`forward`/`back`/`left`/`right`/unknown) → fingers **up**.

**Thumb mirroring verdict: correct.** Both hands receive the same world basis
quaternion for the same palm+fingerDir, but the hand *geometry* is mirrored in
local space (`thumbSign` flips finger x-order and thumb x, lines 538/556–571), so
the world thumb side = `thumbSign × (fingerDir × palmNormal)`, which matches
anatomy in all eight cases below (e.g. palm forward/fingers up: right thumb →
+X toward midline, left thumb → −X toward midline; palm down/fingers forward:
right thumb → +X medial, left → −X medial; palm up: thumbs lateral). No
left-hand-thumb-on-wrong-side bug was found in the basis math. (The comment at
line 538, "thumb points toward the midline", is only true for some poses — the
code is right, the comment over-generalises. Minor.)

| Palm value | Palm normal (world) | Finger dir (rig default) | Right hand result | Left hand result | Used in data? | Verdict |
|---|---|---|---|---|---|---|
| `forward` | (0,0,1) both | Up (0,1,0) | Palm to viewer, fingers up, thumb +X (medial) ✓ | Palm to viewer, fingers up, thumb −X (medial) ✓ | Yes, 32 | Correct & unambiguous **if** fingers-up is intended. Trap: `point`+`forward` points the index **up**, not at the viewer — the dictionary correctly avoids this by using `down` for forward points. |
| `back` | (0,0,−1) both | Up | Back of hand to viewer, fingers up, thumb −X (lateral) ✓ | Back to viewer, fingers up, thumb +X (lateral) ✓ | **No (0)** | Code-determined and anatomically correct, but never exercised by data — screenshot test P1 (§6) would confirm the rebuilt palm renders as predicted. This is the value the dictionary *should* use for "palm against chest/face" (see S1). |
| `up` | (0,1,0) both | Forward (0,0,1) | Palm skyward, fingers at viewer, thumb −X (lateral) ✓ supinated | Palm skyward, fingers at viewer, thumb +X (lateral) ✓ | Yes, 37 | Correct mirroring. Front view is foreshortened/edge-on — correct for palm-up presenting/cupping. |
| `down` | (0,−1,0) both | Forward | Palm down, fingers at viewer, thumb +X (medial) ✓ pronated | Palm down, fingers at viewer, thumb −X (medial) ✓ | Yes, 54 | Correct as a palm direction. Side-effect (S2): `point`/`two`/`flat` fingers always aim at the camera, so "tap down on X" motions poke forward instead of down at X. |
| `inward` | Toward midline: R (1,0,0), L (−1,0,0) | Up if y ≥ −0.18, else Down | Palm faces avatar-left (+X); fingers up (above −0.18); thumb → −Z (backward) | Palm faces avatar-right (−X); fingers up; thumb → −Z (backward) | Yes, 29 non-rest (+172 rest) | **Geometrically consistent mirroring, but semantically misused by the data (S1, blocking/major).** At rest (y=−0.49, fingers down) it correctly gives palms-to-thighs. At face/chest height the flat hand's plane becomes the sagittal Y–Z plane: from the front camera a `flat` inward hand is seen **edge-on as a thin blade**, and fingers point up — not "palm toward chest/face" as most notes intend. |
| `outward` | Away from midline: R (−1,0,0), L (1,0,0) | Up/down by same y rule | Palm faces −X, fingers up, thumb → +Z | Palm faces +X, fingers up, thumb → +Z | **No (0)** | Mirroring correct in code; same edge-on plane as `inward`. Ambiguity: "outward" is defined from the hand's own shoulder, so for a crossed-midline hand it no longer means "away from body centre". Unused — test P1. |
| `left` | (+1,0,0) **world** avatar-left, both hands | Up | Palm→+X (= its `inward`), thumb −Z | Palm→+X (= its `outward`), thumb +Z | **No (0)** | Anatomically consistent per hand, but **naming is ambiguous**: `left`/`right` are avatar-space absolute, while `inward`/`outward` are hand-relative — the same string means opposite anatomical relations on opposite hands, and "left" is reversed for the viewer. Flagged; document or rename (F10). Test P1. |
| `right` | (−1,0,0) world avatar-right, both hands | Up | Palm→−X (= its `outward`), thumb +Z | Palm→−X (= its `inward`), thumb −Z | **No (0)** | Same ambiguity as `left`. Unused — test P1. |

Additional palm-system notes:

- Unknown palm strings silently fall back to `forward` (line 343) with fingers up
  (line 312) — a typo in future data would fail silently. No current entry is
  affected (only the six values above occur). Minor.
- `inward`/`outward` finger direction flips discontinuously at `target.y = −0.18`
  (line 310). No non-rest dictionary target sits within a few cm of that line with
  `inward` (lowest inward targets are `please` −0.10, `sorry` −0.10), but raising a
  hand from rest (`inward`, fingers down) to an `inward` face/chest pose (fingers
  up) slerps the palm quaternion ~180° about the palm axis — the hand visibly rolls
  during the raise (see `interpolateHand`, line 416). Plausibly forearm-like, but
  worth a video check (test P2). Minor.
- Because `fingerDir` is derived *only* from palm (+ target y), the rig cannot
  express "index fingertip pointing at the temple/chin/chest/base-hand" with the
  current enum alone — even though `resolveHandPose` already accepts an explicit
  `fingerDirection` vector (lines 349–352) and the dictionary's `H()` helper
  spreads extra fields through (`signDictionary.js` lines 47–52). This is the root
  cause of S2 and most per-sign blocking items. `INTERFACES.md` does not document
  `fingerDirection`; if adopted, the contract should be updated (F10).

---

## 2. Systemic issues (apply across many signs)

### S1 — `inward` means "sideways to midline" in the rig, but "toward chest/face" in most notes. Severity: blocking (flat hands) / major (others)
29 non-rest `inward` hand poses. Every note that says "palm inward toward
chest/mouth/chin" (`thank you` KF1, `sorry`, `i`, `me`, `water`, `food`, `eat`
mouth KF, `hungry`, `please`, `who` chin KFs, `why`, `understand`, `home` chin KF)
renders the palm facing ±X and, for `flat`, edge-on to the front camera.
Fix: keep the rig semantics (they match `INTERFACES.md` "inward" at rest) and
change the *data*: palm `"back"` where the note means toward-the-body, or add
explicit `fingerDirection` (S2). Exact per-sign replacements in §5A/§5B.
Do **not** redefine rig `inward` as −Z: that would break the rest pose and the
contract's medial meaning.

### S2 — Fingertip direction is coupled to palm, so taps/points miss their contact surface. Severity: blocking for temple/chin/self-point/base-hand taps
- `point`/`two`/`three` + `down` → fingers toward viewer (+Z). All "tap the wrist /
  tap the base hand" signs (`doctor`, `name`, `time`, `what time`, `repeat`,
  `again`) therefore poke at the camera above/in-front of the base hand instead of
  tapping down onto it (quantified per sign in §4).
- `point`/`two`/`three` + `inward` → fingers **up**. Temple/chin/mouth targets get
  fingertips 0.17 m *above* the wrist: `understand` temple KF fingertip ≈ y 0.46
  (above the head), `why` ≈ y 0.44, `water` ≈ y 0.31 (forehead height), `i` index
  vertical at the chest. The intended contact point is never where the fingertips are.
Fix: pass `fingerDirection` in the hand `extra` (rig-supported, lines 349–352):
e.g. temple taps `[0,0,-1]` with palm `inward` (⊥ ✓), self-point `[0,0,-1]`, chin
circle `[0,0,-1]`. Exact values in §5B. Any `fingerDirection` must stay ⊥ to the
palm normal or `orthogonalAgainst` (208–222) silently rotates it.

### S3 — `repeat: 1` is a no-op; `repeat` on a circle-closing keyframe does not loop the circle. Severity: minor generally, major for `please`
`runKeyframes` (lines 1144–1158): `repeat` is clamped to ≥ 1, and the legs are
`[to]` plus, for each extra count, `[from, to]` — i.e. it oscillates between the
*previous pose and this keyframe only*. `repeat: 1` (19 occurrences: `sorry`,
`what is your name`, `i`, `me`, `here`, `want`, `water`, `food`, `eat`, `hungry`,
`repeat`, `again`, `where`, `what`, `when`, `no`, `yes`, `name`, `time`) changes
nothing. Several intended "tap-tap"s are only single presses (rescued partially
where the author also wrote an explicit in/out keyframe pair, e.g. `water`, `name`).
`repeat: 2` on `please`'s closing point backtracks the closing edge A→C→A→C instead
of drawing a second circle. Fix: delete all `repeat: 1`; where a genuine double-tap
is intended set `repeat: 2` on the press keyframe (oscillates press↔previous =
tap-tap) or insert an explicit retreat keyframe (§5F).

### S4 — Circles are squares/triangles, and 4-point loops never close. Severity: major
`when`, `time`, `what time`, `repeat`, `again`: 4 rectangle corners, then REST —
the D→A closing edge is replaced by the diagonal drop to rest, and smoothstep
easing (per-leg) pauses at every corner. `sorry`/`please`: 3-point triangles.
Fix: 8-point loops with an explicit closing keyframe (= first loop point, no
`repeat`), ~180–200 ms per point. Exact coordinates in §5D.

### S5 — Reach > 95% (executed distances, neutral torso)
| Sign | Worst target (side) | Distance | % of 0.54 | Note |
|---|---|---|---|---|
| `where` | [0.22, 0.12, 0.36] (R crossed) | 0.559 | **103.5% — unreachable** | IK clamps wrist to ≈[0.21, 0.12, 0.35]; arm fully straight |
| `time` | [0.19, −0.15, 0.35] (R) | 0.538 | **99.6%** | Elbow height ≈ 0; circle corner distorted |
| `what time` | [0.19, −0.15, 0.35] (R) | 0.538 | **99.6%** | Same |
| `going` | [−0.12, −0.18, 0.50] (R) | 0.536 | **99.3%** | Arm locked toward viewer |
| `go` | [−0.08, −0.18, 0.48] (R) | 0.524 | **97.1%** (≈100% under its own torso yaw −6°, which moves the right shoulder ≈0.02 m back) | |
| `again` | [0.16, −0.07, 0.37] (R) | 0.514 | **95.2%** | |
| `repeat` | [0.17, −0.06, 0.36] (R) | 0.513 | 94.9% (just under threshold, still near-locked) | |
Next highest, not flagged but near-extension: `you` 91.5% ([−0.02,0.06,0.46]).
Fixes (all ≤ ~85–90%) in §5C. Note `INTERFACES.md`'s "radius 0.55" must be
corrected to the rig's 0.539 hard / ~0.50 safe limit (F10).

### S6 — Contact is projection-only: hands float 8–15 cm in front of face/chest/base hand. Severity: major for tap/contact signs, minor elsewhere
Minimum wrist z is 0.20 vs face front ≤0.103 / chin front ≈0.072 / chest front
≈0.116. From the front camera these read as touching; from `front-left`/
`front-right` (the rig's own check angles) the gap is obvious. Combined with S2,
several "taps" have *neither* XY overlap (doctor/name/help x-offsets, §4) *nor*
depth contact. Fixes in §5B/§5E move key targets to z ≈ 0.15–0.20 (still outside
all body volumes) and/or add `fingerDirection` so fingertips, not wrists, reach
the surface. Verify with test P3 (front-left screenshot).

### S7 — Research-X forms shipped as signs. Severity: blocking (honesty/process)
`isl_sign_research.md` §4.3 recommends leaving X rows out ("No sign: …") until
checked against video. The dictionary implements invented forms for several:
`doctor` (#29 X), `name` (#31 X), `how are you` as a lexicalised sign (#4 X),
`good morning`/`good afternoon` composites (#21/#22 X), `not` as a manual sign
(#20 X). All are correctly labelled `needs-review` in data — the issue is showing
them at all vs. the research recommendation. Main-agent decision per sign (§4);
`toilet` (#30 X) was correctly **removed** (`signDictionary.js` lines 640–645) and
the text engine now reports "No sign: toilet" — verified: no `toilet` key remains.

### S8 — Wh-question brow: dictionary uses `raised`, research §3 proposes `furrowed`. Severity: minor (unresolved in research itself)
`where`/`what`/`who`/`when`/`how much`/`what time`/`what is your name` use raised
brows; only `why` uses furrowed. Research §3 proposes furrowed for wh-words, but
§1.2/§4.2 state ISL-specific brow marking is *not verified* (raised brows are the
general ASL/BSL yes–no marking in [S8]). So this is a §3-proposal contradiction,
not a proven error. §5G gives the align-to-§3 values if the main agent wants
consistency with the research doc; either way, pick one convention and document it.
Phrase-level question marking also cannot survive `playSequence`'s rest+pause
between signs (research §1.3) — see §4 phrase notes.

---

## 3. Handshape table audit (rig side)

All dictionary handshape names resolve (`compactName` lowercases/strips, lines
287–297; keys at lines 38–96): `flat`, `openSpread`→`openspread`, `thumbsUp`,
`flatThumbsUp`, etc. No silent fallback to `relaxed` occurs for current data.
Semantic notes that matter for §4:

- `flatThumbsUp` (lines 88–91): flat fingers + thumb curl 0, `thumbOut` 0.1 —
  thumb extends approximately along the finger direction. With palm `forward`
  (fingers up) the thumb points up beside the flat hand ✓ (`good`, `fine`).
  With palm `down` it would point at the viewer — not used that way.
- `thumbsUp` (67–70): thumb along finger direction; palm `forward` ⇒ thumb truly
  up ✓ (`yes`, `alright`, GOOD segments). Research `yes` proposes palm `down`,
  which in this rig would aim the thumb forward — the dictionary's `forward` is
  the rig-sensible choice (deviation documented in §4).
- `pinch` (55–58) and `oShape` (92–95) are *open-loop*: thumb opposition and finger
  convergence are fixed rotations (`applyHandshape`, line 676 ff.) with **no
  fingertip contact solving**. Whether thumb meets index in `how much`/`food`/
  `what` cannot be determined from the tables alone — screenshot test P4.
- `two` (79–82) spread 0.38 ⇒ ≈8–9° between index/middle — a modest V, fine.
- `three` (83–87): thumb curl 0.85 across the palm may cover the ring/pinky base;
  whether it reads as W/3 from the front is a visual question — test P4 (`water`).
- `cup` (63–66): semi-curl toward the palm normal. Palm `up` ⇒ fingers curl
  skyward (scoop ✓ `want`/`come`/`eat`); palm `inward` ⇒ curl toward midline
  (sideways claw — `hungry`, `eat` mouth KF; see S1).
- `spread` overrides work: `pose.spread` replaces the table value (line 338), so
  `hello`/`wait` 0.8 and `good morning` 0.7 render as authored. `hello`'s note says
  "flat" but the code uses `openSpread`+spread 0.8 (same curls ≈0; only spread
  differs) — note/code mismatch, minor.
- No entry uses per-finger `fingers:` overrides, so motions like the `how much`
  thumb-rub or `wait` finger-wiggle cannot be expressed as authored (static shape
  + wrist translation only). The rig *does* support `fingers` overrides (lines
  331–337) and spread interpolation — fixes in §4/§5 use them where relevant.

---

## 4. Per-sign audit table (all 43 signs)

Reach = worst same-side shoulder distance as % of 0.54 (executed; neutral torso).
"R/L x-sign" checks target x against the hand used (+X = avatar's anatomical left,
so a right-hand target should normally have x ≤ ~0 except deliberate midline
crossings noted). "Research" = verdict vs `isl_sign_research.md` §3 row.

| # | Gloss (dominant) | Reach% | Head/torso penetration; L/R x-sign | Handshape+palm vs entry's own note | Movement expressible? | Research §3 verdict | Severity → fix (detail in §5) |
|---|---|---|---|---|---|---|---|
| 1 | hello (R) | 81.0 | No pen.; fingertips y≈0.45 beside head, clear. x<0 ✓ R side | Code `openSpread` spread .8; note says "flat, fingers spread" — curls same, spread differs (minor). Palm `forward` fingers up ✓ | Wave A–B–A + `repeat:2` on return = A–B–A–B–A ✓ two oscillations | #1 (P): `flatThumbsUp`/flat, wave×2, forward — handshape partial, rest ✓ | **Minor** → change handshape to `flat` (keep spread 0.8) or amend note to openSpread. No spatial fix. |
| 2 | thank you (R) | 73.4 | Chin KF wrist [−.06,.14,.20] floats ~11 cm in front of mouth (front ≈0.09); fingers up tips y≈0.32. No pen. x ✓ | `flat` ✓. Chin KF palm `inward` = sideways (S1); note itself says "inward at chin rotating to up", so code matches note words but not the intended toward-chin palm. Final KF palm `up` ✓ note | Chin→forward presentation ✓ | #2 (P): flat chin→forward, palm forward throughout — location/movement ✓, palm ✗ | **Major** → chin KF palm `back`, target z .20→.15 (§5A); keep final `up`. |
| 3 | sorry (R) | 66.2 | Chest z .24–.26 floats ~13 cm off chest (front .116). Circle crosses x +.05 midline — intentional, ok. No pen. | `fist` ✓ note. Palm `inward` sideways (S1) vs note "toward chest" ✗ | 3-point triangle loop, closing edge present, `repeat:1` on close = no-op → single angular loop (S4) | #3 (P, high uncertainty): fist chest circle inward — matches proposal except rig palm semantics; brow neutral vs proposed apologetic raise/pursed (?) | **Major** → palm `back`, z→.20, 8-point loop (§5A/§5D). |
| 4 | how are you (2H) | 61.7 / 61.7 | Symmetric ±x ✓. No pen. | Both `flat` up → both `thumbsUp` forward ✓ matches own note exactly | Shrug rise then handshape switch to thumbs-up hold ✓ expressible | #4 (**X**: no single-sign form; proposal = sequence YOU + `flatThumbsUp`, brow raise) — dictionary shrug+2×thumbsUp lexicalised form contradicts ✗ | **Blocking (S7)** → main-agent choice: remove lexicalised entry (phrase = ["you", …] per clip) or keep only as explicitly-unverified demo pending clip check. Brow raised/open/tilt ✓ question marking. |
| 5 | what is your name (R) | 84.4 | YOU point z .42 tips z≈.59 ✓. NAME segment taps **air** (no base hand — unlike standalone `name`). x crossings ±.03 shake ok | WHAT `pinch` forward ✓ internal; YOU `point` down ✓ (= standalone `you`); NAME `two` down ✓ shape. Head `tilt:8` only on WHAT KFs, note says "throughout" ✗ minor | Shake ✓; NAME tap = press down 2 pts, `repeat:1` no-op → no tap-tap | #5: compositional only, **question word last** per IPSL — dictionary follows English WHAT–YOU–NAME order ✗ (transparently noted in entry) | **Major** → either reorder to YOU–NAME–WHAT (final WHAT) per research, or keep v1 order documented; add base hand + align NAME taps to standalone `name` (§5E); add tilt 8 to later KFs or amend note. |
| 6 | how much (R) | 71.3 | No pen. x ✓ | `pinch` palm `up` fingers forward ✓ note ("palm up/forward" — code `up`). Thumb-rub itself: static pinch, wrist jitter 4 cm — rub not expressible without `fingers:` alternation | A–B–A + `repeat:2` = bobbing oscillation ✓ as motion, ✗ as finger rub | #32 (P/X): **2H** flat hands apart→together, palm forward/inward, brow furrow if question. Dictionary 1H money-pinch contradicts ✗ (money-family rationale in `source` is a different §1.2 observation, unverified for this gloss) | **Major** → implement §3 quantity form (exact targets §5H) **or** keep pinch only after clip check + alternate `fingers:{thumb,index}` per KF (§5H); brow raised→furrowed to match §3. |
| 7 | what time (2H) | R **99.6** / L 60.5 | R crossed [0.20,−0.03,0.35] & [0.19,−0.15,0.35]: upper-arm centreline clips chest-top (sampled); forearm/hand clear. Circle centre z .35 floats 4 cm in front of base wrist z .31 (front-projection circle) | R `point` down (fingers fwd), L `flat` up base ✓ note | Square loop missing D→A close, then REST ✗ (S4); `repeat:1` no-op | Composite WHAT+TIME; cf. #33 `time` point-circle opposite wrist, palm inward — dictionary palm down + explicit base, partial | **Blocking** reach+circle → shrunk 8-point loop + closing point (§5C/§5D). |
| 8 | good morning (R) | 76.4 | Sunrise KF [−.05,.22,.32] fingers up clear of head ✓. No pen. | GOOD segment `thumbsUp` — **≠ standalone `good`** (`flatThumbsUp`) internal inconsistency (minor). MORNING `flat` down→`openSpread` forward ✓ note | Press-down ✓; low→high rise ✓ expressible distinction vs afternoon | #21 (**X**: components unverified) — composite implemented ✗ per §4.3 | **Major (S7)** → remove/quarantine pending clip check; if kept, align GOOD segment to standalone `good` targets/shape (§5H). |
| 9 | good afternoon (R) | 80.3 | High KF [−.05,.28,.30] palm down fingers fwd, clear ✓ | Same GOOD inconsistency as #8. AFTERNOON `flat` down ✓ note | High hold → arc down/forward ✓; morning/afternoon forms distinguishable ✓ | #22 (**X**) — implemented ✗ | **Major (S7)** → as #8. |
| 10 | you (R) | 91.5 | Index fwd tip z≈.63 ✓ toward addressee. x −.02 centre ✓ | `point` palm `down` ✓ own note ("index toward viewer") — rig-correct way to point forward | Forward thrust z .40→.46 ✓ | #26 (P): point +Z, palm "forward" proposal — rig-equivalent (palm forward+point would aim index up), wording only | **Minor** → final z .46→.42 (84.7%) to unlock elbow (§5C). Otherwise pass. |
| 11 | i (R) | 50.7 | Wrist z .24/.20 floats 8–12 cm off chest; index **up** tips y≈.16 in front of chin. No pen. x ✓ | `point` inward: fingers up (S2) — front view reads "index-up at chest", not point-to-self ✗ own note intent | Press-in 4 cm, `repeat:1` no-op → no tap ✗ | #27 (P): point or thumb-to-chest, palm inward — words match, rig fingerDir defeats it | **Blocking** → add `fingerDirection:[0,0,-1]`, targets z .32→.29 (§5B) + `repeat:2` for tap-tap. Screenshot P3. |
| 12 | me (R) | 51.8 | As `i`, wrist y −.06 | Identical to `i` except wrist 4 cm lower — near-indistinguishable minimal pair | As `i` | #27: I-vs-ME contrast **not verified** (FDMSE/CISLR list separately) | **Major** → differentiate only after clip check; interim document i≈me. If a distinction must exist now, §5B gives a thumb-to-chest variant — flagged as invented. |
| 13 | here (R) | 83.2 | Centre x 0 ✓, palm-down fingers fwd tips z≈.54 ✓ | `flat` down ✓ note & research | Present→press down, `repeat:1` no-op → single press, not tap-tap (minor) | #18 (P): flat palm down tap down ✓ matches | **Minor** → `repeat:1`→`2` on press KF for tap-tap, or accept press (§5F). |
| 14 | need (R) | 61.7 | No pen. x ✓ | `two` down pull-down ✓ **own note**, but research: `flat`/`cup` held at chest, palm inward ✗✗ | Pull down/up `repeat:2` = down–up–down ✓ expressible | #25 (P/X, uncertain) vs #24 `want`: want/need contrast not verified — dictionary invents two-down vs cup-pull-in distinction | **Major** → clip check required to choose; research-aligned form given in §5H (cup, palm back, pull to chest) — note it then collides with `want`. Do not "fix" blindly. |
| 15 | want (R) | 67.4 | Pull-in ends z .20, ~8 cm off chest, tips fwd ✓ no pen | `cup` palm `up` ✓ own note; research palm inward ✗ (minor — cup-up grasp reads well) | Pull-in ✓; `repeat:1` no-op (single pull, matches note) | #24 (P): cup grasp toward chest ✓ movement/shape, palm ✗ | **Minor** → keep cup-up, document deviation. See `need` pair warning. |
| 16 | help (2H) | 72.1 / 62.0 | **No stack contact**: R wrist [−.03,.01,.30] vs L fist [+.03,−.05,.29] Δx 6 cm, Δy 6 cm; both fingers fwd → side-by-side, not R-on-L. x signs ✓ (each own side of midline) | L `fist` up + R `flat` down ✓ own note; research: both `flat`, R under L wrist ✗ arrangement/handshape | Only R lifts (+.12y), L static ✗ research "both lift together" — reads as R lifting off a fist | #8 (P): 2H both flat, R under L wrist, both lift, palm up/forward — dictionary contradicts ✗ | **Major** → exact restack+both-lift keyframes in §5E (both reach ≤76%). |
| 17 | water (R) | 51.2 | Chin wrist [−.05,.13,.20] ~11 cm in front of mouth; `three` fingers **up**, tips y≈.31 at forehead height ✗ tap. No pen. | `three` inward sideways (S1+S2) vs note "fingertips at chin" ✗ own note. Mouth `pursed` on all KFs vs "at tap" (minor) | Down-forward & back = 2 projection taps ✓ | #9 (P): **`cup` to mouth, tilt as drinking**, palm inward/up — dictionary chin-tap `three` contradicts ✗✗ (entry `source` acknowledges drinking variant) | **Blocking** → either research form (cup-to-mouth, §5H) or keep chin-tap **with** `fingerDirection` fix (§5B) — main agent to choose after clip check; as-is fingertips-at-forehead is wrong either way. |
| 18 | food (R) | 65.7 | Mouth wrist [−.04,.10,.22] ~13 cm in front; pinch fingers up tips y≈.28. No pen. | `pinch` inward sideways fingers up (S1/S2) vs note "toward mouth" ✗ intent | Out-to-mouth ×2 ✓ projection | #10 (P): pinch fingertips-to-mouth repeat, palm inward — words match, rig semantics defeat (§3 note) | **Major** → palm `back` + z→.16 **or** `fingerDirection:[0,0,-1]` (§5A/§5B); screenshot P3/P4 for pinch contact. |
| 19 | eat (R) | 67.5 | Mouth KF as `food`; scoop KF z .34 ✓ | `cup` up→inward transition ✓ own note words; slerp rolls palm (minor) | Scoop loop ×2 explicit ✓ | #10: FDMSE single "Eat/Food" entry — dictionary noun(`food` tap)/verb(`eat` scoop) split is invented, flagged in entry | **Minor–major** → keep split only if clips distinguish; else merge to `food` form. Mouth open ✓. |
| 20 | hungry (R) | 53.6 | Throat→chest wrist z .20/.24 floats 9–13 cm; slide path in front of chin ✓ no pen | `cup` inward (curl toward midline = sideways claw, S1/S3 table §3) vs note "cup/flat" ✓ own note; research `flat` ✗ shape | Slide down 2 pts ✓ | #11 (P): flat throat/upper-chest→stomach, palm inward/down — shape+palm-rig mismatch | **Major** → research-aligned: `flat`, palm `back`, targets [−.04,.14,.18]→[−.04,−.06,.20] (§5A). |
| 21 | please (R) | 62.6 | Chest z .21–.24 floats ~10 cm; `flat` inward = **edge-on blade** to front camera (S1) — worst silhouette case. No pen. | `flat` ✓; palm inward vs note "toward chest" ✗ (research allows fwd/inward, but rig inward≠chest) | Triangle loop; `repeat:2` on closing KF backtracks closing edge ✗ second circle (S3/S4) | #12 (P): flat chest small circle fwd/inward, soft brow/smile — pitch5+smile ✓, brow neutral (no "soft" enum) | **Blocking** silhouette+circle → palm `back`, z→.20, 8-point loop, remove repeat (§5A/§5D). |
| 22 | wait (2H) | 67.8 / 67.8 | Symmetric ✓. No pen. | `openSpread` forward vs own note "forward/down" (code forward only, minor); research both `flat` palm **down** ✗✗ | Wrist in-out pulse 5 cm (`repeat:2`) ✓ motion, but fingers static — **finger wiggle not expressible** as authored (S3-table §3) | #13 (P): both flat palm-down, fingers wiggle | **Major** vs research, but forward stop-hands read clearly. → either align to research (palm down flat, §5H) accepting edge-on look, or keep forward + add spread wiggle 0.8↔0.3 (§5H) and document deviation. |
| 23 | repeat (2H) | R 94.9 / L 58.3 | R cross to +.17: upper-arm centreline clips chest-top (sampled). Loop centre [0.085,−0.015,.35] vs base fist [0.09,−0.07,.29]: Δz +6 cm, Δy +5.5 cm — floats front-above base (projection ok) | R `flat` down over L `fist` up ✓ own note (base hand not in research) | Square open loop, missing close ✗; single loop (research: repeat ×2) | #14: circular ×2 for **AGAIN** (P); **X for REPEAT as distinct sign** — dictionary invents repeat(flat/fist) vs again(point/flat) pair ✗ | **Major** → shrunk closed octagon ×2 loops (§5C/§5D); distinctness needs clip check. Head tilt in note absent in KFs (minor). |
| 24 | again (2H) | R **95.2** / L 59.9 | As `repeat` (Δz +5.5 cm, Δy +6.5 cm vs base) | R `point` down, L `flat` up ✓ note | Square open loop ✗ (S4) | #14 (P): point/flat circular, repeat ×2 — close except added base hand + single loop | **Major** → same octagon fix as `repeat` (§5C/§5D), max 83.9%. |
| 25 | go (R) | **97.1** (≈100 w/ yaw) | Tips fwd z≈.66 at final — very close to camera, foreshortened. No pen. | `two` down ✓ note & research | Forward+down step ✓; arm locks straight at end (S5) | #16 (P): two forward away, palm down/forward ✓ matches | **Major** reach → final [−.08,−.14,.42] (84.5%; §5C). Torso yaw −6 for "forward" travel is meaningless (minor — drop or keep harmless). |
| 26 | going (R) | **99.3** | Tips z≈.68 final. No pen. | `two` down ✓ note | Stepping ×3 + `repeat:2` step-back ✓ expressible | No research row; `source` honestly "not verified", derived from `go` clip. Text-engine −ing rule maps going→go, so entry is mostly dead code | **Major** reach → scaled targets §5C, or **remove entry** (recommended; `go` already covers −ing path). |
| 27 | come (R) | 86.2 | Start z .44 tips z≈.62 near camera ✓ beckon space. No pen. | `cup` up ✓ note; research palm inward ✗ minor. Note "lean back then in" — **no torso KFs at all** ✗ own note | Beckon out→in `repeat:2` = 2 pulls ✓ | #17 (P): cup/hook beckon toward signer, palm inward — movement ✓, palm ✗ | **Minor** → keep cup-up (readable), add torso lean −3°→+2° or amend note (§5H). |
| 28 | where (R) | **103.5 unreachable** | Crossed [0.22,.12,.36] clamped to ≈[0.21,.12,.35], elbow straight at [0.02,.04,.18], upper-arm centreline clips chest-top (sampled). Sweep ±x intentional ✓ not a sign error | `point` down ✓ note; research point-or-flat palm-up shrug option — point-down is rig-equivalent for pointing | Side-to-side sweep ✓ in principle; far endpoint unreachable/distorted ✗ | #15 (P): point side-to-side ✓ option matches; brow furrow proposed vs raised ✗ (S8); sentence-final grammar (see #5/phrases) | **Blocking** reach → symmetric sweep ±[.14,.10,.30] (84.7% crossed end; §5C). Head yaw follows sweep ✓. |
| 29 | what (R) | 78.0 | Shake x −.10…+.02 ✓. Pinch fingers up tips y≈.24 in front of face, clear | `pinch` forward ✓ own note; research: **`flat` palm-up shrug** ✗✗ shape+palm. Internally consistent with WHAT segments in #5/#7 ✓ | Shake A–B–A ✓ | #34 (P): flat palm-up shrug, brow furrow — dictionary contradicts both | **Major** → align to §3 (flat/up shrug + furrowed, §5H) or keep pinch only after clip check. Minimum: brow decision S8. |
| 30 | who (R) | 85.9 | Chin-circle KFs z .24–.30 float ~15 cm off mouth; `point` fingers up tips y .25–.32 (forehead) ✗. Final point z .42 ✓ | KF1–3 `point` inward (S1/S2) vs note "palm down/inward at chin" — down only on final KF | Chin arc (3 pts, open) → forward point ✓ as sequence, circle not closed | #35 (X/P low): point/`flatThumbsUp` near face, point up/present, brow furrow — dictionary chin-circle invented, brow raised ✗ | **Major** → simplify to research-ish present (§5H) **and** brow furrowed; or add `fingerDirection:[0,0,-1]` to chin KFs (§5B). Clip check required (X row). |
| 31 | when (R) | 84.2 | Circle z .34–.36, centre x −.04 ✓ intentional loop. No pen. | `point` down fingers fwd tracing XY loop ✓ projection; note ✓ | Square loop A–B–C–D then REST — **closing edge D→A missing** ✗; `repeat:1` no-op (S4) | #36 (X): point small circle neutral/wrist, palm fwd/inward, brow furrow — location chest≠wrist, brow raised ✗ | **Major** → closed octagon (§5D) + brow furrowed (S8). |
| 32 | why (R) | 71.3 | Temple wrist [−.12,.26,.20]: x just outside head (rx .1008, ear outer ≈.108), z 20 cm in front of temple surface; `two` fingers **up**, tips y≈.44 above head ✗ contact. No pen (x lateral) | `two` inward vs note ✓ words; research `point` tap forehead ✗ shape. Brow furrowed ✓ | Temple→down-forward arc ✓; research tap×2 not encoded (single arrival) | #37 (X): point tap forehead ×2, palm inward, brow furrow (transfer risk noted in research) | **Blocking** fingertip → add `fingerDirection:[0,0,-1]` (palm inward ⊥ ✓), target [−.13,.24,.22] (tip ≈[−.13,.24,.05] beside temple), handshape `two`→`point` (§5B). Screenshot P3. |
| 33 | not (R) | 69.6 | Brush to x −.28 = avatar-right ✓ own side. No pen. | `flat` down ✓ note; research manual form **X** — brush-away invented | Single brush centre→side ✓; headshake only yaw −12→+12→rest(0) = one weak oscillation | #20 (X manual; headshake is the sourced component [S8]) — implemented lexical sign ✗ S7 | **Major (S7)** → keep only flagged pending clip check (it is `needs-review` ✓; text engine never drops "not" ✓ contract honoured). Strengthen headshake to 4 yaw KFs (§5H). Decision for main agent. |
| 34 | no (R) | 83.2 | Shake x −.10…+.08 ✓ fingers up tips y≈.26 clear | `flat` forward ✓ own note; research handshape **`two`** shake ✗ | Shake A–B–A ✓; headshake yaw −12/+12/−12 (`repeat:1` no-op) + rest ≈ 2 oscillations ✓ | #7 (P): two, forward shake, headshake — shape contradicts, rest ✓ | **Major** → `flat`→`two` (same targets; two+forward = V fingers-up shake ✓ rig-sensible) or document flat-stop deviation after clip check (§5H). |
| 35 | yes (R) | 66.3 | No pen. x ✓ | `thumbsUp` forward, thumb up ✓ own note; research approx `thumbsUp` on fist ✓ shape, palm **down** ✗ — but rig palm-down would aim thumb at viewer, so dictionary choice is rig-sensible | Nod wrist y .07→−.02 + head pitch −3→7, return KF ✓ (explicit 3-pt nod; `repeat:1` no-op harmless) | #6 (P, high variant risk): fist+thumb chest-height nod ×2 palm down — partial | **Minor** → keep `forward`, document deviation + variant risk. No spatial fix. |
| 36 | understand (R) | 88.1 | Temple [−.12,.28,.20] as `why`: fingers up tips y≈.46 ✗ contact, no pen (lateral). Flick [−.10,.32,.34] index fwd clear ✓ | `point` inward at temple (S2) vs note words ✓ but tap defeated. KF2 palm down ✓ note | Tap + flick-forward 2 pts ✓ (flick addition unverified, minor) | #19: **head location sourced** [S4] ✓✓ (think/know/understand share head place); point handshape = proposal ✓. Best-grounded sign in dictionary — rig fingertips waste it | **Blocking** fingertip (location correct!) → `fingerDirection:[0,0,-1]`, target [−.13,.26,.22] (§5B). Keep location. Screenshot P3. |
| 37 | home (2H) | 75.6 / 75.6 | Chin KFs z .20 float ~13 cm, fingers up. Roof KFs wrist y .30 x ±.13 (outside head rx ✓) z .27 — **fingertips point at viewer (palm down), x ±.13, gap 26 cm: no roof, no meeting** ✗✗. No pen. | Chin `flat` inward edge-on (S1); roof `flat` **down** vs note "palms down at roof" ✓ own note but roof impossible with enum fingerDir; research palm forward/inward ✗ | Chin→rise path ✓; **roof-hold shape not expressible** with current palms (S2) | #28 (P): both flat fingertip-to-fingertip roof, fingertips **meet**, hold — dictionary meets neither condition; chin-touch start invented (not in research) | **Blocking** → exact `fingerDirection`+vector-palm roof in §5B (fingertips meet at [0,.36,.27], reach 66%). Rig accepts array palm/`fingerDirection` (lines 168–170, 349–352). |
| 38 | doctor (2H) | 77.4 / 61.8 | **Tap miss**: R x +.02 vs L base x +.11 (Δx 9 cm); both fingers fwd, palms side-by-side in x (palm width ≈9 cm → edges at best). No pen. | `two` down / L `flat` up ✓ own note — which is verbatim the research **guess** | Tap down–up–down (`repeat:2`) ✓ 2 taps… of air beside base | #29 (**X**: wrist-tap is ASL-transfer guess, "check video before implementing") — implemented guess ✗✗ S7 | **Blocking (S7+contact)** → **remove until clip-checked** (recommended; "No sign: doctor" is the honest output). If retained meanwhile: align R x→+.11 + tap-down redesign (§5E/§5B). |
| 39 | name (2H) | 65.7 / 55.3 | **Tap miss**: R x −.02 vs L base x +.09 (Δx 11 cm) — taps air left of base hand. No pen. | `two` down / L `flat` up; note says L "inward/up" — code `up` only (minor wording) | Down–up–down explicit ✓ (final `repeat:1` no-op harmless) | #31 (**X**: no confident proposal) — invented tap-on-base ✗ S7 | **Blocking (S7+contact)** → remove until clip-checked (recommended), or align+fingerDir redesign (§5E/§5B). Also fix #5 NAME segment to match whatever survives. |
| 40 | time (2H) | R **99.6** / L 60.3 | Cross-body far points: upper-arm centreline clips chest-top (sampled); loop centre [0.13,−0.08,.35] matches base XY ✓ but z +4 cm in front. No fore/hand pen. | `point` down ✓ own note (fingers fwd, XY circle projection); research palm inward ✗ | Square open loop ✗ (S4), `repeat:1` no-op; far corner at 99.6% arm-locked distorts loop | #33 (P/X): point small circle opposite wrist, palm inward — shape/location ✓, palm/base explicit added | **Blocking** reach+circle → shrunk closed octagon centred [0.11,−0.07,.31] (§5C/§5D), max 85.5%. |
| 41 | good (R) | 63.1 | No pen. x ✓ | `flatThumbsUp` forward, thumb up ✓ note. Research: no standalone row (components #21/#22 X; INCLUDE `good` label only) | Press down ✓ | — (invented standalone; see #8/#9 consistency) | **Minor** → keep flagged; make #8/#9 GOOD segments match this form (§5H). |
| 42 | alright (R) | 73.3 | No pen. | `thumbsUp` forward thrust ✓ note | Forward/down thrust ✓ | #23 (P): thumbsUp/`flatThumbsUp` chest forward push/nod, palm forward, smile ✓✓ best research match in dictionary | **Pass / minor** → no fix. (Triplet confusability with `good`/`fine`: see #43.) |
| 43 | fine (R) | 73.4 | No pen. | `flatThumbsUp` forward ✓ note; kept as separate key ✓ per research ("fine≠alright not verified — keep separate") | Forward presentation ✓ | #23: no FDMSE "Fine" exact; distinction unverified | **Minor** → `good`/`fine`/`alright` are three near-identical thumb gestures (flat+thumb press-down / flat+thumb forward / fist-thumb thrust) — likely confusable in sequence. Clip-check differentiation; document. |

L/R x-sign summary: **no sign has a wrong-side target error** (right-hand targets
negative/near-zero, left-hand targets positive, symmetric signs mirrored). All
positive-x right-hand targets are deliberate crossings (sweeps `where`/`no`/`what`,
circles over the left base `repeat`/`again`/`time`/`what time`/`doctor`, midline
chest circles `sorry`/`please`) — their problems are reach (S5) and contact
offset (S6/S2), not sign errors. `name`'s right tap at x −0.02 *fails to cross far
enough* to its base hand (see #39) — the opposite error.

Head/torso summary: **no hand-through-face/torso risk in any sign as authored**
(wrist z ≥ 0.20 everywhere; forearm/hand centrelines never enter the volumes).
Risk introduced by proposed fixes must keep wrist z ≥ ~0.14 at face/chest targets
or use `fingerDirection` with tip math (§5B) — re-run the §0 sampling after fixes.

### Phrase sequences (`PHRASE_SEQUENCES`, 15 phrases)

| Phrase | Sequence | Audit |
|---|---|---|
| hello / thank you / sorry / how are you / what is your name / how much is it / what time is it | single lexicalised entries | See rows #1–9, #29–31, #40. `how are you` + `what is your name` order/form issues as above. |
| do you need help | you, need, help | English order; **no question marking** survives `playSequence` rest+180 ms pause between signs (brow/head reset each sign) — reads as statement. Research §1.3: phrase marking must be added by the text engine. **Major (phrase level).** |
| do you want water | you, want, water | As above; also inherits `want`/`water` row issues. |
| are you hungry | you, hungry | As above (question marking lost). |
| please wait / please repeat | please+wait / please+repeat | Order natural ✓. `please repeat` matches research #38 compositional proposal ✓ (repeat form itself questionable, row #23). |
| where are you going | where, you, go | **WHERE first contradicts IPSL sentence-final wh-placement** (§3 #15, §1.2 [S4]) — **major grammar**. Also inherits `go` reach (row #25). Note the entry `note` for `where` itself acknowledges final placement. |
| come here | come, here | Natural ✓. No issue beyond component rows. |
| i don't understand | i, not, understand | `not` never dropped ✓ (contract). Negation placement (manual `not` between I and UNDERSTAND + headshake inside `not`) is **unverified** — research #20 X. **Minor–major**, document. |

---

## 5. Concrete suggested fixes (for the main agent to apply — not applied here)

All targets are wrist targets in avatar space. Reach % recomputed as in §0.
`fingerDirection` is passed via the hand object's extra field, e.g.
`H(target, palm, shape, { fingerDirection: [0,0,-1] })` — the rig already reads it
(`avatar.js` lines 349–352); `INTERFACES.md` should document it if adopted (F10).

### 5A. Palm `inward` → `back` (toward-body contacts; fingers stay up, back of hand to viewer)
| Sign / keyframe | Change |
|---|---|
| thank you — chin KF | palm `"back"`; target `[−0.06,0.14,0.20]` → `[−0.06,0.14,0.15]` |
| sorry — all circle KFs | palm `"back"`; use octagon in §5D (z 0.20) |
| please — all circle KFs | palm `"back"`; use octagon in §5D (z 0.20) |
| hungry — both KFs | handshape `cup`→`flat` (research), palm `"back"`; targets `[−0.04,0.14,0.18]` → `[−0.04,−0.06,0.20]` |
| home — chin KF (both hands) | palm `"back"`; z 0.20→0.16, x/y unchanged |
| food — mouth KFs (alternative to §5B) | palm `"back"`; mouth target `[−0.04,0.10,0.22]` → `[−0.04,0.10,0.16]`; retreat `[−0.06,0,0.33]` keep |
Keep `inward` for REST poses only (palms-to-thighs, correct). No other current
non-rest `inward` use is truly medial — `i`/`me`/`why`/`understand`/`who`/`water`
are handled in §5B instead.

### 5B. `fingerDirection` fixes (fingertips, not wrists, at the contact surface)
Tip position ≈ wrist + 0.169·dir (index) / 0.179·dir (middle) for extended fingers.
Verify each with screenshot test P3 before trusting.
| Sign | Change (palm must stay ⊥ to fingerDir) |
|---|---|
| understand — temple KF | Add `fingerDirection:[0,0,-1]`, palm stays `"inward"`; target `[−0.12,0.28,0.20]` → `[−0.13,0.26,0.22]` ⇒ index tip ≈[−0.13,0.26,0.05], beside temple/ear, x outside head rx — no penetration. Flick KF unchanged. |
| why — temple KF | `two`→`point`; add `fingerDirection:[0,0,-1]`, palm `"inward"`; target `[−0.12,0.26,0.20]` → `[−0.13,0.24,0.22]` (tip ≈[−0.13,0.24,0.05]/middle 0.04). Second KF unchanged. |
| i — both KFs | Add `fingerDirection:[0,0,-1]`, palm `"inward"`, handshape `point`; targets `[−0.06,−0.02,0.24]`→`[−0.06,−0.02,0.32]` (tip z≈0.15, chest front 0.116 ✓ clear) and `[−0.06,−0.02,0.20]`→`[−0.06,−0.02,0.29]` (tip z≈0.12, graze). Set `repeat:2` on press KF for tap-tap. |
| me — both KFs | Interim only (clip check preferred): as `i` but y −0.06, targets `[−0.06,−0.06,0.32]`→`[−0.06,−0.06,0.29]`, same `fingerDirection`. Or thumb-to-chest variant: handshape `thumbsUp`, palm `"down"`, `fingerDirection:[0,0,-1]`, target `[−0.06,−0.06,0.32]` (thumb along −Z pokes chest). Flagged invented either way. |
| who — chin KFs 1–3 | Add `fingerDirection:[0,0,-1]`, palm stays `"inward"`; targets unchanged. Predicted tips: KF1 [−.06,.10,.07], KF2 [0.03,.14,.09] (head front at that xy ≈0.086 — 5 mm clear ✓), KF3 [−.05,.07,.13]. Final forward-point KF unchanged. |
| food — mouth KFs (preferred over §5A alt) | Add `fingerDirection:[0,0,-1]`, palm `"inward"`, `pinch`; targets unchanged `[−0.04,0.10,0.22]` (curled-index tip ≈0.12 along dir ⇒ z≈0.10 at mouth). Retreat KF unchanged. Screenshot P4 for pinch closure. |
| water — if chin-tap kept | Add `fingerDirection:[0,−0.35,−0.94]`, palm `"inward"` (⊥ ✓); wrist `[−0.05,0.17,0.27]` ⇒ middle tip ≈[−0.05,0.11,0.10] at mouth/chin front (clear by ~2 cm). Tap KF: wrist back along −dir by 0.04 ⇒ `[−0.05,0.19,0.31]` (tip ≈[.11→y .13, z .14] — recheck: tip = wrist+0.179·dir = [−0.05, 0.19−0.063, 0.31−0.168] = [−0.05,0.13,0.14] ✓ lifted off). Return to first. **Or** implement research cup-to-mouth (§5H) — choose after clip check. |
| home — roof KF (both hands) | Peak P=[0,0.36,0.27]. Right: target `[−0.107,0.218,0.27]`, palm `[0.8,−0.6,0]` (array palm, rig lines 168–170), `fingerDirection:[0.6,0.8,0]` (⊥ ✓), `flat` ⇒ middle tip = wrist+0.179·dir ≈ [0,0.36,0.27] ✓. Left mirror: target `[0.107,0.218,0.27]`, palm `[−0.8,−0.6,0]`, `fingerDirection:[−0.6,0.8,0]`. Reach each ≈66%. Chin KF via §5A. |
| doctor / name — **only if retained** (removal recommended) | Tap-down redesign: active palm `"forward"`, `fingerDirection:[0,−1,0]` (index/two point down, ⊥ ✓). Doctor: L base `[0.11,−0.05,0.32]` `flat` up (keep); R hover `[0.11,0.16,0.32]` → press `[0.11,0.13,0.32]` (tips y≈−0.01→−0.04, base plane y −0.05 ✓; reach 86%/85%). Name: L base `[0.09,−0.03,0.28]`; R hover `[0.09,0.17,0.28]` → press `[0.09,0.14,0.28]` (reach ≈80%). |

### 5C. Reach fixes (exact replacement targets; all ≤ ~90%)
| Sign | Replacement |
|---|---|
| where | Sweep endpoints `[−0.14,0.10,0.30]` ↔ `[0.14,0.10,0.30]` (crossed end: dx .33, dy .10, dz .30 → 0.457 m = 84.7%). Sequence: start KF at [−.14,.10,.30] yaw −15, crossed [0.14,.10,.30] yaw +15, return [−.14,.10,.30] yaw −15. Remove `repeat:1`. |
| go | Final `[−0.08,−0.18,0.48]` → `[−0.08,−0.14,0.42]` (84.5% neutral, ~88% with yaw −6). Optionally drop torso yaw (travel is forward). |
| going | Prefer **delete entry**. If kept: KFs `[−0.12,−0.10,0.34]`, `[−0.04,−0.14,0.40]`, `[−0.10,−0.16,0.42]` (max 84.8%). |
| you | Final `[−0.02,0.06,0.46]` → `[−0.02,0.06,0.42]` (84.7%). |
| time / what time | Use §5D loop (max 85.5%). Base-hand KFs unchanged. |
| again / repeat | Use §5D loop (max 83.9%). Base hands unchanged. |

### 5D. Closed 8-point loops (replace square/triangle loops; no `repeat` on closing point; ~180 ms/pt)
Traversal is clockwise seen by viewer (top → viewer-right → bottom → viewer-left). Final point = first loop point again (explicit closing keyframe), then REST.
- **when** — centre [−0.04,0.055,0.35], rx .085 ry .080, palm `down`, `point`:
  [−0.04,0.135,.35] [0.020,0.112,.35] [0.045,0.055,.35] [0.020,−0.002,.35] [−0.04,−0.025,.35] [−0.100,−0.002,.35] [−0.125,0.055,.35] [−0.100,0.112,.35] [−0.04,0.135,.35]
- **time / what time** (right hand; left base unchanged) — centre [0.11,−0.07,0.31], rx .035 ry .030, z .31, palm `down`, `point`:
  [0.11,−0.04,.31] [0.135,−0.049,.31] [0.145,−0.07,.31] [0.135,−0.091,.31] [0.11,−0.10,.31] [0.085,−0.091,.31] [0.075,−0.07,.31] [0.085,−0.049,.31] [0.11,−0.04,.31]
  (For `what time`, keep the preceding WHAT pinch-shake KFs, then this loop with base hand; delete the old 4 circle KFs + `repeat:1`.)
- **repeat / again** (right hand; left base unchanged) — centre [0.07,−0.03,0.32], rx .060 ry .040, z .32:
  [0.07,0.01,.32] [0.112,−0.002,.32] [0.13,−0.03,.32] [0.112,−0.058,.32] [0.07,−0.07,.32] [0.028,−0.058,.32] [0.01,−0.03,.32] [0.028,−0.002,.32] [0.07,0.01,.32]
  To honour research "repeat ×2", duplicate the 8 points (second loop) — do **not** put `repeat` on the closing point.
- **sorry** — centre [−0.01,−0.04,0.20], rx .050 ry .055, palm `back`, `fist`:
  [−0.01,0.015,.20] [0.025,−0.001,.20] [0.04,−0.04,.20] [0.025,−0.079,.20] [−0.01,−0.095,.20] [−0.045,−0.079,.20] [−0.06,−0.04,.20] [−0.045,−0.001,.20] [−0.01,0.015,.20]
- **please** — centre [0,−0.05,0.20], rx .055 ry .050, palm `back`, `flat`:
  [0,0.00,.20] [0.039,−0.015,.20] [0.055,−0.05,.20] [0.039,−0.085,.20] [0,−0.10,.20] [−0.039,−0.085,.20] [−0.055,−0.05,.20] [−0.039,−0.015,.20] [0,0.00,.20]
  (Remove `repeat:2` from the old closing KF.)

### 5E. Base-hand contact alignment
- **help** (research-aligned restack; both lift): KF1 R `flat` down `[0.05,−0.01,0.30]`, L `flat` up `[0.05,−0.04,0.30]` (Δy 3 cm ≈ palm thickness); KF2 R `[0.05,0.09,0.32]`, L `[0.05,0.06,0.32]` (both lift, Δy preserved), torso lean 4 keep. Reach: R 76%, L ~67%. (Right hand at x +0.05 crosses midline by design — wrist sits over the left fist, which is the point of the sign.)
- **doctor/name** if retained: see §5B tap-down redesign (x aligned to base + down-pointing fingers). If removed (recommended), also fix `what is your name` NAME segment: either delete that segment or give it the same base-hand treatment as surviving `name`.
- **what is your name** NAME segment (if kept): add left base `[0.09,−0.03,0.28]` `flat` up to both tap KFs; right targets x −0.02 → +0.09: `[0.09,0.03,0.31]` → `[0.09,−0.04,0.29]` → `[0.09,0.03,0.31]` (reach ≤78%), palm `down` (or §5B redesign if generalised).

### 5F. `repeat` hygiene
- Delete all 19 `repeat: 1` fields (zero visual change — clamped no-op, §2 S3).
- Genuine double-taps: set `repeat: 2` on the *press* keyframe (oscillates press↔previous pose): `i`/`me` press KF, `here` press KF, `water` return-to-chin KF (if chin-tap kept), `name` final tap KF. `hello`/`need`/`come`/`doctor`(if kept)/`going`/`how much` `repeat:2` uses are already semantically correct — keep.
- `please`: remove `repeat:2` (replaced by §5D loop). `wait` `repeat:2`: keep only with §5H spread wiggle.

### 5G. Brow alignment (only if main agent adopts research §3 proposals — see S8 caveat)
`what` raised→furrowed; `where` raised→furrowed; `who` raised→furrowed; `when` raised→furrowed; `how much` (if §3 form adopted) furrowed; `what time`/`what is your name` raised→furrowed on wh segments. `why` already furrowed ✓. `how are you` (yes–no question) raised ✓ consistent with general marking. Document whichever convention is chosen in `INTERFACES.md`/entry notes — ISL-specific brow forms remain unverified either way.

### 5H. Research-form alternatives (choose per sign after clip check; do not apply blind)
- **how much** (§3 #32): both `flat` palm `forward`: `[−0.20,0.02,0.32]`/`[0.20,0.02,0.32]` → together `[−0.04,0.02,0.34]`/`[0.04,0.02,0.34]`, brow furrowed. Reach ≈66%. Or keep pinch + rub via alternating `fingers` overrides on the two KFs: A `{thumb:0.5,index:0.7,middle:0.95,ring:1,pinky:1}` ↔ B `{thumb:0.35,index:0.85,…}` (rig lines 331–337).
- **water** (§3 #9): `cup` palm `up`: `[−0.05,0.06,0.28]` → mouth `[−0.05,0.11,0.20]` → tilt `[−0.05,0.09,0.22]`, mouth neutral. (Cup-to-mouth with fingers forward; verify tip-to-mouth by P3.)
- **need** (§3 #25): `cup` palm `back`: `[−0.08,0.02,0.32]` → `[−0.08,−0.02,0.22]`. Warning: then near-identical to current `want` — clip check must decide the pair, not this audit.
- **what** (§3 #34): `flat` palm `up`: `[−0.06,0.06,0.34]` → shrug `[−0.06,0.11,0.34]` → back, brow furrowed, mouth `o` keep. Also update WHAT segments in `what is your name`/`what time` to match (internal consistency).
- **no** (§3 #7): handshape `flat`→`two`, targets/palms/headshake unchanged.
- **wait** (§3 #13): palm `down`, `flat`, both hands `[∓0.20,0.10,0.33]` (keep x/z), wiggle via spread alternation — but `flat` spread is palm-plane splay; with palm down the wiggle will be subtle from front. Alternative keep-forward version: keep current palms/targets, alternate `spread` 0.8↔0.3 across KFs with `repeat:2` on the inward KF. Either way document deviation from the other option.
- **who** (§3 #35): `point` palm `down`: `[−0.04,0.10,0.30]` → present `[0.00,0.10,0.40]`, brow furrowed. Drop chin circle unless clip shows it.
- **come**: add torso `lean:−3` on far KF, `lean:2` on pull KF (matches own note) or amend note.
- **good morning/afternoon**: align GOOD segments to standalone `good`: `flatThumbsUp` palm `forward` `[−0.08,0.03,0.30]` → `[−0.08,−0.04,0.32]`.
- **not** headshake strengthener (if sign kept): KFs head yaw −12 → +12 → −12 → +12 (with brush target held/moving), then rest. Brow furrowed/mouth pursed keep.
- **where are you going** phrase: reorder to `["you","go","where"]` per IPSL final-wh (research §3 #15) **or** keep v1 order with explicit documentation. Same decision pattern as `what is your name` (#5).

---

## 6. What cannot be determined from code alone — screenshot tests that settle it

Run via the avatar demo/API (`playSign`, `setCameraAngle("front"|"front-left"|"front-right")`).
No server was started for this audit; these are for the main agent.

- **P1 Palm matrix (settles §1 for unused values).** Render `flat` with each of the
  8 palm values × both hands at target `[±0.15,0.05,0.35]`, screenshots `front` +
  `front-left`. Code predicts the §1 table (thumb side, nail side, palm facing).
  Needed for `back`/`outward`/`left`/`right` (0 data uses) and to confirm the
  rebuilt palm mounds (thenar/hypothenar, lines 542–553) didn't flip a side.
- **P2 Rest→raise roll.** Video/screenshot sequence of `please` KF1 from rest:
  confirms/disconfirms the ~180° inward finger-flip roll (§1) being objectionable.
- **P3 Fingertip contact (front-left).** `understand`, `why`, `i`, `water`, `food`,
  `who` after §5B fixes: fingertip at surface vs floating/penetrating, esp.
  temple tip x/y vs ear/head silhouette.
- **P4 Handshape closure.** Zoomed front-left of `pinch` (`how much`, `food`),
  `three` (`water` — thumb coverage), `thumbsUp` vs `flatThumbsUp` side-by-side
  (`alright`/`fine`/`good` confusability). Pinch has no contact solving (§3).
- **P5 Reach endpoints (front).** `where` crossed point, `time` far corner, `go`
  final: confirm clamp shortening/arm lock disappears after §5C.
- **P6 Cross-body upper arm (front-left).** `time`/`where` far points: chest-top
  centreline clip (§0) visible or masked by shirt material?
- **P7 Home roof (front).** After §5B: fingertips visibly meet at peak, palm planes
  form tent silhouette.

---

## 7. Top 10 fixes by impact

1. **Fix `inward` misuse (S1/§5A+§5B).** Palm `back` (or `fingerDirection`) for all
   toward-chest/face uses: `thank you`, `sorry`, `please`, `hungry`, `home` chin,
   `food`. Removes edge-on blade hands in ~6 signs at zero rig risk. *Blocking.*
2. **Quarantine research-X invented signs (S7).** Remove (→ "No sign") `doctor`,
   `name`, lexicalised `how are you`, `good morning/afternoon` composites, and
   decide `not`, until the cited CISLR clips are checked — exactly as `toilet`
   was already (correctly) removed. *Blocking (honesty).*
3. **Home roof via `fingerDirection` + vector palms (§5B).** Only way the
   fingertips meet; current form cannot look like a roof. *Blocking.*
4. **Temple/chin/self-point fingertip fixes (§5B).** `understand`, `why`, `i`,
   `me`, `who`, `water`: add `fingerDirection:[0,0,-1]`-style vectors so index/
   fingers point *at* the surface. `understand`'s location is research-sourced —
   don't waste it. *Blocking.*
5. **Reach rescues (§5C).** `where` 103.5% → 84.7% symmetric sweep; `time`/
   `what time` 99.6% → 85.5%; `go`/`going` → ~85%; `again`/`repeat` → 83.9%;
   `you` final z .42. *Blocking/major.*
6. **Closed octagon loops (§5D).** `when`, `time`, `what time`, `repeat`, `again`,
   `sorry`, `please`: 8 points + explicit close, delete `repeat` on closing KFs.
   *Major.*
7. **Base-hand contact (§5E/§5B).** `help` restack + both-lift (`[0.05,−0.01,0.30]`
   over `[0.05,−0.04,0.30]`, both +lift); `doctor`/`name` x-align + tap-down
   redesign *only if* retained after fix 2. *Major.*
8. **`repeat:1` purge + tap-tap corrections (§5F).** 19 no-op fields removed;
   `repeat:2` on true press keyframes (`i`, `here`, …). *Minor, but stops the
   data lying about its own movements.*
9. **Wh-word package (S8/§5G/§5H).** Decide brow convention (furrowed per §3
   proposals), align `what` to flat-shrug or document pinch, `no`→`two` handshape,
   and sentence-final wh order (`where are you going`, `what is your name`)
   + phrase-level question marking in the text engine. *Major at phrase level.*
10. **Contract fixes (F10).** `INTERFACES.md`: reachable radius 0.55 → rig truth
    0.539 hard / ~0.50 safe; define `back` vs `inward` (toward-body vs medial)
    and `left`/`right` as avatar-space (or rename); document `fingerDirection`
    if §5B adopted; run screenshot tests P1–P7 (§6), above all P1 for the four
    unused palm values. *Minor individually, prevents recurrence of 1–9.*

---

*End of audit. No files other than this one were written; no fixes were applied.*
