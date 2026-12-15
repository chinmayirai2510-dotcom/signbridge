// SignBridge v2 — ISL sign dictionary (avatar keyframes)
//
// VERIFICATION STANDARD (read before trusting any entry):
// Every entry below is confidence:"needs-review". ZERO entries are marked
// "verified", deliberately. What was actually checked for this file:
//   1. CISLR dataset card (https://huggingface.co/datasets/Exploration-Lab/CISLR)
//      and the local project reference index
//      signbridge_v2_avatar/reference/signs_v1.json — gloss->clip mapping was
//      read for every gloss below except "going" (no standalone clip there).
//      This verifies that a CISLR/ISLRTC-origin clip EXISTS under that gloss;
//      it does NOT by itself verify the handshape/movement encoded here.
//   2. INCLUDE label map (AI4Bharat/INCLUDE, label_maps/label_map_include.json
//      on GitHub, fetched directly) — confirms these INCLUDE glosses exist:
//      hello, thankyou, doctor, howareyou, goodmorning, goodafternoon,
//      alright, good, i, you, time.
//   3. FDMSE-ISL project page (https://cs.rkmvu.ac.in/~isl/) — a 2002-word ISL
//      dictionary with demonstration videos exists there; individual videos
//      were not frame-checked for this file.
//   4. Indo-Pakistani Sign Language grammar summary (Wikipedia, fetched):
//      think/know/understand share the head as place of articulation, and
//      question words (what/where/who) are typically sentence-final in IPSL.
//      PHRASE_SEQUENCES below nevertheless follows the v1 phrase-card gloss
//      order required by the spec; do not read it as claimed IPSL syntax.
// No text source giving exact phonology (handshape + location + movement +
// orientation) for these glosses was found that could be checked in full:
// the authoritative resources (ISLRTC dictionary, CISLR, INCLUDE, FDMSE-ISL)
// are video dictionaries. A frame-extraction attempt against the local CISLR
// clips produced incomplete/unreliable frames and was abandoned rather than
// used to claim verification.
// CONSEQUENCE: keyframes are best-effort reconstructions from widely taught
// ISL forms and iconic sign patterns. Before any entry is upgraded to
// "verified", a human reviewer must compare it frame-by-frame against the
// cited CISLR/INCLUDE/FDMSE-ISL clip (filenames given per entry).
//
// Coordinates: see docs/INTERFACES.md. Origin between shoulders, +Y up,
// +Z out of chest toward viewer, +X to avatar's anatomical left.
// Every sign starts and ends with a rest-pose keyframe (target:null).

const SRC_CISLR =
  "CISLR clip exists (huggingface.co/datasets/Exploration-Lab/CISLR; local index signbridge_v2_avatar/reference/signs_v1.json, checked); phonology NOT text-verified";
const SRC_INCLUDE =
  "INCLUDE label_map_include.json (github.com/AI4Bharat/INCLUDE, checked) lists this gloss; phonology NOT text-verified";
const SRC_WIKI_WH =
  "IPSL grammar summary en.wikipedia.org/wiki/Indian_Sign_Language (checked): question words typically sentence-final, non-manual markers integral";

// Keyframe helpers. H = hand pose, K = keyframe with rest defaults.
const H = (target, palm, handshape, extra) => ({
  target,
  palm,
  handshape,
  ...(extra || {}),
});
const K = (ms, right, opts) => {
  const o = opts || {};
  return {
    ms,
    right,
    left: o.left || null,
    head: { pitch: 0, yaw: 0, tilt: 0, ...(o.head || {}) },
    torso: { lean: 0, yaw: 0, ...(o.torso || {}) },
    brow: o.brow || "neutral",
    mouth: o.mouth || "neutral",
    ...(o.repeat ? { repeat: o.repeat } : {}),
  };
};
const REST = () =>
  K(240, H(null, "inward", "relaxed"), {
    left: H(null, "inward", "relaxed"),
  });

// INTEGRATION FIXES (main agent, 2026-12-14, per docs/avatar_accuracy_audit.md):
// Palm semantics corrected to the rig's (inward = medial ±X; toward-body = "back";
// explicit fingerDirection where fingertips must point at a contact surface).
// Reach rescues (where/go/you/time...), closed 8-point loops, repeat:1 purged.
// Research-X invented forms quarantined (removed → "No sign: …" until clips are
// checked): toilet (earlier), doctor, standalone name,
// and the derived "going" entry (go covers -ing).
// "how are you" was reinstated 2026-12-14 after frame-checking MVI_0033.MOV;
// "good morning" was reinstated the same day from MVI_0042.MOV (held greeting
// hand beside head — NOT a sunrise composite);
// "good afternoon" from MVI_0046.MOV (rises above head, then beside-head F-ring hold).
// Wh-question brow convention adopted: furrowed (research §3 proposals; ISL-specific
// brow forms remain unverified either way — see audit §S8).

