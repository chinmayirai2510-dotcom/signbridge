# SignBridge v2 — ISL sign research (phonology, fingerspelling, core-sign specs)

**Status:** research notes for the sign-dictionary and fingerspelling agents.
**Project contracts used:** `D:\signbridge_project\signbridge_v2_avatar\docs\INTERFACES.md`
(avatar space, handshape names, `confidence: "verified" | "needs-review" | "fingerspelled-only"`),
and `D:\signbridge_project\dataset_research\report.md` (dataset context, local file).

## Honesty rules — read this first

1. **No sign in §3 is marked `verified`.** Every core sign below is `needs-review`.
   Accessible web sources confirm that most of these glosses *exist* in ISL dictionaries /
   datasets (video indexes), but they do **not** give text phonology descriptions
   (handshape / location / movement / orientation) that this research could quote.
2. The parameter columns in §3 are therefore **avatar implementation proposals to be
   checked frame-by-frame against dictionary video** (ISLRTC, FDMSE-ISL, or INCLUDE),
   not sourced descriptions of real ISL signs. Where I had no confident proposal at all,
   the row says so (`X`) — implementers should omit that sign / show "No sign" rather
   than ship an invented form.
3. "Gloss-existence source" in §3 means only: *a dictionary/dataset list contains this
   English gloss*. It proves nothing about handshape, place, or movement.
4. `P` = a best-effort approximation is proposed (still `needs-review`).
   `X` = no confident proposal; do not implement from this document alone.
5. Fingerspelling: the *system* (two-handed, British-origin) is confirmed (§2), but
   per-letter poses for ISL were not text-verified. Recommendation:
   `FINGERSPELLING.available` must stay **false** until letters are implemented from an
   ISL/BANZSL chart or video and checked by a human (see INTERFACES.md fingerspelling format).

---

## 1. ISL sign phonology parameters (isolated-word signs)

### 1.1 The five parameters

Sign-language phonology decomposes a sign into five components: **handshape** (Stokoe's
"dez"), **location** ("tab"), **orientation** ("ori"), **movement** ("sig"), and
**non-manual features** [S7][S8]. Signed languages have minimal pairs that differ in
exactly one of these parameters — handshape, movement, location, palm orientation, or
non-manual marker [S9]. (The minimal-pair example in [S9] is ASL; the five-parameter
analysis itself is the standard framework also used in [S7][S8].)

| Parameter | What it covers | SignBridge v2 mapping (per INTERFACES.md) | Source |
|---|---|---|---|
| Handshape (dez) | Distinctive configuration of the hand(s) forming the sign | `handshape` / `fingers` / `spread` in keyframes; rig names `flat`, `fist`, `point`, `pinch`, `cup`, `two`, `flatThumbsUp`, `oShape`, etc. | [S7], INTERFACES.md |
| Location (tab) | Where the sign is articulated relative to the body/signing space | `target` wrist coordinates; typical loci given in INTERFACES.md: forehead `y≈0.32`, chin `y≈0.16`, chest `y≈-0.05`, lap/waist `y≈-0.35`, neutral space `y≈-0.05..0.15, z≈0.25..0.4` | [S7], INTERFACES.md |
| Orientation (ori) | Palm direction | `palm: forward|back|up|down|inward|outward|left|right` | [S7], INTERFACES.md |
| Movement (sig) | Path, repetition, direction of the sign | Ordered keyframes; `repeat` for taps/waves; side-to-side targets for waves | [S7], INTERFACES.md |
| Non-manual features | Face, head, body posture, gaze, mouth — grammatical, not decorative "body language" | `head`, `torso`, `brow`, `mouth` fields in keyframes | [S8], [S4] |

Handshape choices are biologically constrained: Miozzo & Peressotti (2022), summarised
in [S7], report tendencies such as the selected/extended finger usually being thumb or
index, neighbouring fingers being coupled, and all fingers tending to share one shape;
35 handshapes occur in 89.2% of the 33 sign languages studied [S7]. Practical consequence
for the rig: prefer simple, coupled-finger shapes from the INTERFACES.md list over
exotic finger combinations, and treat `flatThumbsUp` (flat hand, thumb extended) as a
first-class ISL option — INTERFACES.md explicitly lists it as "common in ISL" (project
contract statement, not independently re-verified here).

