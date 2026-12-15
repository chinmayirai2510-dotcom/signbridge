# SignBridge v2 — finger-movement & gesture audit (all 40 signs)

**Question:** have finger movements and gestures been forgotten in the avatar signs?
**Scope of this audit:** audit only. No code/data changed; only this file written.
Evidence read in full: `data/signDictionary.js` (all **40** current `SIGNS` entries +
`PHRASE_SEQUENCES`, verified by executing `Object.keys(SIGNS).length === 40`),
`docs/isl_sign_research.md` (§3 rows #1–#38), `docs/web_research_isl_explained.md`,
`docs/avatar_accuracy_audit.md` (the earlier audit — many of its §5 fixes are **already
applied** in the current dictionary: `repeat:1` purged, 8-point closed loops, palm-`back`
fixes, reach rescues, `fingerDirection` temple/self-point fixes, home roof, `help` restack,
`how much`/`what`/`water`/`no` form alignments), `avatar/avatar.js` (handshape engine,
pose resolution, interpolation, playback), and `app.js` playback.

**How to read verdicts**

- `OK` — the finger/gesture movement implied by the entry's own `note` and/or the
  research proposal is encoded in keyframes (at wrist, handshape-switch, spread, or
  per-finger level as appropriate). This is **not** a claim the sign is correct ISL —
  every entry is still `confidence:"needs-review"`, 0 verified.
- `MISSING` — a movement/gesture named in the note/research is absent or only proxied
  by wrist translation. An exact keyframe-level fix with values is given.
- `UNVERIFIABLE` — whether the movement even belongs to the real sign cannot be settled
  from note/research text; the named local clip must be zoom-checked first. Ready-to-apply
  values are given where useful, gated on that check.
- Composite verdicts (e.g. `MISSING + UNVERIFIABLE`) mean: the internal inconsistency is
  fixable now, but the underlying form still needs the clip check.

Line references are to the current files. `signDictionary.js` helper lines:
`H()` 47–52 (extra fields such as `fingers`/`spread`/`thumbOut`/`pinch`/`fingerDirection`
pass through), `K()` 53–65 (defaults head/torso 0, brow/mouth neutral), `REST()` 66–69
(240 ms, relaxed, neutral face). Every sign starts and ends with `REST()`.

---

## 1. Executive answer

**Yes — finger-level movement is largely forgotten; wrist-level movement mostly is not.**
The current dictionary encodes movement almost entirely as (a) wrist-target translation/
oscillation carrying a *static* handshape, (b) whole-handshape switches between keyframes
(curls lerp during the leg), and (c) in one sign (`wait`) a global `spread` change.
Executed counts over all 40 signs (non-rest poses):

- **Per-finger `fingers:` overrides: 0 uses.** No sign authors `{thumb,index,middle,ring,pinky}`
  curls anywhere. Consequently no sign encodes an individual-finger wiggle, a thumb–index
  rub, a finger-flex tap, or an open→close grasp progression *as finger movement*.
- **`thumbOut:` / `pinch:` explicit overrides: 0 uses.** Thumb opposition comes only from
  the handshape table (`pinch`/`fRing` pinch 1.0, thumbOut −0.35; `flatThumbsUp` thumbOut 0.1, etc.).
- **`spread:` overrides: 18 hand poses**, of which only `wait` *changes* spread within the
  sign (0.8→0.3). The rest are static holds (`hello` flat 0.8 ×3; `how are you` fRing 0.85 ×4;
  `good morning` fRing 0.85/0.85/0.7; `good afternoon` 0.85×3/0.7 — the final 0.85→0.7 is a
  small splay-close during lowering).
- **`repeat: 2`: 8 uses** (`hello`, `what is your name` NAME tap, `i`, `me`, `here`, `need`,
  `wait`, `come`). `repeat:1`: **0** (purged). Repeat oscillates previous-pose ↔ this-keyframe
  only (`avatar.js` 1164–1173), so it can express two-state pulses (tap-tap, wave return,
  spread pulse, pull–return) but **not** finger-by-finger sequencing in one keyframe.
- **`fingerDirection:`: 12 hand poses** (`i`×2, `me`×2, `food`×2 of 3, `eat`×2, `why`×1,
  `understand`×1, `home` roof ×2) — fingertip *direction* fixes from the earlier audit are in,
  but they are static per keyframe; no finger *flexion* pulse is attached to them.

Head/torso/gesture summary (executed): torso is non-zero in only **2 signs** (`help` lean 4
peak; `come` lean −3→2). Torso yaw is never used. Head yaw only in `where`/`not`/`no`;
head tilt only in `what`/`what time` (WHAT segment)/`what is your name` (WHAT segment)/`why`/
`repeat` (first keyframe only — see §3). Brow `raised` is never used; wh-signs use `furrowed`
(adopted convention, still ISL-unverified per research §1.2/§4.2 and web research §4).

**The forgotten finger movements, concretely:**

1. `want` — "grasping … fingers curling" is only a wrist pull-in; the cup curls never change.
2. `come` — "fingers curling" beckon is only a repeated wrist pull-in; cup curls static.
3. `eat` — "cup/pinch scooping" never becomes a pinch and never increases curl at the mouth.
4. `wait` — "finger wiggle" is a synchronous wrist in-out + global spread 0.8↔0.3 pulse;
   no per-finger flutter/sequence (research §3 #13 explicitly allows this as a rig
   approximation, so this is *partial*, not wholly absent).
5. `why` (research: tap ×2) and `understand` (note: "taps temple … flicks") — single
   temple arrival + hand move; no tap retreat–return cycle, no index-flick pulse.
6. `what is your name` NAME segment — wrist bobs down 7 cm with fingertips pointing at the
   viewer (palm `down` ⇒ fingers forward), i.e. a tap *gesture* in projection but no
   fingertip tap *down onto the base hand*.
7. Missing/non-held gestures: `what time` brow/mouth silently drop to neutral for the whole
   1.44 s circle; `repeat` head tilt exists on 1 of 9 loop keyframes; `go` note promises
   torso yaw that is encoded as 0; `water` note promises a drinking tilt that is only a
   2 cm target dip with palm unchanged.
8. Phrase level: `app.js` plays per-token `playSign` with a full `REST()` (neutral face,
   hands down) at the end of every sign and again at the start of the next, so **any
   phrase-level question/negation marking is destroyed between tokens** (§4).

Everything in items 1–7 except true thumb-rub contact and shoulder-shrug is expressible
with the **existing** engine via `fingers:` overrides on alternating keyframes (§2) —
no rig feature is needed for wiggle sequencing, grasp/scoop curl progression, tap
retreat–return, or wrist tilt. Those are ranked **A (encode now)** in §7.

---

## 2. Rig capability — what the existing engine can and cannot express

Handshape table (`avatar.js` 38–102), values quoted because fixes below reference them:

| Shape | Curls thumb/index/middle/ring/pinky | spread | thumbOut | pinch |
|---|---|---|---|---|
| `flat` 39–42 | 0.08/0.03/0.03/0.04/0.05 | 0.06 | 0.55 | 0 |
| `openSpread` 43–46 | 0.05/0/0/0/0 | 1.0 | 1.05 | 0 |
| `fist` 47–50 | 0.8/1/1/1/1 | 0 | 0.35 | 0 |
| `point` 51–54 | 0.75/0/0.95/1/1 | 0.04 | 0.45 | 0 |
| `pinch` 55–58 | 0.5/0.7/0.95/1/1 | 0.05 | −0.35 | 1.0 |
| `cup` 63–66 | 0.3/0.55/0.55/0.6/0.65 | 0.28 | 0.7 | 0 |
| `thumbsUp` 67–70 | 0/1/1/1/1 | 0 | 0.05 | 0 |
| `two` 79–82 | 0.85/0/0/1/1 | 0.38 | 0.3 | 0 |
| `flatThumbsUp` 88–91 | 0/0.03/0.03/0.04/0.05 | 0.08 | 0.1 | 0 |
| `fRing` 96–101 | 0.45/0.72/0/0/0 | 0.85 | −0.35 | 1.0 |

Pose resolution (`avatar.js` 322–374): per-finger overrides from `pose.fingers`
(also `curls`/`curl`/`fingerCurls`) clamped 0–1 per finger (337–343); `spread` override
clamped 0–1 (344); `thumbOut` unclamped (345); `pinch` clamped 0–1 (346); explicit
`fingerDirection` wins over the palm-coupled default and is orthogonalised against the
palm normal (355–358, `orthogonalAgainst` 214–228 — a non-perpendicular fingerDirection
is silently rotated, so proposed pairs below are perpendicular by construction);
array palm vectors accepted (174–176, used by `home` roof).

Interpolation (`interpolateHand` 422–434, `interpolatePose` 436–456): **curls lerp per
finger (424), spread lerps (429), thumbOut lerps (430), pinch lerps (431), palm quaternions
slerp (427), wrist positions lerp (426)**; head/torso/brow/mouth lerp numerically
(437–452). Playback (`animateLeg` 1140–1157, smoothstep easing 1152; `runKeyframes`
1159–1182): `repeat:N` builds legs `[to, from, to, …]` (1169–1173) — whole-pose
oscillation between the previous pose and this keyframe, each leg at this keyframe's `ms`.

Consequences for each movement type the audit was asked about:

| Movement | Expressible with existing engine? | How / limitation |
|---|---|---|
| Finger wiggle sequencing (index→middle→ring→pinky wave, `wait`/`go` gait) | **Yes, with explicit keyframes; No with a single `repeat`** | `repeat` only oscillates two poses. A 3–4 keyframe chain alternating `fingers:{…}` groups (values in §6.1/§7-A4) *is* a sequence — curls lerp per finger (424). `spread` is a single global scalar (344; applied per-finger proportionally via `SPREAD_COEFF` 678, 695), so sequence with *curls*, not spread. Smoothstep per leg (1152) softens each step; use 140–180 ms legs. No rig change. |
| Thumb–fingertip rub (`how much` old pinch-rub; hypothetical fingertip rub in `please`) | **Approximation only; true rub = rig feature** | Two-state pulse is expressible: alternate `fingers:{thumb,index}` + `pinch` 0.7↔1.0 + `thumbOut` on explicit keyframes or `repeat:2`. But there is **no fingertip contact solving**: `applyHandshape` (683–734) uses fixed rotations (pinch curl boost +0.3 index/+0.15 others 691–694; pinch convergence rotZ 695–698; thumb flex/out 714–733). Thumb tip sliding across index pulp with contact cannot be represented; a pulse may read as pinch open-close, not rub. Also unverified that table `pinch`/`fRing` fingertips visually meet at all (earlier audit P4 screenshot test still outstanding). |
| Wrist rotation / tilt (`water` drinking tilt, `eat` scoop palm roll, `hello` wave pronation) | **Yes — no rig change needed** | Hand orientation is fully determined by the palm+fingerDir basis (`makeBasis` 361–363, applied 987). Vary `palm` (enum or array vector) and/or `fingerDirection` (perpendicular pair) across keyframes; quaternions slerp (427). `home` roof already proves array-palm + fingerDirection works in data. Enum-only palms cannot tilt (fingerDir couples to palm, 305–320) — the fix is values, not code. |
| Finger tapping (a) fingertip taps a surface; (b) finger flexes to tap | **Yes both** | (a) wrist oscillation along fingerDir: `repeat:2` on the press keyframe (oscillates press↔hover) or explicit hover→press→hover keyframes. Already correct in `i`/`me`/`here`/`need`. (b) index-only curl pulse via `fingers:{index:0→0.45}` alternating keyframes (424). No rig change. |
| Open→close grasp/scoop/beckon curl progression (`want`/`come`/`eat`/`food` pinch) | **Yes** | Alternate `fingers:` curl sets between the far/open and near/closed keyframes; with `repeat:2` on the closed keyframe the curl pulse automatically synchronises with the wrist beckon/pull legs (1169–1173). Exact values §7-A1–A3. |
| Mouth chewing / brow oscillation mid-sign | **Yes, enum-level** | Brow/mouth shapes lerp numerically (437–440); alternating `open`↔`pursed` mouth keyframes oscillate the mouth mesh. No jaw/tongue/cheek degrees of freedom exist (mouth shapes 127–133), so lexical mouthing detail is a rig limit, oscillation is not. |
| Shoulder shrug (bilateral shoulder raise, possible in `what`) | **No — rig feature needed** | Pose format has only torso lean/yaw + wrist targets (390–393); shoulders are anchored to the torso group (981). There is no shoulder-raise field. Faking with torso lean would be wrong. Only needed if the clip shows a lexical shoulder shrug (§7-C2). |
| Independent left/right wiggle phase | **Yes with explicit keyframes; No with single `repeat`** | Repeat interpolates the whole pose synchronously. Offset phases by changing one hand per explicit keyframe. No rig change. |
| Ballistic flick with overshoot | **No (minor)** | Legs are monotonic smoothstep lerps (1152); speed is set by `ms`. A short 180–240 ms leg reads as a flick; overshoot/bounce easing does not exist. Acceptable unless clip shows a snap that must read instantly. |
| Gaze direction | **No — eyes are static** (eye build 910–927; no gaze pose field) | Head yaw/pitch proxies gaze. Relevant only to `you` ("neutral gaze") / `where` head-turns, which already face the viewer. Low priority (§7-C5). |

**Bottom line:** of the movements asked about, only true thumb-rub *contact* and
shoulder-shrug genuinely need rig features. Wiggle sequencing, rub-*pulse approximation*,
wrist tilt, tapping, and grasp/scoop curling are all data fixes on the existing engine.

---

## 3. Gesture-level omissions found by grepping notes against keyframes

Method: every note keyword (lean/nod/tilt/shake/bow/yaw/wiggle/curl/rub/tap/flick/grasp/
scoop/beckon/slide/present/thrust/chew/press) was checked against the executed keyframes
(head/torso/brow/mouth values, handshape/spread/fingers/repeat per keyframe).

1. **`what time` — question face drops mid-sign (unintentional).** WHAT keyframes carry
   `brow:"furrowed", mouth:"o", head:{tilt:10}`; the first TIME circle keyframe carries
   `furrowed/open`; **all eight remaining circle keyframes specify no brow/mouth/head**,
   so `K()` defaults (59–62) fade brow and mouth to neutral over the first 180 ms circle
   leg and the sign spends ~1.44 s of circling with a neutral face. Fix A5.
2. **`repeat` — head tilt on 1 of 9 loop keyframes.** Keyframe 1 has `head:{tilt:5}`;
   loop keyframes 2–9 default tilt 0. The tilt fades out in 180 ms. Note says "slight head
   tilt" without limiting it to the entry. Fix A6 (hold tilt 5 on all loop keyframes).
3. **`go` — torso yaw promised, encoded 0.** Note: "slight torso yaw in direction of
   travel". Both non-rest keyframes have `torso:{lean:0,yaw:0}` (default). Fix A7.
4. **`want` — "neutral to slight furrow" encoded as neutral throughout.** Pull keyframe
   has no brow field. Research #24 says neutral, so this is a note-internal mismatch:
   either add `brow:"furrowed"` on the pull keyframe (A1) or amend the note. A1 adds it —
   it also helps the want/need pair read (need already furrows throughout).
5. **`water` — tilt promised, palm never rotates.** All three keyframes `palm:"up"`;
   "tilt" is a 2 cm y-dip/z-retreat of the wrist target. Fix A8 rotates palm+fingerDir.
6. **`food` — retreat keyframe loses `fingerDirection`.** Mouth keyframes (1,3) have
   `fingerDirection:[0,0,-1]`; retreat keyframe 2 (palm `inward`, no fingerDirection)
   falls back to fingers-up (316), so the pinch hand rolls ~90° on every retreat leg.
   `eat`'s palm roll is intentional (note: "palm up scooping to inward"); `food`'s is not
   described. Fix A9 adds the same `[0,0,-1]` to keyframe 2.
7. **Intentional mid-sign face changes that *are* encoded correctly** (do not "fix"):
   `understand` furrowed-at-tap → neutral-at-flick (note); `good afternoon` open-at-high →
   smile-during-hold (note/clip); `what is your name`/`what time` open → `o` at the WHAT
   shrug; `home` neutral chin → smile roof.
8. **Hedged/optional gestures absent:** `food` note "mouth *may* mime chewing" — mouth is
   neutral throughout. Alternating `open`↔`pursed` keyframes could encode a chew pulse
   (§2), but research #10 only supports "slight open mouth" (encoded in `eat`); chewing
   is **B** (clip `IVY4EYIVHMI.mp4`, §7). `hungry` "neutral-longing expression" has no
   rig enum (brow shapes are only neutral/raised/furrowed, 121–125) — mouth `open` is
   encoded; longing beyond that is not expressible and not evidenced. `how are you`
   neutral face is a deliberate clip-faithful choice (ISH/NSL show a slight smile during
   the F-hands hold, web research §1.4) — documented in the note, not an omission.
9. **Torso/head cues that *are* encoded:** `sorry` bow pitch 6 on both hold keyframes;
   `please` pitch 5 + smile on all 9 loop keyframes; `thank you` pitch 4 on the forward
   keyframe only (a single small nod-ward pitch, no oscillation — note says "slight
   smile/nod"; smile ✓, nod is proxied by one pitch step, acceptable); `here` pitch 6
   both keyframes; `help` lean 4 on the lift keyframe (lerps in over the lift leg);
   `come` lean −3 (far) → +2 (pull), and `repeat:2` oscillates the lean with each beckon;
   `where` yaw −15/+15/−15 synced to sweep endpoints; `what`/`why` tilt held on all
   non-rest keyframes; `not` yaw −12→+12→−12→+12 (four values across brush+hold);
   `no` yaw −12/+12/−12 synced to hand shake; `yes` pitch −3→7→−3 synced to hand nod;
   `good`/`alright`/`fine` single pitch 4–5 step on the final keyframe (nod proxy).

### Two-handed roles inventory

Executed inventory (left-hand targets): two-handed signs are `how are you`, `what is your
name` (NAME segment), `how much`, `what time` (TIME segment), `help`, `wait`, `repeat`,
`again`, `home`, `time`. Roles:

- **Both hands move together** (research says both move — encoded ✓): `how much`
  (apart→together→apart symmetric), `help` (both lift +0.10 y preserving Δy 0.03 stack),
  `wait` (synchronous spread/wrist pulse), `home` (both chin→roof), `how are you`
  peak (both fRing; opening right point with left at rest is the frame-checked clip
  sequence, not a static-base role).
- **Static base ("paper") hand while the right hand acts** (plausible subordinate role,
  research §2.2 fingerspelling analogy; explicit for `time` #33 "on opposite wrist"):
  `time` and `what time` TIME segment (left flat-up `[0.13,-0.08,0.31]` held through the
  circle), `what is your name` NAME segment (left flat-up `[0.09,-0.03,0.28]` held),
  `repeat` (left fist-up `[0.09,-0.07,0.29]` held), `again` (left flat-up `[0.10,-0.08,0.30]`
  held). Caveat: research #14 proposes `repeat`/`again` as a *one-handed* circular movement
  in neutral space with **no base hand mentioned** — the base hands in `repeat`/`again`
  are dictionary additions. If the clips (`HNF-z7j8p0A.mp4` / `aO1B2sAfigI.mp4`) show no
  base hand, these are invented static hands (B, §7). For `time`, the base wrist *is* the
  research proposal, so static is correct there.
- **Vice-versa check:** no sign leaves a base hand static when its own note/research says
  both hands move. The one arrangement conflict is `help`: research #8 "R hand under L
  wrist, both lift" vs current note/audit restack "R flat palm-down **on** L flat palm-up".
  Both lift is encoded either way; which hand is on top is **B** (`E91cfQBn8_4_1.mp4` zoom).

---

## 4. Phrase-level gesture loss in `app.js` playback (structural)

`app.js` never calls `playSequence`. `playTokens` (app.js 146–174) loops tokens and
`playOneToken` (117–144) awaits `av.playSign(scaledDef(token.def))` per token (143;
fingerspelling letters likewise 139). `playSign` (`avatar.js` 1218–1220) runs keyframes
only — no inter-sign handling. Since every sign definition begins and ends with `REST()`
(240 ms, neutral brow/mouth, head 0 — `signDictionary.js` 66–69, 59–62), a multi-token
phrase plays: …sign N final pose → **REST 240 ms** → **REST 240 ms** (start of sign N+1,
a duplicated no-op leg) → sign N+1…. Brow/head/mouth therefore reset to neutral at every
token boundary, and no non-manual can span or scope over a phrase. (The unused
`playSequence`/`runSequence`, `avatar.js` 1184–1196, would also force REST 280 ms +
180 ms pause between signs — using it would not fix scoping either.)

Affected `PHRASE_SEQUENCES` (15 phrases, `signDictionary.js` 741–758):

| Phrase | Tokens | What is lost |
|---|---|---|
| do you need help | you, need, help | No question marking can span the phrase. Locally: `need` furrows (urgency), `help` neutral. Reads as statements. |
| do you want water | you, want, water | All three signs neutral-faced (want's slight furrow also missing, §3.4). A yes/no question reads as a statement. |
| are you hungry | you, hungry | `hungry` mouth-open only; no question face can project backwards over `you`. |
| i don't understand | i, not, understand | Negation headshake/furrow/pursed lives and dies inside `not` (plus RESTs either side); nothing marks its scope over `understand`. Whether ISL negation scopes this way is unverified (research #20 manual form is X). |
| where are you going | you, go, where | **Locally OK** — order was already corrected to sentence-final WHERE, whose furrow/open/yaw are inside the `where` entry. Only the preceding rest gap is unnatural. |
| what is your name / what time is it / how much is it / how are you | single lexicalised entries | **Internally OK** (marking inside one entry survives) — except the `what time` circle drop (§3.1) and `what is your name` NAME-segment tap direction (§5). |
| please wait / please repeat | please+wait / please+repeat | Sequential politeness marker resets between tokens; semantically acceptable, no scope needed. |
| come here | come, here | Acceptable; `here` pitch 6 re-presents locally. |

Fix shape (mechanism in §7-C1, form choice gated on evidence): a continuous-phrase
playback mode that (i) strips/shortens interior `REST()` keyframes at token joins,
(ii) merges a phrase-level non-manual overlay into every non-rest keyframe of the
cloned defs (`scaledDef`, app.js 71–76, is the natural injection point), and
(iii) optionally holds negation marking across its scope. **Which brow/head form ISL
uses for yes/no questions and wh-questions is not verified** (research §1.2/§3 #4;
web research §4: raised-brows + forward tilt is ASL/BSL, furrowed-for-why is Auslan —
neither is ISL evidence; the dictionary's current furrowed-wh convention is adopted
consistency, audit §S8). So the overlay *mechanism* is a rig/app feature (C), and the
*values* to overlay are a B decision needing phrase-level ISL evidence — no local
isolated-word clip (`cislr_h264`) can settle phrasal scope.

---

## 5. Master table — every sign (40)

Columns: implied finger movement (note/research) · encoded? with evidence · implied
gesture/non-manual + two-handed role · encoded? · verdict. "Static curls" means the
handshape-table curls are identical on every non-rest keyframe (no `fingers:` anywhere).
Clip paths for UNVERIFIABLE rows: `CISLR\` =
`D:\signbridge_project\CISLR_dataset\cislr_h264\CISLR_v1.5-a_videos\` (every file named
below was verified present in that folder during this audit);
`TD\` = `D:\signbridge_project\training_data\`.

| Gloss | Finger movement implied (note/research) | Encoded? Evidence | Gesture / non-manual / 2H role implied | Encoded? | Verdict |
|---|---|---|---|---|---|
| hello | Wave (wrist side-to-side); fingers spread, static shape. Research #1 wave ×2, palm forward. | **Yes (wrist wave).** Targets −0.24→−0.12→−0.24 with `repeat:2` on return keyframe = x: −0.24,−0.12,−0.24,−0.12,−0.24 (2 waves, legs 1169–1173). `flat` spread 0.8 constant; curls static (=table flat 0.08/0.03/0.03/0.04/0.05). No per-finger wiggle — none implied for a wave. | Smile. NSL forehead-salute variant documented (web §3.1), not adopted. 1H, left rest. | Smile on all 3 wave keyframes ✓. Salute variant absent by documented choice. | **OK** (fingers/gesture). General form still needs clip `TD\48. Hello\MVI_9956.MOV` zoom for spread/wave-count if upgraded — B-general, not finger-specific. |
| thank you | None dynamic: flat fingers touch chin, then present forward. Curl/open-close not implied. | **Yes.** `flat` static both keyframes; shape morph relaxed→flat on entry leg only. Chin keyframe palm `back` target [−0.06,0.14,0.15]; forward `up` [−0.08,0.02,0.38] (palm slerp encodes the rotation). | "Slight smile/nod". Web §3.2: ISH shows chin touch + slight head tilt; forward palm-up finish **not verified** there. | Smile both keyframes ✓; pitch 4 on forward keyframe only (single nod-step, no oscillation). No head tilt. | **OK** for fingers; **UNVERIFIABLE** forward finish — clip `CISLR\-4MbWP5T-cU.mp4`, zoom post-chin-touch phase: does the hand present palm-up, end at chin, or tilt head? |
| sorry | **None — static hold** (current note, per web §3.3 ISH: held fist at chest, no circle). Research #3 originally proposed small circle/rub — explicitly removed as invented. | **Yes, as static.** `fist` palm `back` [−0.04,−0.02,0.18] keyframes 1 (420 ms) and 2 (750 ms, identical pose) = pure hold. Curls static (fist table). This is correct *if* ISH form is the target. | Head bow (pitch+); ISH slight smile (neutral kept, documented). STS-IN conflicting 2H hands-to-ears form (web §3.3) not adopted. | Pitch 6 both hold keyframes ✓. Mouth neutral (documented deviation from ISH smile). No ears form. | **OK** (static is encoded, not forgotten) + **UNVERIFIABLE** form conflict — clip `CISLR\0sE5EMDNsDo.mp4` zoom: fist-at-chest hold vs circle/rub vs any 2H element; count any rub cycles if present. |
| how are you | Handshape *sequence*: point (index up) → flat transit → fRing ring hold → flat lower. Finger opening/closing is the shape switches. Web §1.2: ISH/NSL F-hands vs INCLUDE open-spread variant — current entry follows INCLUDE full-res zoom (fRing). | **Yes.** `point` palm `forward` (fingers up, index vertical) held 400+300 ms at [−0.21,0.18,0.20] → both `flat` palm `back` chest transit → both `fRing` spread 0.85 palms-forward held 400+600 ms at ±[0.23,0.17,0.32] → both `flat` forward lower. Curls lerp point→flat→fRing→flat across legs (424) — genuine finger morphing, the richest finger sequence in the dictionary. No `fingers:` overrides needed. | Neutral face in clip (kept); ISH/NSL slight smile during hold. Left hand rest during point, then both hands move — clip sequence, not static base. | Neutral throughout ✓ per note/clip decision. 2H roles ✓. | **OK** (frame-checked vs `TD\49. How are you\MVI_0033.MOV` + `MVI_0034.MOV`). Remaining checks are avatar-side, not clip-side: (1) does table `fRing` (pinch 1.0, thumbOut −0.35) *visually close* the thumb–index ring? — screenshot test P4 (§8); (2) opening point glossed YOU-component is [inferred] (web §1.3 H1). |
| what is your name | YOU point (static); NAME two-finger **taps** over base; WHAT flat shrug lift. Research #5 composite, wh last. | **Partially.** YOU `point` down [−0.02,0.06,0.42] ✓. NAME: wrist bobs [0.09,0.03,0.31]→[0.09,−0.04,0.29] with `repeat:2` = 2 tap projections ✓, **but palm `down` ⇒ fingers point forward at viewer** (305–311), so fingertips never tap down onto the left flat-up base [0.09,−0.03,0.28]; and `two` curls static — no finger-flex tap. WHAT flat-up rise/settle ✓. | Furrowed brows + mouth open throughout; head tilt 10 + mouth `o` on WHAT segment. Left flat base static during taps (paper role). | Brow/mouth ✓ all non-rest. Tilt only on WHAT keyframes (matches "furrowed on WHAT" reading). Base aligned x=0.09 to tap x ✓ (earlier 11 cm miss fixed). | **MISSING (tap direction) + UNVERIFIABLE (tap form).** Exact fix A12 (§7): NAME keyframes palm `forward` + `fingerDirection:[0,-1,0]`, hover [0.09,0.17,0.28] → press [0.09,0.13,0.28] (tips y≈−0.01→−0.05 at base plane y−0.03), keep `repeat:2` on press. Gated on **B**: clip `CISLR\04qLwQo-2MM.mp4` zoom — is there a two-finger tap on a base hand at all? (Standalone `name` was quarantined as research-X; this segment is the same unverified form.) |
| how much | **Contested.** Current note/research #32: both flat, apart→together (quantity). Previous dictionary form: 1H `pinch` **thumb-rub** (money-family rationale) — removed pending clip check (source field). | Current form encoded: both `flat` forward targets [−0.20,0.02,0.32]/[0.20,0.02,0.32] → [−0.04,0.02,0.34]/[0.04,0.02,0.34] → [−0.16,0.02,0.33]/[0.16,0.02,0.33]. Fingers static flat both hands; **no rub, no pinch, no finger movement** in current encoding. Both hands move together ✓ (not static base). | Furrowed brows (wh convention), mouth open — both held on all 3 keyframes ✓. | ✓ locally complete. | **UNVERIFIABLE — do not encode the rub yet.** Clip `CISLR\4QkxfvOC3go_1.mp4` zoom hands: 1H pinch with thumb–index rub vs 2H flat apart→together, and any repetition count. If pinch-rub is real, ready values are in §6.2/§7-B (rub as pinch-pulse approximation; true sliding rub needs C3 contact rig). If 2H quantity is real, current encoding stands (consider returning keyframe 3 to ±0.20 for a full reopen — cosmetic). |
| what time | WHAT shrug (static flat); TIME index **circles** over opposite wrist (wrist tracing). | Circle ✓: closed 8-point loop (centre [0.11,−0.07,0.31], 180 ms/pt, explicit close) over static left flat-up base [0.13,−0.08,0.31]. `point` curls static; tracing is wrist-driven ✓ appropriate. WHAT segment flat-up rise/settle ✓. | Furrowed brows (wh) per note — **dropped**: circle keyframes 4–11 have no brow/mouth/head ⇒ neutral (defaults 59–62) for ~1.44 s. Tilt 10 only on WHAT. | WHAT ✓; TIME ✗ (see §3.1). | **MISSING (brow/mouth hold) — encode now A5:** add `brow:"furrowed", mouth:"open"` to all 8 circle keyframes (values already used on circle keyframe 3). Form itself (WHAT-first English order, shrug vs pinch-shake) **UNVERIFIABLE** — clip `CISLR\KcJguZ4bFWU_1.mp4` (also settles WHAT component, cf. `what` row). |
| good morning | **Ring formation:** cup transit → `fRing` (thumb–index ring, 3 fingers extended+spread) hold → slight lower. No wiggle/rub/tap. | **Yes.** `cup` up [−0.10,−0.02,0.30] (250 ms transit) → `fRing` spread 0.85 forward [−0.24,0.24,0.24] held 450+600 ms → spread 0.7 lower [−0.20,0.12,0.34]. Curls morph cup→fRing over the rise leg (index curls 0.55→0.72+pinch boost, middle/ring/pinky open 0.55→0; spread 0.85→0.7 final = small splay-close). Left hand rest throughout ✓ per note/clip. | Broad smile in clip; brows/head neutral. ISH web frame shows a longer-held chest cupped phase (variant, §3.4) — current 250 ms transit + ISH note acknowledge it. | Smile all non-rest ✓; head/brow neutral ✓. | **OK** (frame-checked `TD\51. Good Morning\MVI_0042.MOV`, cross `MVI_0043.MOV`). Avatar-side residue: fRing ring *closure* screenshot P4 (§8) — a rig-visual check, not a clip question. |
| good afternoon | Same ring formation, via HIGH point above head first (midday height contrast with morning). | **Yes.** `cup` transit → `fRing` spread 0.85 high [−0.25,0.33,0.26] → settle [−0.24,0.24,0.24] held 350+600 ms → spread 0.7 lower. Curl morph cup→fRing ✓; final spread 0.85→0.7 ✓. Left rest ✓. | Mouth open at high point, smile during hold (note/clip). | Open on high keyframe, smile on settle/hold/lower ✓ exactly as noted. | **OK** (frame-checked `TD\52. Good afternoon\MVI_0046.MOV`, cross `MVI_0047.MOV`). Same P4 ring-closure screenshot residue as morning. |
| you | None: `point` thrust forward. No tap/wiggle/curl implied. | **Yes.** `point` palm `down` (index → viewer) [−0.02,0.06,0.40]→[−0.02,0.06,0.42] (2 cm thrust; reach-safe). Curls static point table. | Neutral gaze (note/research #26). Rig gaze is static/forward (§2) — head already faces viewer, so gaze-to-addressee is satisfied by facing. | Neutral ✓ (only possible encoding). | **OK.** Low-priority general form check `CISLR\QE4UkDB3MyE.mp4` (exact orientation) — no finger/gesture question open. |
| i | **Tap-tap**: index taps chest twice (note: `repeat:2` = tap-tap). Thumb-to-chest is parenthetical in note but handshape is `point`. | **Yes (wrist tap).** `point` palm `inward` + `fingerDirection:[0,0,-1]` both keyframes; press keyframe [−0.06,−0.02,0.29] `repeat:2` ⇒ legs press→hover(z0.32)→press = 2 taps toward chest, index tip z≈0.12 at chest front. Curls static (point thumb curl 0.75 — thumb is *held curled*, not thumb-to-chest; see verdict). | Neutral. | ✓. | **OK** for tap. Note/research ambiguity: research #27 alternative is thumb-to-chest (`thumbsUp` thumb poking self). Current index-point matches note's main text. **B** only via the `me` pair check below. |
| me | As `i`: point/tap. Note flags possible thumb-to-chest distinction. | Encoded **identically to `i`** except wrist y −0.06 vs −0.02 (4 cm lower): same `point`, same `[0,0,-1]`, same `repeat:2` tap-tap. Finger movement therefore identical; the pair is a near-minimal pair distinguished by 4 cm of wrist height. | Neutral. | ✓. | **UNVERIFIABLE (distinctness).** Clips `CISLR\P-k3HOBisv8_1.mp4` (`i`) vs `CISLR\1f6OchgCQrE.mp4` (`me`) side-by-side zoom: index-point vs thumb-to-chest, and tap count. If `me` is thumb-to-chest, ready encoding: `thumbsUp` palm `down` + `fingerDirection:[0,0,-1]` target [−0.06,−0.06,0.32] (thumb along −Z pokes chest) — gated on that zoom (§7-B). Do not differentiate by invention now. |
| here | Present then **tap down** (wrist). Fingers static flat. Research #18 tap/press down. | **Yes.** `flat` down [0,−0.12,0.36]→press [0,−0.19,0.36] `repeat:2` = press–lift–press (2 taps). Palm-down fingers forward; the *wrist* press-down is the tap (fingertips skim the presented spot in projection) — appropriate for a flat-hand press. Curls static. | Slight head pitch (presenting). | Pitch 6 on both keyframes ✓. | **OK.** General form clip `CISLR\u3CQB1epJcM_1.mp4` (tap count 1 vs 2 is the only finger-adjacent question; current tap-tap is the natural reading of the note). |
| need | Note: **pull down/back twice** with `two` (index+middle). No finger curl/claw implied in note. Research #25 instead: `flat`/`cup` held at chest pulled to chest (uncertain) — current `two`-down form **contradicts** the research proposal handshape. | Pull ✓ as authored: [−0.10,0.02,0.32]→[−0.10,−0.09,0.26] palm `down` `two`, `repeat:2` = pull–return–pull (2 pulls). Curls static two (0.85/0/0/1/1, spread 0.38). No finger-level clawing — none implied by current note. | Brow furrow (urgency/wanting). | Furrowed both keyframes ✓. | **UNVERIFIABLE (form + pair contrast).** Needs paired zoom: `CISLR\Z1rwaj311WE_1.mp4` (`need`) vs `CISLR\Fjx9s0fJjEA_1.mp4` (`want`) — handshape (two vs cup/flat), pull direction (down vs to-chest), any finger curl during pull. Research-aligned alternative (`cup` palm `back` [−0.08,0.02,0.32]→[−0.08,−0.02,0.22]) would collide with current `want` — choose only from the clips (§7-B). Finger-wise: whichever form wins, check for a curl progression during the pull and apply A1-style values then. |
| want | **Grasping / fingers curling**: cup hand pulls to chest "wanting to take/have" (note). Research #24 cup grasp toward self. | **No — wrist pull only.** Targets [−0.06,0,0.34]→[−0.06,−0.02,0.20] palm `up` `cup`→`cup`: **curls identical on both keyframes** (cup table 0.3/0.55/0.55/0.6/0.65). The hand translates 14 cm toward the chest but the fingers never close into the grasp the note describes. Single pull (no repeat) matches singular note wording. | "Neutral to slight furrow" — encoded neutral on both keyframes (furrow absent). | ✗ furrow missing (minor). | **MISSING — encode now A1:** keyframe 1 (far/open) add `fingers:{thumb:0.3,index:0.35,middle:0.35,ring:0.4,pinky:0.45}`; keyframe 2 (near/grasp) add `fingers:{thumb:0.6,index:0.85,middle:0.85,ring:0.9,pinky:0.95}` (keep `cup`, palm `up`, targets unchanged) + `brow:"furrowed"` on keyframe 2. Curls lerp over the 340 ms pull leg (424) = grasp closure synced to pull-in. Form vs clip still B-general (`CISLR\Fjx9s0fJjEA_1.mp4`, paired with `need` above). |
| help | No finger articulation implied: both flat stacked, **both lift together**. Research #8: R under L wrist, both lift. | **Yes (both-lift).** R `flat` down [0.05,−0.01,0.30] on L `flat` up [0.05,−0.04,0.30] (Δy 0.03) → both +0.10 y to [0.05,0.09,0.32]/[0.05,0.06,0.32], Δy preserved. Curls static flat both hands; no scooping-under finger curl (none implied). | Neutral + slight lean-in. | Lean 4 on lift keyframe ✓ (lerps in over lift, out to rest). | **OK** for finger/gesture (both-move role encoded, lean encoded). **UNVERIFIABLE arrangement:** R-on-L-palm (current/audit restack) vs R-under-L-wrist (research #8) — clip `CISLR\E91cfQBn8_4_1.mp4` zoom the stack contact (which palm is up, are fingers curled under the wrist in support?). |
| water | **Tilt as if drinking**: cup rises to mouth and tilts (note + research #9). No finger flex implied beyond cup shape. | **Partially — rise ✓, tilt ✗.** `cup` palm `up` [−0.05,0.06,0.28] → [−0.05,0.11,0.20] (mouth) → [−0.05,0.09,0.22]: the "tilt" is a 2 cm dip/retreat; **palm stays `up` and fingerDir stays forward on all keyframes — the cup never rotates.** Curls static cup. | Mouth neutral. | ✓. | **MISSING (tilt rotation) — encode now A8:** keep targets/cup; keyframe 3 change to palm `[0,0.7,-0.7]` + `fingerDirection:[0,0.7,0.7]` (perpendicular ✓; fingers tip up-forward, palm rolls up→up-back = cup tipping toward mouth). Keyframes 1–2 unchanged. Underlying form (cup-drink vs previous three-at-chin) was already chosen per research #9; confirm tilt direction/amplitude on `CISLR\5FSC6Og1RBQ_2.mp4` zoom (B-confirm, low risk). |
| food | **Pinch to mouth twice** (note); research #10 fingertips-to-mouth repeat. Open-close pinch (gather→pinch at mouth) is *not* stated in note/research. "May mime chewing" hedged. | **Wrist repeat ✓, pinch static.** `pinch` palm `inward`+`fingerDirection:[0,0,-1]` mouth [−0.04,0.10,0.22] → retreat [−0.06,0,0.33] → mouth again (explicit 2×). Pinch curls/pinch=1.0 identical on all keyframes (no open-close). **Retreat keyframe lacks `fingerDirection`** ⇒ fingers-up fallback rolls the hand each cycle (§3.6). | Neutral; mouth may mime chewing (hedged). | Neutral throughout — chewing absent (hedged, see below). | **MISSING (retreat fingerDirection) — encode now A9:** add `fingerDirection:[0,0,-1]` to retreat keyframe 2 (palm `inward` stays ⊥). **UNVERIFIABLE (pinch open-close + chewing):** clip `CISLR\IVY4EYIVHMI.mp4` zoom fingers/mouth — if fingers open on retreat and pinch shut at mouth, ready values §7-B (`pinch:0.55, thumbOut:-0.1, fingers:{thumb:0.35,index:0.5,middle:0.6,ring:0.7,pinky:0.7}` on retreat ↔ table `pinch` at mouth); if mouth chews, alternate `mouth:"open"↔"pursed"` on mouth/retreat keyframes. |
| eat | **Scooping**: "cup/pinch scooping … repeated scooping hand-to-mouth" (note); research #10 same entry as food (pinch repeat). Scoop inherently implies open→close curl. | **No — scoop is wrist loop only.** Loop ×2 explicit: `cup` up [−0.06,−0.02,0.34] → `cup` inward+`[0,0,-1]` mouth [−0.04,0.10,0.22] → back → mouth. **Handshape is `cup` on all 4 keyframes** (note says "cup/pinch" — pinch never appears), palm roll up→inward ✓ encoded, but **curls identical** (cup table) at scoop start and at mouth: fingers never gather/scoop-close. | Mouth open slightly (research #10). | `mouth:"open"` all 4 keyframes ✓. | **MISSING — encode now A3:** scoop-start keyframes (1,3) add `fingers:{thumb:0.2,index:0.3,middle:0.3,ring:0.35,pinky:0.4}` (open gathering); mouth keyframes (2,4) add `fingers:{thumb:0.4,index:0.7,middle:0.7,ring:0.75,pinky:0.8}, pinch:0.85` (certified pinch-close at mouth; pinch lerps 0→0.85 over each scoop leg, 429–431). Targets/palms/`[0,0,-1]` unchanged. Noun(`food`)/verb(`eat`) split itself is **UNVERIFIABLE** (FDMSE single entry) — clip `CISLR\Cgs1MibMXJ0.mp4` vs food clip above; the curl fix applies to whichever scoop form the clip confirms. |
| hungry | Downward **slide** throat→chest (wrist translation; fingers static flat). No tap/curl implied. | **Yes.** `flat` palm `back` [−0.04,0.14,0.18]→[−0.04,−0.06,0.20] 420 ms slide. Curls static flat. Slide rendered as wrist path with palm against body ✓. | Mouth slightly open; "neutral-longing". | Mouth `open` both keyframes ✓. Longing beyond mouth-open has no rig enum (§3.8). | **OK** (finger/gesture). General form still needs-review — clip `CISLR\dguva7pmiNk_1.mp4` if ever upgraded (zoom: flat slide vs any finger press/drag — no finger movement implied by current note/research #11). |
| please | **Rub small closed circles on chest** (note). Is the "rub" wrist-dragging fingertips in a circle, or thumb/fingertips rubbing? Note/research #12 describe chest circle, not thumb rub. | **Yes at wrist level.** Closed 8-point loop centre [0,−0.05,0.20] rx0.055/ry0.05, 180 ms/pt, palm `back` (flat plane on chest, no edge-on blade), explicit close, no repeat misuse. `flat` curls static — fingertips trace the circle because the wrist does. No thumb/finger rub pulse — none described in note/research. | Slight head bow + gentle smile (polite). | Pitch 5 + smile on arrival and **all 8 loop keyframes** ✓. | **OK** (wrist-rub circle encoded, gesture held). **UNVERIFIABLE detail:** clip `CISLR\iGDJKo1-w5k.mp4` zoom chest contact — circular drag (current) vs back-and-forth rub vs thumb rubbing fingertips. Only if the zoom shows a fingertip/thumb rub, apply the §6.2 pinch-pulse approximation over the circle (true sliding rub = C3). |
| wait | **Finger/hand wiggle** ("small finger/hand wiggle meaning hold on", note). Research #13: both palm-down hands, "fingers wiggle (rig approx.: small alternating repeat moves)". | **Partially.** Both `openSpread` forward: keyframe 1 spread 0.8 at ±[0.20,0.10,0.33] → keyframe 2 spread 0.3 at ±[0.15,0.10,0.35] `repeat:2` ⇒ spread+wrist oscillate wide→narrow→wide→narrow (legs 1169–1173). That *is* the research-suggested rig approximation (spread is genuine finger splay movement, lerped 429). **Missing:** per-finger curl flutter and any index→pinky sequencing; both hands perfectly synchronous. Palms `forward` (deviation from research palm-down, documented audit alternative — forward keeps spread visible from the front). | Patient neutral, mouth pursed. | Pursed both wiggle keyframes ✓. | **MISSING (per-finger component) — enhance now A4** (keeps current form identity): add curl pulse synced to the existing spread pulse — keyframe 1 `fingers:{thumb:0.05,index:0,middle:0,ring:0,pinky:0}` (fully open, spread 0.8 as now); keyframe 2 `fingers:{thumb:0.05,index:0.45,middle:0.45,ring:0.45,pinky:0.45}` (spread 0.3 as now, `repeat:2` kept). Repeat legs then flex fingers open↔half-closed with each wiggle. True left-to-right *sequence* needs the explicit 4-keyframe chain in §6.1 — expressible, no rig change, but A4 pulse is the low-risk encode-now step; sequence only if a front-camera screenshot shows the pulse reads as static. Clip `CISLR\5WjkSj17yjE_1.mp4` remains the general form check (wiggle = fingers vs hands vs both). |
| repeat | Right hand **circles** over left fist base (wrist tracing); single loop (note: loop count unverified). Research #14: circular, repeat ×2 (for AGAIN); REPEAT as distinct sign is X. | Circle ✓ closed 8-pt loop centre [0.07,−0.03,0.32] over static left `fist` up [0.09,−0.07,0.29]. Right `flat` curls static (tracing is wrist-driven ✓). No finger tap/curl implied. | "Neutral, slight head tilt" — tilt 5 on keyframe 1 only, **absent on loop keyframes 2–9** (fades in 180 ms, §3.2). Left base static (see §3 inventory caveat). | Tilt ✗ held; base role unverified vs research (no base in #14). | **MISSING (tilt hold) — encode now A6:** add `head:{tilt:5}` to loop keyframes 2–9 (or delete tilt from note — holding is preferred, it matches the note). **UNVERIFIABLE (loop count ×1 vs ×2, base-hand existence, repeat-vs-again distinction):** clips `CISLR\HNF-z7j8p0A.mp4` + `CISLR\aO1B2sAfigI.mp4` paired zoom. If ×2 loops confirmed, duplicate the 8 points verbatim (do not use `repeat` on the closing point). |
| again | Index **circles** over left flat base; "once more". Research #14 point/flat circular repeat ×2. | Circle ✓ same closed 8-pt loop targets as `repeat`, right `point` palm `down`, left `flat` up [0.10,−0.08,0.30] static. Curls static point. Tracing wrist-driven ✓. | Neutral (note). | ✓ neutral throughout. | **OK** finger/gesture-wise (same B caveats as `repeat`: loop count, base existence, distinctness from `repeat` — only handshape differs: point/flat-base vs flat/fist-base, same loop geometry). Clips `CISLR\aO1B2sAfigI.mp4` + `CISLR\HNF-z7j8p0A.mp4`. |
| go | `two` as walking legs departing forward+down (note metaphor); movement is a step **away**. Research #16: move forward away (+Z). No finger alternation stated in research. | Step ✓: [−0.08,−0.08,0.30]→[−0.08,−0.14,0.42] palm `down` `two` (reach-safe). **Fingers static** (two table, spread 0.38) — no alternating index/middle gait. | "Slight torso yaw in direction of travel" — **torso yaw 0 on all keyframes** (default). | ✗ yaw missing (§3.3). | **MISSING (torso yaw) — encode now A7:** add `torso:{yaw:-6}` to keyframe 2 (matches note literally; cosmetic). **UNVERIFIABLE (finger gait):** clip `CISLR\PQoocuBF2f8_1.mp4` zoom index/middle during the step — if fingers alternate as walking legs, ready gait values §7-B (alternate `fingers:{index:0,middle:0.55}` ↔ `{index:0.55,middle:0}` with ±0.02 y wrist bob synced to forward travel). Do not invent gait from the metaphor alone. |
| come | **Beckoning: fingers curling** (note) + repeated pull-in toward signer. Research #17 cup/hook beckoning toward signer. | **Pull ✓, curl ✗.** [−0.04,0.02,0.44]→[−0.04,0,0.24] palm `up` `cup`, `repeat:2` on pull keyframe = 2 full beckon pulls (far→near→far→near). **Curls identical cup-table on both keyframes** — fingers never curl per beckon cycle. | "Neutral-inviting, slight lean back then in." | Lean −3 far / +2 pull ✓ (and repeat oscillates lean with pulls ✓). No smile — "inviting" is not encoded; neutral is defensible, do not invent smile. | **MISSING (finger curl) — encode now A2:** keyframe 1 (far/open hand) add `fingers:{thumb:0.3,index:0.3,middle:0.3,ring:0.35,pinky:0.4}`; keyframe 2 (near/closed beckon) add `fingers:{thumb:0.55,index:0.85,middle:0.85,ring:0.9,pinky:0.95}`. With `repeat:2` kept, curls open↔close synced to each pull (legs 1169–1173, lerp 424) = true finger beckon. Targets/palms/lean unchanged. |
| where | Index **sweeps side-to-side** (searching). Fingers static point. Research #15: point side-to-side **or** palm-up shrug present. | **Yes.** x −0.14→+0.14→−0.14 (340/320/320 ms) palm `down` `point`, reach-safe symmetric. Curls static point ✓ appropriate (sweep is wrist-driven). | Furrowed brows, **head turns with sweep (yaw −15/+15)**, mouth open. Sentence-final IPSL placement is phrase-level (now correct in `PHRASE_SEQUENCES`). | Yaw synced per endpoint ✓; furrow/open all keyframes ✓. | **OK.** Alternative palm-up-shrug form (research #15 second option) is a form choice, not a forgotten movement — clip `CISLR\8wgrPnyzpMw.mp4` zoom only if the point-sweep is ever challenged. |
| what | **Contested.** Current: flat palm-up shrug lift (research #34 proposal). Previous form: `pinch` **shake** — removed pending clip check (source). Shrug itself is wrist lift; no finger movement in either description beyond shake-vs-static. | Current shrug ✓: `flat` up [−0.06,0.06,0.34]→rise [−0.06,0.11,0.34]→settle (x/y oscillation 5 cm, no x shake). Fingers static flat. **No shake** (x never changes) — deliberately removed, now unverified either way. 1H only. | Furrowed brows, head tilt, mouth `o`. Web §2/§4: STS-IN *how* is **bilateral** palms-up shrug + mouth-o — raises 1H-vs-2H question for the shrug family. | Furrow/tilt10/`o` on all 3 keyframes ✓. Second hand / shoulder raise absent (shoulder raise not expressible, §2). | **UNVERIFIABLE — gated.** Clip `CISLR\4accXsYqRnA.mp4` zoom: (a) pinch-shake vs flat shrug; (b) 1H vs 2H shrug; (c) repetition count. Ready values if pinch-shake wins: §6.2-style `pinch` with x oscillation ±0.08 at 200 ms legs + pinch pulse. If 2H shoulder shrug wins, shoulder component is **C2** (rig feature) — hand targets alone cannot encode it. Do not reintroduce shake from the old form. |
| who | Point rises then presents forward. No finger movement beyond point shape. Research #35 point/flatThumbsUp present (low confidence). | **Yes** (current simplified form): `point` down [−0.04,0.10,0.30]→[0,0.10,0.40] forward present. Curls static. Old invented chin-circle already removed. | Furrowed brows, mouth open (wh). | ✓ both keyframes. No head tilt (none noted). | **OK** finger/gesture-wise. General form low-confidence per research — clip `CISLR\O8jMsqDMiRE.mp4` zoom (rise/present geometry) only as part of general verification; no open finger question. |
| when | Index traces **closed clockwise circle** (clock cycle). Wrist tracing, fingers static point. | **Yes.** Closed 8-pt loop centre [−0.04,0.055,0.35] top→viewer-right→bottom→viewer-left = clockwise from viewer ✓, explicit close, 180 ms/pt. | Furrowed brows, mouth open (question) — held on **all 9 loop keyframes** ✓ (contrast `what time`). | ✓ complete. | **OK.** Form research-X (#36) in general — clip `CISLR\mPZ37Qlg4B8.mp4` for general verification; finger/gesture execution is correct as authored. |
| why | Temple touch then out/down (note). Research #37: `point` **tap forehead ×2**. Current note drops the ×2 and changes handshape point→`two` on exit. | **Partial.** Temple: `point` palm `inward`+`fingerDirection:[0,0,-1]` [−0.13,0.24,0.22] — fingertip now aims at temple ✓. Then `two` down-forward [−0.08,0.08,0.36]: middle finger *opens* (point middle curl 0.95→two 0) during exit leg — a real finger movement, encoded via handshape switch ✓. **Missing: tap×2** — single arrival, no retreat–return; no finger-flex tap. | Furrowed (puzzled), head tilt 8, mouth open. | ✓ all on both keyframes. | **MISSING (second tap) — encode per research proposal A10:** insert between keyframes 1–2: retreat `K(180, H([-0.13,0.24,0.27],"inward","point",{fingerDirection:[0,0,-1]}), {brow:"furrowed",mouth:"open",head:{tilt:8}})` (wrist +0.05 z = fingertip lifts off temple) then repeat temple keyframe verbatim (180 ms), then existing exit keyframe. **B-confirm** on `CISLR\7bqtiz4KRnE.mp4` zoom tap count/contact (research #37 itself flags Auslan-transfer risk for why-furrow — tap count is the finger question to settle there). |
| not | Brush-away is wrist movement; fingers static flat. Gesture core per research #20 is **headshake** (manual form X/unverified). | Brush ✓ as authored: centre [−0.05,0.06,0.34]→side [−0.28,0.06,0.36] palm `down` `flat`, then hand holds at side. Curls static. | Headshake yaw oscillation, furrowed brows, pursed mouth. | **Yes:** yaw −12 (arrive) → +12 → −12 → +12 across brush+hold keyframes ✓, furrow/pursed throughout ✓. Headshake continues while hand holds side — readable negation. | **OK** for gesture (headshake encoded, strengthened per audit §5H). **UNVERIFIABLE manual form:** clip `CISLR\BEEOC2ZXhsg.mp4` — brush-away hand vs headshake-only vs other manual negation. No finger question open beyond confirming flat-static. |
| no | **Shake** hand side-to-side (no-no). Fingers static `two` (V up, shaking wrist). Research #7 two+forward shake+headshake ✓ current form adopted. | **Yes.** `two` palm `forward` x −0.10→+0.08→−0.10 (320/260/260 ms) = one full shake cycle; spread 0.38 table static ✓ appropriate (shake is wrist). | Headshake yaw −12/+12/−12 synced per keyframe, furrowed, pursed. | ✓ all synced/held. | **OK.** Count check only: clip `CISLR\CXEDTo1PXCg.mp4` shake repetitions (if clip shows 2 cycles, duplicate keyframes 2–3 with same values 260 ms — trivial, B-count). |
| yes | **Nod**: hand nods down-up like head nodding (note); thumbsUp static. Research #6: nod down-up **×2**, fist+thumb, palm down (current palm forward is the rig-sensible deviation — palm-down would aim thumb at viewer). | **Nod ✓ (1 cycle).** Hand y 0.07→−0.02→0.07 [−0.08,·,0.32→0.34], head pitch −3→7→−3 synced, `thumbsUp` curls static (thumb held up — no thumb wiggle implied ✓). Note wording "down-up-down" overstates: keyframes end back at high (one down-up cycle). | Head pitch nod synced + smile. | ✓ pitch sync + smile all keyframes. | **OK (1 nod cycle encoded)** + minor **MISSING (2nd cycle per research #6) — A11:** append `K(260, H([-0.08,-0.02,0.34],"forward","thumbsUp"), {mouth:"smile",head:{pitch:7}})` then `K(260, H([-0.08,0.07,0.32],"forward","thumbsUp"), {mouth:"smile",head:{pitch:-3}})` before REST. **B-confirm** count + fist-vs-thumbsUp palm on `CISLR\LAT-u9Ww5ZU.mp4` zoom (variant-prone sign, research flag). |
| understand | **Tap temple then flick forward/up** (note). Research #19 tap forehead; head location is the **one sourced location** ([S4] think/know/understand share head place). | **Partial.** Temple: `point`+`[0,0,-1]` [−0.13,0.26,0.22] fingertip at temple ✓ (single arrival — "taps" plural in note not matched by a retreat–return cycle; no `repeat`). Flick: wrist moves to [−0.10,0.32,0.34] palm `down` over **380 ms** — a slow hand translation, index-forward; **no index-finger flick pulse** (curls static point both keyframes). | Furrowed at tap (concentration) → neutral at flick (note). | ✓ exactly as noted (intentional change, §3.7). | **MISSING (tap-tap cycle + flick speed) — gated B with ready values:** insert retreat `K(180, H([-0.13,0.26,0.27],"inward","point",{fingerDirection:[0,0,-1]}), {brow:"furrowed"})` + temple repeat 180 ms between keyframes 1–2; shorten flick leg 380→240 ms. Optional index pulse on flick keyframe: `fingers:{index:0.35}` relaxing — only if clip shows finger (not hand) flick. Settle count/flick type on `CISLR\-rahbCV2Pp4.mp4` zoom (filename begins with a hyphen). Location must not move — it is research-sourced. |
| home | Fingertips touch chin then rise to **roof with fingertips meeting, hold** (note/research #28). Finger movement = hands rise together; fingers themselves static flat. | **Yes.** Chin: both `flat` palm `back` ±[0.07,0.14,0.16]. Roof: vector palms [±0.8,−0.6,0] + `fingerDirection:[±0.6,0.8,0]` (⊥ ✓) at ±[0.107,0.218,0.27] ⇒ middle tips meet ≈[0,0.36,0.27] peak; held 420+550 ms identical pose ✓. Curls static flat — correct, meeting is wrist geometry, not finger flex. (Chin keyframe fingers-up default is the audit-approved palm-back touch; no fingerDirection at chin — cosmetic only.) | Neutral/warm smile. | Smile on roof/hold keyframes, neutral at chin ✓ reasonable reading. | **OK** (roof hold encoded — the earlier blocking roof problem is fixed in current data). General form (chin-touch start is dictionary-added, not in research #28) — clip `CISLR\3SRihi99gjc_1.mp4` zoom if challenged: chin start? roof hold duration? No finger-flex question open. |
| time | Index **circles** over opposite wrist (watch/pulse). Wrist tracing, static point. Research #33 small circle/tap wrist. | **Yes.** Closed 8-pt loop centre [0.11,−0.07,0.31] 180 ms/pt over static left flat-up base [0.13,−0.08,0.31]; explicit close (previous 99.6% reach loop fixed). Curls static point ✓. | Neutral. | ✓ neutral throughout. | **OK.** (If clip shows *tap* instead of *circle* — research #33 allows either — that is a B-general form check on `CISLR\4K-4FU5l7cY_1.mp4`; finger execution of the current circle is correct.) |
| good | **Thumb gesture**: flat hand + thumb extended, **press down** (note). No dynamic thumb movement described. | **Yes as authored.** `flatThumbsUp` (fingers 0.03–0.05, thumb 0, thumbOut 0.1, spread 0.08) palm `forward` [−0.08,0.03,0.30]→press [−0.08,−0.04,0.32]. Thumb static extended ✓ (press is wrist). | Smile + slight nod. | Smile both ✓; pitch 4 on press keyframe ✓. | **OK vs own note; UNVERIFIABLE vs `fine`/`alright` distinctness** (see triplet row below). Clip `CISLR\DG2hfDpWdMQ_1.mp4` zoom thumb/fingers + trajectory. |
| alright | **Thumb gesture**: `thumbsUp` fist-thumb, small forward/down thrust (note). Research #23 thumbsUp/flatThumbsUp forward push/nod ✓. | **Yes as authored.** `thumbsUp` (fingers curled 1.0, thumb 0) [−0.08,0.03,0.31]→[−0.08,0,0.38] thrust. Thumb static ✓. | Smile + nod. | Smile both ✓; pitch 5 on thrust keyframe ✓. | **OK vs note/research; UNVERIFIABLE distinctness** — triplet below. Clip `TD\50. Alright\MVI_9989.MOV` (source's `videos/alright.mp4`, uid MVI_9989). |
| fine | **Thumb gesture**: flat + thumb extended, gentle **forward presentation** (note). | **Yes as authored.** `flatThumbsUp` [−0.08,0.04,0.30]→[−0.08,0.02,0.38]. Thumb static ✓. | Smile + slight nod. | Smile both ✓; pitch 4 final ✓. | **OK vs note; UNVERIFIABLE distinctness (triplet confusability).** `good` vs `fine` use the **identical handshape** (`flatThumbsUp`, same curls/spread/thumbOut) and identical smile+nod-step, distinguished *only* by trajectory: good = down 7 cm/forward 2 cm, fine = down 2 cm/forward 8 cm, from near-identical starts (y0.03/0.04, z0.30). `alright` differs by curled fingers (`thumbsUp`) + forward thrust — and shares its handshape exactly with `yes`. In sequence or at speed, good/fine will blur. Resolution is **B**: paired zooms `CISLR\DG2hfDpWdMQ_1.mp4` (good) / `CISLR\23kjqyecBwE.mp4` (fine) / `TD\50. Alright\MVI_9989.MOV` (alright) / `CISLR\LAT-u9Ww5ZU.mp4` (yes) — thumb extension, finger curl, trajectory direction, repetitions. Do **not** invent a distinguishing thumb wiggle/tap without that zoom; current trajectories already encode the notes' own down-vs-forward distinction. |

---

## 6. Special-attention deep dives (exact values)

### 6.1 `wait` — wiggle sequencing recipe (existing engine, no rig change)

Current: both hands `openSpread` palm `forward`, keyframe 1 targets R[−0.20,0.10,0.33]
L[0.20,0.10,0.33] spread 0.8; keyframe 2 R[−0.15,0.10,0.35] L[0.15,0.10,0.35] spread 0.3
`repeat:2`, mouth `pursed`. This is a synchronous splay pulse + wrist pulse — the
research #13 rig approximation, honestly partial.

Encode-now pulse (A4, minimal change — add only `fingers:`):

- Keyframe 1 (each hand): `fingers:{thumb:0.05,index:0,middle:0,ring:0,pinky:0}` (spread 0.8 unchanged).
- Keyframe 2 (each hand): `fingers:{thumb:0.05,index:0.45,middle:0.45,ring:0.45,pinky:0.45}` (spread 0.3, `repeat:2` unchanged).

Curls lerp with spread (424/429) ⇒ fingers visibly flex toward the viewer (palm-forward
curl direction) in time with the splay pulse. 

Optional true sequence (only if screenshot shows pulse still reads static): replace the
`repeat:2` keyframe pair with an explicit chain at fixed targets (±[0.18,0.10,0.34],
spread 0.6, 160 ms legs):

1. `fingers:{thumb:0.05,index:0.5,middle:0.5,ring:0,pinky:0}` (index+middle flex)
2. `fingers:{thumb:0.05,index:0,middle:0,ring:0.5,pinky:0.5}` (ring+pinky flex)
3. back to all-open (spread 0.8, all curls 0) — chain 1–3 twice for a flutter.

Note `spread` cannot sequence per finger (single global scalar → proportional rotZ,
678/695); curl groups are the sequencing channel. Opposite-phase hands (left flexes while
right opens) are also expressible by changing one hand per keyframe — do not use `repeat`
for that (whole-pose sync, 1169–1173).

### 6.2 `how much` pinch-rub and `what` pinch-shake — ready values, gated on clips

Previous forms were removed pending clip checks (source fields); the audit must not
reintroduce them as fact. If the zooms (§7-B) show:

- **`how much` = 1H pinch rub:** R `pinch` palm `up` at [−0.08,0.04,0.32]; alternate
  explicit 180 ms keyframes: A `fingers:{thumb:0.5,index:0.7,middle:0.95,ring:1,pinky:1}`
  (table pinch) ↔ B `fingers:{thumb:0.35,index:0.85,middle:0.95,ring:1,pinky:1}, pinch:0.85`
  with ±0.01 wrist jitter, `repeat:2` on B for a double pulse. This reads as pinch
  pulsing/rubbing at conversational distance; a true sliding thumb-rub needs C3.
  Brow `furrowed` + mouth `open` must be carried on every keyframe.
- **`what` = pinch shake:** R `pinch` palm `forward`, x oscillation
  [−0.14,0.08,0.34]↔[0.02,0.08,0.34] at 200 ms legs (2 cycles), pinch pulse as above
  optional; keep furrowed/`o`/tilt 10 if clip shows the shrug face with the shake.

### 6.3 Grasp/beckon/scoop curl progressions (`want`/`come`/`eat`) — why these are A not B

Each entry's *own note* names the finger action ("fingers curling" ×2, "cup/pinch
scooping") and research #24/#17/#10 propose the grasp forms; only the curl *change*
is missing. Values (all keep existing targets/palms; curls clamp 0–1 per 341):

- `want`: open `cup`→`fingers:{0.3,0.35,0.35,0.4,0.45}` (thumb/index/middle/ring/pinky)
  at far keyframe; grasp `fingers:{0.6,0.85,0.85,0.9,0.95}` at near keyframe.
- `come`: far (beckon-start) `fingers:{0.3,0.3,0.3,0.35,0.4}`; near (beckon-closed)
  `fingers:{0.55,0.85,0.85,0.9,0.95}` — `repeat:2` replays open↔closed per pull.
- `eat`: scoop-start `fingers:{0.2,0.3,0.3,0.35,0.4}` pinch 0; mouth
  `fingers:{0.4,0.7,0.7,0.75,0.8}, pinch:0.85`. (`food` pinch open-close values stay
  gated in §5/`food` row because neither note nor research states gather-and-pinch
  for the noun — the asymmetry is deliberate.)

### 6.4 `water` tilt pair and `what is your name` tap pair — perpendicularity check

- `water` tilt: palm `[0,0.7,-0.7]` · fingerDir `[0,0.7,0.7]` → dot 0.49−0.49=0 ✓
  (358 will not silently rotate it). Fingers consequently point up-forward while the
  palm rolls from skyward toward up-back — cup tipping at the mouth.
- NAME tap: palm `forward` (0,0,1) · `fingerDirection:[0,-1,0]` → dot 0 ✓. Extended
  `two` tip ≈ wrist + 0.179·dir (middle, audit §5B): hover [0.09,0.17,0.28] tip y≈−0.01;
  press [0.09,0.13,0.28] tip y≈−0.05, base plane at y−0.03 (left wrist) — contact in
  projection and near-contact in depth from front-left. Keep base keyframes, brow, mouth.

---

## 7. Ranked fix list

### A — Encode now (existing evidence in notes/research/web docs; existing engine)

| # | Sign | Fix (exact values; keep all unlisted fields) |
|---|---|---|
| A1 | want | KF1 add `fingers:{thumb:0.3,index:0.35,middle:0.35,ring:0.4,pinky:0.45}`; KF2 add `fingers:{thumb:0.6,index:0.85,middle:0.85,ring:0.9,pinky:0.95}` + `brow:"furrowed"`. Grasp closes during pull leg. |
| A2 | come | KF1 add `fingers:{thumb:0.3,index:0.3,middle:0.3,ring:0.35,pinky:0.4}`; KF2 add `fingers:{thumb:0.55,index:0.85,middle:0.85,ring:0.9,pinky:0.95}`. Keep `repeat:2` — curl pulse auto-syncs per beckon. |
| A3 | eat | Scoop KFs (1,3) add `fingers:{thumb:0.2,index:0.3,middle:0.3,ring:0.35,pinky:0.4}`; mouth KFs (2,4) add `fingers:{thumb:0.4,index:0.7,middle:0.7,ring:0.75,pinky:0.8}, pinch:0.85`. Scoop becomes gather→pinch-at-mouth. |
| A4 | wait | KF1 each hand add `fingers:{thumb:0.05,index:0,middle:0,ring:0,pinky:0}`; KF2 each hand add `fingers:{thumb:0.05,index:0.45,middle:0.45,ring:0.45,pinky:0.45}`. Keep spread 0.8↔0.3 + `repeat:2`. (Optional sequence chain §6.1 only if screenshot fails.) |
| A5 | what time | Add `brow:"furrowed", mouth:"open"` to circle keyframes 4–11 (all 8). WHAT-segment tilt/mouth-o unchanged. Stops the 180 ms face fade. |
| A6 | repeat | Add `head:{tilt:5}` to loop keyframes 2–9. (Or delete tilt from note — holding preferred.) |
| A7 | go | KF2 add `torso:{yaw:-6}` (note literally promises slight torso yaw). Cosmetic; alternatively amend note — pick one so note and data agree. |
| A8 | water | KF3 (`[-0.05,0.09,0.22]`) change palm to `[0,0.7,-0.7]` + add `fingerDirection:[0,0.7,0.7]`. True drinking tilt rotation. |
| A9 | food | KF2 (retreat `[−0.06,0,0.33]`) add `fingerDirection:[0,0,-1]` (match mouth KFs). Removes per-cycle hand roll. |
| A10 | why | Insert retreat+temple-repeat (values in §5 `why` row) to encode research #37 tap×2. Low-risk (adds one 180 ms cycle inside an unverified form); B-confirm count on clip in parallel. |
| A11 | yes | Append second nod cycle (values in §5 `yes` row) per research #6 nod×2. B-confirm count in parallel. |
| A12 | what is your name | NAME-segment tap-direction redesign (values §6.4) *if the segment is kept* — internal-consistency fix; existence of the tap form remains B1 below. |

Screenshot-sanity after A1–A12 (no server needed beyond normal dev): front view of
`want` grasp closure, `come` beckon curl pulse (slow mode multiplies all `ms` ×1.8,
`app.js` 71–76 — pulses remain synced because repeat legs scale together), `wait`
flutter visibility, `water` tilt silhouette.

### B — Needs clip zoom-check first (exact file + what to zoom)

All CISLR paths are `D:\signbridge_project\CISLR_dataset\cislr_h264\CISLR_v1.5-a_videos\<file>`
(verified present). Zoom = full-res frames through the movement (not contact-sheet
thumbnails — the `how are you`/`good morning` fRing corrections were low-res errors).

| # | Question | File(s) | Zoom for | If confirmed, apply |
|---|---|---|---|---|
| B1 | `how much`: 1H pinch-rub vs 2H flat quantity; rub cycles | `4QkxfvOC3go_1.mp4` | Both hands, thumb–index contact, repetitions | Pinch-rub recipe §6.2 (pulse approx.) or keep current 2H form |
| B2 | `what`: pinch-shake vs flat shrug; 1H vs 2H | `4accXsYqRnA.mp4` | Handshape, x-shake vs y-lift, second hand/shoulders | §6.2 shake values, or keep shrug; 2H shoulder part → C2 |
| B3 | `need` vs `want` pair: handshape, pull direction, curl during pull | `Z1rwaj311WE_1.mp4` + `Fjx9s0fJjEA_1.mp4` | Fingers (two vs cup/flat), pull vector, curl progression | Winner's form; A1-style curl values if grasp curls |
| B4 | `i` vs `me`: index-point vs thumb-to-chest | `P-k3HOBisv8_1.mp4` + `1f6OchgCQrE.mp4` | Which digit contacts chest, tap count | Thumb variant values in §5 `me` row if thumb form |
| B5 | `good`/`fine`/`alright`/`yes` thumb triplet (+quad): distinctness | `DG2hfDpWdMQ_1.mp4`, `23kjqyecBwE.mp4`, `D:\signbridge_project\training_data\50. Alright\MVI_9989.MOV`, `LAT-u9Ww5ZU.mp4` | Thumb extension, finger curl (flat vs fist), trajectory (down vs forward), repetitions, palm | Keep trajectories; add only clip-proven differentiators (e.g. thumb tap) — do not invent |
| B6 | `food` pinch open-close? mouth chewing? `eat` noun/verb split? | `IVY4EYIVHMI.mp4` + `Cgs1MibMXJ0.mp4` | Pinch aperture per cycle, mouth, scoop vs tap | §5 `food` ready values; chew = alternate `open↔pursed` mouth KFs |
| B7 | `sorry`: static fist vs circle/rub vs 2H ears | `0sE5EMDNsDo.mp4` | Any rotational/rub movement, second hand | Keep static (current) unless rub cycles visible → animate fist on please-style octagon at chest z0.18–0.20 palm `back` |
| B8 | `please`: wrist circle vs fingertip/thumb rub | `iGDJKo1-w5k.mp4` | Fingertip contact motion on chest, thumb involvement | Keep circle unless fingertip rub visible → §6.2 pulse overlay |
| B9 | `repeat` vs `again`: distinct? loop ×1/×2? base hand exists? | `HNF-z7j8p0A.mp4` + `aO1B2sAfigI.mp4` | Base hand presence/shape, loop count, active handshape | Duplicate loop KFs for ×2; remove base hand if absent |
| B10 | `go`: finger gait (alternating legs)? | `PQoocuBF2f8_1.mp4` | Index vs middle flexion stepping | Gait values in §5 `go` row if alternating |
| B11 | `why`/`understand`: tap counts, temple contact, flick = hand or finger? | `7bqtiz4KRnE.mp4`, `-rahbCV2Pp4.mp4` (leading hyphen is part of filename) | Contact frames, retreat cycles, index flex on flick | A10/A11-style inserts as counted; index pulse only if finger flick |
| B12 | `yes`/`no`: nod/shake counts, fist-vs-thumb, `two` vs flat | `LAT-u9Ww5ZU.mp4`, `CXEDTo1PXCg.mp4` | Repetition count, thumb/finger shape | Duplicate cycle KFs with existing values per count |
| B13 | `hello`: wave vs salute variant; fingers together vs spread; wave count | `D:\signbridge_project\training_data\48. Hello\MVI_9956.MOV` | Finger splay, wave cycles, palm | Adjust spread (currently 0.8) / count if clip differs |
| B14 | `thank you` forward finish; `water` tilt amplitude/direction | `-4MbWP5T-cU.mp4`, `5FSC6Og1RBQ_2.mp4` | Post-chin motion; cup rotation at mouth | Keep/amend A8 tilt magnitude; end-at-chin variant if no presentation |
| B15 | `help` stack arrangement; `home` chin start + hold; `where` sweep vs shrug; `time` circle vs tap | `E91cfQBn8_4_1.mp4`, `3SRihi99gjc_1.mp4`, `8wgrPnyzpMw.mp4`, `4K-4FU5l7cY_1.mp4` | Hand-stack contact; chin touch presence; sweep path; tracing vs tapping | Arrangement/target tweaks only — finger execution already correct in each |

General (non-finger) form verification for remaining signs (`you`, `here`, `hungry`,
`who`, `when`, `not`, `what time` order, `how are you` point gloss) still applies per
each entry's `source` field — this audit only flags where a *finger/gesture* question
is open. Frame-checked already (no new clip work): `how are you`
(`TD\49. How are you\MVI_0033.MOV`), `good morning` (`TD\51. Good Morning\MVI_0042.MOV`),
`good afternoon` (`TD\52. Good afternoon\MVI_0046.MOV`).

### C — Rig-feature needed (not data-fixable)

| # | Feature | Why | Affected |
|---|---|---|---|
| C1 | **Continuous phrase playback + non-manual scope overlay** (avatar/app): join tokens without interior REST legs; merge phrase-level brow/head/mouth (and optional negation scope) into cloned keyframes. Note `runSequence` (1184–1196) currently *forces* rest+pause — it is not a fix. | Phrasal marking cannot survive per-token `playSign` + double REST (§4). Values to overlay remain a B-evidence decision (ISL wh/yes-no brow forms unverified, web §4) — mechanism first, values after evidence. | All multi-token phrases: `do you need help`, `do you want water`, `are you hungry`, `i don't understand` primarily |
| C2 | **Shoulder-raise DOF** (pose field + shoulder anchor offset in rig) | Bilateral shrug cannot be encoded with torso lean/yaw + wrist targets (981, 390–393). | Only if B2 shows 2H shoulder shrug for `what` (or `how`-family forms) |
| C3 | **Fingertip contact / sliding-rub solving** (thumb-opposition with contact constraint) | `applyHandshape` is fixed rotations (691–733); pinch pulse can approximate a rub but cannot slide thumb across index pulp or guarantee tip contact. Gate on B1/B8 showing a true rub *and* P4 screenshots showing pulse insufficient. | `how much` (if pinch-rub), `please` (if fingertip rub) |
| C4 | Per-finger spread sequencing (independent spread per finger instead of global scalar 344) | Only needed if `wait` wiggle must be a *splay* sequence; curl-group sequencing (§6.1) covers wiggle visibility without it. Low priority. | `wait` (optional) |
| C5 | Gaze pose field (independent eye direction) | Eyes static (910–927). Head facing already satisfies `you`/`where` gaze in current encodings. Low priority. | `you`, `where` (cosmetic) |
| C6 | Lexical mouthing detail (jaw/tongue/cheek beyond 5 mouth enums, 127–133) | Chewing *oscillation* is data-fixable (B6); true mouthings are not. No current note requires a specific mouthing. | `food` (only if B6 shows more than chew pulse) |
| C7 | Per-leg easing/ballistic flick (overshoot) | Smoothstep-only legs (1152). Short-`ms` legs suffice for current flicks. Lowest priority. | `understand` flick (cosmetic) |

**Explicitly NOT rig features** (common misdiagnosis to avoid): per-finger wiggle
sequencing, grasp/scoop/beckon curling, tap retreat–return cycles, and wrist
tilt/twist are all data-expressible today via `fingers:` + palm/`fingerDirection`
pairs on explicit keyframes (§2). Build C only for C1–C3 as gated.

---

## 8. Avatar-side screenshot checks still outstanding (not clip questions)

From the earlier audit, still relevant to finger legibility — run via
`setCameraAngle("front"|"front-left"|"front-right")` + `playSign` once A-fixes land:

- **P4 (now load-bearing):** does table `pinch` (food/how-much-if-B1) and `fRing`
  (how are you/good morning/good afternoon) *visually close* thumb-to-index? The
  fRing frame-checks verified the *clip's* ring, not the avatar's emergent ring
  (fixed rotations 691–698, no contact solving). If the ring gapes, A3's `pinch:0.85`
  mouth keyframes and any B1 rub pulse will misread — that failure escalates C3.
- **P4b:** `good` vs `fine` (`flatThumbsUp`) vs `alright`/`yes` (`thumbsUp`) side-by-side
  front-left — is the thumb silhouette readable at conversational size, and does the
  good/fine trajectory distinction survive at 1× speed?
- **P1/P3 residues:** palm-`back` chin/chest contacts (`thank you`, `home` chin) and
  temple fingertip placement (`why`, `understand`) from front-left after A9/A10.
- **Wait/come/want pulses (new):** front-camera stills mid-pulse to confirm A2/A4 curl
  pulses are visible (finger flexion toward viewer shortens fingers — check it reads
  as wiggle/grasp, not as shape flicker).

---

## 9. Tally

- **OK (finger/gesture execution as authored):** hello, thank you*, sorry*, how are you,
  you, i, here, help*, hungry, please*, where, who, when, not* (gesture), no, home, time,
  good morning, good afternoon (*= general form still clip-unverified per entry source;
  no open finger/gesture question, or gesture core encoded).
- **MISSING → encode now (A):** want (grasp curl), come (beckon curl), eat (scoop curl/pinch),
  wait (curl pulse), water (tilt rotation), food (retreat fingerDirection), what time
  (brow/mouth hold), repeat (tilt hold), go (torso yaw), why (tap×2), yes (2nd nod),
  what-is-your-name NAME (tap direction, if segment kept).
- **UNVERIFIABLE → clip B first:** how much (pinch-rub vs 2H), what (shake vs shrug, 1H/2H),
  need↔want pair, me↔i, good/fine/alright/yes distinctness, food open-close/chewing,
  repeat↔again (loops/base/distinctness), understand/why tap counts, go gait, plus
  per-sign form zooms in B13–B15. Every sign remains `needs-review` regardless.
- **Rig features (C):** continuous phrase playback/non-manual scope (C1, the only
  structural gesture loss), shoulder shrug (C2, gated), fingertip rub contact (C3, gated).

*End of audit. No files other than this one were written; no fixes were applied.*