export const SIGNS = {
  // ---- Lexicalised phrases (15 v1 phrase cards) ----
  hello: {
    label: "Hello",
    gloss: "hello",
    confidence: "needs-review",
    source: SRC_INCLUDE + "; local v1 clip videos/hello.mp4 (uid MVI_9956, INCLUDE-origin, in local reference index, checked). Wave form below is best-effort, NOT verified against the clip frame-by-frame",
    note: "Handshape: flat, fingers spread, palm forward. Location: right hand raised beside head/shoulder (avatar right, x negative). Movement: side-to-side wave. Orientation: palm forward. Non-manual: smile. Caution: respectful namaste (palms together) is a different greeting form and is not encoded here. Variant documented (web research §3.1): NSL forehead-salute form exists — not adopted; wave form matches Talking Hands India source.",
    keyframes: [
      REST(),
      K(380, H([-0.24, 0.27, 0.3], "forward", "flat", { spread: 0.35 }), { mouth: "smile" }),
      K(280, H([-0.12, 0.29, 0.32], "forward", "flat", { spread: 0.35 }), { mouth: "smile" }),
      K(280, H([-0.24, 0.27, 0.3], "forward", "flat", { spread: 0.35 }), { mouth: "smile", repeat: 2 }),
      REST(),
    ],
  },
  "thank you": {
    label: "Thank you",
    gloss: "thank you",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip -4MbWP5T-cU.mp4; " + SRC_INCLUDE,
    note: "Handshape: flat. Location: fingertips touch chin, then move forward and slightly down away from body. Movement: chin contact then outward presentation. Orientation: palm back (toward body) at chin rotating to palm up as it moves out. Non-manual: slight smile/nod. [Audit §5A: chin palm inward->back, z 0.20->0.15 so fingers reach the chin. Forward palm-up finish [not verified — ISH source sampled at chin touch, web research §3.2].]",
    keyframes: [
      REST(),
      K(400, H([-0.06, 0.14, 0.15], "back", "flat"), { mouth: "smile" }),
      K(420, H([-0.08, 0.02, 0.38], "up", "flat"), { mouth: "smile", head: { pitch: 4 } }),
      REST(),
    ],
  },
  sorry: {
    label: "Sorry",
    gloss: "sorry",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 0sE5EMDNsDo.mp4. Chest-circle form is best-effort and may need checking against clip",
    note: "Handshape: fist. Location: over chest/heart. Movement: STATIC HOLD at chest (web research §3.3: ISH Shiksha shows a held fist at chest, no circle observed — the earlier invented chest-circle is REMOVED). SpreadTheSign-IN shows a conflicting both-hands-to-ears form; not adopted without corroboration. Orientation: palm back (toward chest). Non-manual: slight head bow (pitch+), slight smile in ISH source (neutral kept here).",
    keyframes: [
      REST(),
      K(420, H([-0.04, -0.02, 0.18], "back", "fist"), { head: { pitch: 6 } }),
      K(750, H([-0.04, -0.02, 0.18], "back", "fist"), { head: { pitch: 6 } }),
      REST(),
    ],
  },
  "how are you": {
    label: "How are you?",
    gloss: "how are you",
    confidence: "needs-review",
    source: "Frame-checked by main agent 2026-12-14 against user-provided training_data\\49. How are you\\MVI_0033.MOV (INCLUDE-origin; frames extracted at 8 fps: right index-point up beside head ~0.75s held, both hands chest palms-in ~1.25s, both palms-forward F-RING peak held 1.5-2.0s, then lower forward; full-res zoom 2026-12-14 confirms thumb-index ring on BOTH hands, three fingers extended) and cross-checked against MVI_0034.MOV. Web corroboration: docs/web_research_isl_explained.md §1/§5 (ISH Shiksha + Never Stop Learning show the same bilateral F-ring palms-forward hold — INCLUDE form matches, earlier open-spread reading was a low-resolution error). Single-signer evidence; regional variant unverified.",
    note: "SEQUENCE (not one static pose): (1) RIGHT index-point raised beside the head, index vertical, held — glossed as the YOU/addressee component [inferred, web research §1.3 H1]; (2) both hands transit at chest, palms back toward signer; (3) both fRing ('super' thumb-index ring, three fingers extended) palms-forward at shoulder height, held; (4) lower forward to rest. Orientation: point palm-forward (index up), chest palms back, peak palms forward. Non-manual: neutral face in clip (no brow raise added — unverified for ISL greeting). Variety: F-ring confirmed in INCLUDE clip by full-res zoom (matches ISH/NSL lessons).",
    keyframes: [
      REST(),
      K(400, H([-0.21, 0.18, 0.2], "forward", "point")),
      K(300, H([-0.21, 0.18, 0.2], "forward", "point")),
      K(300, H([-0.15, 0.0, 0.27], "back", "flat"), {
        left: H([0.15, 0.0, 0.27], "back", "flat"),
      }),
      K(400, H([-0.23, 0.17, 0.32], "forward", "fRing", { spread: 0.85 }), {
        left: H([0.23, 0.17, 0.32], "forward", "fRing", { spread: 0.85 }),
      }),
      K(600, H([-0.23, 0.17, 0.32], "forward", "fRing", { spread: 0.85 }), {
        left: H([0.23, 0.17, 0.32], "forward", "fRing", { spread: 0.85 }),
      }),
      K(400, H([-0.19, -0.02, 0.38], "forward", "flat"), {
        left: H([0.19, -0.02, 0.38], "forward", "flat"),
      }),
      REST(),
    ],
  },
  "what is your name": {
    label: "What is your name?",
    gloss: "what is your name",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 04qLwQo-2MM.mp4; " + SRC_WIKI_WH + ". Composite WHAT+YOUR+NAME reconstruction, not verified as a single lexicalised ISL form",
    note: "Composite (audit §5E/§5H): (1) YOU: index point toward addressee; (2) NAME: two-finger taps aligned over a left flat base hand; (3) WHAT: flat palm-up shrug, sentence-FINAL per IPSL question-word placement (research §3 #5). Non-manual: furrowed brows on WHAT (adopted wh convention, audit §S8), head tilt, mouth open/o. NOTE the standalone 'name' gloss was quarantined (research-X) — this NAME segment is the same unverified tap form, aligned to its base hand; clip check still required.",
    keyframes: [
      REST(),
      K(360, H([-0.02, 0.06, 0.42], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(340, H([0.09, 0.17, 0.28], "forward", "two", { fingerDirection: [0, -1, 0] }), {
        left: H([0.09, -0.03, 0.28], "up", "flat"), brow: "furrowed", mouth: "open",
      }),
      K(260, H([0.09, 0.13, 0.28], "forward", "two", { fingerDirection: [0, -1, 0] }), {
        left: H([0.09, -0.03, 0.28], "up", "flat"), brow: "furrowed", mouth: "open", repeat: 2,
      }),
      K(340, H([-0.06, 0.06, 0.34], "up", "flat"), { brow: "furrowed", mouth: "o", head: { tilt: 10 } }),
      K(300, H([-0.06, 0.11, 0.34], "up", "flat"), { brow: "furrowed", mouth: "o", head: { tilt: 10 } }),
      REST(),
    ],
  },
  "how much": {
    label: "How much?",
    gloss: "how much",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 4QkxfvOC3go_1.mp4 FRAME-CHECKED by main agent 2026-12-14 (8 fps + full-res zoom: one-handed right pinch thumb-rub at chest ~1.4s, then opens palm-up ~1.75s; furrowed brows + open mouth at start). This supersedes the research §3 #32 two-handed proposal for this variety (audit §5H had flagged clip-check-first).",
    note: "Handshape: right pinch (thumb rubbing fingertips — money/amount rub), then opens to flat palm-up. Location: chest height, one-handed. Movement: thumb-rub oscillation encoded via alternating per-finger curls + repeat:2 (KF1 closed pinch <-> KF2 looser pinch), then open flat palm-up finish. Orientation: palm up. Non-manual: furrowed brows + open mouth at start, neutral at open finish.",
    keyframes: [
      REST(),
      K(380, H([-0.08, 0.02, 0.32], "up", "pinch", { fingers: { thumb: 0.5, index: 0.7, middle: 0.95, ring: 1, pinky: 1 } }), { brow: "furrowed", mouth: "open" }),
      K(240, H([-0.06, 0.03, 0.34], "up", "pinch", { fingers: { thumb: 0.25, index: 0.45, middle: 0.8, ring: 0.9, pinky: 0.95 } }), { brow: "furrowed", mouth: "open", repeat: 2 }),
      K(320, H([-0.08, 0.04, 0.36], "up", "flat")),
      REST(),
    ],
  },
  "what time": {
    label: "What time?",
    gloss: "what time",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip KcJguZ4bFWU_1.mp4. Composite WHAT+TIME (wrist-circle) reconstruction, not verified",
    note: "Composite: (1) WHAT: flat palm-up shrug (aligned to standalone 'what', audit §5H); (2) TIME: index traces a CLOSED small circle over the opposite wrist (left flat base, audit §5D octagon, reach-safe). Orientation: right palm down. Non-manual: furrowed brows (wh convention). Note IPSL would place WHAT last; this keeps the common English-order card form — documented deviation.",
    keyframes: [
      REST(),
      K(340, H([-0.06, 0.06, 0.34], "up", "flat"), { brow: "furrowed", mouth: "o", head: { tilt: 10 } }),
      K(300, H([-0.06, 0.11, 0.34], "up", "flat"), { brow: "furrowed", mouth: "o", head: { tilt: 10 } }),
      K(360, H([0.11, -0.04, 0.31], "down", "point"), {
        left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open",
      }),
      K(180, H([0.135, -0.049, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      K(180, H([0.145, -0.07, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      K(180, H([0.135, -0.091, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      K(180, H([0.11, -0.1, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      K(180, H([0.085, -0.091, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      K(180, H([0.075, -0.07, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      K(180, H([0.085, -0.049, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      K(180, H([0.11, -0.04, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat"), brow: "furrowed", mouth: "open" }),
      REST(),
    ],
  },
  "good morning": {
    label: "Good morning",
    gloss: "good morning",
    confidence: "needs-review",
    source: "Frame-checked by main agent 2026-12-14 against user-provided training_data\\51. Good Morning\\MVI_0042.MOV (INCLUDE-origin; 8 fps + full-res zoom: chest cupped transit ~0.75s, right hand rises beside head ~1.0s into a thumb-index RING ('super/OK' F-hand, other fingers extended) held through ~1.75s, then lowers forward/down) and cross-checked against MVI_0043.MOV zoom (same ring form, same signer). The earlier open-spread reading was a low-resolution error, corrected 2026-12-14 per user flag. Single-signer evidence; regional variant unverified. NOTE: not a GOOD+MORNING composite and not a sunrise mime — the recorded sign is a held greeting hand beside the head (movement differs from 'hello' wave: no side-to-side wave).",
    note: "Handshape: right fRing — thumb tip meets index tip forming a ring ('super/OK' F-hand), middle/ring/pinky extended and spread (full-res zoom frame-checked). Location: beside the head at face height (signer's right). Movement: brief chest cupped palm-up transit (dense 8fps re-check 2026-12-14: hand passes chest cupped ~0.75s en route up; ISH lesson frame shows this chest phase held longer — variant), rise beside head into the ring hold, HOLD, then slight lower/forward present, then rest. Left hand stays at rest. Orientation: palm forward. Non-manual: broad smile in clip; brows/head neutral.",
    keyframes: [
      REST(),
      K(250, H([-0.1, -0.02, 0.3], "up", "cup"), { mouth: "smile" }),
      K(450, H([-0.24, 0.24, 0.24], "forward", "fRing", { spread: 0.85 }), { mouth: "smile" }),
      K(600, H([-0.24, 0.24, 0.24], "forward", "fRing", { spread: 0.85 }), { mouth: "smile" }),
      K(350, H([-0.2, 0.12, 0.34], "forward", "fRing", { spread: 0.7 }), { mouth: "smile" }),
      REST(),
    ],
  },
  "good afternoon": {
    label: "Good afternoon",
    gloss: "good afternoon",
    confidence: "needs-review",
    source: "Frame-checked by main agent 2026-12-14 against user-provided training_data\\52. Good afternoon\\MVI_0046.MOV (INCLUDE-origin; 8 fps + full-res zoom: right hand rises through chest to a HIGH point above the head ~0.9s, settles to beside-head thumb-index RING ('super/OK' F-hand) hold ~1.25-2.0s, then lowers forward/down) and cross-checked against MVI_0047.MOV (same arc + ring, same signer). Single-signer evidence; regional variant unverified. Contrast with 'good morning': afternoon rises ABOVE head height first (midday), morning rises only to beside-head height.",
    note: "Handshape: right fRing — thumb tip meets index tip forming a ring, middle/ring/pinky extended and spread (full-res zoom frame-checked; high transit frame is motion-blurred). Location: transit chest -> HIGH above beside the head -> settle beside the head at face height. Movement: rise high (midday) -> settle down to beside-head ring hold (~0.75s) -> lower forward -> rest. Left hand stays at rest. Orientation: palm forward. Non-manual: mouth open at high point in clip, smile during hold.",
    keyframes: [
      REST(),
      K(250, H([-0.1, -0.02, 0.3], "up", "cup")),
      K(400, H([-0.25, 0.33, 0.26], "forward", "fRing", { spread: 0.85 }), { mouth: "open" }),
      K(350, H([-0.24, 0.24, 0.24], "forward", "fRing", { spread: 0.85 }), { mouth: "smile" }),
      K(600, H([-0.24, 0.24, 0.24], "forward", "fRing", { spread: 0.85 }), { mouth: "smile" }),
      K(350, H([-0.2, 0.12, 0.34], "forward", "fRing", { spread: 0.7 }), { mouth: "smile" }),
      REST(),
    ],
  },

  // ---- Pronouns / deictic ----
  you: {
    label: "You",
    gloss: "you",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip QE4UkDB3MyE.mp4; " + SRC_INCLUDE,
    note: "Handshape: point (index extended). Location: neutral space, pointing forward (+Z) toward the addressee. Movement: small forward thrust. Orientation: palm down, index toward viewer. Non-manual: neutral gaze. Pointing-to-addressee is the standard deictic pattern; exact ISL hand orientation still needs clip review.",
    keyframes: [
      REST(),
      K(380, H([-0.02, 0.06, 0.4], "down", "point")),
      K(240, H([-0.02, 0.06, 0.42], "down", "point")),
      REST(),
    ],
  },
  i: {
    label: "I",
    gloss: "i",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip P-k3HOBisv8_1.mp4; " + SRC_INCLUDE + " (i)",
    note: "Handshape: point (index extended, thumb to chest). Location: signer's own chest. Movement: tap/point to chest (repeat:2 = tap-tap). Orientation: palm inward (medial) with fingerDirection [0,0,-1] so the INDEX points back at the chest (audit §5B — palm enum alone points fingers up). Non-manual: neutral. First-person point to chest; confirm against clip.",
    keyframes: [
      REST(),
      K(380, H([-0.06, -0.02, 0.32], "inward", "point", { fingerDirection: [0, 0, -1] })),
      K(240, H([-0.06, -0.02, 0.29], "inward", "point", { fingerDirection: [0, 0, -1] }), { repeat: 2 }),
      REST(),
    ],
  },
  me: {
    label: "Me",
    gloss: "me",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 1f6OchgCQrE.mp4 (separate CISLR gloss from 'i', so the spoken-English distinction may map to a distinct form; encoded here like 'i' pending clip review)",
    note: "Handshape: point to chest (as 'i'). Location: signer's chest, slightly lower. Movement: point/tap. Orientation: palm inward. Non-manual: neutral. FLAG: CISLR lists 'me' as its own clip — reviewer must check whether ISL distinguishes it (e.g. thumb-to-chest) from 'i'.",
    keyframes: [
      REST(),
      K(380, H([-0.06, -0.06, 0.32], "inward", "point", { fingerDirection: [0, 0, -1] })),
      K(240, H([-0.06, -0.06, 0.29], "inward", "point", { fingerDirection: [0, 0, -1] }), { repeat: 2 }),
      REST(),
    ],
  },
  here: {
    label: "Here",
    gloss: "here",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip u3CQB1epJcM_1.mp4",
    note: "Handshape: flat, palm down. Location: centre of signing space, low. Movement: present the spot then tap down. Orientation: palm down. Non-manual: slight head pitch (presenting).",
    keyframes: [
      REST(),
      K(380, H([0.0, -0.12, 0.36], "down", "flat"), { head: { pitch: 6 } }),
      K(240, H([0.0, -0.19, 0.36], "down", "flat"), { head: { pitch: 6 }, repeat: 2 }),
      REST(),
    ],
  },

  // ---- Needs / requests ----
  need: {
    label: "Need",
    gloss: "need",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip Z1rwaj311WE_1.mp4. Two-finger pull-down form is best-effort — HIGH uncertainty, check clip",
    note: "Handshape: two (index+middle). Location: chest-height signing space. Movement: pull down/back toward body twice. Orientation: palm down. Non-manual: slight brow furrow (urgency/wanting).",
    keyframes: [
      REST(),
      K(360, H([-0.1, 0.02, 0.32], "down", "two"), { brow: "furrowed" }),
      K(300, H([-0.1, -0.09, 0.26], "down", "two"), { brow: "furrowed", repeat: 2 }),
      REST(),
    ],
  },
  want: {
    label: "Want",
    gloss: "want",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip Fjx9s0fJjEA_1.mp4. Grasping pull-to-chest form is best-effort, check clip",
    note: "Handshape: cup. Location: signing space moving toward chest. Movement: grasping pull inward (wanting to take/have). Orientation: palm up, fingers curling. Non-manual: neutral to slight furrow.",
    keyframes: [
      REST(),
      K(360, H([-0.06, 0.0, 0.34], "up", "cup", { fingers: { thumb: 0.3, index: 0.35, middle: 0.35, ring: 0.4, pinky: 0.45 } })),
      K(340, H([-0.06, -0.02, 0.2], "up", "cup", { fingers: { thumb: 0.6, index: 0.85, middle: 0.85, ring: 0.9, pinky: 0.95 } }), { brow: "furrowed" }),
      REST(),
    ],
  },
  help: {
    label: "Help",
    gloss: "help",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip E91cfQBn8_4_1.mp4. Two-handed lift/support form is best-effort, check clip",
    note: "Handshape: both flat, stacked (right flat palm-down on left flat palm-up, Δy≈3cm = palm thickness, same x/z). Location: chest-height centre (right wrist crosses midline over the left hand by design). Movement: BOTH hands lift together (lifting/helping up). Orientation: right palm down, left palm up. Non-manual: neutral, slight lean-in. [Audit §5E restack; previous fist-base/one-hand-lift form replaced.]",
    keyframes: [
      REST(),
      K(380, H([0.05, -0.01, 0.3], "down", "flat"), {
        left: H([0.05, -0.04, 0.3], "up", "flat"),
      }),
      K(400, H([0.05, 0.09, 0.32], "down", "flat"), {
        left: H([0.05, 0.06, 0.32], "up", "flat"),
        torso: { lean: 4 },
      }),
      REST(),
    ],
  },
  water: {
    label: "Water",
    gloss: "water",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 5FSC6Og1RBQ_2.mp4. Form aligned to research §3 #9 proposal (cup-to-mouth drinking, audit §5H); previous three-at-chin form removed (its fingertips rendered at forehead height)",
    note: "Handshape: cup, palm up. Location: signing space to mouth. Movement: cupped hand rises to the mouth and tilts as if drinking. Orientation: palm up, fingers forward. Non-manual: mouth neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.05, 0.06, 0.28], "up", "cup")),
      K(340, H([-0.05, 0.11, 0.2], "up", "cup")),
      K(300, H([-0.05, 0.09, 0.22], [0, 0.7, -0.7], "cup", { fingerDirection: [0, 0.7, 0.7] })),
      REST(),
    ],
  },
  food: {
    label: "Food",
    gloss: "food",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip IVY4EYIVHMI.mp4. Hand-to-mouth form is best-effort, check clip",
    note: "Handshape: pinch. Location: mouth. Movement: fingertips brought to mouth twice (eating motion). Orientation: palm inward toward mouth. Non-manual: neutral; mouth may mime chewing.",
    keyframes: [
      REST(),
      K(360, H([-0.04, 0.1, 0.22], "inward", "pinch", { fingerDirection: [0, 0, -1] })),
      K(300, H([-0.06, 0.0, 0.33], "inward", "pinch", { fingerDirection: [0, 0, -1] })),
      K(300, H([-0.04, 0.1, 0.22], "inward", "pinch", { fingerDirection: [0, 0, -1] }), {}),
      REST(),
    ],
  },
  eat: {
    label: "Eat",
    gloss: "eat",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip Cgs1MibMXJ0.mp4 (separate gloss from 'food'; encoded as repeated hand-to-mouth action, check clip for ISL noun/verb distinction)",
    note: "Handshape: cup/pinch scooping. Location: signing space to mouth. Movement: repeated scooping motion hand-to-mouth (verb/action, vs the noun 'food' tap). Orientation: palm up scooping to inward at mouth. Non-manual: mouth open slightly.",
    keyframes: [
      REST(),
      K(340, H([-0.06, -0.02, 0.34], "up", "cup", { fingers: { thumb: 0.2, index: 0.3, middle: 0.3, ring: 0.35, pinky: 0.4 } }), { mouth: "open" }),
      K(300, H([-0.04, 0.1, 0.22], "inward", "cup", { fingerDirection: [0, 0, -1], pinch: 0.85, fingers: { thumb: 0.4, index: 0.7, middle: 0.7, ring: 0.75, pinky: 0.8 } }), { mouth: "open" }),
      K(280, H([-0.06, -0.02, 0.34], "up", "cup", { fingers: { thumb: 0.2, index: 0.3, middle: 0.3, ring: 0.35, pinky: 0.4 } }), { mouth: "open" }),
      K(300, H([-0.04, 0.1, 0.22], "inward", "cup", { fingerDirection: [0, 0, -1], pinch: 0.85, fingers: { thumb: 0.4, index: 0.7, middle: 0.7, ring: 0.75, pinky: 0.8 } }), { mouth: "open" }),
      REST(),
    ],
  },
  hungry: {
    label: "Hungry",
    gloss: "hungry",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip dguva7pmiNk_1.mp4. Throat-to-chest slide is best-effort, check clip",
    note: "Handshape: flat (research form, audit §5A). Location: throat sliding down to chest/stomach. Movement: downward slide throat->chest. Orientation: palm back (toward body). Non-manual: mouth slightly open, neutral-longing expression.",
    keyframes: [
      REST(),
      K(360, H([-0.04, 0.14, 0.18], "back", "flat"), { mouth: "open" }),
      K(420, H([-0.04, -0.06, 0.2], "back", "flat"), { mouth: "open" }),
      REST(),
    ],
  },
  please: {
    label: "Please",
    gloss: "please",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip iGDJKo1-w5k.mp4. Chest-circle form is best-effort, check clip",
    note: "Handshape: flat. Location: chest. Movement: small CLOSED circles rubbed on chest (8-point loop, audit §5D; polite request marker). Orientation: palm back (toward chest — fixes edge-on blade silhouette). Non-manual: slight head bow, gentle smile.",
    keyframes: [
      REST(),
      K(360, H([0.0, 0.0, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([0.039, -0.015, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([0.055, -0.05, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([0.039, -0.085, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([0.0, -0.1, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([-0.039, -0.085, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([-0.055, -0.05, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([-0.039, -0.015, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      K(180, H([0.0, 0.0, 0.2], "back", "flat"), { head: { pitch: 5 }, mouth: "smile" }),
      REST(),
    ],
  },
  wait: {
    label: "Wait",
    gloss: "wait",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 5WjkSj17yjE_1.mp4. Two-handed wiggle form is best-effort, check clip",
    note: "Handshape: both openSpread, fingers spread. Location: both hands raised in signing space. Movement: fingers STAY spread (clip-checked 5WjkSj17yjE: spread held throughout, no closing); slight finger-curl wiggle (alternating fingers curls KF1<->KF2 via repeat:2) + small in-out hand pulse, meaning hold on. Orientation: palms forward. Non-manual: furrowed brows + mouth pursed/open in clip (brow neutral kept here, mouth pursed kept).",
    keyframes: [
      REST(),
      K(360, H([-0.2, 0.1, 0.33], "forward", "openSpread", { spread: 0.85, fingers: { thumb: 0.05, index: 0, middle: 0, ring: 0, pinky: 0 } }), {
        left: H([0.2, 0.1, 0.33], "forward", "openSpread", { spread: 0.85, fingers: { thumb: 0.05, index: 0, middle: 0, ring: 0, pinky: 0 } }), mouth: "pursed",
      }),
      K(280, H([-0.15, 0.1, 0.35], "forward", "openSpread", { spread: 0.85, fingers: { thumb: 0.05, index: 0.45, middle: 0.45, ring: 0.45, pinky: 0.45 } }), {
        left: H([0.15, 0.1, 0.35], "forward", "openSpread", { spread: 0.85, fingers: { thumb: 0.05, index: 0.45, middle: 0.45, ring: 0.45, pinky: 0.45 } }), mouth: "pursed", repeat: 2,
      }),
      REST(),
    ],
  },
  repeat: {
    label: "Repeat",
    gloss: "repeat",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip HNF-z7j8p0A.mp4. Circling-over-base form is best-effort, check clip",
    note: "Handshape: left fist base (palm up), right flat. Location: centre signing space, right hand above left fist. Movement: right hand traces a CLOSED circular loop over the base fist (8-point loop, audit §5D; single loop — loop count unverified). Orientation: right palm down. Non-manual: neutral, slight head tilt.",
    keyframes: [
      REST(),
      K(360, H([0.07, 0.01, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.112, -0.002, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.13, -0.03, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.112, -0.058, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.07, -0.07, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.028, -0.058, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.01, -0.03, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.028, -0.002, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      K(180, H([0.07, 0.01, 0.32], "down", "flat"), { left: H([0.09, -0.07, 0.29], "up", "fist"), head: { tilt: 5 } }),
      REST(),
    ],
  },
  again: {
    label: "Again",
    gloss: "again",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip aO1B2sAfigI.mp4 (separate CISLR gloss from 'repeat'; encoded as index circling over base hand, check clip for the actual ISL distinction)",
    note: "Handshape: right point, left flat base palm-up. Location: centre signing space. Movement: index traces a CLOSED circular loop over the base hand (8-point loop, audit §5D; once more). Orientation: right palm down. Non-manual: neutral. FLAG: CISLR lists 'again' separately from 'repeat' — reviewer must check both clips (distinctness unverified).",
    keyframes: [
      REST(),
      K(360, H([0.07, 0.01, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.112, -0.002, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.13, -0.03, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.112, -0.058, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.07, -0.07, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.028, -0.058, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.01, -0.03, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.028, -0.002, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      K(180, H([0.07, 0.01, 0.32], "down", "point"), { left: H([0.1, -0.08, 0.3], "up", "flat") }),
      REST(),
    ],
  },
  go: {
    label: "Go",
    gloss: "go",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip PQoocuBF2f8_1.mp4. Two-finger walking-away form is best-effort, check clip",
    note: "Handshape: two (index+middle as walking legs). Location: low centre signing space moving forward (+Z, away from signer toward/past viewer) and down. Movement: departing step away. Orientation: palm down. Non-manual: neutral, slight torso yaw in direction of travel.",
    keyframes: [
      REST(),
      K(360, H([-0.08, -0.08, 0.3], "down", "two")),
      K(420, H([-0.08, -0.14, 0.42], "down", "two"), { torso: { yaw: -6 } }),
      REST(),
    ],
  },
  // QUARANTINED (audit §5C): derived "going" entry deleted — 99.3% reach and no
  // standalone clip; the text engine's -ing rule maps going→go anyway.
  come: {
    label: "Come",
    gloss: "come",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip HSEV-Y2g3A8.mp4. Beckoning pull-in form is best-effort, check clip",
    note: "Handshape: cup, fingers curling. Location: signing space in front, moving toward chest. Movement: beckoning pull-in repeated (come toward signer). Orientation: palm up. Non-manual: neutral-inviting, slight lean back then in.",
    keyframes: [
      REST(),
      K(360, H([-0.04, 0.02, 0.44], "up", "cup", { fingers: { thumb: 0.3, index: 0.3, middle: 0.3, ring: 0.35, pinky: 0.4 } }), { torso: { lean: -3 } }),
      K(320, H([-0.04, 0.0, 0.24], "up", "cup", { fingers: { thumb: 0.55, index: 0.85, middle: 0.85, ring: 0.9, pinky: 0.95 } }), { torso: { lean: 2 }, repeat: 2 }),
      REST(),
    ],
  },

  // ---- Questions ----
  where: {
    label: "Where?",
    gloss: "where",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 8wgrPnyzpMw.mp4; " + SRC_WIKI_WH + ". Side-to-side index sweep is best-effort, check clip",
    note: "Handshape: point. Location: signing space sweeping left-right (reach-safe symmetric endpoints ±0.14, audit §5C — previous crossed target was 103.5% unreachable). Movement: index sweeps side to side (searching for place). Orientation: palm down. Non-manual: furrowed brows (wh convention §S8), head turns with the sweep (yaw -15/+15), mouth open. IPSL typically places WHERE sentence-finally.",
    keyframes: [
      REST(),
      K(340, H([-0.14, 0.1, 0.3], "down", "point"), { brow: "furrowed", mouth: "open", head: { yaw: -15 } }),
      K(320, H([0.14, 0.1, 0.3], "down", "point"), { brow: "furrowed", mouth: "open", head: { yaw: 15 } }),
      K(320, H([-0.14, 0.1, 0.3], "down", "point"), { brow: "furrowed", mouth: "open", head: { yaw: -15 } }),
      REST(),
    ],
  },
  what: {
    label: "What?",
    gloss: "what",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 4accXsYqRnA.mp4; " + SRC_WIKI_WH + ". Form aligned to research §3 #34 proposal (audit §5H); previous pinch-shake removed pending clip check",
    note: "Handshape: flat. Location: chest-height signing space. Movement: palm-up shrug lift (small rise and settle). Orientation: palm up. Non-manual: furrowed brows (wh convention), head tilt, mouth o (question). IPSL typically places WHAT sentence-finally.",
    keyframes: [
      REST(),
      K(340, H([-0.06, 0.06, 0.34], "up", "flat"), { brow: "furrowed", mouth: "o", head: { tilt: 10 } }),
      K(300, H([-0.06, 0.11, 0.34], "up", "flat"), { brow: "furrowed", mouth: "o", head: { tilt: 10 } }),
      K(280, H([-0.06, 0.06, 0.34], "up", "flat"), { brow: "furrowed", mouth: "o", head: { tilt: 10 } }),
      REST(),
    ],
  },
  who: {
    label: "Who?",
    gloss: "who",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip O8jMsqDMiRE.mp4; " + SRC_WIKI_WH + ". Form simplified to research §3 #35 proposal (audit §5H); chin-circle removed (invented, fingertips rendered at forehead)",
    note: "Handshape: point. Location: front of chest/face presenting outward. Movement: point rises then presents forward (asking which person). Orientation: palm down (index toward viewer). Non-manual: furrowed brows (wh convention), mouth open.",
    keyframes: [
      REST(),
      K(340, H([-0.04, 0.1, 0.3], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(360, H([0.0, 0.1, 0.4], "down", "point"), { brow: "furrowed", mouth: "open" }),
      REST(),
    ],
  },
  when: {
    label: "When?",
    gloss: "when",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip mPZ37Qlg4B8.mp4; " + SRC_WIKI_WH + ". Circling-index form is best-effort, check clip",
    note: "Handshape: point. Location: small circle in front of chest (clock/time cycle). Movement: index traces a CLOSED clockwise circle (8-point loop, audit §5D). Orientation: palm down. Non-manual: furrowed brows (wh convention), mouth open (question).",
    keyframes: [
      REST(),
      K(360, H([-0.04, 0.135, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([0.02, 0.112, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([0.045, 0.055, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([0.02, -0.002, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([-0.04, -0.025, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([-0.1, -0.002, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([-0.125, 0.055, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([-0.1, 0.112, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      K(180, H([-0.04, 0.135, 0.35], "down", "point"), { brow: "furrowed", mouth: "open" }),
      REST(),
    ],
  },
  why: {
    label: "Why?",
    gloss: "why",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 7bqtiz4KRnE.mp4; " + SRC_WIKI_WH + ". Forehead-to-forward two-finger form is best-effort, check clip",
    note: "Handshape: point at temple (audit §5B), then two moving down-forward. Location: forehead/temple moving down-forward. Movement: fingertip touches temple (fingerDirection [0,0,-1] aims index AT the temple, palm inward ⊥) then moves out/down (reason from the head). Orientation: palm inward at temple with explicit fingerDirection. Non-manual: furrowed brows (puzzled why), head tilt, mouth open.",
    keyframes: [
      REST(),
      K(360, H([-0.13, 0.24, 0.22], "inward", "point", { fingerDirection: [0, 0, -1] }), { brow: "furrowed", mouth: "open", head: { tilt: 8 } }),
      K(180, H([-0.13, 0.24, 0.27], "inward", "point", { fingerDirection: [0, 0, -1] }), { brow: "furrowed", mouth: "open", head: { tilt: 8 } }),
      K(180, H([-0.13, 0.24, 0.22], "inward", "point", { fingerDirection: [0, 0, -1] }), { brow: "furrowed", mouth: "open", head: { tilt: 8 } }),
      K(400, H([-0.08, 0.08, 0.36], "down", "two"), { brow: "furrowed", mouth: "open", head: { tilt: 8 } }),
      REST(),
    ],
  },

  // ---- Negation / affirmation / cognition ----
  not: {
    label: "Not",
    gloss: "not",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip BEEOC2ZXhsg.mp4. Sideways brush-away form is best-effort, check clip",
    note: "Handshape: flat. Location: signing space brushing sideways away. Movement: palm-down brush to the side (pushing away = negation). Orientation: palm down. Non-manual: headshake (yaw oscillation), furrowed brows, pursed mouth. NEVER skip 'not' in text conversion (v1 rule).",
    keyframes: [
      REST(),
      K(340, H([-0.05, 0.06, 0.34], "down", "flat"), { brow: "furrowed", mouth: "pursed", head: { yaw: -12 } }),
      K(340, H([-0.28, 0.06, 0.36], "down", "flat"), { brow: "furrowed", mouth: "pursed", head: { yaw: 12 } }),
      K(280, H([-0.28, 0.06, 0.36], "down", "flat"), { brow: "furrowed", mouth: "pursed", head: { yaw: -12 } }),
      K(280, H([-0.28, 0.06, 0.36], "down", "flat"), { brow: "furrowed", mouth: "pursed", head: { yaw: 12 } }),
      REST(),
    ],
  },
  no: {
    label: "No",
    gloss: "no",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip CXEDTo1PXCg.mp4. Palm-forward side-to-side shake is best-effort, check clip",
    note: "Handshape: two (research §3 #7 form, audit §5H; previous flat-hand shake replaced). Location: chest-height signing space. Movement: shake hand side to side (no-no gesture). Orientation: palm forward (two = index+middle up, shaking). Non-manual: headshake (yaw -12/+12), furrowed brows, pursed mouth. Distinct from 'not' brush-away; verify both against clips.",
    keyframes: [
      REST(),
      K(320, H([-0.1, 0.08, 0.35], "forward", "two"), { brow: "furrowed", mouth: "pursed", head: { yaw: -12 } }),
      K(260, H([0.08, 0.08, 0.35], "forward", "two"), { brow: "furrowed", mouth: "pursed", head: { yaw: 12 } }),
      K(260, H([-0.1, 0.08, 0.35], "forward", "two"), { brow: "furrowed", mouth: "pursed", head: { yaw: -12 } }),
      REST(),
    ],
  },
  yes: {
    label: "Yes",
    gloss: "yes",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip LAT-u9Ww5ZU.mp4. Nodding thumbsUp form is best-effort — check clip (ISL YES variants include fist-nod forms)",
    note: "Handshape: thumbsUp. Location: chest-height signing space. Movement: hand nods down-up-down like a head nodding yes. Orientation: palm forward/inward, thumb up. Non-manual: head pitch nod synced with hand, smile.",
    keyframes: [
      REST(),
      K(340, H([-0.08, 0.07, 0.32], "forward", "thumbsUp"), { mouth: "smile", head: { pitch: -3 } }),
      K(260, H([-0.08, -0.02, 0.34], "forward", "thumbsUp"), { mouth: "smile", head: { pitch: 7 } }),
      K(260, H([-0.08, 0.07, 0.32], "forward", "thumbsUp"), { mouth: "smile", head: { pitch: -3 } }),
      K(260, H([-0.08, -0.02, 0.34], "forward", "thumbsUp"), { mouth: "smile", head: { pitch: 7 } }),
      K(260, H([-0.08, 0.07, 0.32], "forward", "thumbsUp"), { mouth: "smile", head: { pitch: -3 } }),
      REST(),
    ],
  },
  understand: {
    label: "Understand",
    gloss: "understand",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip -rahbCV2Pp4.mp4; location (head) supported by IPSL grammar summary en.wikipedia.org/wiki/Indian_Sign_Language (checked: think/know/understand share head place). Exact handshape/movement NOT verified",
    note: "Handshape: point. Location: forehead/temple (head place shared by think/know/understand in IPSL — research-sourced location, audit §5B). Movement: fingertip taps temple (fingerDirection [0,0,-1] aims index AT the temple, palm inward ⊥) then flicks forward/up (idea emerging). Orientation: palm inward + explicit fingerDirection at temple, down/forward on flick. Non-manual: furrowed brows at tap (concentration), then neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.13, 0.26, 0.22], "inward", "point", { fingerDirection: [0, 0, -1] }), { brow: "furrowed" }),
      K(380, H([-0.1, 0.32, 0.34], "down", "point"), { brow: "neutral" }),
      REST(),
    ],
  },

  // ---- People / places / things ----
  home: {
    label: "Home",
    gloss: "home",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 3SRihi99gjc_1.mp4. Chin-touch-to-roof two-handed form is best-effort, check clip",
    note: "Handshape: both flat. Location: fingertips touch chin/cheeks then rise to form a roof overhead-centre with fingertips MEETING at the peak (audit §5B: vector palms + fingerDirection toward [0,0.36,0.27] — enum-only palms cannot form a roof). Orientation: palm back at chin; roof palms [±0.8,-0.6,0] facing down-inward, fingers pointing up-inward to the peak. Non-manual: neutral/warm smile.",
    keyframes: [
      REST(),
      K(360, H([-0.07, 0.14, 0.16], "back", "flat"), {
        left: H([0.07, 0.14, 0.16], "back", "flat"),
      }),
      K(420, H([-0.107, 0.218, 0.27], [0.8, -0.6, 0], "flat", { fingerDirection: [0.6, 0.8, 0] }), {
        left: H([0.107, 0.218, 0.27], [-0.8, -0.6, 0], "flat", { fingerDirection: [-0.6, 0.8, 0] }), mouth: "smile",
      }),
      K(550, H([-0.107, 0.218, 0.27], [0.8, -0.6, 0], "flat", { fingerDirection: [0.6, 0.8, 0] }), {
        left: H([0.107, 0.218, 0.27], [-0.8, -0.6, 0], "flat", { fingerDirection: [-0.6, 0.8, 0] }), mouth: "smile",
      }),
      REST(),
    ],
  },
  // QUARANTINED (audit §S7/#29): "doctor" removed — wrist-pulse-tap is an ASL-transfer
  // guess (research-X). Shows "No sign: doctor" until clip -5lgXJQG0EM_1.mp4 is checked.
  // NOTE (main-agent integration, 2026-12-14): "toilet" was REMOVED here. Its only
  // proposal was a sitting-mime guess with no ISL source description (research
  // row X: omit until checked — docs/isl_sign_research.md §3 #30). Showing a
  // placeholder mime would violate the project's never-show-a-wrong-sign rule,
  // so the text engine now correctly reports "No sign: toilet" until a reviewer
  // checks the CISLR clip 8gg1c5ZzWQc_1.mp4 and encodes the real form.
  // QUARANTINED (audit §S7/#31): standalone "name" removed (research-X, no confident
  // proposal; its taps missed the base hand by 11cm). The NAME segment inside the
  // "what is your name" composite was aligned to its base hand instead (see there).
  time: {
    label: "Time",
    gloss: "time",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 4K-4FU5l7cY_1.mp4; " + SRC_INCLUDE + " (time). Wrist-circle form is best-effort, check clip",
    note: "Handshape: right point circling, left flat palm-up base. Location: over the left wrist (watch/pulse area). Movement: index traces a CLOSED small circle around the wrist (8-point loop, reach-safe, audit §5C/§5D — previous loop hit 99.6% reach). Orientation: right palm down. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([0.11, -0.04, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.135, -0.049, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.145, -0.07, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.135, -0.091, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.11, -0.1, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.085, -0.091, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.075, -0.07, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.085, -0.049, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      K(180, H([0.11, -0.04, 0.31], "down", "point"), { left: H([0.13, -0.08, 0.31], "up", "flat") }),
      REST(),
    ],
  },

  // ---- Descriptors ----
  good: {
    label: "Good",
    gloss: "good",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip DG2hfDpWdMQ_1.mp4; " + SRC_INCLUDE + " (good). ThumbsUp press-down form is best-effort, check clip",
    note: "Handshape: flatThumbsUp (flat hand, thumb extended — common in ISL). Location: chest-height signing space. Movement: press down slightly (positive/approval). Orientation: palm forward. Non-manual: smile, slight nod.",
    keyframes: [
      REST(),
      K(360, H([-0.08, 0.03, 0.3], "forward", "flatThumbsUp"), { mouth: "smile" }),
      K(300, H([-0.08, -0.04, 0.32], "forward", "flatThumbsUp"), { mouth: "smile", head: { pitch: 4 } }),
      REST(),
    ],
  },
  alright: {
    label: "Alright",
    gloss: "alright",
    confidence: "needs-review",
    source: SRC_INCLUDE + " (alright); local v1 clip videos/alright.mp4 (uid MVI_9989). ThumbsUp form is best-effort, check clip",
    note: "Handshape: thumbsUp. Location: chest-height signing space. Movement: small forward/down thrust (OK/all-right). Orientation: palm forward. Non-manual: smile, nod. See also 'fine' — CISLR lists both glosses; reviewer must check if ISL distinguishes them.",
    keyframes: [
      REST(),
      K(360, H([-0.08, 0.03, 0.31], "forward", "thumbsUp"), { mouth: "smile" }),
      K(300, H([-0.08, 0.0, 0.38], "forward", "thumbsUp"), { mouth: "smile", head: { pitch: 5 } }),
      REST(),
    ],
  },
  fine: {
    label: "Fine",
    gloss: "fine",
    confidence: "needs-review",
    source: SRC_CISLR + " — clip 23kjqyecBwE.mp4. Flat-hand-thumbsUp forward form is best-effort, check clip",
    note: "Handshape: flatThumbsUp. Location: chest-height signing space moving slightly forward. Movement: gentle forward presentation (fine/OK). Orientation: palm forward. Non-manual: smile, slight nod. Distinction from 'alright' not verified.",
    keyframes: [
      REST(),
      K(360, H([-0.08, 0.04, 0.3], "forward", "flatThumbsUp"), { mouth: "smile" }),
      K(320, H([-0.08, 0.02, 0.38], "forward", "flatThumbsUp"), { mouth: "smile", head: { pitch: 4 } }),
      REST(),
    ],
  },
};

// The 15 phrase cards from signbridge_v1_video/app.js (PHRASES), mapped to
// gloss sequences. Single-gloss phrases reference the lexicalised entries
// above; composite phrases follow v1's signGlosses exactly.
export const PHRASE_SEQUENCES = {
  hello: ["hello"],
  "thank you": ["thank you"],
  sorry: ["sorry"],
  "how are you": ["how are you"], // reinstated 2026-12-14 after frame-check vs MVI_0033.MOV (see entry)
  "what is your name": ["what is your name"],
  "do you need help": ["you", "need", "help"],
  "do you want water": ["you", "want", "water"],
  "are you hungry": ["you", "hungry"],
  "please wait": ["please", "wait"],
  "please repeat": ["please", "repeat"],
  // IPSL sentence-final wh-placement (research §3 #15, audit §7.9): WHERE last.
  "where are you going": ["you", "go", "where"],
  "how much is it": ["how much"],
  "what time is it": ["what time"],
  "come here": ["come", "here"],
  "i don't understand": ["i", "not", "understand"],
};

// Computed from SIGNS at load time so the counts can never drift from the
// entries. Honest current state: 0 verified — see file header for what was
// and was not checked. Upgrade individual entries only after frame-by-frame
// comparison with the cited CISLR/INCLUDE/FDMSE-ISL clips.
export const DICTIONARY_META = {
  totalSigns: Object.keys(SIGNS).length,
  verifiedCount: Object.values(SIGNS).filter((s) => s.confidence === "verified").length,
  needsReviewCount: Object.values(SIGNS).filter((s) => s.confidence === "needs-review").length,
  notes:
    "0 of the signs are verified: gloss existence was checked against CISLR (HF dataset card + local reference index) and the INCLUDE label map, and IPSL grammar facts (head place for understand; question words typically final) against the Wikipedia IPSL summary, but no sign's exact handshape/movement/orientation was verified against a published phonological description or frame-checked video. All keyframes are best-effort reconstructions flagged needs-review; 'who', 'need' and 'water' carry the highest uncertainty. Quarantined during main-agent audit integration (docs/avatar_accuracy_audit.md §S7): 'toilet', 'doctor', standalone 'name', and derived 'going' were REMOVED until their cited clips are checked — those words now honestly show 'No sign: …'. ('how are you', 'good morning' and 'good afternoon' reinstated after frame-checks vs MVI_0033 / MVI_0042 / MVI_0046, all 2026-12-14.) Human review against the cited clips (filenames in each source field) is required before upgrading any entry to verified.",
};
