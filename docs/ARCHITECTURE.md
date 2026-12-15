# SignBridge v2 Architecture — Video-free ISL Avatar

## Why the reframe
v1 (`signbridge_v1_video`) played one recorded clip per word/phrase from CISLR. Problems: clips are
other people's recordings (codec/playback fragility, missing words like "hello", 1–6 clips per word,
wrong-signer look), and playback coverage is capped by whatever videos exist.

v2 removes videos entirely. A code-built Three.js avatar performs each sign from parameters:
handshape, location on the body, movement path, palm orientation, two-handed roles, and non-manual
markers (face/head/torso). Text is decomposed into glosses, each gloss maps to a parametric sign
definition, and the avatar animates the sequence.

## Pipeline (text/speech → avatar)

```
mic (en-IN) or typed text or phrase card
  → normaliseText()          lowercase, strip punctuation, expand contractions
  → tokeniseToSigns()        whole phrase → greedy longest-phrase → word → base form (-ing/plurals only)
                             skip rules from v1; never -ed/-ied; never substitute a similar word
  → sign sequence            [{type:"sign",def} | {type:"fingerspell",letters} | {type:"missing",text}]
  → avatar.playSequence()    Three.js rig: two-bone IK arms, articulated hands, head/torso/brow/mouth
  → caption + sequence chips gloss-by-gloss; missing words show a big "No sign: <word>" card in position
```

## Files

| File | Owner | Role |
|---|---|---|
| `index.html`, `app.js`, `styles.css` | main agent | Home + Speak-to-Avatar UI: mic, text box, phrase-card tabs, avatar stage, captions, replay/slow |
| `textToSign.js` | text-engine agent | Pure normalise/tokenise logic (v1 matching rules) |
| `avatar/avatar.js` | avatar-rig agent | Three.js humanoid rig, IK, handshapes, keyframe animation, Avatar API |
| `avatar/demo.html` | avatar-rig agent | Standalone rig test page |
| `data/signDictionary.js` | dictionary agent | Parametric sign definitions + phrase→gloss sequences, each with source/confidence |
| `data/fingerspelling.js` | fingerspelling agent | ISL manual-alphabet letter poses (or honest `available:false`) |
| `docs/INTERFACES.md` | main agent | Shared pose/sign/API contracts |
| `docs/isl_sign_research.md` | research agent | Sourced ISL phonology + per-sign parameter research |
| `serve.py` | main agent | Localhost-only static server, port 8127, serves only this folder |

Full contracts: `docs/INTERFACES.md`. Accuracy policy: `docs/ACCURACY.md`.

## Dependencies (CDN only, no build step)
- Three.js 0.160 module via jsDelivr (`avatar/avatar.js`).
- Web Speech API for the mic button (browser-native, en-IN) — typing/cards work without it.
- No other runtime assets: no videos, no character models, no fonts.

## Run
```
python D:\signbridge_project\signbridge_v2_avatar\serve.py
→ http://127.0.0.1:8127/
```
(v1 remains at its own folder/port — `signbridge_v1_video`, untouched.)

## Sign-to-speech (camera → text) — REMOVED from v2
Removed 2026-12-15 on user request: v2 has no Sign button, camera pages, or model files.
The feature exists only in v1 (`signbridge_v1_video\sign.html`/`record.html`, also unfinished
there — model loading was never wired to prediction). v2 is text/speech → avatar only.
`train_model.py` remains in this folder as a development script for possible future work.
