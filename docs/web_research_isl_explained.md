# SignBridge v2 — web research: ISL “how are you” and greeting signs (explained, with sources)

**Purpose.** The main agent encoded “how are you” from the INCLUDE clip
`training_data\49. How are you\MVI_0033.MOV` frame-by-frame and the user judged it
wrong. This document collects published descriptions / published lesson videos for
that sign and the neighbouring greetings, so the avatar encoding can be corrected
from sources instead of memory. It also flags where our other greeting encodings
(hello, good morning, thank you, sorry) match or contradict published forms.

**How to read confidence labels (used on every factual claim below):**

- **[verified — text]** — stated in a fetched web page/dataset file cited inline.
- **[verified — visual]** — my own frame-by-frame visual check of the cited video
  (browser playback + screenshots during this research). The *description* is mine;
  the *source video* is cited. Treat lesson-video forms as one signer’s teaching
  form, not as a dictionary-wide standard.
- **[inferred]** — my interpretation joining sources (e.g. “component A = YOU”).
- **[not verified]** — searched for, but no accessible source confirmed it. Never
  fill these from ASL/BSL transfer.

**Honesty rules honoured:** every factual claim carries a URL; anything not
confirmed is labelled “not verified”; nothing below invents a sign description.
General web search engines were largely bot-blocked from this environment
(DuckDuckGo captcha, Brave 429, Bing returned football results for “ISL”), so
sources were reached by direct fetch of known dictionary/dataset pages and by
in-browser YouTube search/playback. Failed lookups are recorded as such.

---

## 0. Local evidence base (what the clip actually shows)

From the dense frames supplied by the main agent
(`C:\Users\Admin\AppData\Local\Temp\opencode\how8_frames\frame_*.jpg`, 8 fps) and
my re-read of frames 007/009/011/013/017/019 — description only, no web citation
needed for the clip itself:

- rest until ~0.5 s;
- **right index-finger point raised beside the head, index vertical, held ~0.5 s**
  (frame_007), left hand still down; right hand still up (motion-blurred) while
  the left hand starts rising (frame_009);
- both hands at chest height, palms facing each other / inward, fingers pointing
  toward the midline (frame_011);
- **both hands palms-forward, fingers spread, at shoulder/chin height, held**
  ~1.5–2.0 s (frames_013–017): all digits extended and spread, thumb-index
  **not** touching;
- lowering forward with fingers beginning to curl (frame_019) to rest ~2.75 s;
- face neutral throughout the clip (main agent’s timeline; consistent with the
  frames I read).

Current (wrong) avatar encoding for comparison: both hands flat palms-back at
chest → both `openSpread` palms-forward at shoulder height (hold) → lower
forward. It therefore gets the palms-forward hold roughly right but **misses the
opening right index-point component entirely** and starts with flat palms-back
hands that the clip does not show.

Dataset context **[verified — text]**: INCLUDE is the isolated-ISL-recognition
dataset released with Sridhar et al., ACM Multimedia 2020 [W1]; the project’s
prior research records INCLUDE signers as Chennai, FDMSE-ISL signers as
Coimbatore, and CISLR/ISLRTC material as the Delhi standard
(`docs\isl_sign_research.md` §4.1). The clip in question is INCLUDE-origin with
the same signer as the “Good Morning” folder-51 clips (task brief).

---

## 1. “How are you” in ISL — lexicalised phrase or composition?

### 1.1 Does a one-sign lexical form exist?

- INCLUDE treats it as **one label**: `howareyou` (id 108) in its 263-label map
  **[verified — text]** [W2]. The same map has single labels `hello` (101),
  `thankyou` (224), `goodmorning` (87), `goodafternoon` (85), `alright` (4), and
  **no** `sorry` label **[verified — text]** [W2].
