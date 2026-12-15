# SignBridge v2 — Avatar (video-free ISL)

**This folder is the reframed v2.** The previous video-based app is preserved untouched in
`D:\signbridge_project\signbridge_v1_video\` (and the original `signbridge\`).

v2 has **no videos**. Speech/text/phrase cards → a Three.js avatar performs parametric
Indian Sign Language signs (handshape + location + movement + orientation + face cues).
Unknown words are fingerspelled (when sourced ISL fingerspelling is available) or shown as
“No sign: \<word\>” — never a wrong/substituted sign.

## Run
```
python D:\signbridge_project\signbridge_v2_avatar\serve.py
```
Open **http://127.0.0.1:8127/** (localhost only; needs internet for the Three.js /
MediaPipe CDNs and for speech recognition).

## Layout
- `index.html` + `app.js` — UI (Home, Speak-to-Avatar, phrase cards, mic en-IN)
- `textToSign.js` — normalise/tokenise text into a sign sequence
- `avatar/avatar.js` — Three.js avatar rig + animation engine (`avatar/demo.html` tests the rig alone)
- `data/signDictionary.js` — parametric sign definitions, each with source + confidence
- `data/fingerspelling.js` — ISL manual-alphabet poses (`available:false` until sourced/verified)
- `docs/` — `ARCHITECTURE.md`, `ACCURACY.md` (what “accuracy” means here), `INTERFACES.md` (contracts), `isl_sign_research.md`
- `tests/textToSign.test.mjs` — `node tests\textToSign.test.mjs`
- Sign-to-text (camera recognition) was **removed** from v2 on user request (2026-12-15): no Sign button/pages/model in this folder. It remains only in v1 (`signbridge_v1_video\`, also unfinished there). `train_model.py` kept as a dev script.
- `reference/signs_v1.json` — v1 CISLR gloss→video map, reference only (not used by v2 at runtime)

Read `docs/ACCURACY.md` before quoting any accuracy claim for this app.

## Current state (verified 2026-12-14 by main agent)
- All 5 sub-agent deliverables integrated: research, avatar rig, dictionary, fingerspelling, text engine.
- `node tests\textToSign.test.mjs` → 20/20 pass. Syntax checks pass for `app.js`, `textToSign.js`,
  `avatar/avatar.js`, `data/signDictionary.js`, `data/fingerspelling.js`.
- Web-research corrections (2026-12-14, `docs/web_research_isl_explained.md`): “how are you”
  re-encoded as the full INCLUDE sequence — right index-point up beside head (YOU component,
  inferred) → chest transit → both openSpread palms-forward hold (INCLUDE variety; ISH/NSL F-ring
  variant documented, not blended) — screenshot-verified point pose; `sorry` chest-circle removed
  → static fist-at-chest hold per ISH Shiksha (SpreadTheSign ears variant noted, not adopted),
  screenshot-verified; `good morning` gained the dense-frame chest cupped transit and — after full-res zoom
  (user-flagged “super symbol”) — the correct **F-ring handshape** (new `fRing` rig handshape:
  thumb–index ring, three fingers extended), as did the `how are you` peak; both screenshot-verified
  in demo + main app; `thank you`
  forward finish flagged unverified; `hello` wave corroborated (salute variant noted).
- Vocabulary expansion (2026-12-15, `docs/vocab_expansion_research.md` + `docs/stage3_verification.md`):
  +59 signs (numbers except six, animals, school, home, societal incl. corrected doctor/toilet)
  → 99 total. Stage-3 screenshot verification: 45 glosses checked vs CISLR clips, 19 fixed
  (goat thumb-out, nine thumb-down confirmed, house nose-peak, school/cat eye-cover fixes,
  doctor 3× waist rub, etc.). Known strict failure: `zero` ring reads as a curled bunch on this
  rig (best-effort encoded, flagged); `six` excluded (handshape unreadable at 300×300).
- Daily vocabulary expansion (2026-12-15, `docs/daily_vocab_research.md` +
  `docs/daily_stage3_verification.md`): +114 signs (pronouns, time, 38 verbs, adjectives,
  daily nouns, good night/welcome/excuse me) + 5 deliberate aliases (fruit, vegetable,
  clothes, bicycle, say) + 20 daily-sentence sequences → **220 keys / 215 unique signs**.
  Stage-3 verified all 114 at peak phases (262 stills), 42 signs fixed in data only
  (palm-parallel rescues: year/call/smile/see/cook/rice…, thumb axes: play/bad/fast,
  drink/water cup-at-mouth, temple peak meet). Known strict limitation: he/she/good-night
  thumbsUp “thumb-up exit” phase cannot render thumb-up on this rig (phase-1 contrasts intact).
- Finger/gesture audit (`docs/finger_gesture_audit.md`, 2026-12-14): rig already interpolates
  per-finger curls/spread/pinch between keyframes, but no sign used `fingers:` overrides.
  A-list fixes applied: want/come grasp-beckon curl progressions, eat scoop→pinch-close,
  wait curl-pulse wiggle over held spread, water drinking-tilt palm pair, food retreat
  fingerDirection, why tap×2, yes second nod, what-time brow/mouth held through circle,
  repeat head-tilt held, go torso yaw, what-is-your-name NAME tap-down redesign;
  plus main-agent clip-zoom fixes (how-much pinch-rub, hello spread 0.35).
  Still open: B-list clip-gated items (need↔want, i↔me, good/fine/alright/yes distinctness,
  sorry/please/help/home forms, tap/nod counts) and C1 phrase-level continuous playback
  (question marking resetting between signs) — see audit §7.
- Browser-verified (screenshots): rig demo wave; main app Hello card; typed
  “Do you need help?” → you/need/help sequence completing with Replay enabled; typed
  “I waited for the bus” → `i` signed, then `No sign:` cards for waited/for/bus with a
  “Missing signs: waited, for, bus” banner (2s each, in position).
- Avatar rebuilt (waist-up framing, studio lighting with floor shadow only, sleeved tapered
  limbs, jointed fingers, layered eyes/brows/lips) + main-agent face polish; screenshot-verified:
  demo wave/pinch, main-app `please` (broad flat palm, not edge-on), `home` (fingertips meet at
  roof peak), `understand` (furrowed brows, temple tap). Quarantine behaviour verified in-browser:
  doctor → “No sign: doctor”; (earlier) “How are you?” → No-sign:how + YOU, since reinstated
  from frame-check (below); (earlier) “good morning” → GOOD +
  No-sign:morning; “Where are you going?” → chips you→go→where (sentence-final WH).
- Dictionary: 220 keys / 215 unique signs, **0 verified / all needs-review** (UI labels these). Accuracy audit
  (`docs/avatar_accuracy_audit.md`) fixes applied by main agent: palm toward-body uses corrected
  `inward`→`back`, fingertip-direction fixes (temple/chin/self-point/home-roof), reach rescues
  (no target >90% of arm reach), closed 8-point loops, `repeat:1` purged, help restacked,
  wh-brow convention = furrowed, `where are you going` reordered sentence-final-WH.
  Quarantined (removed → “No sign: …” until cited CISLR clips are checked): derived “going”
  only (`six` was never added — handshape unreadable at 300×300). Doctor/toilet/name/my were
  all reinstated after frame-checks (see expansion bullet above + 2026-12-15 my/name note in
  `data/signDictionary.js`).
  “How are you” was reinstated 2026-12-14 after main-agent frame-check against
  `training_data\49. How are you\MVI_0033.MOV` (cross-checked `MVI_0034.MOV`), and
  “good morning” the same day from `training_data\51. Good Morning\MVI_0042.MOV`
  (cross-checked `MVI_0043.MOV` — a held greeting hand beside the head, not a sunrise composite),
  and “good afternoon” from `training_data\52. Good afternoon\MVI_0046.MOV`
  (cross-checked `MVI_0047.MOV` — rises above the head, then beside-head F-ring hold).
- Fingerspelling: `available:false` (no sourced per-letter ISL poses yet) → unknown words show
  “No sign:” cards. See `data/fingerspelling.js` for the consultant checklist to enable it.
- Known polish: raised-hand signs can kiss the top edge of the stage in the demo framing;
  the rig’s cast shadow falls on the backdrop. Neither affects the signs’ readability in the main app.
