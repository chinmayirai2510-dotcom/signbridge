# SignBridge — Hackathon Submission Pack

## Project Link
- **Live prototype:** https://chinmayirai2510-dotcom.github.io/signbridge/ *(enable GitHub Pages on branch `v2-avatar`, root folder, then this URL serves the app)*
- **Source code:** https://github.com/chinmayirai2510-dotcom/signbridge/tree/v2-avatar

## Project Description

**Purpose.** SignBridge is a two-way communication bridge between Deaf Indian Sign Language (ISL) users and hearing people who do not sign. Everyday interactions — greeting someone, asking for water, saying sorry or thank you — currently depend on writing notes, gestures, or a third person. SignBridge removes that barrier in both directions, in the browser, with no app install and no server-side processing of camera/video data.

**Problem it addresses.** India has millions of Deaf and hard-of-hearing citizens, and ISL is a complete natural language distinct from spoken Hindi/English. Hearing family members, teachers, shopkeepers and service staff rarely know ISL, and most text-to-sign tools need pre-recorded videos, expensive hardware, or cloud processing. SignBridge runs entirely on-device in a web browser — private, free, and usable on a modest laptop with a webcam.

**Intended audience.** Deaf and hard-of-hearing ISL users; hearing family, friends, teachers and frontline service workers; schools and NGOs introducing ISL exposure.

**How it promotes accessibility and inclusion, respecting privacy and autonomy:**
- **Speak → Sign:** a hearing person speaks (Speech Recognition, en-IN) or types a phrase; a 3D Three.js ISL avatar performs it sign-by-sign from a parametric dictionary (handshape, location, movement, palm/finger orientation, brow/mouth/head cues). Unknown words are *never* replaced by a similar wrong sign — they show as text cards, so nobody is misled.
- **Sign → Speech:** a Deaf user signs to the webcam; MediaPipe Pose + Hands landmarks feed an on-device TensorFlow.js recognizer (35 classes) that captions the sign and speaks it aloud. Everything runs locally — no video leaves the device, and camera permission is per-origin with clear guidance.
- **Personalization:** a built-in sample-collection page lets a user record their own signing (free-text entry for any word they want to add, signer labels, and a fast back-to-back recording mode analyzed one clip at a time), so the recognizer adapts to the individual's hands, framing and signing style — autonomy and dignity instead of a one-size-fits-all model.
- **Honest confidence:** avatar signs are flagged "needs review" until checked by Deaf signers; the recognizer uses per-class confidence thresholds and says "Not recognised" rather than guessing. Only words trained on ≥10 clips are shown as supported.

**Measured accuracy (internal held-out protocol — video-grouped splits, checkpoint selected on validation only, test evaluated once):** the current recognizer (v15, 35 classes, 805 usable clips) scored **90.9% validation / 91.7% test excl. "no sign" (macro-recall 92.0%)**. On the developer's own 251 recorded samples it is 251/251 — reported transparently as in-sample personalization evidence, with the held-out figures above as the unbiased estimate. The system is a prototype: the avatar dictionary (220 keys / 215 signs + phrase sequences) still needs review by Deaf signers, and recognition covers a starter vocabulary, not continuous ISL. In short, like any early prototype, SignBridge may contain honest mistakes — some signs or recognitions may occasionally be inaccurate — which is why the app labels confidence, says "Not recognised" instead of guessing, and carries a small prototype disclaimer on its home screen.

## Screenshots (in `docs/submission_screenshots/`)
1. `01-home-speak-sign.jpg` — Home screen with the two conversation directions.
2. `02-speak-avatar-signing.jpg` — Typed phrase performed by the 3D avatar, word-by-word, with honest "sign needs review / not full ISL grammar" labelling.
3. `03-sign-mode-words.jpg` — Sign-to-Speech mode: the 35 supported word classes.
4. `04-collect-samples.jpg` - Collect/Record Samples page (type any word, signer-labelled capture for personalization).

## Technology Stack
- **Frontend:** HTML5, CSS3, vanilla JavaScript (ES modules) — no build step; runs from any static host.
- **Avatar:** Three.js (WebGL) — articulated waist-up rig with IK arms, per-finger handshapes, brow/mouth/head/torso non-manual cues; parametric keyframe dictionary in `data/signDictionary.js`.
- **Speech in:** Web Speech API (`SpeechRecognition`, `en-IN`). **Speech out:** `SpeechSynthesis` (en-IN).
- **Sign recognition:** MediaPipe Tasks Vision (Pose + Hands landmarker, CDN) for landmark extraction; TensorFlow.js layers model trained in Python (TensorFlow/Keras, scikit-learn metrics) — 162-feature frames (11 pose points + both hands + presence flags), shoulder-normalized with a face-based close-up fallback, trimmed/resampled to 30 frames, test-time augmentation, per-class thresholds calibrated on validation.
- **Training pipeline (Python):** ffmpeg (H.264 transcode), MediaPipe via a headless-Chrome harness, augmentation (scale/rotation/temporal jitter), video-grouped train/val/test splits, parity-checked model export.
- **Data:** INCLUDE ISL dataset (Zenodo 4010759, **CC BY 4.0** — Chennai signer clips: Greetings, Animals, Adjectives `good`, People `mother/father`, Days & Time), earlier CISLR-derived starter clips, and self-recorded webcam samples with signer labels. No FDMSE-ISL (request-gated) data was used.
- **Serving:** `serve.py` (Python `http.server`, correct MIME for `.mp4`/`.bin`) for local camera-permission origin (`http://127.0.0.1:8127`); static files deploy unchanged to GitHub Pages.

## Source Code
https://github.com/chinmayirai2510-dotcom/signbridge/tree/v2-avatar

Key files: `index.html` + `app.js` (Speak mode UI), `avatar/avatar.js` (Three.js rig/animation), `data/signDictionary.js` (avatar dictionary), `sign.html`/`sign.js` (Sign mode), `sign_features.js` (shared MediaPipe features), `record.html`/`record.js` (sample collection incl. Fast Record), `sign_model.json` + `sign_model.weights.bin` (trained v15 recognizer), `train_model_v*.py` (training protocols), `docs/` (accuracy audits, research and training reports).

## Demo Video Script (optional, 1–5 min — user-recorded)
1. (0:00) Home screen — explain the barrier and the two directions. (1:00) Speak: tap microphone, say "hello, how are you" → avatar signs with word pill; type "thank you" → avatar signs. (2:00) Sign: allow camera, sign `hello`, `water`, `sorry` → caption + spoken output. (3:30) Record page: type a custom word + Fast Record capturing reps back-to-back. (4:15) Close: privacy (on-device), honest limitations, roadmap (Deaf-signer review of avatar dictionary, larger vocabulary).

## How to Run Locally
```bash
python serve.py   # then open http://127.0.0.1:8127/
```
Allow camera/microphone once for that exact origin; permission is remembered per address.