- The FDMSE-ISL (RKMVERI) dictionary word list has **no** “How Are You”,
  “Good Morning” or “Good Afternoon” title, but does have “Hello”, “Thank You”,
  “Sorry”, “Alright” **[verified — text, re-checked this session]** [W3].
- SpreadTheSign’s Indian (en.in) dictionary search for the exact phrase returns
  **“Sorry, nothing found for ‘how are you’”** **[verified — text, in-browser
  search]** [W4]. Its Indian dictionary likewise has no “thank you” and no
  “good morning” phrase entry (curl text of the same search endpoint)
  **[verified — text]** [W4].
- ISLRTC’s dictionary is video-based; its linked dictionary website
  (divyangjan.depwd.gov.in/islrtc/) **timed out** in this research (browser
  `ERR_CONNECTION_TIMED_OUT`; earlier `webfetch` transport error), so no ISLRTC
  text description could be obtained **[not verified]** [W5]. ISLRTC’s homepage
  confirms it publishes an ISL dictionary (website/app) and that sign languages
  use hands + facial expressions + head/body positions **[verified — text]** [W5].

**Conclusion [inferred from the above]:** “how are you” is a lexicalised
*greeting formula* in dataset/teaching practice (one INCLUDE label; taught as a
set routine in lessons), but **no accessible dictionary text describes it as a
single phonological sign**, and two dictionaries lack the phrase entry entirely.
The honest model is therefore **compositional/routine**: a short sequence
(point component + bilateral open/F handshape hold), taught and labelled as one
greeting. Do not claim a verified one-sign phonology.

### 1.2 Component-by-component: what published lessons actually show

**ISH Shiksha short — “How are you? / Are you okay? / I am fine”** [W6]
(10.1 s; signer in denim shirt; on-screen Hindi/English captions per phrase).
Visual frame-check **[verified — visual]**:

1. ~0.2 s rest, hands in lap.
2. ~0.8 s **both hands index-point** at chest height, index fingers directed
   forward/toward each other (a two-handed point), elbows bent.
3. ~1.4–2.0 s **both hands in “F” handshape** — thumb and index forming a ring,
   middle/ring/pinky extended and spread — **palms forward** at chest/shoulder
   height; slight smile.
4. ~2.6 s hands back to lap (end of phrase 1).
5. ~3.2 s new caption “Are you okay?”: both index fingers point **at the camera**
   with a furrowed/concerned face.
6. ~6.5 s (second signer, caption “I am fine”): the same bilateral **F-handshape,
   palms forward** at shoulder height, smiling.

**Never Stop Learning — “ISL lesson 5 (Greetings)”** [W7] (31 s; captions per
sign). Visual frame-check **[verified — visual]**:

- “Hi / Hello” segment: right flat hand raised to forehead in a salute-like
  position (see §3.1).
- “How are you ?” segment (~7–9 s): **both hands palms-forward at
  shoulder/chin height in the same F/ring handshape** (thumb–index circle,
  other fingers extended), held, signer smiling; then hands lower and cross
  down. No separate pointing component was captured in the sampled frames
  (transition frame at ~6 s is motion-blurred with both hands rising).

**Sudhanshu Yadav short — “How are you? I am fine”** [W8] (6 s). Weak check
**[verified — visual, partial]**: rest, then both hands at chest with thumbs
pointing toward the signer’s own chest (“I/me” style self-point) held for the
remainder; later seeks did not advance, so no finer sequence could be confirmed.

