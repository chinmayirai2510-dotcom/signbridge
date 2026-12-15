# SignBridge v2 — Shared Contracts (all sub-agents + main agent must follow this)

v2 is **video-free**: text / speech → tokenise → sequence of sign definitions → Three.js avatar performs them.
Reference v1 (video version, untouched): `D:\signbridge_project\signbridge_v1_video\`

## Coordinate system (avatar space)

- Origin: centre between the shoulders.
- `+Y` up, `+Z` out of the chest toward the viewer, `+X` to the avatar's anatomical **left**
  (which appears on the viewer's right, since the avatar faces the viewer/camera).
- Units: metres-ish. Shoulder joints at `x = ±0.19, y = 0`. Rig total arm reach = 0.54 m (hard clamp 0.539); keep wrist targets ≤ ~0.50 m (≲90% reach) from the same-side shoulder so elbows stay bent and targets are not silently clamped (audit §S5/§5C).
- Typical locations: forehead `y≈0.32`, chin `y≈0.16`, chest `y≈-0.05`, lap/waist `y≈-0.35`, neutral signing space `y≈-0.05..0.15, z≈0.25..0.4`.

## Pose / keyframe format (data/signDictionary.js, data/fingerspelling.js)

A sign is an ordered list of keyframes. Each keyframe is held/interpolated toward for its `ms` duration.

```js
{
  ms: 450,                 // time to move INTO this keyframe from the previous pose (first = from rest)
  right: {                 // dominant hand by default, but either side may move
    target: [0.05, 0.30, 0.18],   // hand (wrist) target in avatar space, or null = rest position
    palm: "forward",       // forward|back|up|down|inward|outward|left|right  — semantics (audit §1/S1):
                           //   forward = palm faces viewer (+Z); back = palm faces the body (-Z, back of hand to viewer);
                           //   up/down = palm faces up/down; inward/outward = medial/lateral (±X toward/away from midline, NOT toward chest);
                           //   left/right = avatar-space palm directions. An ARRAY palm [x,y,z] vector is also accepted.
    fingerDirection: [0, 0, -1], // optional (in hand extra): explicit fingertip direction, must be ⊥ to palm normal.
                                  // Default couples fingertips to palm (forward/back/left/right → fingers up; up/down → fingers toward viewer).
                                  // Use for temple/chin/self-point taps so fingertips, not wrists, reach the contact surface (audit §5B).
    handshape: "flat",     // see handshape list below
    fingers: {thumb:0.2, index:0.1, middle:0.1, ring:0.1, pinky:0.1}, // optional 0=open .. 1=fully curled
    spread: 0.4            // optional 0=together .. 1=splayed
  },
  left: { same shape } ,   // or null / omitted = rest
  head: { pitch: 0, yaw: 0, tilt: 0 },       // degrees; pitch+ = look down, yaw+ = turn to avatar's left
  torso: { lean: 0, yaw: 0 },                // degrees
  brow: "neutral",         // neutral|raised|furrowed
  mouth: "neutral",        // neutral|open|smile|pursed|o
  repeat: 1                // optional: repeat this keyframe movement N times (e.g. wave, tap-tap)
}
```

Rest pose: both hands down at sides, palms inward, relaxed fingers.

### Handshapes (rig must support at least these names)
`flat` (fingers together extended), `openSpread`, `fist`, `point` (index extended),
`pinch` (thumb+index touching, others curled), `hook`, `cup`, `thumbsUp`, `thumbsDown`,
`relaxed` (rest), `two` (index+middle extended), `three`, `flatThumbsUp` (flat hand, thumb extended — common in ISL),
`oShape` (fingers curled into ring), `fRing` (thumb–index ring with middle/ring/pinky extended — the “super/OK” F-hand, frame-checked in INCLUDE good-morning/how-are-you clips), `yPhone` (thumb up at ear + pinky extended toward mouth, middle fingers curled — 2026-12-15 vocab expansion), `four` (four fingers extended, thumb folded across palm), `eight` (outer two fingers up, centre two curled, thumb out sideways), `nine` (index extended, thumb hanging down), `sevenArch` (index hooked over thumb forming an arch), plus any `letterX` names the fingerspelling agent defines.

## Sign definition format

```js
export const SIGNS = {
  "hello": {
    label: "Hello",
    gloss: "hello",
    confidence: "verified" | "needs-review" | "fingerspelled-only",
    source: "URL or reference note; write 'not verified' if no source was confirmed",
    note: "phonology summary: handshape / location / movement / orientation / non-manual",
    keyframes: [ /* poses above, starting and ending near rest */ ]
  },
  ...
};
export const PHRASE_SEQUENCES = {   // phrase cards from v1, mapped to sign glosses in order
  "do you need help": ["you", "need", "help"],
  ...
};
```

Rules:
- **Never invent a sign and call it verified.** If a sign could not be confirmed against a source
  (ISLRTC dictionary, INCLUDE, published ISL descriptions, etc.), mark `confidence: "needs-review"`
  (or leave it out and let the text engine fingerspell it). Every entry needs `source` + `note`.
- Two-handed signs: specify both hands' targets (base hand may be static).
- Movement matters: taps = repeat keyframe or two keyframes in/out; waves = side-to-side targets.
- Non-manual markers are part of meaning (raised brows for questions, headshake for negation, mouth shape).

## Fingerspelling format (data/fingerspelling.js)

ISL fingerspelling is **two-handed** (British/Indian manual alphabet family) — research agent must confirm
and document this. Format:

```js
export const FINGERSPELLING = {
  available: false,        // set true only when letter poses are actually implemented
  system: "ISL two-handed manual alphabet (describe base-hand + active-hand roles)",
  source: "...",
  letters: {
    A: { left: {...pose...}, right: {...pose...}, note: "..." },
    ...
  }
};
```

If `available` is false, the text engine must NOT pretend to fingerspell — it shows a `No sign: <word>` card.

## Avatar API (avatar/avatar.js)

```js
import { createAvatar } from "./avatar.js";
const avatar = createAvatar(containerElement, { width, height });
avatar.playSign(signDef)        -> Promise, resolves when finished (keyframes in order)
avatar.playSequence(signDefs)   -> Promise, plays each sign in order, returns to rest between signs (short pause)
avatar.setRestPose()
avatar.stop()                   // cancel current playback immediately, return to rest
avatar.setCameraAngle("front" | "front-left" | "front-right") // optional, for mirror/angle checks
```

- Three.js from CDN (same pattern as MediaPipe in v1): `https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js`
- Rig built from code primitives only (no downloaded character/glTF models).
- Arms: two-bone IK (shoulder → elbow → wrist) from hand target + elbow pole (down/back/out).
- Hands: palm + 5 articulated fingers (3 segments each, thumb 2–3), driven by handshape/finger-curl values.
- Head with simple brow/mouth cues (move brow boxes, mouth mesh morph by scale/shape is acceptable).
- Interpolation: smoothstep easing between keyframes; `repeat` keyframes oscillate.

## Text engine API (textToSign.js)

```js
export function normaliseText(text) -> string        // lower, strip punct, expand contractions
export function tokeniseToSigns(text, { signs, fingerspelling }) -> Array<
  | { type: "sign", gloss, def }
  | { type: "phraseSign", gloss, def }               // greedy longest-phrase match hit
  | { type: "fingerspell", text, letters:[...] }     // only if fingerspelling.available
  | { type: "missing", text }                        // render "No sign: <word>" card, never substitute
>
```

Matching rules carried over from v1 (app.js in v1_video):
whole sentence → greedy longest-phrase → single word → base form (`-ing`, plurals only, only if base exists;
**never** `-ed`/`-ied`); skip only `a/an/the/is/am/are`; skip `do/does` only when starting a question or
after a question word; never skip `not/no`; never substitute a similar word.

## File ownership (do not edit other agents' files)

| Owner | Files |
|---|---|
| Main agent | `index.html`, `app.js`, `styles.css`, `serve.py`, `docs/ARCHITECTURE.md`, `docs/ACCURACY.md`, `README.md` |
| ISL researcher | `docs/isl_sign_research.md` only |
| Avatar rig agent | `avatar/avatar.js`, `avatar/demo.html` only |
| Sign dictionary agent | `data/signDictionary.js` only |
| Fingerspelling agent | `data/fingerspelling.js` only |
| Text engine agent | `textToSign.js`, `tests/textToSign.test.mjs` only |