### 1.2 Non-manual markers

Non-manual features are *necessary components* of sign grammar, serving functions such
as negation, grammatical mood and intonation-like marking; they can be lexical
(part of a specific sign), phrasal (e.g. interrogation, negation), or discourse-level
(turn-taking) [S8]. They include head/eyebrow/eye/cheek/mouth postures and movements
of the upper body [S8]. Mouthing (copying spoken-language word shapes) is debated as
language vs. code-switching and is not always counted as a native non-manual feature
[S8] — so the rig's `mouth` values should be treated as approximations, not as
lexical ISL mouthings, unless a checked source says otherwise.

ISL-specific (from Zeshan's description, summarised in [S4]):

- IPSL non-manuals include mouth pattern, mouth gesture, facial expression, body
  posture, head position and eye gaze [S4].
- Use of space is crucial; grammatical relations are coded spatially/directionally
  or inferred from context, and sentences are predicate-final [S4].
- Question words such as *what* / *where* are placed at the **end** of a sentence
  (e.g. BANK WHERE = "Where is the bank?", SICK WHO = "Who is sick?") [S4].
  → Phrase sequences in SignBridge should put WHAT/WHO/WHERE/WHEN/WHY-signs last,
  with question non-manuals, rather than copying English word order.
- *Think*, *know* and *understand* share one place of articulation: **the head** [S4].
  → Location = head/forehead for `understand` is the one location in §3 that is
  directly sourced for ISL (handshape/movement still unverified).
- Parameter families exist in IPSL: e.g. *pass* and *fail* share a handshape but move
  in opposite directions; *money/pay/rich* share a handshape with different places
  and movements [S4]. → Movement direction and location are meaning-bearing in ISL;
  do not approximate them away.
- There is no temporal inflection in IPSL; past/present/future are shown with signs
  for *before / then / after* [S4]. (Relevant to `time` in §3: do not invent verb endings.)

ISLRTC (the Indian government ISL research/training centre) likewise describes sign
languages as using hand movements **and** facial expressions **and** head/body positions
to convey linguistic messages [S1]. ISLRTC's basic-course syllabus covers greetings,
self-introduction, common vocabulary, grammar and situation-based conversation [S2] —
i.e. the §3 core list is the right *kind* of vocabulary, but see §4 on variety choice.

### 1.3 Isolated-word caveat

The §3 specs describe **citation/isolated forms** for a one-sign-at-a-time avatar.
Real ISL signs co-articulate in sentences, and question/negation non-manuals are
phrasal [S8][S4]. Avatar playback "returns to rest between signs" (INTERFACES.md), so
phrase-level marking (final question word, brow/head) must be added by the text engine
sequence, not assumed to be inside an isolated sign definition.

---

## 2. ISL fingerspelling

### 2.1 One-handed or two-handed? — Two-handed (confirmed)

- Power, Grimm & List (2020), summarised in [S5]: Indo-Pakistani Sign Language
  "currently used a two-handed manual alphabet of British origin" [S5].
- [S4] likewise states that most IPSL signers nowadays use fingerspelling based on
  British Sign Language (BSL) fingerspelling.
- [S6]: "Variations of this [BANZSL] alphabet are also used in dialects of
  Indo-Pakistani Sign Language," and the BANZSL alphabet has been used in BSL and
  Auslan since at least the 19th century [S6].
- Exception: isolated groups use an indigenous Devanagari-based fingerspelling
  (e.g. Deaf students/graduates of the school for the deaf in Vadodara/Baroda,
  Gujarat) [S4]. **not verified** which variety a given learner knows — another reason
  to label the avatar's fingerspelling variety explicitly.

**Conclusion for INTERFACES.md format:** `system: "ISL two-handed manual alphabet
(British-origin BANZSL family)"` is correct; do **not** implement the ASL one-handed
alphabet as "ISL fingerspelling".

### 2.2 Base/subordinate hand vs. active/dominant hand roles

In two-handed manual alphabets generally [S5][S6]:

- Letters are formed by a **dominant hand**, on top of or alongside the other hand at
  the point of contact, and a **subordinate hand**, which uses either the same or a
  simpler handshape as the dominant hand [S5].
- The dominant hand generally acts as a **pointer ("pen")** while the secondary hand
  acts as **"paper"** [S6].
- Either the left or right hand can be dominant in the system [S5]; in BANZSL
  fingerspelling the roles do not usually switch mid-word [S6].
- Some signs (e.g. the commonly used *C*) may be one-handed [S5].

Avatar mapping proposal (needs checking against ISL video): base/subordinate = left
hand held in neutral signing space, palm facing the dominant hand/viewer as the
"paper"; active/dominant = right hand (INTERFACES.md default: "`right`: dominant hand
by default") acting as pointer, touching/shaping against the left hand. Left-dominant
signers would mirror this; the rig has no handedness switch in the contract, so note
this as a known limitation, not a detail to silently "fix".

### 2.3 Letter handshapes that can be confirmed from text sources

Only the following are textually confirmed in accessible sources [S6]. Everything
else per-letter is **not verified** in this research.

**Vowels — fully described (contact rule):**
A, E, I, O, U are formed by the dominant hand touching each digit of the subordinate
hand respectively, starting with the thumb [S6]. I.e.:

| Letter | Dominant-hand contact on subordinate hand |
|---|---|
| A | tip of thumb |
| E | tip of index finger |
| I | tip of middle finger |
| O | tip of ring finger |
| U | tip of little finger |

(The same fingertip-vowel system is noted for BSL/Auslan/NZSL in [S5].)

**Consonant categories (BANZSL description in [S6] — shape detail not given in text):**

| Category per [S6] | Letters |
|---|---|
| "make the shape of the letter itself" | C, D, J, K, P, Q, T, V, X, Y |
| "suggest the shape of the letter" | B, F, G, L, M, N, R, S, W |
| of which G, L, R suggest only the lowercase form | G, L, R |
| no strong relation to shape or alphabet position | H, Z |

Caveats, all load-bearing:

- These categories describe the **BANZSL** alphabet [S6]; IPSL uses *variations* of it
  in dialects [S6]. Letter-by-letter transfer to ISL is therefore `needs-review` until
  checked against an ISL chart/video (e.g. ISLRTC dictionary videos [S1] — the
  dictionary website linked from [S1] was **not reachable** from this research
  environment, so no ISL letter poses could be confirmed here: *not verified*).
- Many letters appear backwards to a viewer in right-handed BANZSL fingerspelling
  (e.g. R, D) and that is not a mistake [S6] — the fingerspelling agent must not
  "correct" mirrored letters for camera readability.
- A two-handed BSL keyboard translator exists at [S14], but it is a BSL tool, not an
  ISL source; do not cite it as ISL evidence.

**Recommendation:** ship `available: false` (per INTERFACES.md, the text engine then
shows `No sign: <word>` cards and never pretends to fingerspell) until a human checks
each letter against ISL video. The vowel contact rule above is the only part that
could be implemented from text alone, and even that needs the subordinate-hand pose
and dominant-hand shape (e.g. flat pointer) confirmed from video.

---

## 3. Core signs — parameter specs (ALL `confidence: needs-review`)

How to read the table: "Dom." = dominant/active hand (`R` = right by default per
INTERFACES.md; `2H` = two-handed, both hands specified). Location/orientation terms
refer to the body and to INTERFACES.md avatar space. **Proposals are approximations
to verify against video — see §0 rules 2–4.** "Gloss source" only confirms the English
gloss exists in that dictionary/dataset list:

- **FDMSE** = RKMVERI ARGISL dictionary, 2,002 word titles, each with a video
  demonstration [S10][S11]. Exact-title matches checked against `words.json` [S11]:
  Hello, Thank You, Sorry, Yes, No, Help [VEB], Water, Hungry, Please, Wait, Again,
  Where, Go, Come, Here, Understand [VEB], Alright, Want, Need, You, I, Me, Doctor,
  Toilet, Name, How Much, Time, What, Who, When, Why, "Eat [VEB]/Food" (one entry),
  "Home/House" (one entry). No exact titles found for: *how are you*, *what is your
  name*, *not*, *fine*, *repeat*, *good morning*, *good afternoon*, *please repeat*
  (parts exist separately) [S11].
- **INCLUDE** = 263-label map [S12][S13]. Exact squashed labels present include:
  `hello`, `thankyou`, `howareyou`, `goodmorning`, `goodafternoon`, `alright`, `i`,
  `you`, `doctor`, `time`, `house`, `bathroom`, `afternoon`, `morning`, `good` [S12].
  Absent from that label map (checked): `yes`, `no`, `sorry`, `help`, `water`,
  `food`, `eat`, `hungry`, `where`, `what`, `who`, `when`, `why`, `name`, `home`,
  `toilet`, `need`, `want`, `not` [S12].
- **ISLRTC** dictionary/course resources exist [S1][S2][S3] but are video-based;
  no text phonology for these glosses was accessible — *not verified*.

| # | Gloss | Dom. | Handshape (proposal) | Location (proposal) | Movement (proposal) | Palm (proposal) | Non-manual (proposal) | Gloss-existence source | Conf. |
|---|---|---|---|---|---|---|---|---|---|
| 1 | hello | R | `flatThumbsUp` (alt. `flat`) | beside head, forehead height | wave side-to-side ×2 | forward | neutral/smile | FDMSE Hello; INCLUDE `hello` | needs-review (P) |
| 2 | thank you | R | `flat` | chin/face → forward | fingertips touch chin, then move forward/down toward addressee | forward | neutral | FDMSE Thank You; INCLUDE `thankyou` | needs-review (P) |
| 3 | sorry | R | `fist` (uncertain: flat?) | chest | small circle/rub on chest | inward (toward chest) | apologetic: slight brow raise, pursed mouth? | FDMSE Sorry | needs-review (P, high uncertainty) |
| 4 | how are you | phrase, not one sign | — | — | — | — | question: raised brows + forward head tilt is the general yes–no question marking described for ASL/BSL in [S8]; ISL-specific marking **not verified** | INCLUDE `howareyou` (single label in Chennai dataset); FDMSE has no exact phrase title | needs-review (X: no single-sign form verified; proposal = sequence YOU + `flatThumbsUp` at chest with brow raise — check video) |
| 5 | what is your name | sequence | per component signs | per component; question sign **last** per IPSL grammar [S4] | per component | per component | wh-question brow furrow (general phrasal marking [S8]; ISL brow specifics not verified) | FDMSE What, Name (no phrase entry) | needs-review (compositional sequence only) |
| 6 | yes | R | `fist` with thumb extended (approx. `thumbsUp` on fist) | chest-height neutral space | nod down-up ×2 (head-nod-like) | down | slight head nod? | FDMSE Yes | needs-review (P, high variant risk) |
| 7 | no | R | `two` (index+middle) | neutral space | shake side-to-side | forward | headshake | FDMSE No | needs-review (P) |
| 8 | help | 2H: L base + R active | both `flat` | neutral space, lifting | R hand under L wrist, both lift up together | up/forward | neutral; mouth open if urgent? | FDMSE Help [VEB] | needs-review (P) |
| 9 | water | R | `cup` | mouth/chin | bring cup-hand to mouth, tilt as if drinking | inward/up | neutral | FDMSE Water; INCLUDE: no `water` label | needs-review (P) |
| 10 | food / eat | R | `pinch` | mouth | repeat fingertips-to-mouth (eating action) | inward | slight open mouth | FDMSE single entry "Eat [VEB]/Food" — same dictionary entry covers eat/food there [S11] | needs-review (P) |
| 11 | hungry | R | `flat` | throat/upper chest → stomach | slide down chest | inward/down | neutral | FDMSE Hungry | needs-review (P) |
| 12 | please | R | `flat`/`openSpread` | chest | small circle over chest | forward/inward | soft brow, slight smile? | FDMSE Please | needs-review (P) |
| 13 | wait | 2H both | `flat` ×2 | neutral space, waist/chest height | both palm-down hands; fingers wiggle (rig approx.: small alternating repeat moves) | down | neutral | FDMSE Wait (Waiter is a separate title) | needs-review (P) |
| 14 | repeat / again | R | `point` (or `flat`) | neutral space | circular movement (approx. 3–4 keyframe arc), repeat ×2 | forward/down | neutral | FDMSE Again exact; **no exact "Repeat" title** in FDMSE list [S11] | needs-review (P for AGAIN; X for REPEAT as a distinct sign) |
| 15 | where | R | `point` or `flat` palm-up shrug | neutral/chest space | point side-to-side, or palm-up present/shrug | forward/up | brow furrow (wh); **sentence-final** in IPSL [S4] | FDMSE Where (Here/There/Where all listed) | needs-review (P) |
| 16 | go | R | `two` | neutral space | move forward **away** from signer (+Z toward viewer and beyond) | down/forward | neutral | FDMSE Go | needs-review (P) |
| 17 | come | R | `cup`/`hook` beckoning (or `two` toward body) | neutral → chest | move **toward** signer (−Z) | inward | neutral | FDMSE Come (Welcome listed separately) | needs-review (P) |
| 18 | here | R | `flat` | neutral space, low | present hand, small tap/press **down** at the place | down | neutral | FDMSE Here | needs-review (P) |
| 19 | understand | R | `point`/`flatThumbsUp` (unverified) | **head/forehead — sourced** (think/know/understand share head place [S4]) | tap forehead | forward/inward | neutral/"thinking" brow? | FDMSE Understand [VEB]; location [S4] | needs-review (location sourced; handshape/movement not) |
| 20 | not | — manual form **not verified** | — | head (for headshake) | headshake side-to-side | — | headshake; negation is a phrasal non-manual function generally [S8] | No exact "Not" title in FDMSE [S11]; no `not` in INCLUDE labels [S12] | needs-review (X for manual sign; text engine must never drop "not" per INTERFACES.md) |
| 21 | good morning | sequence GOOD+MORNING (proposal) | part signs unverified | part signs unverified | part signs unverified | — | smile | FDMSE: Good + Morning separate; INCLUDE `goodmorning` single label | needs-review (X: component forms unverified) |
| 22 | good afternoon | sequence GOOD+AFTERNOON (proposal) | part signs unverified | part signs unverified | part signs unverified | — | smile | FDMSE: Afternoon (+Noon) separate; INCLUDE `goodafternoon` | needs-review (X; afternoon/noon gloss risk) |
| 23 | alright / fine | R | `thumbsUp`/`flatThumbsUp` | chest | small forward push/nod | forward | smile/neutral | FDMSE Alright exact, **no Fine exact**; INCLUDE `alright` | needs-review (P for ALRIGHT; fine≠alright **not verified** — keep separate keys) |
| 24 | want | R | `cup` (grasp toward self) | neutral → chest | pull hand toward chest | inward | neutral | FDMSE Want | needs-review (P; want/need contrast not verified) |
| 25 | need | R | `flat`/`cup` held at chest (uncertain) | chest | pull/hold toward chest | inward | slight brow? | FDMSE Need (Needle separate) | needs-review (P/X; see #24) |
| 26 | you | R | `point` | neutral space → toward addressee (+Z) | point/hold toward viewer | forward | gaze toward addressee | FDMSE You (+You Plural, To You); INCLUDE `you`, `youplural` | needs-review (P; low-risk deictic, still not source-verified) |
| 27 | i / me | R | `point` or thumb-to-chest (`thumbsUp` thumb to chest) | chest (self) | point to self, hold | inward | neutral | FDMSE I **and** Me are separate titles [S11]; INCLUDE `i` only | needs-review (P; I-vs-ME contrast not verified) |
| 28 | home | 2H both | `flat` ×2 fingertip-to-fingertip "roof" | chest/face height, above hands' neutral | fingertips meet forming a roof peak, hold | forward/inward | neutral | FDMSE single entry "Home/House" [S11]; INCLUDE `house`, no `home` | needs-review (P; home=house only in that one dictionary entry — do not generalise) |
| 29 | doctor | R (proposal) | `two` tapping opposite wrist — **guess, ASL-transfer risk** | opposite wrist / neutral | tap-tap on wrist ×2 | down/inward | neutral | FDMSE Doctor; INCLUDE `doctor` | needs-review (X: no confident proposal — check video before implementing) |
| 30 | toilet | — | — | — | — | — | — | FDMSE Toilet exact; INCLUDE has `bathroom`, no `toilet` | needs-review (X: **no proposal** — omit/fingerspell until checked) |
| 31 | name | — | — | — | — | — | — | FDMSE Name (Surname separate) | needs-review (X: **no confident proposal**) |
| 32 | much / how much | 2H both (proposal) | `flat` ×2 | neutral space | hands apart → together (quantity) | forward/inward | brow furrow if question | FDMSE single entry "How Much"; "How Many" separate; no standalone "Much" | needs-review (P/X; standalone MUCH not verified) |
| 33 | time | R (proposal) | `point` tracing small circle on opposite wrist (uncertain) | opposite wrist | small circle / tap wrist | inward | neutral | FDMSE Time (+What Time, Last/Next (Time)); INCLUDE `time` | needs-review (P/X) |
| 34 | what | R | `flat` palm-up shrug (proposal) | chest/neutral | palm-up present/shrug | up | brow furrow (wh); **sentence-final** [S4] | FDMSE What (+What Time) | needs-review (P) |
| 35 | who | R | `point`/`flatThumbsUp` near face (proposal) | chin/face height, neutral space | point up/present | forward | brow furrow (wh); **sentence-final** [S4] | FDMSE Who (Whom/Whose separate titles) | needs-review (X/P, low confidence) |
| 36 | when | R | `point` small circle (proposal) | neutral/wrist | small circle | forward/inward | brow furrow (wh); sentence-final [S4] | FDMSE When | needs-review (X) |
| 37 | why | R | `point` tap forehead (proposal; transfer risk) | forehead | tap ×2 | inward | brow furrow — note: the WHY/brow example in [S8] is **Auslan**, not ISL evidence | FDMSE Why; IPSL question-final placement [S4] | needs-review (X) |
| 38 | please-repeat | sequence PLEASE + AGAIN | per component | per component | per component | per component | polite + question brow? | FDMSE Please + Again separate; no phrase entry [S11] | needs-review (compositional only; not a verified lexical sign) |

Phrase-level notes for the text engine / dictionary agent:

- `how are you`, `good morning`, `good afternoon` are single labels in INCLUDE [S12]
  but have no exact phrase entries in FDMSE [S11] — a lexicalised-vs-compositional
  difference between datasets/varieties (§4). Do not implement either analysis as
  "verified"; pick one, flag `needs-review`, and record the choice in `note`.
- Wh-words (*what/who/when/where/why*) belong at the **end** of the signed phrase
  per IPSL grammar [S4]. English-order playback ("what is your name" as
  WHAT-YOUR-NAME) is therefore likely wrong even if each citation sign is right.
- `not` has no verified manual sign in this research; negation may be non-manual
  (headshake) [S8] and/or a manual sign per variety — check video. Never drop it
  (INTERFACES.md matching rule: "never skip `not/no`").

---

## 4. Regional variation risks + what could NOT be verified

### 4.1 Variation is documented, not hypothetical

- IPSL/IPSL-variety dialects listed in [S4] include Bangalore–Madras, Bombay,
  Calcutta, Delhi, NWFP and Punjab–Sindh varieties; [S4] also cites Woodward's
  Karachi-vs-Indian-vocabularies cognacy work and Johnson & Johnson (2016) finding
  Delhi vs. Kolkata/Dhaka different enough to impede mutual intelligibility, while
  Kolkata and Dhaka share a variety.
- Local dataset context (`dataset_research/report.md`): INCLUDE signers are Chennai,
  FDMSE-ISL signers are Coimbatore, and CISLR/ISLRTC material is the Delhi standard —
  the same English gloss may be signed differently across these sources, and mixing
  variants under one label without checking visually can hurt accuracy.
- ISLRTC is the Government of India centre for ISL research/training, established
  2015 under the Department of Empowerment of Persons with Disabilities [S1], and it
  publishes a dictionary (website/app/videos) and a basic course [S1][S2][S3]. That
  makes ISLRTC the natural *authority to check against*, but its dictionary site was
  not reachable from this research environment and its materials are video, not text
  descriptions — so "ISLRTC form" claims remain **not verified** here.

**Decision needed from main agent:** pick **one** target variety (suggested default:
ISLRTC/Delhi standard, since INTERFACES.md cites ISLRTC first) and check every §3
proposal against that variety's video. Do not mix FDMSE (Coimbatore) forms for some
signs and INCLUDE (Chennai) forms for others under one `verified` claim.

### 4.2 Could NOT be verified confidently (explicit list)

- **All handshape/movement/orientation specs in §3** except: fingerspelling vowel
  contact rule (§2.3), `understand` head location [S4], and IPSL question-final
  placement [S4]. Textual phonology descriptions for individual ISL signs were not
  found in accessible sources during this research.
- Highest-risk proposals (likely wrong in detail): **sorry** (#3, fist-vs-flat and
  chest-circle unverified), **yes/no** (#6–7, variant-prone), **doctor** (#29,
  wrist-tap is a guess with ASL-transfer risk), **toilet** (#30) and **name** (#31)
  (no proposal at all), **who/when/why** (#35–37), **want vs. need** contrast
  (#24–25), **i vs. me** contrast (#27), **home vs. house** (#28: FDMSE merges them
  in one entry, INCLUDE has only `house`).
- Lexicalisation differences: *how are you / good morning / good afternoon* are
  single INCLUDE labels but not single FDMSE entries [S11][S12].
- Glosses with **no exact entry** in the FDMSE 2,002-title list (checked [S11]):
  *not, fine, repeat* (vs. *again*), *how are you, what is your name,
  good morning, good afternoon, please-repeat*.
- Fingerspelling: ISL letter-by-letter poses, ISL subordinate-hand pose, and whether
  the target variety uses BSL-based vs. Vadodara Devanagari-based fingerspelling
  [S4][S6] — all **not verified**.
- Non-manual specifics per sign (brow/mouth/head for each §3 row) and ISL mouthings:
  **not verified** (general functions only [S8][S4]).

### 4.3 Recommendations for implementers

1. Copy `confidence: "needs-review"` and a `source` URL (from §3/§5) into every
   sign entry; never upgrade to `verified` from this document.
2. For `X` rows (doctor, toilet, name, how-are-you-as-single-sign, good-morning/
   afternoon components, who/when/why details): leave the sign out (text engine shows
   "No sign: …") until a human checks the chosen variety's dictionary video.
3. Keep `FINGERSPELLING.available: false` until §2.3 caveats are resolved.
4. Record variety choice in each entry's `note` (e.g. "checked vs FDMSE/Coimbatore
   video on <date>") once checked — that is what would justify a future `verified`.

---

## 5. Source index (what was actually fetched/checked)

| ID | Source | URL | Used for | Limitations |
|---|---|---|---|---|
| S1 | ISLRTC homepage (Govt. of India) | https://islrtc.nic.in/ | ISLRTC role/est. 2015; dictionary links (website/app/YouTube/Drive); "hands + facial expressions + head/body" statement | Dictionary website linked there (divyangjan.depwd.gov.in/islrtc/) was **not reachable** from this environment (connection refused) — ISLRTC sign forms **not verified** |
| S2 | ISLRTC Online Basic ISL Course | https://islrtc.nic.in/online-basic-isl-course-in-self-learning-mode/ | Course topics: greetings, introduction, common words, grammar, conversations; ISL grammar/vocabulary distinctness | Syllabus only, no sign descriptions |
| S3 | Open Government Data catalog entry | https://data.gov.in/catalog/indian-sign-language-dictionary | ISL Dictionary purpose: help people learn ISL, communication between hearing and hearing-impaired people | Catalog metadata only; dataset itself not downloaded (per task limits) |
| S4 | Indo-Pakistani / Indian Sign Language (Wikipedia, summarising Zeshan 2000/2001/2014, Woodward, Johnson & Johnson 2016) | https://en.wikipedia.org/wiki/Indo-Pakistani_Sign_Language | IPSL non-manuals list; head place for think/know/understand; question-final placement; spatial grammar; parameter families; regional varieties; BSL-based fingerspelling + Vadodara exception | Secondary source; page itself flags expert-attention/citation needs — treat ISL-specific claims as "sourced summary, needs primary check" |
| S5 | Fingerspelling (Wikipedia; Power et al. 2020) | https://en.wikipedia.org/wiki/Fingerspelling | IPSL two-handed British-origin alphabet; dominant/subordinate hand definitions; vowel fingertip system in BANZSL | Secondary summary of Power et al.; Royal Society page itself was bot-blocked here |
| S6 | Two-handed manual alphabets (Wikipedia) | https://en.wikipedia.org/wiki/Two-handed_manual_alphabet | BANZSL variations in IPSL dialects; dominant=pointer/subordinate=paper; roles don't switch mid-word; vowel→digit contact rule; letter-shape categories; backwards letters OK | BANZSL description; ISL per-letter transfer needs-review (§2.3) |
| S7 | Handshape (Wikipedia; Tennant & Brown 1998; Miozzo & Peressotti 2022) | https://en.wikipedia.org/wiki/Handshape_(sign_language) | Five phonology parameters (dez/tab/ori/sig/non-manual); handshape biological constraints | Framework examples partly US-focused (page notice) |
| S8 | Nonmanual feature (Wikipedia) | https://en.wikipedia.org/wiki/Nonmanual_feature | Non-manuals as grammatical (lexical/phrasal/discourse); negation/mood/interrogation functions; mouthing debate; ASL/BSL yes–no question marking (labelled non-ISL) | Examples mostly ASL/BSL/Auslan — do not transfer forms to ISL without checking |
| S9 | Phoneme — Minimal pairs (Wikipedia) | https://en.wikipedia.org/wiki/Phoneme#Minimal_pairs | Minimal pairs differ in one parameter (handshape/movement/location/orientation/non-manual) | Example given is ASL |
| S10 | RKMVERI ARGISL / FDMSE-ISL project page | https://cs.rkmvu.ac.in/~isl/ | 2,002-word dictionary, each entry a video; 40,033 videos × 20 deaf native signers, Coimbatore collection | Video index only in this research; forms not text-verified |
| S11 | FDMSE dictionary word list (checked programmatically: 2,002 titles, exact-title matching) | https://cs.rkmvu.ac.in/~isl/assets/words.json | Gloss-existence per §3 FDMSE notes; absences list in §4.2 | Titles only — no handshape/location/movement data |
| S12 | INCLUDE label map (checked programmatically: 263 labels) | https://raw.githubusercontent.com/AI4Bharat/INCLUDE/master/label_maps/label_map_include.json | INCLUDE gloss presence/absence per §3 | Labels only; Chennai dataset (per local report) |
| S13 | INCLUDE code repo | https://github.com/AI4Bharat/INCLUDE | INCLUDE is an isolated-ISL-recognition dataset/code release (Sridhar et al., MM 2020) | No phonology descriptions |
| S14 | DeafSign BSL 2-handed keyboard (probed) | https://www.deafsign.com/ds/fingerspell/fs_b2h_key.cfm | Existence of a BSL (not ISL) two-handed translator tool | **Not** an ISL source; do not cite for ISL letters |
| S15 | Ethnologue — Indian Sign Language (ins) | https://www.ethnologue.com/language/ins/ | ISL is a stable indigenous deaf-community sign language of India; dictionary/grammar resources exist | Summary page only (paywalled detail) |
| — | Local project files | `signbridge_v2_avatar/docs/INTERFACES.md`; `dataset_research/report.md` | Avatar-space coordinates, handshape names, confidence rules; Chennai/Coimbatore/Delhi dataset context | Project contracts/context, not external evidence for sign forms |

*Method note:* general web search engines were bot-blocked/erroring from this
environment during research, so sources above are direct fetches of known
dictionary/project/publisher pages plus programmatic checks of the two gloss lists
[S11][S12]. Anything that could not be fetched or text-confirmed is labelled
"not verified" above rather than filled in from memory.