**Component reading [inferred]:** ISH’s sequence POINT(S) → F-HANDS, together
with the identical F-hands being used for the answer “I am fine”, supports the
reading **YOU + FINE** for the ISH teaching form: the point addresses the
addressee (“you”), the bilateral F-hands carry the “fine/okay” content. The NSL
lesson shows the F-hands hold as the taught “How are you?” routine (any initial
point may be inside the blurred transition). This matches the prior research
proposal’s structure (“sequence YOU + … at chest”) although that proposal guessed
`flatThumbsUp`, not F-hands (`docs\isl_sign_research.md` §3 row #4).

### 1.3 What is the INCLUDE clip’s opening right index-point?

The clip’s opening (right index vertical beside the head, held ~0.5 s before the
left hand rises) has **no exact match in the teaching videos above**: ISH points
with *both* index fingers forward at chest height; NSL/Sudhanshu show no such
hold. Hypotheses, labelled as hypotheses:

- **H1 — YOU component of the compositional routine [inferred, best supported].**
  A dominant-hand index point is the YOU component in every component source
  checked: SpreadTheSign-IN “you” is a right index point toward the addressee
  **[verified — visual]** [W9]; ISH’s “Are you okay?” is two index points at the
  camera **[verified — visual]** [W6]; and ISH sequences points → F-hands inside
  the “How are you?” phrase **[verified — visual]** [W6]. In the INCLUDE clip
  the point is raised high (beside the head, index up) rather than aimed at the
  camera, which is consistent with a signer beginning the routine with the
  dominant hand already raised (topic/addressee setting) — but the exact
  vertical orientation is **not verified** in any published description.
- **H2 — question/discourse marker (“a question is coming”) [not verified].**
  No accessible source describes a raised-index question marker in ISL. ISL
  question marking in the literature is non-manual + final wh-word (see §4);
  a manual raised-index marker could not be confirmed.
- **H3 — preparatory/idiosyncratic starter [possible, unverifiable].**
  Dataset citation clips can include preparatory movement; but the hold is
  clean, ~0.5 s, and one-handed while the other hand stays down, which looks
  deliberate rather than fumbled. Cannot be ruled out from one clip.

**Practical consequence:** whichever hypothesis is right, the user’s complaint
stands — the current encoding omits a salient opening component that is visible
in the reference clip. §5 therefore encodes the INCLUDE sequence faithfully
(point → chest → palms-forward hold) while flagging the point’s gloss as
“YOU-component (inferred)”.

### 1.4 Non-manuals for the greeting

- INCLUDE clip: face neutral **[verified — local clip frames, §0]**.
- ISH/NSL lessons: slight **smile** during the F-hands hold **[verified —
  visual]** [W6][W7].
- No text source found specifying brow/mouth pattern for the ISL greeting
  formula **[not verified]**. Raised-brows + forward head tilt is documented
  for ASL/BSL yes–no questions, **not** established for ISL here **[verified —
  text, for ASL/BSL only]** [W10]. See §4.

---

## 2. Both hands palms-forward, fingers spread — for “how are you” or for “how”?

**For the greeting “how are you”: yes, bilateral palms-forward is documented.**
Two independent teaching videos show both hands palms-forward at
chest/shoulder height for the greeting/answer pair — with an **F/ring
handshape** (thumb–index touching, other fingers extended), not a fully open
hand **[verified — visual]** [W6][W7]. The INCLUDE clip shows the same
bilateral palms-forward shoulder-height hold but with **all fingers extended
(openSpread)** **[verified — local clip, §0]**. So:

- Palm orientation (forward), two-handedness, shoulder/chest location, hold —
  **corroborated across sources** [verified — visual/text as cited].
- Handshape detail — **variant difference**: F-ring (ISH, NSL lessons) vs open
  spread (INCLUDE clip). Whether this is regional (Chennai vs the lessons’
  varieties), signer preference, or movement phase (opening from F to spread)
  is **[not verified]**. No source states the rule.

**For the question word “how” (standalone WH): no.** SpreadTheSign-IN “how”
video (2.9 s) shows **both hands palms-up**, fingers spread/curved, at
waist/abdomen height (elbow-bent presenting/shrug posture), with an open-mouth
“o” face **[verified — visual]** [W11]. That is a different form from the
greeting’s palms-forward shoulder hold. Encoding “how are you” as
HOW(palms-up shrug) + YOU would therefore contradict the greeting evidence above.

**Regional/dataset variants [inferred]:** the INCLUDE clip represents the
Chennai-recorded dataset variety (project context, §0; INCLUDE is the
Sridhar et al. dataset [W1]). ISH Shiksha is a Mumbai-based teaching
organisation (its own end-card advertises ishshiksha.com in the checked videos)
[W6]; NSL’s signer location is unstated in the video **[not verified]** [W7].
ISLRTC/Delhi-standard forms could not be checked (dictionary site unreachable,
§1.1) **[not verified]**. Treat “F-hands vs open-spread” and “point direction”
as **variety/signer variables until a Delhi-standard source is frame-checked**;
do not mix them under one “verified” claim (same warning as prior research §4).

---

## 3. Greeting cross-checks vs our current encodings

Our current encodings (task brief): hello = flat wave beside head; good morning
= held openSpread beside head (from main-agent frame-check of INCLUDE
MVI_0042); thank you = flat chin → forward, palm-up. Audit rows:
`docs\avatar_accuracy_audit.md` §4 #1 (hello), #2 (thank you), #3 (sorry),
#4 (how are you), #8 (good morning), #9 (good afternoon).

### 3.1 Hello

- Talking Hands India short “Hello | Learn Indian Sign Language” [W12]:
  right flat hand raised beside the head, **palm forward**, fingers together,
  waved/held, smiling **[verified — visual]**. **Matches our encoding**
  (flat wave beside head) in handshape, location and palm.
- Never Stop Learning lesson 5 [W7]: “Hi / Hello” = right flat hand brought to
  the **forehead** in a salute-like position, palm toward head, slight smile
  **[verified — visual]**. **Contradicts** the wave form.
- SpreadTheSign-IN: search for “hello” returned only “Hello Kitty” in the Words
  list — no plain HELLO entry was found in its Indian dictionary via that search
  **[verified — text]** [W4]. (Absence in one crowd dictionary is weak evidence;
  INCLUDE/FDMSE both list a hello gloss [W2][W3].)

**Verdict:** keep the wave-behind-head form, but record the forehead-salute as a
documented variant from a second teaching source. Confidence: wave form
**[verified — visual, one teaching source]**; salute variant **[verified —
visual, one teaching source]**. Which is “standard” ISL is **[not verified]**.

### 3.2 Thank you

- ISH Shiksha “THANK YOU” short (4.7 s) [W13]: right **flat hand, fingertips
  touching the chin/mouth area, fingers up together**, palm toward the signer’s
  face; head slightly tilted **[verified — visual]** (sampled at 0.7 s; the sign
  occupies roughly the first second before the end-card). **Matches our
  encoding’s start** (flat hand at chin). The forward/giving half of our motion
  was **not** captured in the samples (clip is mostly end-card after ~1.5 s),
  so “chin → forward” beyond the chin touch is **[inferred]** from our prior
  proposal, not confirmed here.
- SpreadTheSign-IN has no “thank you” entry **[verified — text]** [W4];
  FDMSE and INCLUDE list the gloss **[verified — text]** [W2][W3].

**Verdict:** location + flat handshape **[verified — visual]** and consistent
with ours. Palm-at-chin in rig terms is “back” (palm toward face), not rig
`inward` sideways — see audit §2 S1 (`docs\avatar_accuracy_audit.md`); that rig
note stands. Forward palm-up finish: **[not verified]** from this source.

### 3.3 Sorry — **published sources conflict**

- ISH Shiksha “SORRY” short (6.7 s) [W14]: signer holds a **right fist at the
  chest** (over the heart) with a slight smile; sampled frames 0.7–5.2 s show
  the same held pose **[verified — visual]**. Location/handshape **match our
  encoding** (fist at chest). A chest *circle/rub* movement was **not**
  observed — frames are static — so our circular movement is **[not verified]**.
- SpreadTheSign-IN “sorry” video (4.0 s) [W15]: **both hands raised to the ears**
  (hands at head sides/ears), held, then lowered **[verified — visual]**.
  This **contradicts** both ISH and our encoding.
- Gloss existence: FDMSE lists “Sorry” **[verified — text]** [W3]; INCLUDE has
  no `sorry` label **[verified — text]** [W2].

**Verdict:** two single-source forms conflict (1H fist-at-chest vs 2H
hands-to-ears). The fist-at-chest form is the better bet for the avatar because
it matches ISH (a deaf-community teaching org) and our current encoding, but
confidence is only **[verified — visual, one source; contradicted by another]**.
Do **not** adopt the ears form without corroboration. Circle movement: drop or
keep only as explicitly unverified.

### 3.4 Good morning

- ISH Shiksha “Good Morning / Good Afternoon / Good Night” short (8.1 s) [W16]:
  at ~0.4 s the morning signer raises the right hand to chest height, **palm
  up/forward, fingers curved/spread cupped toward the camera** (a presenting
  “sunrise” gesture) **[verified — visual, single frame; surrounding holds were
  only partly captured]**. Face neutral.
- Night segment (same video): right flat hand held vertically at chest centre
  **[verified — visual, single frame]**. Afternoon segment: only rest frames
  were captured — form **[not verified]** from this source.
- Gloss existence: INCLUDE single labels `goodmorning`/`goodafternoon`
  **[verified — text]** [W2]; FDMSE has no phrase titles **[verified — text]**
  [W3]; SpreadTheSign-IN no entry **[verified — text]** [W4].

**Verdict vs ours:** our good-morning (held openSpread beside head, from the
INCLUDE MVI_0042 frame-check — local evidence, task brief) **contradicts** the
ISH frame (chest-height cupped palm-up hand). Two possibilities: Chennai-clip
variant vs ISH-lesson variant, or our MVI_0042 reading captured a different
phase/sign. **Recommendation:** trust the local INCLUDE frame-check for the
INCLUDE-matching build, but re-examine MVI_0042’s dense frames for a preceding
chest cupped-hand component (analogous to the missed how-are-you opening)
before finalising. Web evidence alone is too thin (one frame) to override the
local clip.

### 3.5 Good afternoon

- No usable published description was captured: ISH afternoon holds were missed
  in sampling **[not verified]** [W16]; STS/FDMSE phrase entries absent
  **[verified — text]** [W3][W4]; INCLUDE label exists **[verified — text]** [W2].
- Our current afternoon encoding (audit #9) therefore remains
  **[not verified]** from web sources. The morning/afternoon contrast in our
  dictionary (rise-to-head vs arc-down) has no web corroboration found here.

---

## 4. ISL question formation — what the sources actually support

**Sentence-final wh-words [verified — text, secondary summary of Zeshan]:**
In Indo-Pakistani/Indian Sign Language, question words such as *what/where* are
placed at the **end** of the sentence (examples given: BANK WHERE = “Where is
the bank?”, SICK WHO = “Who is sick?”) [W17]. Sentences are predicate-final;
temporal expressions usually come first [W17]. → For productive wh-questions,
encode the wh-sign **last**, not in English order. (Prior research §3 #5 draws
the same conclusion for “what is your name”.)

**Non-manual inventory for ISL [verified — text, secondary]:** IPSL non-manuals
include mouth pattern, mouth gesture, facial expression, body posture, head
position and eye gaze (Zeshan 2001, summarised in [W17]). The same summary gives
no brow specification for wh- vs yes/no questions **[not verified]** beyond that
inventory.

**General sign-language facts — NOT ISL evidence [verified — text, labelled]:**
ASL and BSL mark yes–no questions with raised eyebrows + forward head tilt
[W10]. Furrowed brows are given as a component of Auslan WHY (vs BECAUSE)
[W10]. These are **not** ISL findings; do not transfer brow forms to ISL on
their authority. The audit’s S8 note (dictionary raised vs research furrowed)
therefore remains unresolved by web text: **ISL-specific brow marking for
wh-questions vs yes/no questions is [not verified]** in accessible sources.

**Visual (single-signer) observations [verified — visual, inferred meaning]:**

- STS-IN “how”: palms-up shrug + open-mouth face [W11] — suggests mouth/head
  involvement for HOW, but one contributor video only.
- ISH “Are you okay?”: two index points + furrowed/concerned face [W6] —
  consistent with a concerned-question face, but this is a taught phrase, not a
  grammar rule.
- An ISH WH-words short (“How, What, Why, When & Where”) exists [W18], but
  browser seeks on it failed (frames stuck on its intro), so **no wh form
  (what/when/where/why handshape/location) is verified here**. FDMSE lists the
  glosses (titles only) [W3].

**Greeting vs wh-question:** “how are you” as a greeting is a set routine
(YOU-point + FINE-hands, §1.2; INCLUDE single label [W2]) — it is **not** the
productive pattern [content … HOW-final + question non-manuals]. Do not encode
the greeting as STS-HOW(palms-up) + YOU, and do not impose sentence-final HOW
order on the greeting routine. Conversely, a genuine manner question (“how did
you…?”) should follow the final-wh pattern [W17] with the palms-up HOW form
[W11] — a different construction from the greeting.

---

## 5. Practical encoding recommendation for the main agent

### 5.1 “How are you” — INCLUDE-faithful sequence (primary recommendation)

Encode the sequence the user actually judged (INCLUDE clip, §0), with gloss
labels marked inferred where noted. Suggested keyframes (avatar-space terms per
`docs\INTERFACES.md`; keep reaches ≤ ~85–90% per audit §2 S5):

| Step | Hands | Palm | Non-manuals | Source / confidence |
|---|---|---|---|---|
| K0 rest | both down | inward (rest) | neutral | clip §0 |
| K1 **right point up beside head** (~0.35–0.5 s hold): R `point`, index vertical, wrist at head height beside the head; L stays at rest | R point / L rest | R palm toward signer/camera-side (index up — use `fingerDirection` up if needed, audit S2) | neutral | clip §0 **[verified — local]**; gloss “YOU component” **[inferred]** (§1.3 H1; point=you [W9][W6]) |
| K2 both hands rise to chest, palms facing each other/inward, fingers toward midline (brief transit, ~0.25–0.35 s) | both flat-ish, fingers inward | inward-facing each other | neutral | clip frame_011 **[verified — local]** |
| K3 **both `openSpread` palms-forward at shoulder height, hold ~0.8–1.0 s** | both openSpread, fingers up spread | forward | neutral (clip) | clip frames_013–017 **[verified — local]**; bilateral palms-forward hold corroborated [W6][W7] |
| K4 lower forward, fingers relax/curl slightly, to rest | both → rest | forward → rest | neutral | clip frame_019 **[verified — local]** |

Notes:

- **Handshape at K3:** use INCLUDE’s open spread for the clip-matching build.
  If the target variety is changed to the ISH/NSL teaching variant, K3 becomes
  bilateral **F-hands** (thumb–index ring, three fingers extended), palms
  forward — **[verified — visual]** [W6][W7]. Do not blend (no half-ring).
  Decide variety explicitly and record it in the entry `note` (prior research
  §4.1/§4.3).
- **K1 gloss risk:** if future frame-checks of other INCLUDE “howareyou” clips
  show the raised point is absent/variable, H3 (preparatory) gains weight and
  K1 can be shortened — but for *this* clip it must be present.
- **Face:** keep neutral for clip fidelity; a soft smile is seen in teaching
  sources [W6][W7] if the main agent wants the lesson-variant look. Raised
  brows are **not** recommended for the greeting (unverified for ISL, §4).

### 5.2 Corrections demanded by sources for the other greetings

- **Hello:** keep flat wave beside head **[matches W12]**; optionally note
  salute variant [W7]. No change required. (Audit #1 minor handshape/spread
  wording still applies.)
- **Thank you:** keep flat-hand chin touch **[matches W13]**; ensure palm is
  toward-face (`back` + finger direction per audit S1/S2), not sideways
  `inward`. Forward palm-up finish remains **[not verified]** — keep only as
  flagged proposal or end at chin→slight forward presentation honestly noted.
- **Sorry:** keep **fist at chest** [W14]; remove/soften the invented circle
  (static hold observed) or label circle **[not verified]**. Do not switch to
  STS hands-to-ears [W15] without corroboration — sources conflict (§3.3).
- **Good morning:** **re-frame-check MVI_0042 densely** for a possible chest
  cupped palm-up opening (ISH frame [W16]) before trusting “held openSpread
  beside head” alone. Keep current form only as needs-review until then.
- **Good afternoon:** no web corroboration found — keep needs-review; do not
  present the morning/afternoon height contrast as sourced. **[not verified]**

### 5.3 What remains unverified (explicit list)

- Lexicalised one-sign phonology for “how are you” (dictionary text) — none found.
- Gloss/motivation of the INCLUDE opening raised point (YOU-component inferred).
- F-ring vs open-spread rule (regional vs phase vs signer).
- ISLRTC/Delhi-standard forms for all signs above (dictionary site unreachable).
- ISL brow/head pattern distinguishing wh-questions from yes/no questions.
- Handshapes/locations for WHAT/WHEN/WHERE/WHY (gloss titles only).
- Good-afternoon manual form; good-morning movement (beyond one ISH frame).
- Thank-you forward movement; sorry chest movement (rub/circle?).

Until these are checked against dictionary video by a human, keep every entry
`confidence: "needs-review"` (prior research §4.3). Nothing in this document
justifies upgrading any greeting to `verified` — visual lesson checks raise
confidence in *components*, not in a whole-variety standard.

---

## 6. Source index (URLs actually fetched/checked this session)

| ID | Source | URL | Used for | Limitations |
|---|---|---|---|---|
| W1 | INCLUDE repo (AI4Bharat) + paper citation (Sridhar et al., ACM MM 2020) | https://github.com/AI4Bharat/INCLUDE | Dataset existence/provenance; isolated-recognition dataset | No phonology descriptions |
| W2 | INCLUDE label map (re-fetched & grepped this session) | https://raw.githubusercontent.com/AI4Bharat/INCLUDE/master/label_maps/label_map_include.json | `howareyou:108`, `goodmorning:87`, `goodafternoon:85`, `hello:101`, `thankyou:224`, `alright:4` present; no `sorry` | Labels only |
| W3 | FDMSE-ISL word list (re-fetched & grepped this session) | https://cs.rkmvu.ac.in/~isl/assets/words.json | “How Are You/Good Morning/Good Afternoon” absent; “Hello/Thank You/Sorry/Alright” present | Titles only |
| W4 | SpreadTheSign Indian search (browser UI + direct curl of search endpoint) | https://www.spreadthesign.com/en.in/search/?cls=2&last_open_id=&last_to_lang=&q=how%20are%20you (and `thank+you`, `good+morning`, `hello`) | “nothing found” for how-are-you/thank-you/good-morning; hello search → Hello Kitty only | Crowd dictionary; absence is weak negative evidence |
| W5 | ISLRTC homepage; dictionary site attempt | https://islrtc.nic.in/ ; https://divyangjan.depwd.gov.in/islrtc/ | ISLRTC publishes dictionary; sign = hands+face+head/body. Dictionary site: connection timed out (browser + webfetch) | ISLRTC forms **not verified** |
| W6 | ISH Shiksha — “How are you? / Are you okay? / I am fine” | https://www.youtube.com/shorts/qdGH2tlH4sA | Points → F-hands sequence; are-you-okay points; fine F-hands (visual) | Single teaching org’s signer(s); Mumbai-based (end-card) |
| W7 | Never Stop Learning — “ISL lesson 5 (Greetings)” | https://www.youtube.com/watch?v=sLqdPipf1UM | Hello salute; how-are-you F-hands hold (visual) | Learner-channel authority low; location unstated |
| W8 | Sudhanshu Yadav short — “How are you? I am fine” | https://www.youtube.com/shorts/h-rYRU3Li0s | Thumbs-to-chest hold (partial visual) | Seeks partly failed; weak |
| W9 | SpreadTheSign-IN “you” (video 131656) | https://www.spreadthesign.com/en.in/search/?cls=2&last_open_id=&last_to_lang=&q=you ; https://media.spreadthesign.com/video/mp4/29/131656.mp4 | Right index point to addressee (visual) | Single contributor signer |
| W10 | Nonmanual feature (Wikipedia) | https://en.wikipedia.org/wiki/Nonmanual_feature | ASL/BSL yes–no raised brows + head tilt; Auslan WHY furrowed — **labelled non-ISL** | Secondary; examples non-ISL |
| W11 | SpreadTheSign-IN “how” (video 130633) | https://www.spreadthesign.com/en.in/search/?cls=2&last_open_id=&last_to_lang=&q=how ; https://media.spreadthesign.com/video/mp4/29/130633.mp4 | HOW = bilateral palms-up shrug, mouth-o face (visual) | Single contributor signer |
| W12 | Talking Hands India — “Hello” | https://www.youtube.com/shorts/pk3F8pozclU | Hello = flat wave beside head, palm forward (visual) | Single teaching short |
| W13 | ISH Shiksha — “THANK YOU” | https://www.youtube.com/shorts/kZi-Fy53CD4 | Thank-you flat fingertips at chin (visual) | Forward phase not captured |
| W14 | ISH Shiksha — “SORRY” | https://www.youtube.com/shorts/vxcJmJmTb9I | Sorry = fist at chest, held (visual) | Static hold; conflicts W15 |
| W15 | SpreadTheSign-IN “sorry” (video 131451) | https://www.spreadthesign.com/en.in/search/?cls=2&last_open_id=&last_to_lang=&q=sorry ; https://media.spreadthesign.com/video/mp4/29/131451.mp4 | Sorry alt. = both hands to ears (visual) | Single contributor; conflicts W14 |
| W16 | ISH Shiksha — “Good Morning / Good Afternoon / Good Night” | https://www.youtube.com/shorts/swQX2Ca4Otg | Morning cupped palm-up chest frame; night flat chest frame (visual, partial) | Afternoon hold missed; thin evidence |
| W17 | Indo-Pakistani Sign Language (Wikipedia, summarising Zeshan) | https://en.wikipedia.org/wiki/Indo-Pakistani_Sign_Language | Wh-final placement; predicate-final; non-manual inventory; regional varieties | Secondary summary |
| W18 | NK Indian Sign Language — WH question signs short | https://www.youtube.com/shorts/qJJ7kQdRJFk | Existence/title only | Frames not captured (seek failure) — forms **not verified** |
| — | Anuprayaas — “How to Sign How Are You?” | https://www.youtube.com/watch?v=3fS1QTOaUyk | Title/description existence only | Playback blocked by long ads; frames **not verified** — not relied on |
| — | Local project files | `docs\isl_sign_research.md`; `docs\avatar_accuracy_audit.md`; task-brief clip timeline + `how8_frames\frame_*.jpg` | Prior proposals/audit rows; INCLUDE clip ground truth (§0) | Project-internal, not external evidence |

*Method note:* in-browser YouTube seeking was unreliable on some Shorts
(frames occasionally froze); every visual claim above is limited to frames
actually captured and described. Where capture failed (W16 afternoon, W18, W8
tail), the claim is marked not verified rather than completed from memory.
