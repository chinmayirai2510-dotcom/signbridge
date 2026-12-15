# SignBridge v2 — stage-3 screenshot verification (vocabulary expansion)

**Scope:** verify that the avatar actually renders the 59 stage-2 signs correctly
(handshape, palm/finger direction, location, movement phases, repetitions,
non-manuals), against `docs/vocab_expansion_research.md` specs and the source
CISLR clip peak frames, and fix wrong renderings in code.
**Files changed by this stage:** `data/signDictionary.js` only (fixes, listed
below) + this report. `avatar/avatar.js` needed **no** changes — every fix was
expressible with existing pose fields (palm / fingerDirection / thumbOut /
fingers / targets). No research-sourced location or handshape was changed
wholesale; where the rig could not render the filmed form after tested
variants, the sign is flagged still-wrong/partial below instead of invented.

## Method

- Served the v2 folder on a free port (8141, temp python server in the temp
  folder below; the running server on 8127 was not touched and is still up).
- Screenshot driver (`drive.mjs`, CDP/Chrome headless) played each sign via the
  real `createAvatar` + `SIGNS` at 3× slowed timing and captured the canvas at
  the spec's peak keyframes (computed end-of-leg times per keyframe). A second
  run through the actual app UI (Speak → type gloss → Show sign) spot-checked
  `hello`, `doctor`, `good morning`, `nine` (captions correct; screenshots in
  `shots_ui\`).
- CISLR peak frames extracted at the research timestamps (8 fps equivalent,
  single frames + enlarged crops) for every checked gloss.
- Variant experiments (custom peak-pose defs through the same rig) were used to
  choose fixes; adopted variants were then re-screenshotted in a full final run.
- Evidence (all outside the repo):
  `C:\Users\Admin\AppData\Local\Temp\opencode\stage3\shots_initial\` (before),
  `\shots_final\` (after), `\shots_variants\`, `\shots_variants2\`,
  `\shots_variants3\`, `\shots_ui\`, `\clips\` (CISLR frames), contact sheets
  `final_*.png`, `*_sheet.png`, `clips_*.png` in the same folder.

Console: **zero JS exceptions / app console errors** in every run (harness and
main-app UI). The only console output was headless-Chrome artefacts: WebGL
`ReadPixels` performance warnings (screenshot capture) and a
`favicon.ico` 404 from the temp server. No app-code errors were hit.

## A. Numbers (all screenshotted at peak; zoom crops compared to clips)

| Gloss | Phases screenshotted | Verdict | Evidence / notes |
|---|---|---|---|
| zero | peak hold (KF1/KF2) | **still-wrong** (fixed, best effort) | Clip `pwGHjBM_o0A` @1.4s shows a clear thumb–index O ring. Avatar renders a curled-fist bunch at the forehead in the stage-2 encoding **and** in 5 tested variant curl sets (pinch 0.85–1.0, index .45–.72, middle/ring/pinky .7–1.0, thumbOut −0.35…−0.6, fRing-based): no visible ring hole in any variant (palm sphere fills it; curled fingers bunch over it). Applied the least-bad set (below); flagged for Deaf review / rig finger-contact work. |
| one | peak | match | Index up beside face, others curled; vs `lH6pT7nQb9A` @1.1s. |
| two | peak | match | Index+middle V up, spread .55; thumb curled low; vs `MhHOduyqKv4` @0.8s. |
| three | peak | match | 3 extended (index/middle/ring), pinky held down by curled thumb visible low; vs `Sh3P9rHIKOM` @1.5s. |
| four | peak | **fixed** | Initially 4 up but thumb almost invisible (small nub at palm edge). Fix: `thumbOut: -0.6` on both hold keyframes — folded thumb now visible across the palm front; vs `ouQmvo795rE` @2.0s. |
| five | peak | match | 4 fingers up + thumb extended medially toward chin — matches clip `BYnUpQfk3Ts` @1.7s (thumb medial-horizontal in the clip too); count reads 5. |
| seven | peak | **fixed (partial)** | Initially read as fist-at-eye: index hook and thumb separated by a visible gap. Fix (variant seven_C): target y 0.17→0.13, `pinch:1.0, thumbOut:0.3, fingers:{thumb:0.2,index:0.7,middle:1,ring:1,pinky:1}` — index now hooks over the up-tilted thumb forming a small arch at cheek height; vs `MZZ52lsCfSw` @1.4s. Arch is small at full frame — residual risk. |
| eight | peak | match | Outer two fingers up in V, inner two curled (nails visible), thumb extended medially horizontal toward chin; vs `l_QL6DBEeFk` @1.7s (+ STS form in research). |
| nine | peak | match | **Thumb-down risk resolved:** zoom crop shows index diagonal up-outward with the thumb segment hanging **down** below the fist (thumbOut −2.2 works); vs `-NQKa7Pmhx4` @1.6s. |
| ten | phase 1 (point hold) + phase 2 (ring hold) | match | 1→0 sequence reads: index point held, then curls into the zero bunch at the same spot; vs `eSFyfkFVTIU` @0.85s/@1.4s (clip phase 2 is itself fist-like, so the avatar's fist-bunch phase 2 matches the clip better than zero's clear ring does). |

## B. Flagged rig-axis risks

| Gloss | Phases screenshotted | Verdict | Evidence / notes |
|---|---|---|---|
| goat | peak (front) | **fixed** | Stage-2 encoding rendered the fist at the **eye** with the thumb pointing **inward across the face** — research palm `inward` + fingerDirection `[-0.8,0.35,0]` is non-perpendicular in the rig (dot −0.8) and is silently rotated to fingers-up. Fix (variant goat_A): palm `back`, no fingerDirection, target `[-0.15,0.10,0.22]`→`[-0.17,0.04,0.20]`, `thumbOut:1.2`. Now: fist at jaw/neck, thumb sticking outward (viewer-left) from the fist, head tilt −12 toward the hand; vs `5NZ2WDtePsU_1` @1.4s. **Thumb-outward confirmed.** |
| phone | peak (front) | match | Y-orientation correct as encoded: thumb up at ear, pinky extended toward mouth, middle fingers curled; vs `YhHAI3h-Pno` @1.7s. Stage-2 palm-back deviation works. |
| sleep | peak | **fixed (partial)** | Tilt direction correct (head tips onto hands to signer's right; −22 sign confirmed). But stage-2 hands were tall vertical blades covering the forehead/eyes. Fix (variant sleep_A): wrists R `[-0.16,0.14,0.20]`→`[-0.19,0.02,0.18]`, L `[-0.10,0.12,0.22]`→`[-0.15,0.0,0.20]` — hands now sit low beside the cheek under the tilted head; still read as vertical palms rather than a stacked pillow. Vs `e4lux9dnPcw_1` @1.5s. |
| hen | peak + peck dip | match | Index horizontal to avatar-left at mouth, thumb up, head yaw 18 profile follows beak; vs `Nb7os_UNC0o_1` @1.0s. Palm-back deviation confirmed good. |
| duck | peak (bill-open end) | match | Two fingers horizontal sideways at mouth, head profile; spread pulse keyframes present; vs `AJ0hvy4jJXY_1` @1.5s. |
| fish | entry + wiggle extreme | match | Thumb up + index sideways (avatar-left) at chest; whole-hand x-oscillation keyframes ×3 present (stills at two extremes differ by the hand shift); vs `G3noibPzJ1w_1` @1.0s. |
| cow | peak | match | Both index-up horns with thumbs pointing **inward** horizontal to temples (zoom-confirmed both hands); vs `9gARyCGe8sY_1` @1.3s. |
| answer | chest meet + chin meet | **fixed** | Stage-2 wrists at ±0.06 put index tips ~11 cm **past** centre — screenshots showed interlocked hands with curled fingers dangling. Fix (variant answer_A geometry): meet wrists ±0.06→**±0.16**, apart ±0.13→**±0.22** (tip ≈ wrist + 0.17·dir lands at centre). Now index tips visibly meet in a line under the chin / at chest; curled middle fingers still hang below each fist (point-shape artefact, also visible in father). Vs `BMzjPIvzVfU` @1.2s. Reach of chin-meet targets ≈87% — elbow bent in screenshots, no clamp/lock. |
| bus | peak front + front-left | match | Zoom: right index touches the left hand's edge, second finger/thumb below; left flat vertical palm-inward beside it. Contact is at the palm/wrist edge (clip: palm edge mid-height) — accepted, no fix. Vs `CX_0sOJ8AiI_1` @1.1s. |
| house | phase 1 nose-peak + phase 2 out | **fixed (partial)** | Stage-2 phase 1 put both palms over the **eyes** with fingers crossing the forehead. Fix (variant house_E, tested vs A/B/C/D): wrists ±0.10/0.16/0.22→**±0.15,0.08,0.19**, fingerDirection `[±0.55,0.5,-0.2]`→**`[±0.8,0.45,-0.15]`** — index tips now meet at the nose with eyes visible (palms cover lower face/cheeks as in clip). Phase 2 outward-down indexes matched already. Vs `9in2Hz7k60U_1` @1.8s/@2.7s. |
| family | phase 1 centre meet + phase 2 cup rise | match | Phase-1 index-down tips meet at centre waist (stage-2 direction correction to centre verified); phase-2 both cup palms-up apart at chest; vs `7swvJrXBA3I_1` @1.7s/@2.8s. |
| cat | phase 1 entry + stroke; phase 2 stroke-down; phase 2 front-left | p1 **fixed**, p2 match | Stage-2 phase 1 covered the eyes (wrists ±0.08/0.12 + fingers-up = tips at forehead). Fix (variant cat_B): entry wrists →**±0.16,−0.02,0.20**, stroke-out →**±0.19,−0.05,0.20** — backs of hands now frame the cheeks at jaw height. Phase 2 (front + front-left): right flat hand strokes down over left forearm, elbow bent normally at the 87.4% reach target — **no lock, no clip-through** in either view. Vs `Rc4vFhGRgIs` @0.9s/@2.1s. |
| father | peak | match | Zoom: index horizontal from fist beside jaw, tip at mouth corner/centre — matches clip `Gm2HCSz7Jqg_1` @1.6s (mother/father contrast reads: father = extended index, mother = fist only). No change (same dangling curled-middle artefact as answer, accepted). |

## C. Doctor and toilet (revisited forms)

| Gloss | Phases screenshotted | Verdict | Evidence / notes |
|---|---|---|---|
| doctor | phase-1 sideways point; rub extremes A (x+0.06) and B (x0.00), plus main-app UI rub shot | **fixed** | Point phase matched (index → avatar-left at chest; vs `-5lgXJQG0EM_1` @0.75s). Rub phase stage-2 (left fist base) rendered fingers poking up through the right hand. Fix: left base **fist→flat palm-up** with `fingerDirection:[0.9,0,0.1]` (within the research fist/flat reading) — clean palm-down-over-palm-up stack at the waist — and **one extra rub oscillation pair** added (220 ms legs x0.00→x0.06) so the slide now makes **3 rightward excursions** as filmed (~×3 in clip @1.5s). Successive stills A/B show the slide reversing; count is in the keyframe list (entry centre → +0.06 → 0.00 → +0.06 → 0.00 → +0.06 → centre). |
| toilet | phase-1 waist; phase-2 low hold | **fixed** (p1), match (p2) | Stage-2 phase 1 (palm down, default fingers-forward) rendered as a droopy hand-by-the-hip. Fix: phase-1 keyframes add `fingerDirection:[1,0,0]` — now a flat palm-down hand horizontal at the waist, fingers to avatar-left, edge-on to camera like the clip (`8gg1c5ZzWQc_1` @0.62s). Phase-2 sweep-down + low hold at [-0.26,-0.34,0.28] (~83% reach) renders with bent elbow, hand hanging low at the side as in clip @1.4s (hand exits frame bottom-right there). |

## D. Category samples (≥2 per category, diverse handshapes/movements)

| Gloss | Phases screenshotted | Verdict | Evidence / notes |
|---|---|---|---|
| dog (animals) | peak | match | Both claw/cup hands curled+spread at chest, thumbs sideways, head pitch 8, mouth-o entry; vs `7O43NW_PICc` @1.9s. |
| elephant (animals) | nose peak + slide-down end | **fixed** | Stage-2 wrist x−0.09 put the hand beside the temple, not over the nose. Fix: peak wrist →**[-0.05,0.16,0.18]**, slide end →**[-0.05,0.02,0.24]** (straight trunk slide on x−0.05). Now palm-back flat hand covers nose/face then slides down in front of it; vs `LlpSiou4X7w` @1.5s/@2.0s. |
| bird (animals) | up pose + down pose | match | Two flap extremes read correctly (palms-forward up/out ↔ palms-down fingertips-to-centre); vs `ThLhLlan5Yo_1` @0.75s/@1.2s. |
| horse (animals) | peak (bounce hold) | **fixed (partial)** | Stage-2 `thumbsUp` thumbs rendered hanging **down**-medial from the fists (rig thumbFlex/thumbOut emergent direction) — gallop read as two plain fists. Fix (variant horse_A): `thumbOut:-1.2` on all thumbsUp keyframes (both hands) — thumbs now point **up**-medial from the fists (small but visible at zoom); vs `MtnXC9CWB6I_1` @1.4s. Same fix applied to teacher cross and exam (below). |
| school (school) | phase 1 chin + phase 2 palms-up | **fixed** | Stage-2 phase 1 hands covered the eyes. Fix: wrists ±0.09/0.10/0.26→**±0.08,0.0,0.24** — palms-in pair now at chin height, fingertips at chin as filmed; phase-2 palms-up presenting matched already. Vs `OvDIlDiFmnU` @1.0s. |
| teacher (school) | cross hold + chin-tap | **fixed (partial)** | Stage-2 cross was clasped fists at the throat (thumbs hidden/down) and the chin fist covered the eye. Fix: cross targets → R**[-0.06,-0.02,0.34]**/L**[0.08,-0.08,0.32]** + `thumbOut:-1.2`; chin fist target y 0.14→**0.06**. Now crossed hands at chest (right over left) and fist at chin, left sideways point correct; vs `-PGXFLhDfS0_1` @1.2s/@0.82s. Thumb/index assignment inside the cross remains genuinely ambiguous at 300×300 (research low-detail flag stands). |
| book (school, extra) | closed + open holds | match | Palms-up together → palms meet centre (closed) → open palms-up book; vs `iCZL3lk119A` @1.9s. |
| learn (school, extra) | forehead hold | match | Right hook fingertips touch forehead (hand at hairline), left palm-up base at waist; vs `BpDvz3q-6pU_1`. |
| write (school, extra) | scribble peak | match | Right pinch scribbles over left flat palm-up base, head pitch 10; vs `Qt7PxYKRi7c_1`. (Validator warns its fingerDirection is near-parallel to palm; the rig's orthogonalisation still renders the intended over-palm scribble — left unchanged, see validator notes.) |
| exam (school, extra) | both-thumbs hold | **fixed (partial)** | Same `thumbOut:-1.2` thumbsUp fix as horse/teacher — thumbs now up-medial instead of hanging. Not in the mandatory list; fixed for rig consistency and re-screenshotted. |
| read (school, extra) | mouth hold | **fixed** | Same disease as school: wrists y0.13 put fingertips at the forehead. Fix: hold wrists →**±0.07,0.02,0.23** — palms-in pair now at mouth sides as filmed (matches research intent "fingertips at mouth"). |
| mother (home) | cheek hold | **fixed (partial)** | Stage-2 rendered fist at the **eye** with thumb pointing medially across it (same non-perpendicular fingerDirection flaw as goat: `[-0.3,0.2,-0.9]` vs palm inward). Fix (variant mother_D): fingerDirection→**`[0,0,-1]`**, target→**`[-0.19,0.10,0.14]`**, thumb curl 0.45→**0.75**. Fist now at cheek/jaw, no extended thumb digit; curled fingertips still visible pointing medially across the jaw (rig curl direction) — partial. Vs `0t5NaJwemgI_1` @1.6s. **Brother phase 1** uses the identical form and received the identical fix (not separately screenshotted — same keyframe values). |
| kitchen (home) | sweep end + index-flicker pose | **fixed** | Stage-2 sweep pose read as crossed droopy arms. Fix: phase-1/2 right hand + left base get `fingerDirection:[1,0,0]` (flat hands horizontal, fingers avatar-left — sweep end now reads as a flat sweep over the base); phase-3 index-up wrists y0.06→**0.0** (indexes at chest, tips chin-height as filmed, wiggle ±0.018 around 0.0). Vs `EzA7vpG_mnw` @1.5s/@3.2s. |
| medicine (societal, extra) | rub phase + mouth phase | match | Right pinch rubs over left palm-up base; then loose fist at mouth; vs `9odwds_amPo_1`. |
| money (societal) | rub-pulse open + closed stills | **fixed (partial)** | Stage-2 pinch was an unreadable fist bunch at the chin (thumb hidden medially). Fix (variant money_A/C): target →**[-0.10,0.0,0.32]** (chest), `thumbOut:0.05, pinch:0.85`, open `fingers{thumb:0.05,index:0.5,…}` / closed `{thumb:0.3,index:0.68,…}` — thumb now extends **up** beside the curled index at chest height and the ×3 pulse (thumb .05↔.3, index .5↔.68, 200 ms legs) is visible between open/closed stills; true sliding thumb-rub contact remains a rig limit (pulse approximation, as documented in research). Vs `NZwNyVXvpTo_1` @0.9s. STS variant conflict unchanged (CISLR adopted). |
| hospital (societal) | peak hold | match | Right flat hand horizontal across body pointing at/just past the left shoulder, elbow bent at ~81% reach (near-straight forearm as in clip `Za7gQoC8eaA_1` @1.0s — the overshoot past the shoulder is in the clip too). No fix. |
| police (societal) | peak hold | match | Right flat hand pressed to upper chest, fingers avatar-left, palm to body, mouth-o; vs `20ZBNdEFT6c_1` @1.0s. |

## E. Regression spot-checks

| Gloss | Verdict | Evidence |
|---|---|---|
| hello | match (unchanged) | Raised flat wave hand beside head, smile; harness + main-app UI (`ui_hello_mid.png`). |
| good morning | match (unchanged) | `fRing` beside head: thumb–index ring with 3 extended spread fingers reads at full frame (best ring the rig produces — cf. zero above); harness + UI (`ui_good_morning.png`). |
| good ("all good") | pre-existing observation, **not changed** | `flatThumbsUp` renders as a flat hand beside the cheek with thumb pointing medially across the palm — thumb silhouette is weak at full frame. Pre-existing sign, outside stage-2 scope; flagged below for the rig-wide thumbsUp/thumbOut issue rather than patched unilaterally. |

## Fixes applied (all in `data/signDictionary.js`; before → after)

1. **zero** (×2 KFs): target z .24→.26; add `pinch:1.0, thumbOut:-0.45, fingers:{thumb:0.4,index:0.62,middle:1,ring:1,pinky:1}` (was table oShape .45/.78/.82/.9/.92, pinch .9).
2. **four** (×2): add `thumbOut:-0.6` (was table 0.3).
3. **seven** (×2): target y .17→.13; add `pinch:1.0, thumbOut:0.3, fingers:{thumb:0.2,index:0.7,middle:1,ring:1,pinky:1}` (was sevenArch table pinch .55/thumbOut −0.2/index .55).
4. **goat** (×2): palm `inward`→`back`; drop fingerDirection `[-0.8,0.35,0]`; target `[-0.15,0.10,0.22]`→`[-0.17,0.04,0.20]`; add `thumbOut:1.2`.
5. **mother** (×3) + **brother phase 1** (×2): fingerDirection `[-0.3,0.2,-0.9]`→`[0,0,-1]`; target `[-0.17,0.16,0.20]`→`[-0.19,0.10,0.14]`; thumb curl .45→.75.
6. **school** phase 1 (×2): wrists `±0.09,0.10,0.26`→`±0.08,0.0,0.24`.
7. **read** hold (×2): wrists `±0.07,0.13,0.23`→`±0.07,0.02,0.23`.
8. **cat** phase 1 (×5 KFs): entry/in wrists `±0.08,0.12,0.22`→`±0.16,-0.02,0.20`; stroke-out `±0.11,0.09,0.22`→`±0.19,-0.05,0.20`.
9. **house** phase 1 (×2): wrists `±0.10,0.16,0.22`→`±0.15,0.08,0.19`; fingerDirection `[±0.55,0.5,-0.2]`→`[±0.8,0.45,-0.15]`.
10. **teacher**: cross (×4 KFs) R `[-0.02,0.02,0.34]`→`[-0.06,-0.02,0.34]`, L `[0.10,-0.04,0.31]`→`[0.08,-0.08,0.32]`, both +`thumbOut:-1.2`; chin fist (×2) y .14→.06.
11. **horse** (×10 hand poses) + **exam** (×8): `thumbsUp` + `thumbOut:-1.2`.
12. **money** (×7): target `[-0.10,0.04,0.31]`→`[-0.10,0.0,0.32]`; all +`thumbOut:0.05, pinch:0.85`; open fingers→`{thumb:0.05,index:0.5,middle:0.9,ring:1,pinky:1}`, closed→`{thumb:0.3,index:0.68,middle:0.95,ring:1,pinky:1}`.
13. **elephant**: peak `[-0.09,0.18,0.20]`→`[-0.05,0.16,0.18]` (×2); slide end `[-0.09,0.02,0.24]`→`[-0.05,0.02,0.24]` (×2).
14. **kitchen**: phase-1/2 right flat + left base +`fingerDirection:[1,0,0]`; sweep end y .08→.06; phase-3 wrists y .06→.0, wiggle y .078/.042→.018/−.018.
15. **answer** (×7 KFs): meet wrists `±0.06`→`±0.16` (chest + chin), apart `±0.13`→`±0.22`.
16. **doctor**: rub-phase left base `fist{thumb:0.5,…}`→`flat, fingerDirection:[0.9,0,0.1]` (×5 KFs); inserted 2 keyframes (x 0.00, x 0.06; 220 ms each) → 3 rightward rub excursions.
17. **toilet** phase 1 (×2): +`fingerDirection:[1,0,0]`.
18. **sleep** (×2): R `[-0.16,0.14,0.20]`→`[-0.19,0.02,0.18]`; L `[-0.10,0.12,0.22]`→`[-0.15,0.0,0.20]`.

`avatar/avatar.js`: **no changes** (all fixes are dictionary pose values:
palm / fingerDirection / thumbOut / fingers / targets).

## Post-fix checks (run after all fixes)

- Syntax: all edited files load as ESM (full playback of every batch above ran
  on the edited dictionary with zero exceptions); `node --check` clean.
- Dictionary validator (temp script): **99 signs, 0 issues** (no missing
  keyframes, no non-rest ends, no unknown handshapes, no out-of-range finger
  curls, no target >0.50 m from the same-side shoulder). Max reach 0.475 m
  (88.1%, pre-existing `understand`). 36 non-perpendicular
  palm/fingerDirection warnings remain — mostly stage-2 deliberate
  approximations the rig orthogonalises (nine .10, father/sister −.10 — both
  screenshot-verified fine; bird .39 — verified fine; write/medicine .95+ —
  screenshots show the intended over-palm action still renders). New/changed
  warnings introduced here: house −.16 (mild, screenshot-verified).
- `node tests/textToSign.test.mjs`: **all 20 tests passed**.
- Main app UI (Serve on 8141 → Speak → type): `Hello`, `doctor`,
  `good morning`, `nine` all tokenised, captioned and signed correctly
  (`shots_ui\`); zero app console errors (only favicon 404 + headless WebGL
  ReadPixels warnings).
- Temp server on 8141 stopped at the end; the pre-existing server on 8127 was
  never touched.

## Tally

- **Checked (screenshotted): 45 glosses** — all 10 numbers in scope (0–5,7,8,9,10),
  all 12 flagged rig-risk signs, doctor + toilet, ≥2 per other category
  (animals: dog/elephant/bird/horse; school: school/teacher/book/learn/write/
  exam/read; home: mother/kitchen; societal: money/hospital/police/medicine),
  plus duck, father, family, regression hello/good morning/good.
- **Fixed (code changed and re-screenshotted): 19 checked signs** — zero
  (best-effort, still wrong — see below), four, seven, goat, mother, school,
  read, cat, house, teacher, horse, exam, money, elephant, kitchen, answer,
  doctor, toilet, sleep. **+1 consistency fix:** brother phase 1 (identical
  encoding to mother, same values applied; not separately screenshotted).
- **Still-wrong / unresolved after fixes: 1 strict + 8 partials.**
  - *Still-wrong:* **zero** — the oShape ring does not read as a ring on this
    rig in any tested curl set (reads as a curled fist). Needs a rig-level
    finger-contact/ring solution or a Deaf-signer decision on an acceptable
    substitute; do not claim verified.
  - *Partial (rendered, recognisable structure, rig-artefact remains):*
    seven (arch small at frame size), mother (curled fingertips point medially
    across the jaw), sleep (vertical palm blades beside cheek rather than a
    stacked pillow), teacher cross (thumb/index assignment inside the cross
    still ambiguous — also a 300×300 clip limit), money (rub is a curl pulse,
    no sliding contact), horse/exam thumbs (up now, but small), answer/father
    form (curled middle finger dangles below the point hand), house phase 1
    (tips meet at nose; palms necessarily cover the lower face).

## Remaining risks for Deaf-signer review

1. **zero ring** (above) — the only number that does not read as its digit.
   `ten` phase 2 shares the oShape bunch but matches its clip's fist-like
   phase 2.
2. **Rig-wide `thumbsUp` thumb direction** (pre-existing): with palm forward
   the table thumb hangs down-medial; `thumbOut:-1.2` (applied here to
   horse/teacher/exam) rotates it up. Pre-existing signs still using the table
   value untouched by this stage — `yes`, `alright`, `good`/`fine`
   (`flatThumbsUp`) — should get the same screenshot treatment before being
   relied on (`good` thumb silhouette already reads weak, §E).
3. **Non-perpendicular palm/fingerDirection pairs** silently rotated by the
   rig (validator warnings): stage-2 `write`/`medicine` (dot ≈0.95–0.97) render
   acceptably today, but the authored directions are not what plays — a future
   rig change to basis construction could silently alter these signs. Worth a
   deliberate perpendicular re-spec (fingers-forward + flexion-to-touch).
4. **Face-contact signs** (mother, house, cat p1, sleep, elephant) are
   position-correct after fixes but the rig's palm volume + curl-toward-palm
   means fingertips read differently from a human hand at contact. Confirm
   with a Deaf reviewer at conversational size, especially mother vs father
   and school vs read minimal pairs.
5. **Variety conflicts carry over unchanged** (research Unresolved §2):
   doctor/toilet/money CISLR forms vs STS-IN forms; home vs house pair;
   brother/sister component analysis. Screenshot verification cannot settle
   which variety is the project's target.
6. **teacher cross detail** and **six** remain unresolved exactly as in
   research (300×300 clip limits); nothing in this pass changes that.
