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
// 2026-12-15 vocabulary expansion: 59 signs added per docs/vocab_expansion_research.md (six excluded as unresolved).
// 2026-12-15 (later): 'my' + standalone 'name' (point-down-at-chest) frame-checked vs CISLR
// EI3Z7yP6_JQ / 3I1fwIgGXv8 / VfQpOfUkVg8 and added; 'my name is' phrase -> [my, name].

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
    note: "Composite (audit §5E/§5H): (1) YOU: index point toward addressee; (2) NAME: two-finger taps aligned over a left flat base hand; (3) WHAT: flat palm-up shrug, sentence-FINAL per IPSL question-word placement (research §3 #5). Non-manual: furrowed brows on WHAT (adopted wh convention, audit §S8), head tilt, mouth open/o. NOTE standalone 'name' (added 2026-12-15, point-down-at-chest form from its own clip) differs from this segment's tap-on-palm form, which matches the 'my name is' clip component; both documented, clip check for the tap segment still required.",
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
  my: {
    label: "My",
    gloss: "my",
    confidence: "needs-review",
    source: "Frame-checked by main agent 2026-12-15 vs CISLR clips EI3Z7yP6_JQ.mp4 (standalone 'my': right fist/thumb pressed to chest centre, held) and VfQpOfUkVg8.mp4 ('my name is' first component, same fist-to-chest hold; full-res zoom). Two signers agree.",
    note: "Handshape: fist (thumb over fingers against chest). Location: centre chest. Movement: rise to chest and HOLD pressing lightly, then rest. Orientation: palm back (back of hand to viewer, knuckles toward chest). Non-manual: neutral. Distinct from 'i'/'me' index point-to-chest: MY is the fist/thumb press.",
    keyframes: [
      REST(),
      K(420, H([-0.03, -0.02, 0.2], "back", "fist")),
      K(600, H([-0.03, -0.02, 0.2], "back", "fist")),
      REST(),
    ],
  },
  name: {
    label: "Name",
    gloss: "name",
    confidence: "needs-review",
    source: "Frame-checked by main agent 2026-12-15 vs CISLR clip 3I1fwIgGXv8.mp4 (standalone 'name': right index pointing DOWN-inward at the chest/name-tag area, held; full-res zoom). NOTE: inside 'my name is' (VfQpOfUkVg8) the NAME component is instead tapped on the left palm — both forms documented; this entry encodes the standalone clip form. Reinstated 2026-12-15 (was quarantined research-X before any clip check).",
    note: "Handshape: point (index extended diagonal down toward centre chest, other fingers curled). Location: right chest/name-tag area. Movement: raise and HOLD the down-point, then rest. Orientation: palm back with fingerDirection [0.6,-0.8,0] (index aims down-inward at chest; ⊥ to palm ✓). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(420, H([-0.16, 0.06, 0.24], "back", "point", { fingerDirection: [0.6, -0.8, 0] })),
      K(650, H([-0.16, 0.06, 0.24], "back", "point", { fingerDirection: [0.6, -0.8, 0] })),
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

  // ---- Vocabulary expansion 2026-12-15: Numbers (docs/vocab_expansion_research.md) ----
  // ISL number system (Zeshan 2000): 1-5 = that many extended fingers; 0 and 6-9 use
  // digit-derived special shapes; ten = sequential 1->0 in one hand. Six EXCLUDED
  // (handshape unreadable at 300x300 in both CISLR + STS-IN clips — see research).
  zero: {
    label: "Zero",
    gloss: "zero",
    confidence: "needs-review",
    source: "CISLR clip pwGHjBM_o0A.mp4 frame-checked (ring held 0.88-1.88s at right eye/forehead height; rise 0.62-0.88s, lower 2.00-2.25s; full-res peak crop: thumb-index ring, remaining fingers curled over ring). INC absent; FDMSE present (0/zero). Zeshan number system via en.wikipedia.org/wiki/Indo-Pakistani_Sign_Language. See docs/vocab_expansion_research.md.",
    note: "Handshape: right oShape (thumb-index ring, other fingers curled over the top; table curls thumb .45/index .78/middle .82/ring .9/pinky .92, pinch .9, spread 0). Location: beside right eye/forehead at face height. Movement: rise to ring, static hold, lower (finger movement: static shape, no wiggle/rub). Orientation: palm forward. Non-manual: mouth o (pursed) during hold, brow neutral, head 0. [Stage-3 screenshot fix: oShape ring still reads as a curled fist on the rig (no visible ring hole in any tested curl set) — overrides below (pinch 1.0, index .62, middle/ring/pinky 1.0, thumbOut -0.45) are the best tested approximation; flagged still-wrong for Deaf review / rig contact work in docs/stage3_verification.md.]",
    keyframes: [
      REST(),
      K(380, H([-0.14, 0.22, 0.26], "forward", "oShape", { spread: 0, pinch: 1.0, thumbOut: -0.45, fingers: { thumb: 0.4, index: 0.62, middle: 1, ring: 1, pinky: 1 } }), { mouth: "o" }),
      K(500, H([-0.14, 0.22, 0.26], "forward", "oShape", { spread: 0, pinch: 1.0, thumbOut: -0.45, fingers: { thumb: 0.4, index: 0.62, middle: 1, ring: 1, pinky: 1 } }), { mouth: "o" }),
      REST(),
    ],
  },
  one: {
    label: "One",
    gloss: "one",
    confidence: "needs-review",
    source: "CISLR clip lH6pT7nQb9A.mp4 frame-checked (index point up beside face held 0.75-1.38s; rise 0.62s, lower by 1.62s; peak crop: index vertical, other fingers curled, thumb curled across fingers). INC absent; FDMSE present (1/one). See docs/vocab_expansion_research.md.",
    note: "Handshape: right point (index extended up, others curled). Location: beside face at face height. Movement: rise, static hold, lower (finger movement: static point table). Orientation: palm forward (index up by default coupling). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(350, H([-0.13, 0.16, 0.26], "forward", "point")),
      K(450, H([-0.13, 0.16, 0.26], "forward", "point")),
      REST(),
    ],
  },
  two: {
    label: "Two",
    gloss: "two",
    confidence: "needs-review",
    source: "CISLR clip MhHOduyqKv4.mp4 frame-checked (two fingers up in spread V held 0.38-1.12s at chest/face height). INC absent; FDMSE present (2/two). See docs/vocab_expansion_research.md.",
    note: "Handshape: right two (index+middle extended, thumb .85, ring/pinky 1) with spread raised to 0.55 for the filmed open V. Location: chest/face height beside right cheek. Movement: rise, static hold, lower (finger movement: static). Orientation: palm forward. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(320, H([-0.12, 0.13, 0.27], "forward", "two", { spread: 0.55 })),
      K(450, H([-0.12, 0.13, 0.27], "forward", "two", { spread: 0.55 })),
      REST(),
    ],
  },
  three: {
    label: "Three",
    gloss: "three",
    confidence: "needs-review",
    source: "CISLR clip Sh3P9rHIKOM.mp4 frame-checked (three fingers up spread held 1.00-1.88s; pinky held down by thumb). INC absent; FDMSE present (3/three). See docs/vocab_expansion_research.md.",
    note: "Handshape: right three (index/middle/ring extended, pinky 1, thumb .85 holding pinky down) with spread 0.6 for the filmed splay. Location: chest/face height. Movement: rise, static hold, lower (finger movement: static). Orientation: palm forward. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([-0.12, 0.14, 0.27], "forward", "three", { spread: 0.6 })),
      K(480, H([-0.12, 0.14, 0.27], "forward", "three", { spread: 0.6 })),
      REST(),
    ],
  },
  four: {
    label: "Four",
    gloss: "four",
    confidence: "needs-review",
    source: "CISLR clip ouQmvo795rE.mp4 frame-checked (four fingers up spread held 1.38-2.62s, thumb curled across palm front; thumb opens at 2.75s on exit only). INC absent; FDMSE present (4/four). See docs/vocab_expansion_research.md.",
    note: "Handshape: right four (new rig shape = flat with fingers thumb 1/index 0/middle 0/ring 0/pinky 0, spread 0.55 — four extended fingers, thumb folded in front). Location: chest/face height. Movement: rise, static hold, lower (finger movement: static). Orientation: palm forward. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([-0.12, 0.14, 0.27], "forward", "four", { spread: 0.55, thumbOut: -0.6 })),
      K(550, H([-0.12, 0.14, 0.27], "forward", "four", { spread: 0.55, thumbOut: -0.6 })),
      REST(),
    ],
  },
  five: {
    label: "Five",
    gloss: "five",
    confidence: "needs-review",
    source: "CISLR clip BYnUpQfk3Ts.mp4 frame-checked (full open hand, all five digits extended+spread, held 1.12-2.25s). INC absent; FDMSE present (5/five). See docs/vocab_expansion_research.md.",
    note: "Handshape: right openSpread (all digits extended) with spread 0.85. Location: chest/face height. Movement: rise, static hold, lower (finger movement: static). Orientation: palm forward. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([-0.12, 0.14, 0.27], "forward", "openSpread", { spread: 0.85 })),
      K(550, H([-0.12, 0.14, 0.27], "forward", "openSpread", { spread: 0.85 })),
      REST(),
    ],
  },
  seven: {
    label: "Seven",
    gloss: "seven",
    confidence: "needs-review",
    source: "CISLR clip MZZ52lsCfSw.mp4 frame-checked (held 0.88-1.88s at right cheek: index hooked ~90deg over raised thumb forming an arch, middle/ring/pinky curled into fist below; three-frame zoom identical). INC absent; FDMSE present (7/seven). STS-IN has no video for seven. See docs/vocab_expansion_research.md.",
    note: "Handshape: right sevenArch (new rig shape = hook with fingers thumb .3/index .55/middle 1/ring 1/pinky 1, pinch .55, thumbOut -.2 — index arching over thumb = top of written 7). Location: right cheek height. Movement: rise, static arch hold, lower (finger movement: static arch, no wiggle). Orientation: palm forward. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.13, 0.13, 0.25], "forward", "sevenArch", { pinch: 1.0, thumbOut: 0.3, fingers: { thumb: 0.2, index: 0.7, middle: 1, ring: 1, pinky: 1 } })),
      K(550, H([-0.13, 0.13, 0.25], "forward", "sevenArch", { pinch: 1.0, thumbOut: 0.3, fingers: { thumb: 0.2, index: 0.7, middle: 1, ring: 1, pinky: 1 } })),
      REST(),
    ],
  },
  eight: {
    label: "Eight",
    gloss: "eight",
    confidence: "needs-review",
    source: "CISLR clip l_QL6DBEeFk.mp4 + STS-IN eight (media.spreadthesign.com/video/mp4/29/147301.mp4, different signer) frame-checked x2 signers, same form (palm forward, two fingers up in V on outer/pinky side, thumb extended sideways toward midline, other two fingers curled; held 1.12-2.25s CISLR). INC absent; FDMSE present (8/eight). See docs/vocab_expansion_research.md.",
    note: "Handshape: right eight (new rig shape = fingers thumb 0/index 1/middle 1/ring 0/pinky 0, spread 0.45, thumbOut 1.0 — outer two fingers up, inner two curled, thumb out medial). Location: chest/face height. Movement: rise, static hold, lower (finger movement: static). Orientation: palm forward. Non-manual: neutral (CISLR signer; STS mouth-o not copied — variety decision pending).",
    keyframes: [
      REST(),
      K(340, H([-0.12, 0.14, 0.27], "forward", "eight")),
      K(550, H([-0.12, 0.14, 0.27], "forward", "eight")),
      REST(),
    ],
  },
  nine: {
    label: "Nine",
    gloss: "nine",
    confidence: "needs-review",
    source: "CISLR clip -NQKa7Pmhx4.mp4 frame-checked (held 1.12-2.12s: one finger extended diagonally up-outward, thumb extended hanging down, middle/ring/pinky curled — the 9 silhouette; three-frame zoom stable). INC absent; FDMSE present (9/nine). STS-IN has no video for nine. See docs/vocab_expansion_research.md.",
    note: "Handshape: right nine (new rig shape = index 0/thumb 0/middle .9/ring 1/pinky 1, thumbOut -2.2 so the thumb hangs down; research primary spec was point+finger override — the nine shape encodes the same curls with the thumb-down axis). Location: chest/face height. Movement: rise, static hold, lower (finger movement: static). Orientation: palm forward with fingerDirection [-0.65,0.75,0.1] (index aims up-outward). Non-manual: neutral. Rig risk (research §Unresolved 5): stage-3 screenshot must confirm thumb hangs down.",
    keyframes: [
      REST(),
      K(360, H([-0.15, 0.15, 0.26], "forward", "nine", { fingerDirection: [-0.65, 0.75, 0.1] })),
      K(550, H([-0.15, 0.15, 0.26], "forward", "nine", { fingerDirection: [-0.65, 0.75, 0.1] })),
      REST(),
    ],
  },
  ten: {
    label: "Ten",
    gloss: "ten",
    confidence: "needs-review",
    source: "CISLR clip eSFyfkFVTIU.mp4 + STS-IN ten (media.spreadthesign.com/video/mp4/29/144273.mp4) frame-checked x2 signers, same form (sequential 1->0 in one hand: index point held 0.62-1.00s, then curls into zero ring at same spot 1.12-1.75s CISLR). INC absent; FDMSE present (10/ten). Zeshan 1+0 variant. See docs/vocab_expansion_research.md.",
    note: "Handshape: right point morphing to oShape (curl progression over the phase-2 leg = the filmed closing into the zero ring). Location: face/chest height beside right cheek, same spot both phases. Movement: point hold 250ms, curl progression 300ms to oShape, ring hold 400ms, rest (finger movement: exactly this open->ring curl progression; no wiggle/tap). Orientation: palm forward. Non-manual: neutral phase 1; mouth open on phase 2 (CISLR signer, optional per research).",
    keyframes: [
      REST(),
      K(300, H([-0.12, 0.16, 0.26], "forward", "point")),
      K(250, H([-0.12, 0.16, 0.26], "forward", "point")),
      K(300, H([-0.12, 0.16, 0.26], "forward", "oShape", { spread: 0 }), { mouth: "open" }),
      K(400, H([-0.12, 0.16, 0.26], "forward", "oShape", { spread: 0 }), { mouth: "open" }),
      REST(),
    ],
  },

  // ---- Vocabulary expansion 2026-12-15: Animals ----
  dog: {
    label: "Dog",
    gloss: "dog",
    confidence: "needs-review",
    source: "CISLR clip 7O43NW_PICc.mp4 frame-checked (both hands claw/cup at chest 1.50-2.38s, fingers curled+spread, palms fwd/down, thumbs sideways; slight bounce; head bowed, mouth o at entry; peak crop confirms curled-spread claws both hands). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both cup with claw overrides (fingers thumb .15/index .55/middle .55/ring .6/pinky .65, spread 0.7). Location: both hands at chest height, palms forward/down toward viewer. Movement: rise, static claw hold with one small 2cm y-bob (explicit keyframes), lower (finger movement: static claw curls, lerp in from rest only). Orientation: palm forward. Non-manual: head pitch 8 (look down at hands), mouth o on entry keyframe then neutral.",
    keyframes: [
      REST(),
      K(380, H([-0.16, 0.02, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), {
        left: H([0.16, 0.02, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), head: { pitch: 8 }, mouth: "o",
      }),
      K(450, H([-0.16, 0.02, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), {
        left: H([0.16, 0.02, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), head: { pitch: 8 },
      }),
      K(200, H([-0.16, 0.04, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), {
        left: H([0.16, 0.04, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), head: { pitch: 8 },
      }),
      K(200, H([-0.16, 0.02, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), {
        left: H([0.16, 0.02, 0.32], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.7 }), head: { pitch: 8 },
      }),
      REST(),
    ],
  },
  cat: {
    label: "Cat",
    gloss: "cat",
    confidence: "needs-review",
    source: "CISLR clip Rc4vFhGRgIs.mp4 frame-checked (phase 1: both hands at mouth/cheeks, fingertip whisker strokes outward x2, 0.50-1.25s, peak crop backs of hands at cheeks; phase 2: hands lower to waist, right flat hand strokes/slides down over left forearm x3, 1.38-2.88s, low crop confirms). INC present; FDMSE present. Whisker/petting reading inferred — filmed motion encoded. See docs/vocab_expansion_research.md.",
    note: "Handshape: phase 1 both cup (fingers thumb .1/index .5/middle .5/ring .55/pinky .6, spread 0.4); phase 2 both flat. Location: phase 1 at mouth/cheeks; phase 2 right flat over left forearm at waist. Movement: phase 1 outward+down strokes x2 (explicit 220ms legs); phase 2 right hand slides down left forearm x3 strokes (explicit 260ms legs, y -0.10 -> -0.22 at x 0.10) (finger movement: static curls both phases). Orientation: phase 1 palm back (fingertips toward cheeks); phase 2 both palm down. Non-manual: mouth open on phase-1 entry only, otherwise neutral.",
    keyframes: [
      REST(),
      K(380, H([-0.16, -0.02, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }), {
        left: H([0.16, -0.02, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }), mouth: "open",
      }),
      K(220, H([-0.19, -0.05, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }), {
        left: H([0.19, -0.05, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }),
      }),
      K(220, H([-0.16, -0.02, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }), {
        left: H([0.16, -0.02, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }),
      }),
      K(220, H([-0.19, -0.05, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }), {
        left: H([0.19, -0.05, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }),
      }),
      K(220, H([-0.16, -0.02, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }), {
        left: H([0.16, -0.02, 0.2], "back", "cup", { fingers: { thumb: 0.1, index: 0.5, middle: 0.5, ring: 0.55, pinky: 0.6 }, spread: 0.4 }),
      }),
      K(300, H([0.1, -0.1, 0.3], "down", "flat"), { left: H([0.1, -0.16, 0.3], "down", "flat") }),
      K(260, H([0.1, -0.22, 0.3], "down", "flat"), { left: H([0.1, -0.16, 0.3], "down", "flat") }),
      K(260, H([0.1, -0.1, 0.3], "down", "flat"), { left: H([0.1, -0.16, 0.3], "down", "flat") }),
      K(260, H([0.1, -0.22, 0.3], "down", "flat"), { left: H([0.1, -0.16, 0.3], "down", "flat") }),
      K(260, H([0.1, -0.1, 0.3], "down", "flat"), { left: H([0.1, -0.16, 0.3], "down", "flat") }),
      K(260, H([0.1, -0.22, 0.3], "down", "flat"), { left: H([0.1, -0.16, 0.3], "down", "flat") }),
      REST(),
    ],
  },
  cow: {
    label: "Cow",
    gloss: "cow",
    confidence: "needs-review",
    source: "CISLR clip 9gARyCGe8sY_1.mp4 frame-checked (both hands beside head into index-up + thumb-inward-to-temple horns, held 0.75-1.88s; full-res peak crop unambiguous: index vertical, thumb horizontal touching each temple). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both point with thumb override 0.05 (index up, thumb in toward temple — the distinctive parameter; default point thumb curl .75 would hide it). Location: beside both temples. Movement: rise, static hold, lower (finger movement: static). Orientation: palm forward. Non-manual: mouth smile during hold (signer smiles/laughs), head 0.",
    keyframes: [
      REST(),
      K(380, H([-0.24, 0.26, 0.22], "forward", "point", { fingers: { thumb: 0.05, index: 0, middle: 0.95, ring: 1, pinky: 1 } }), {
        left: H([0.24, 0.26, 0.22], "forward", "point", { fingers: { thumb: 0.05, index: 0, middle: 0.95, ring: 1, pinky: 1 } }), mouth: "smile",
      }),
      K(600, H([-0.24, 0.26, 0.22], "forward", "point", { fingers: { thumb: 0.05, index: 0, middle: 0.95, ring: 1, pinky: 1 } }), {
        left: H([0.24, 0.26, 0.22], "forward", "point", { fingers: { thumb: 0.05, index: 0, middle: 0.95, ring: 1, pinky: 1 } }), mouth: "smile",
      }),
      REST(),
    ],
  },
  goat: {
    label: "Goat",
    gloss: "goat",
    confidence: "needs-review",
    source: "CISLR clip 5NZ2WDtePsU_1.mp4 frame-checked (right fist rises to right jaw/neck 0.38-0.75s, thumb extended pointing outward-back over shoulder; held 0.88-1.88s, head tilts toward fist; peak crop confirms thumb sticking out sideways from fist at jaw). INC absent; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right fist with thumb override 0.05 (all other fingers curled 1). Location: right jaw/neck. Movement: rise, static hold, lower (finger movement: static). Orientation: palm back with thumbOut 1.2 (fingers up by coupling; thumb tilts outward past the fist — stage-3 screenshot fix: research palm inward + fingerDirection [-0.8,0.35,0] is non-perpendicular in the rig (silently rotated to fingers-up) and rendered the thumb pointing INWARD across the eye at forehead height; palm back + lower jaw target [-0.17,0.04,0.20] screenshot-verified thumb-outward at the jaw/neck). Non-manual: head pitch 6, tilt -12 (toward the right-side hand; rig tilt+ tips to avatar-left, so research tilt 12 is encoded as -12) during hold, mouth neutral.",
    keyframes: [
      REST(),
      K(380, H([-0.17, 0.04, 0.2], "back", "fist", { thumbOut: 1.2, fingers: { thumb: 0.05, index: 1, middle: 1, ring: 1, pinky: 1 } }), { head: { pitch: 6, tilt: -12 } }),
      K(600, H([-0.17, 0.04, 0.2], "back", "fist", { thumbOut: 1.2, fingers: { thumb: 0.05, index: 1, middle: 1, ring: 1, pinky: 1 } }), { head: { pitch: 6, tilt: -12 } }),
      REST(),
    ],
  },
  hen: {
    label: "Hen",
    gloss: "hen",
    confidence: "needs-review",
    source: "CISLR clip Nb7os_UNC0o_1.mp4 frame-checked (right hand at mouth height 0.50-1.62s, index extended horizontally pointing to signer's left, thumb up — one-finger beak; head in profile following beak; one small pecking bob; peak crop: index horizontal, thumb raised, head yawed). INC absent; FDMSE present (Hen; Chicken is a separate title — not substituted). See docs/vocab_expansion_research.md.",
    note: "Handshape: right point with thumb override 0.1 (index sideways = one-finger beak, thumb up). Location: at mouth, wrist near chin, fingertips reaching sideways. Movement: rise, hold with one 2cm forward peck dip (explicit keyframe), lower (finger movement: static). Orientation: palm back + fingerDirection [1,0,0] (index -> avatar-left; research palm inward is parallel to that direction in the rig, so palm back preserves the specified fingerDirection with thumb riding up). Non-manual: head yaw 18 (profile following beak) during hold, mouth open.",
    keyframes: [
      REST(),
      K(360, H([-0.06, 0.1, 0.24], "back", "point", { fingers: { thumb: 0.1, index: 0, middle: 0.95, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] }), { head: { yaw: 18 }, mouth: "open" }),
      K(350, H([-0.06, 0.1, 0.24], "back", "point", { fingers: { thumb: 0.1, index: 0, middle: 0.95, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] }), { head: { yaw: 18 }, mouth: "open" }),
      K(180, H([-0.06, 0.08, 0.26], "back", "point", { fingers: { thumb: 0.1, index: 0, middle: 0.95, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] }), { head: { yaw: 18 }, mouth: "open" }),
      K(180, H([-0.06, 0.1, 0.24], "back", "point", { fingers: { thumb: 0.1, index: 0, middle: 0.95, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] }), { head: { yaw: 18 }, mouth: "open" }),
      REST(),
    ],
  },
  duck: {
    label: "Duck",
    gloss: "duck",
    confidence: "needs-review",
    source: "CISLR clip AJ0hvy4jJXY_1.mp4 frame-checked (right hand at mouth 0.62-2.12s, index+middle extended horizontally pointing to signer's left — two-finger flat bill; fingers spread slightly apart then together ~0.88-1.25s, then held; head in profile; contrast with hen filmed in both clips). INC absent; FDMSE absent (no Duck title — gloss existence rests on the CISLR clip itself, flagged). See docs/vocab_expansion_research.md.",
    note: "Handshape: right two (index+middle). Location: at mouth, wrist near chin. Movement: rise, bill-open spread pulse (spread .25 -> .5 over 180ms -> .3 held), hold, lower (finger movement: the spread pulse only; curls static two table). Orientation: palm back + fingerDirection [1,0,0] (research palm inward is parallel to that direction in the rig; palm back preserves the specified fingerDirection). Non-manual: head yaw 18 (profile), mouth open.",
    keyframes: [
      REST(),
      K(340, H([-0.06, 0.1, 0.24], "back", "two", { spread: 0.25, fingerDirection: [1, 0, 0] }), { head: { yaw: 18 }, mouth: "open" }),
      K(180, H([-0.06, 0.1, 0.24], "back", "two", { spread: 0.5, fingerDirection: [1, 0, 0] }), { head: { yaw: 18 }, mouth: "open" }),
      K(450, H([-0.06, 0.1, 0.24], "back", "two", { spread: 0.3, fingerDirection: [1, 0, 0] }), { head: { yaw: 18 }, mouth: "open" }),
      REST(),
    ],
  },
  bird: {
    label: "Bird",
    gloss: "bird",
    confidence: "needs-review",
    source: "CISLR clip ThLhLlan5Yo_1.mp4 frame-checked (both flat hands flap like wings at waist/chest: rise out palms forward 0.62-0.88s, sweep down palms-down fingertips toward centre 1.00-1.38s, rise again 1.50-1.62s, sweep down again 1.75-2.12s — two full flap cycles — then lower). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both flat, spread 0.5. Location: waist/chest height, out to the sides. Movement: two full flap cycles up/out <-> down/in (explicit keyframes, no repeat): up 300ms -> down 300ms -> up 280ms -> down 300ms -> rest (finger movement: static flat; flap is wrist/palm rotation). Orientation: up pose palm forward; down pose palm down with fingerDirection inward-down (R [0.7,-0.3,0], L [-0.7,-0.3,0], fingertips toward centre). Non-manual: mouth open during flaps, head 0.",
    keyframes: [
      REST(),
      K(300, H([-0.32, 0.08, 0.3], "forward", "flat", { spread: 0.5 }), {
        left: H([0.32, 0.08, 0.3], "forward", "flat", { spread: 0.5 }), mouth: "open",
      }),
      K(300, H([-0.18, -0.06, 0.3], "down", "flat", { spread: 0.5, fingerDirection: [0.7, -0.3, 0] }), {
        left: H([0.18, -0.06, 0.3], "down", "flat", { spread: 0.5, fingerDirection: [-0.7, -0.3, 0] }), mouth: "open",
      }),
      K(280, H([-0.32, 0.08, 0.3], "forward", "flat", { spread: 0.5 }), {
        left: H([0.32, 0.08, 0.3], "forward", "flat", { spread: 0.5 }), mouth: "open",
      }),
      K(300, H([-0.18, -0.06, 0.3], "down", "flat", { spread: 0.5, fingerDirection: [0.7, -0.3, 0] }), {
        left: H([0.18, -0.06, 0.3], "down", "flat", { spread: 0.5, fingerDirection: [-0.7, -0.3, 0] }), mouth: "open",
      }),
      REST(),
    ],
  },
  fish: {
    label: "Fish",
    gloss: "fish",
    confidence: "needs-review",
    source: "CISLR clip G3noibPzJ1w_1.mp4 frame-checked (right hand at chest 0.25-1.62s: thumb up, index extended horizontally to signer's left, other fingers curled — L/gun sideways; whole hand oscillates side-to-side ~3 small cycles, swimming wiggle; peak crop confirms thumb-up + index-sideways). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right point with overrides (thumb .05/index 0/middle 1/ring 1/pinky 1). Location: chest height. Movement: swim wiggle = whole-hand yaw oscillation alternating target x -0.09 <-> -0.01, 3 oscillations x 220ms legs (explicit keyframes; NOT a finger wiggle — fingers static). Orientation: palm back + fingerDirection [1,0,0] (index -> avatar-left, thumb rides up; research palm inward is parallel to that direction in the rig, so palm back preserves the specified fingerDirection). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([-0.05, 0.02, 0.32], "back", "point", { fingers: { thumb: 0.05, index: 0, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] })),
      K(220, H([-0.09, 0.02, 0.32], "back", "point", { fingers: { thumb: 0.05, index: 0, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] })),
      K(220, H([-0.01, 0.02, 0.32], "back", "point", { fingers: { thumb: 0.05, index: 0, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] })),
      K(220, H([-0.09, 0.02, 0.32], "back", "point", { fingers: { thumb: 0.05, index: 0, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] })),
      K(220, H([-0.01, 0.02, 0.32], "back", "point", { fingers: { thumb: 0.05, index: 0, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] })),
      K(220, H([-0.09, 0.02, 0.32], "back", "point", { fingers: { thumb: 0.05, index: 0, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] })),
      K(220, H([-0.01, 0.02, 0.32], "back", "point", { fingers: { thumb: 0.05, index: 0, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [1, 0, 0] })),
      REST(),
    ],
  },
  elephant: {
    label: "Elephant",
    gloss: "elephant",
    confidence: "needs-review",
    source: "CISLR clip LlpSiou4X7w.mp4 frame-checked (right flat hand rises to nose/face 1.38-1.62s palm toward face fingers up covering nose; slides straight down in front of face to chin/upper-chest 1.88-2.12s, single trunk stroke; peak crops confirm). INC absent; FDMSE absent (no Elephant title — CISLR clip is the gloss evidence, flagged). See docs/vocab_expansion_research.md.",
    note: "Handshape: right flat. Location: peak at nose/face, sliding down in front of face. Movement: rise to nose, hold briefly, single downward slide (trunk stroke), short hold, lower (finger movement: static flat). Orientation: palm back (palm toward face, fingertips up beside nose/forehead). Non-manual: mouth open during slide, head 0.",
    keyframes: [
      REST(),
      K(380, H([-0.05, 0.16, 0.18], "back", "flat")),
      K(250, H([-0.05, 0.16, 0.18], "back", "flat")),
      K(420, H([-0.05, 0.02, 0.24], "back", "flat"), { mouth: "open" }),
      K(300, H([-0.05, 0.02, 0.24], "back", "flat"), { mouth: "open" }),
      REST(),
    ],
  },
  lion: {
    label: "Lion",
    gloss: "lion",
    confidence: "needs-review",
    source: "CISLR clip C5DI23vAhYo_1.mp4 frame-checked (both claw hands rise above/beside head touching head sides 0.38-0.62s mane, then sweep outward+down to shoulder height framing head/shoulders palms down 0.88-1.88s, hold, lower; phase-1 frames motion-blurred, phase-2 clear). INC absent; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both cup claw (dog overrides, spread 0.6). Location: phase 1 above/beside head; phase 2 framing head/shoulders at shoulder height. Movement: rise to head sides, sweep down-out, static claw hold, lower (finger movement: static claw curls). Orientation: phase 1 palm forward; phase 2 palm down. Non-manual: neutral, mouth slightly open on phase 1.",
    keyframes: [
      REST(),
      K(300, H([-0.2, 0.3, 0.2], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.6 }), {
        left: H([0.2, 0.3, 0.2], "forward", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.6 }), mouth: "open",
      }),
      K(420, H([-0.3, 0.1, 0.28], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.6 }), {
        left: H([0.3, 0.1, 0.28], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.6 }),
      }),
      K(450, H([-0.3, 0.1, 0.28], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.6 }), {
        left: H([0.3, 0.1, 0.28], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.6 }),
      }),
      REST(),
    ],
  },
  tiger: {
    label: "Tiger",
    gloss: "tiger",
    confidence: "needs-review",
    source: "CISLR clip ZlEsSpNpRWc_1.mp4 frame-checked with trim limit (2.0s, opens already mid-sign: both claw hands centre chest fingertips nearly touching; separate outward to chest sides palms down 0.75-1.12s, hold to 1.38s, lower; entry phase not filmed — trim artefact noted, encoding still starts from rest). INC absent; FDMSE present. Contrast lion (starts high at head) vs tiger (starts centre chest). See docs/vocab_expansion_research.md.",
    note: "Handshape: both cup claw (dog overrides, spread 0.5). Location: centre chest separating to chest sides. Movement: entry to centre (300ms), separate outward once (340ms), static claw hold, lower (finger movement: static claw). Orientation: palm down. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(300, H([-0.05, -0.02, 0.32], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.5 }), {
        left: H([0.05, -0.02, 0.32], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.5 }),
      }),
      K(340, H([-0.22, -0.04, 0.32], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.5 }), {
        left: H([0.22, -0.04, 0.32], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.5 }),
      }),
      K(350, H([-0.22, -0.04, 0.32], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.5 }), {
        left: H([0.22, -0.04, 0.32], "down", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.5 }),
      }),
      REST(),
    ],
  },
  monkey: {
    label: "Monkey",
    gloss: "monkey",
    confidence: "needs-review",
    source: "CISLR clip 8gs46_Woylk_1.mp4 frame-checked (both hands at waist, elbows out, fingers curled fists/claws, small repeated inward-outward bobbing/pulling at waist 0.62-1.62s, ~3 small cycles; cycle count ±1 at 8fps). INC absent; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both fist with thumb override 0.3 (loose fist). Location: waist height, elbows out. Movement: alternate out->in->out->in bobbing (explicit keyframes, 240ms legs; out ±0.26/-0.18/0.30, in ±0.18/-0.18/0.32) (finger movement: static loose-fist curls; motion is wrist bobbing, no per-finger gait filmed). Orientation: palm inward/down — encoded palm down. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([-0.26, -0.18, 0.3], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.26, -0.18, 0.3], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }),
      }),
      K(240, H([-0.18, -0.18, 0.32], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.18, -0.18, 0.32], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }),
      }),
      K(240, H([-0.26, -0.18, 0.3], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.26, -0.18, 0.3], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }),
      }),
      K(240, H([-0.18, -0.18, 0.32], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.18, -0.18, 0.32], "down", "fist", { fingers: { thumb: 0.3, index: 1, middle: 1, ring: 1, pinky: 1 } }),
      }),
      REST(),
    ],
  },
  snake: {
    label: "Snake",
    gloss: "snake",
    confidence: "needs-review",
    source: "CISLR clip AdV7Zn6p0yg_1.mp4 frame-checked (right hand rises beside right cheek into thumb-index ring oShape palm forward, held 0.75-1.25s with slight side-to-side sway; left flat hand palm-up supports under right elbow/wrist at waist; peak crop: clear ring at cheek). INC absent; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right oShape ring; left flat support hand palm-up under right elbow, static. Location: ring beside right cheek. Movement: rise to cheek ring, sway x -0.19 <-> -0.13 x2 (200ms legs, explicit), lower (finger movement: static ring). Orientation: right palm forward; left palm up. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.16, 0.2, 0.24], "forward", "oShape", { spread: 0 }), { left: H([0.02, -0.14, 0.3], "up", "flat") }),
      K(200, H([-0.19, 0.2, 0.24], "forward", "oShape", { spread: 0 }), { left: H([0.02, -0.14, 0.3], "up", "flat") }),
      K(200, H([-0.13, 0.2, 0.24], "forward", "oShape", { spread: 0 }), { left: H([0.02, -0.14, 0.3], "up", "flat") }),
      K(200, H([-0.19, 0.2, 0.24], "forward", "oShape", { spread: 0 }), { left: H([0.02, -0.14, 0.3], "up", "flat") }),
      K(200, H([-0.13, 0.2, 0.24], "forward", "oShape", { spread: 0 }), { left: H([0.02, -0.14, 0.3], "up", "flat") }),
      REST(),
    ],
  },
  horse: {
    label: "Horse",
    gloss: "horse",
    confidence: "needs-review",
    source: "CISLR clip MtnXC9CWB6I_1.mp4 frame-checked (both thumbs-up fists at chest 0.88-1.88s with galloping/trotting bounce, both hands bob up-down together ~2-3 times; mouth open o throughout hold). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both thumbsUp. Location: chest height both sides. Movement: rise, gallop bounce y 0.02 -> -0.03 -> 0.02 x2 cycles (explicit 200ms legs, both hands synchronous), lower (finger movement: static thumbsUp). Orientation: palm forward. Non-manual: mouth o during bounce, head 0.",
    keyframes: [
      REST(),
      K(360, H([-0.14, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.14, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), mouth: "o",
      }),
      K(200, H([-0.14, -0.03, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.14, -0.03, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), mouth: "o",
      }),
      K(200, H([-0.14, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.14, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), mouth: "o",
      }),
      K(200, H([-0.14, -0.03, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.14, -0.03, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), mouth: "o",
      }),
      K(200, H([-0.14, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.14, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), mouth: "o",
      }),
      REST(),
    ],
  },

  // ---- Vocabulary expansion 2026-12-15: School ----
  school: {
    label: "School",
    gloss: "school",
    confidence: "needs-review",
    source: "CISLR clip OvDIlDiFmnU.mp4 frame-checked (both flat hands rise to chin height palms facing each other, fingers up together, tips near chin 0.62-1.50s; then separate and rotate palms-up at chest 1.62-1.75s and lower; peak crop confirms palms-inward pair at chin). INC present; FDMSE present. Collision note: cf. read (palms-in at mouth + lowers apart) — school is at chin + opens palms-up. See docs/vocab_expansion_research.md.",
    note: "Handshape: both flat, spread 0.3. Location: phase 1 at chin; phase 2 presenting at chest. Movement: rise palms-in to chin, hold 500ms, rotate to palms-up presenting (±0.16, y 0.0), lower (finger movement: static flat). Orientation: phase 1 both palm inward (palms face each other across midline, fingers up); phase 2 palm up. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.08, 0.0, 0.24], "inward", "flat", { spread: 0.3 }), {
        left: H([0.08, 0.0, 0.24], "inward", "flat", { spread: 0.3 }),
      }),
      K(500, H([-0.08, 0.0, 0.24], "inward", "flat", { spread: 0.3 }), {
        left: H([0.08, 0.0, 0.24], "inward", "flat", { spread: 0.3 }),
      }),
      K(320, H([-0.16, 0.0, 0.3], "up", "flat", { spread: 0.3 }), {
        left: H([0.16, 0.0, 0.3], "up", "flat", { spread: 0.3 }),
      }),
      REST(),
    ],
  },
  book: {
    label: "Book",
    gloss: "book",
    confidence: "needs-review",
    source: "CISLR clip iCZL3lk119A.mp4 frame-checked (both flat hands rise palms-up together at centre 0.88s, palms meet palm-to-palm centre 1.00-1.12s closed book, then open apart palms-up holding open book 1.25-2.50s, lower; open-book hold clear). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both flat throughout. Location: centre of signing space. Movement: palms-up together -> palms rotate to face each other touching at centre (closed book) -> open apart palms-up (open book hold 500ms) -> rest (finger movement: static flat; rotation is wrist). Orientation: up -> inward -> up. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(300, H([-0.06, 0.0, 0.34], "up", "flat"), { left: H([0.06, 0.0, 0.34], "up", "flat") }),
      K(280, H([-0.03, 0.0, 0.34], "inward", "flat"), { left: H([0.03, 0.0, 0.34], "inward", "flat") }),
      K(340, H([-0.18, -0.02, 0.34], "up", "flat"), { left: H([0.18, -0.02, 0.34], "up", "flat") }),
      K(500, H([-0.18, -0.02, 0.34], "up", "flat"), { left: H([0.18, -0.02, 0.34], "up", "flat") }),
      REST(),
    ],
  },
  pencil: {
    label: "Pencil",
    gloss: "pencil",
    confidence: "needs-review",
    source: "CISLR clip -C18cQCkCcw.mp4 frame-checked (phase 1: right index point raised vertically beside head 1.00-1.38s; phase 2: right index points down scribbling small strokes on left flat palm-up hand at chest 1.62-2.50s; peak crop phase 2 index down onto left palm). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right point throughout; left flat base palm-up in phase 2, static. Location: phase 1 beside head; phase 2 over left palm at chest. Movement: index-up hold 300ms (filmed transition pose kept), then index-down scribble = 4 small x/y jiggle keyframes (±0.025m, 160ms each) over the left palm (finger movement: static point curls; writing is wrist jiggle, no finger-flex filmed). Orientation: phase 1 palm forward; phase 2 palm forward + fingerDirection [0.25,-1,0.1] (index down onto palm). Non-manual: neutral, slight smile in clip (encoded on scribble).",
    keyframes: [
      REST(),
      K(360, H([-0.16, 0.24, 0.24], "forward", "point")),
      K(300, H([-0.16, 0.24, 0.24], "forward", "point")),
      K(340, H([0.02, 0.06, 0.32], "forward", "point", { fingerDirection: [0.25, -1, 0.1] }), {
        left: H([0.08, -0.04, 0.32], "up", "flat"), mouth: "smile",
      }),
      K(160, H([0.045, 0.072, 0.32], "forward", "point", { fingerDirection: [0.25, -1, 0.1] }), {
        left: H([0.08, -0.04, 0.32], "up", "flat"), mouth: "smile",
      }),
      K(160, H([0.02, 0.048, 0.32], "forward", "point", { fingerDirection: [0.25, -1, 0.1] }), {
        left: H([0.08, -0.04, 0.32], "up", "flat"), mouth: "smile",
      }),
      K(160, H([-0.005, 0.072, 0.32], "forward", "point", { fingerDirection: [0.25, -1, 0.1] }), {
        left: H([0.08, -0.04, 0.32], "up", "flat"), mouth: "smile",
      }),
      K(160, H([0.02, 0.06, 0.32], "forward", "point", { fingerDirection: [0.25, -1, 0.1] }), {
        left: H([0.08, -0.04, 0.32], "up", "flat"), mouth: "smile",
      }),
      REST(),
    ],
  },
  teacher: {
    label: "Teacher",
    gloss: "teacher",
    confidence: "needs-review",
    source: "CISLR clip -PGXFLhDfS0_1.mp4 frame-checked, low detail (both hands at chest thumbs/index pointing up crossed right over left; right hand rises to tap chin 0.75-0.88s while left index points sideways low; returns to crossed 1.00-1.38s — one full clear cycle, clip entry trimmed; peak crops f6 chin-touch + left point, f9 crossed thumbs-up chest). INC present; FDMSE present. Exact thumb/index assignment in cross approximate at 300x300 — verifier compares cross-at-chest + chin-tap structure. See docs/vocab_expansion_research.md.",
    note: "Handshape: phase 1/3 both thumbsUp crossed; phase 2 right fist (thumb override 0.4), left point. Location: crossed at chest (right over left by +y offset); phase 2 right fist at chin. Movement: cross hold 300ms -> chin tap + left sideways point hold 300ms -> return to cross hold 350ms -> rest (finger movement: handshape switches only). Orientation: phase 1 both palm forward; phase 2 right palm back at chin, left palm down + fingerDirection [-1,0,0] (index -> avatar-right). Non-manual: neutral, mouth slightly open in clip (phase 2).",
    keyframes: [
      REST(),
      K(360, H([-0.06, -0.02, 0.34], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.08, -0.08, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }),
      }),
      K(300, H([-0.06, -0.02, 0.34], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.08, -0.08, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }),
      }),
      K(340, H([-0.08, 0.06, 0.2], "back", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.12, -0.08, 0.32], "down", "point", { fingerDirection: [-1, 0, 0] }), mouth: "open",
      }),
      K(300, H([-0.08, 0.06, 0.2], "back", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.12, -0.08, 0.32], "down", "point", { fingerDirection: [-1, 0, 0] }), mouth: "open",
      }),
      K(340, H([-0.06, -0.02, 0.34], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.08, -0.08, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }),
      }),
      K(350, H([-0.06, -0.02, 0.34], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.08, -0.08, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }),
      }),
      REST(),
    ],
  },
  student: {
    label: "Student",
    gloss: "student",
    confidence: "needs-review",
    source: "CISLR clip Y66DFt19PyE.mp4 frame-checked (right flat hand touches nose/lower face 0.50-0.88s palm toward face fingers up, then slides/rotates down to palm-down flat at chest 1.12-1.62s held, then lowers; peak crop flat hand covering lower face right side). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right flat. Location: nose/lower face sliding to chest. Movement: rise to face, hold 250ms, slide/rotate down to palm-down at chest hold 400ms, lower (finger movement: static flat). Orientation: palm back at face -> palm down at chest. Non-manual: mouth pursed during hold, head 0.",
    keyframes: [
      REST(),
      K(360, H([-0.1, 0.14, 0.2], "back", "flat"), { mouth: "pursed" }),
      K(250, H([-0.1, 0.14, 0.2], "back", "flat"), { mouth: "pursed" }),
      K(420, H([-0.1, -0.02, 0.32], "down", "flat")),
      K(400, H([-0.1, -0.02, 0.32], "down", "flat")),
      REST(),
    ],
  },
  learn: {
    label: "Learn",
    gloss: "learn",
    confidence: "needs-review",
    source: "CISLR clip BpDvz3q-6pU_1.mp4 frame-checked (left flat palm-up at waist throughout 0.25-1.50s as base; right claw/hook hand picks up from left palm 0.25-0.50s, rises to forehead touching with curled fingertips 0.62-1.25s, withdraws as loose fist 1.38-1.50s, lowers; peak crop right hook fingertips at forehead). INC absent; FDMSE absent (no Learn title — CISLR clip evidence). See docs/vocab_expansion_research.md.",
    note: "Handshape: left flat palm-up base static; right hook, then loose fist (thumb override 0.4) on withdraw. Location: base at waist; right hand from over left palm up to forehead. Movement: pick-up over base (250ms) -> rise to forehead touch hold 500ms -> withdraw to loose fist (250ms) -> rest (finger movement: hook curls static during hold; pick-up curls lerp in phase 1). Orientation: right palm down throughout per research phase 1, with fingerDirection [0,-0.5,-0.85] at forehead (fingertips down-back onto forehead); left palm up. Non-manual: mouth open, head pitch 5 at touch, brow neutral.",
    keyframes: [
      REST(),
      K(300, H([-0.02, -0.06, 0.32], "down", "hook"), { left: H([0.04, -0.16, 0.32], "up", "flat") }),
      K(380, H([-0.12, 0.26, 0.24], "down", "hook", { fingerDirection: [0, -0.5, -0.85] }), {
        left: H([0.04, -0.16, 0.32], "up", "flat"), head: { pitch: 5 }, mouth: "open",
      }),
      K(500, H([-0.12, 0.26, 0.24], "down", "hook", { fingerDirection: [0, -0.5, -0.85] }), {
        left: H([0.04, -0.16, 0.32], "up", "flat"), head: { pitch: 5 }, mouth: "open",
      }),
      K(250, H([-0.14, 0.14, 0.28], "down", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.04, -0.16, 0.32], "up", "flat"),
      }),
      REST(),
    ],
  },
  write: {
    label: "Write",
    gloss: "write",
    confidence: "needs-review",
    source: "CISLR clip Qt7PxYKRi7c_1.mp4 frame-checked (left flat palm-up base at chest 0.25-1.25s; right pinch/curled fingers scribble small strokes on/just above left hand continuous 0.38-1.25s; head tilted down watching hands; peak crop right curled fingers over left flat hand). INC absent; FDMSE absent (no Write title; CISLR clip evidence). Cf. pencil — write uses pinch/curl fingers, pencil uses index point. See docs/vocab_expansion_research.md.",
    note: "Handshape: left flat palm-up base static; right pinch (pinch 0.6, fingers thumb .4/index .6/middle .8/ring .9/pinky .9). Location: over left hand at chest. Movement: scribble = 5 small jiggle keyframes (±0.02m x, ±0.012m y, 170ms each) (finger movement: static pinch curls; wrist scribble, fingers static). Orientation: right palm down + fingerDirection [0.2,-1,0.15]; left palm up. Non-manual: head pitch 10 (looking down at hands), mouth pursed.",
    keyframes: [
      REST(),
      K(340, H([0.0, 0.02, 0.33], "down", "pinch", { pinch: 0.6, fingers: { thumb: 0.4, index: 0.6, middle: 0.8, ring: 0.9, pinky: 0.9 }, fingerDirection: [0.2, -1, 0.15] }), {
        left: H([0.06, -0.06, 0.32], "up", "flat"), head: { pitch: 10 }, mouth: "pursed",
      }),
      K(170, H([0.02, 0.032, 0.33], "down", "pinch", { pinch: 0.6, fingers: { thumb: 0.4, index: 0.6, middle: 0.8, ring: 0.9, pinky: 0.9 }, fingerDirection: [0.2, -1, 0.15] }), {
        left: H([0.06, -0.06, 0.32], "up", "flat"), head: { pitch: 10 }, mouth: "pursed",
      }),
      K(170, H([0.0, 0.008, 0.33], "down", "pinch", { pinch: 0.6, fingers: { thumb: 0.4, index: 0.6, middle: 0.8, ring: 0.9, pinky: 0.9 }, fingerDirection: [0.2, -1, 0.15] }), {
        left: H([0.06, -0.06, 0.32], "up", "flat"), head: { pitch: 10 }, mouth: "pursed",
      }),
      K(170, H([-0.02, 0.032, 0.33], "down", "pinch", { pinch: 0.6, fingers: { thumb: 0.4, index: 0.6, middle: 0.8, ring: 0.9, pinky: 0.9 }, fingerDirection: [0.2, -1, 0.15] }), {
        left: H([0.06, -0.06, 0.32], "up", "flat"), head: { pitch: 10 }, mouth: "pursed",
      }),
      K(170, H([0.0, 0.02, 0.33], "down", "pinch", { pinch: 0.6, fingers: { thumb: 0.4, index: 0.6, middle: 0.8, ring: 0.9, pinky: 0.9 }, fingerDirection: [0.2, -1, 0.15] }), {
        left: H([0.06, -0.06, 0.32], "up", "flat"), head: { pitch: 10 }, mouth: "pursed",
      }),
      K(170, H([0.02, 0.014, 0.33], "down", "pinch", { pinch: 0.6, fingers: { thumb: 0.4, index: 0.6, middle: 0.8, ring: 0.9, pinky: 0.9 }, fingerDirection: [0.2, -1, 0.15] }), {
        left: H([0.06, -0.06, 0.32], "up", "flat"), head: { pitch: 10 }, mouth: "pursed",
      }),
      REST(),
    ],
  },
  read: {
    label: "Read",
    gloss: "read",
    confidence: "needs-review",
    source: "CISLR clip Dz2avlvSTYQ_1.mp4 frame-checked with trim limit (opens already mid-sign; main form 0.12-1.25s both flat hands palms facing each other fingers up spread fingertips at/covering mouth, then hands separate and lower apart 1.25-1.38s; peak crop confirms palms-in pair at mouth; clip start/end unreliable). INC absent; FDMSE absent (CISLR clip evidence). Distinct from school by height (mouth vs chin) and exit (apart vs palms-up present). See docs/vocab_expansion_research.md.",
    note: "Handshape: both flat, spread 0.5. Location: fingertips at mouth sides (book close to face). Movement: entry from rest (300ms; clip entry trimmed), hold 550ms, separate+lower apart with palms rotating to up (300ms), rest (finger movement: static flat). Orientation: palms inward facing each other, then up. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(300, H([-0.07, 0.02, 0.23], "inward", "flat", { spread: 0.5 }), {
        left: H([0.07, 0.02, 0.23], "inward", "flat", { spread: 0.5 }),
      }),
      K(550, H([-0.07, 0.02, 0.23], "inward", "flat", { spread: 0.5 }), {
        left: H([0.07, 0.02, 0.23], "inward", "flat", { spread: 0.5 }),
      }),
      K(300, H([-0.18, 0.0, 0.3], "up", "flat", { spread: 0.5 }), {
        left: H([0.18, 0.0, 0.3], "up", "flat", { spread: 0.5 }),
      }),
      REST(),
    ],
  },
  exam: {
    label: "Exam",
    gloss: "exam",
    confidence: "needs-review",
    source: "CISLR clip BUv48pwD90o.mp4 frame-checked (right thumbs-up rises alone 1.50-1.75s, left thumbs-up joins 2.12s; both thumbs-up held at chest 2.25-3.88s with slight alternating bob, then lower; peak crop both thumbsUp palms inward/forward). INC absent; FDMSE absent exact (title is examination; CISLR exam clip is the evidence). See docs/vocab_expansion_research.md.",
    note: "Handshape: both thumbsUp. Location: chest height. Movement: right rises+holds briefly (250ms), left joins; both hold 650ms total with one small synchronous y-bob (±0.015m, explicit keyframes), lower (finger movement: static thumbsUp both). Orientation: palm forward both. Non-manual: mouth open on entry (signer talking), neutral on hold.",
    keyframes: [
      REST(),
      K(350, H([-0.1, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), { mouth: "open" }),
      K(250, H([-0.1, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), { mouth: "open" }),
      K(340, H([-0.1, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.1, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }),
      }),
      K(450, H([-0.1, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.1, 0.02, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }),
      }),
      K(200, H([-0.1, 0.035, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }), {
        left: H([0.1, 0.035, 0.32], "forward", "thumbsUp", { thumbOut: -1.2 }),
      }),
      REST(),
    ],
  },
  friend: {
    label: "Friend",
    gloss: "friend",
    confidence: "needs-review",
    source: "CISLR clip ElXP4DjT3H8_1.mp4 frame-checked (both hands clasp/grasp each other in front of lower chest/waist from 0.75s, held ~2s with slight squeeze/shake; signer smiles from ~1.5s; hands interlocked centre, fingers curled around each other). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both fist with thumb overrides 0.35 (loose grasp). Location: clasped centre lower chest/waist, hands crossing midline by design as filmed (right over left by y-offset). Movement: entry 400ms, hold with one small squeeze (targets ±0.01m, 250ms), rest (finger movement: static loose-grasp curls). Orientation: palms inward. Non-manual: mouth smile during hold, head 0.",
    keyframes: [
      REST(),
      K(400, H([0.02, -0.1, 0.32], "inward", "fist", { fingers: { thumb: 0.35, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([-0.02, -0.13, 0.3], "inward", "fist", { fingers: { thumb: 0.35, index: 1, middle: 1, ring: 1, pinky: 1 } }), mouth: "smile",
      }),
      K(450, H([0.02, -0.1, 0.32], "inward", "fist", { fingers: { thumb: 0.35, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([-0.02, -0.13, 0.3], "inward", "fist", { fingers: { thumb: 0.35, index: 1, middle: 1, ring: 1, pinky: 1 } }), mouth: "smile",
      }),
      K(250, H([0.01, -0.1, 0.32], "inward", "fist", { fingers: { thumb: 0.35, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([-0.01, -0.13, 0.3], "inward", "fist", { fingers: { thumb: 0.35, index: 1, middle: 1, ring: 1, pinky: 1 } }), mouth: "smile",
      }),
      REST(),
    ],
  },
  question: {
    label: "Question",
    gloss: "question",
    confidence: "needs-review",
    source: "CISLR clip Owp1cwVnCok.mp4 frame-checked (right pinch hand touches chin/mouth 0.75-1.12s, then thrusts forward toward viewer in same pinch 1.25-1.62s held pointing at addressee; brows raised, eyes wide, mouth open during chin phase; peak crops chin pinch + forward pinch). INC absent; FDMSE present (Question). Noun question — distinct from existing what/who wh-signs. See docs/vocab_expansion_research.md.",
    note: "Handshape: right pinch (table) throughout, static curls. Location: chin (phase 1) thrusting forward toward viewer (phase 2). Movement: chin touch entry 380ms + hold, thrust forward 320ms, forward hold 350ms, rest (finger movement: static pinch). Orientation: palm back at chin (pinch fingertips at chin), then palm down thrust (pinch toward viewer). Non-manual: brow raised + mouth open phase 1; brow raised kept through phase 2 (eyes stay wide per clip), mouth neutral.",
    keyframes: [
      REST(),
      K(380, H([-0.06, 0.1, 0.2], "back", "pinch"), { brow: "raised", mouth: "open" }),
      K(300, H([-0.06, 0.1, 0.2], "back", "pinch"), { brow: "raised", mouth: "open" }),
      K(320, H([-0.04, 0.06, 0.4], "down", "pinch"), { brow: "raised" }),
      K(350, H([-0.04, 0.06, 0.4], "down", "pinch"), { brow: "raised" }),
      REST(),
    ],
  },
  answer: {
    label: "Answer",
    gloss: "answer",
    confidence: "needs-review",
    source: "CISLR clip BMzjPIvzVfU.mp4 frame-checked (both loose fists with index fingers extended toward each other; fingertips meet centre chest 0.62-0.88s, separate, meet again higher at chin 1.00-1.38s, separate, meet at chest-front once more 1.50-1.62s — three fingertip meetings rising chest->chin->chest; peak crop index tips touching centre under chin). INC absent; FDMSE absent (no Answer title; CISLR clip evidence). See docs/vocab_expansion_research.md.",
    note: "Handshape: both point, index direction medial (rest curled). Location: centre chest/chin meeting points. Movement: meet (340ms) -> apart (220ms) -> meet at chin height y 0.10 (260ms) -> apart (220ms) -> meet chest-front (260ms) -> rest; taps are fingertip meetings (finger movement: static point curls). Orientation: palm down (both) with fingerDirection medial (R [1,0,0], L [-1,0,0]; research palm inward is parallel to those directions in the rig, so palm down preserves the specified medial index directions). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([-0.16, 0.0, 0.32], "down", "point", { fingerDirection: [1, 0, 0] }), {
        left: H([0.16, 0.0, 0.32], "down", "point", { fingerDirection: [-1, 0, 0] }),
      }),
      K(220, H([-0.22, 0.0, 0.32], "down", "point", { fingerDirection: [1, 0, 0] }), {
        left: H([0.22, 0.0, 0.32], "down", "point", { fingerDirection: [-1, 0, 0] }),
      }),
      K(260, H([-0.16, 0.1, 0.3], "down", "point", { fingerDirection: [1, 0, 0] }), {
        left: H([0.16, 0.1, 0.3], "down", "point", { fingerDirection: [-1, 0, 0] }),
      }),
      K(220, H([-0.22, 0.05, 0.32], "down", "point", { fingerDirection: [1, 0, 0] }), {
        left: H([0.22, 0.05, 0.32], "down", "point", { fingerDirection: [-1, 0, 0] }),
      }),
      K(260, H([-0.16, 0.0, 0.32], "down", "point", { fingerDirection: [1, 0, 0] }), {
        left: H([0.16, 0.0, 0.32], "down", "point", { fingerDirection: [-1, 0, 0] }),
      }),
      REST(),
    ],
  },

  // ---- Vocabulary expansion 2026-12-15: Home — new (home already exists above; untouched) ----
  // Family-system note (Zeshan via IPSL Wikipedia): IPSL family signs are preceded by MAN/WOMAN
  // signs; clips encoded as filmed — component analysis remains inferred (see sister/brother).
  mother: {
    label: "Mother",
    gloss: "mother",
    confidence: "needs-review",
    source: "CISLR clip 0t5NaJwemgI_1.mp4 frame-checked (right loose fist touches right cheek/jaw knuckles/fist at cheek, held still 0.88-2.38s ~1.5s; slight head tilt toward fist; eyes downcast then soften to smile at release; peak crop curled-fist at cheek, no extended digit). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right fist with thumb override 0.75 (loose fist, no extended digit). Location: right cheek/jaw (wrist just off cheek, fist contacts cheek). Movement: rise, long static hold, lower (finger movement: static). Orientation: palm inward + fingerDirection [0,0,-1] (fist toward cheek/back) — stage-3 screenshot fix: research fingerDirection [-0.3,0.2,-0.9] is non-perpendicular to palm inward in the rig and rendered the fist at the EYE with the thumb pointing medially across it; perpendicular [0,0,-1] + lower/lateral target [-0.19,0.10,0.14] puts the fist at the cheek/jaw (curled fingertips still visible pointing medially — partial). Non-manual: head pitch 6, tilt -8 toward right-side hand (rig tilt+ tips to avatar-left; research tilt 8 encoded as -8) during hold, mouth neutral -> smile on final hold keyframe (signer's soft smile at release), brow neutral.",
    keyframes: [
      REST(),
      K(400, H([-0.19, 0.1, 0.14], "inward", "fist", { fingers: { thumb: 0.75, index: 1, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [0, 0, -1] }), { head: { pitch: 6, tilt: -8 } }),
      K(450, H([-0.19, 0.1, 0.14], "inward", "fist", { fingers: { thumb: 0.75, index: 1, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [0, 0, -1] }), { head: { pitch: 6, tilt: -8 } }),
      K(200, H([-0.19, 0.1, 0.14], "inward", "fist", { fingers: { thumb: 0.75, index: 1, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [0, 0, -1] }), { head: { pitch: 6, tilt: -8 }, mouth: "smile" }),
      REST(),
    ],
  },
  father: {
    label: "Father",
    gloss: "father",
    confidence: "needs-review",
    source: "CISLR clip Gm2HCSz7Jqg_1.mp4 frame-checked (right hand at right cheek/mouth corner with INDEX extended horizontally pointing medially into cheek-mouth corner, other fingers curled; held 0.88-2.38s, then lowers; contrast with mother filmed in both clips; peak crop confirms horizontal index at mouth corner). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right point (index extended medially, rest curled). Location: index tip reaches mouth corner of right cheek. Movement: rise, long static hold, lower (finger movement: static point). Orientation: palm down + fingerDirection [1,0.1,-0.2] (index -> avatar-left/medial; research palm inward is parallel to that direction in the rig, so palm down preserves the specified index direction). Non-manual: neutral, head 0 (signer upright; mother's tilt NOT copied).",
    keyframes: [
      REST(),
      K(400, H([-0.16, 0.12, 0.22], "down", "point", { fingerDirection: [1, 0.1, -0.2] })),
      K(650, H([-0.16, 0.12, 0.22], "down", "point", { fingerDirection: [1, 0.1, -0.2] })),
      REST(),
    ],
  },
  sister: {
    label: "Sister",
    gloss: "sister",
    confidence: "needs-review",
    source: "CISLR clip Rj6pX9wzxqA_1.mp4 frame-checked sequence (phase 1: 0.88-1.88s both flat hands stacked at waist/chest — right flat palm-down over left flat palm-up; phase 2: 2.00-2.88s right index points medially at cheek, father-form; phase 3: 3.00-5.25s right arm flexes out at shoulder height loose fist/hook sweeping outward+down, shared sibling arm-out). INC present; FDMSE present. Component reading (woman+father-form+sibling) inferred — filmed phases encoded in order. See docs/vocab_expansion_research.md.",
    note: "Handshape: phase 1 both flat stacked; phase 2 right point; phase 3 right loose fist (thumb override 0.4). Location: stacked centre chest -> cheek -> side at shoulder height sweeping out-down. Movement: stack entry 380ms + hold 400ms -> cheek point (340ms + hold 400ms, left returns to rest) -> flex out (380ms) -> sweep out-down (420ms) + hold 400ms -> rest (finger movement: static per phase; handshape switches only). Orientation: phase 1 right palm down/left palm up; phase 2 palm down + fingerDirection [1,0.1,-0.2] (same rig-parallel fix as father); phase 3 palm forward. Non-manual: neutral throughout.",
    keyframes: [
      REST(),
      K(380, H([-0.02, -0.08, 0.31], "down", "flat"), { left: H([0.02, -0.11, 0.31], "up", "flat") }),
      K(400, H([-0.02, -0.08, 0.31], "down", "flat"), { left: H([0.02, -0.11, 0.31], "up", "flat") }),
      K(340, H([-0.16, 0.12, 0.22], "down", "point", { fingerDirection: [1, 0.1, -0.2] })),
      K(400, H([-0.16, 0.12, 0.22], "down", "point", { fingerDirection: [1, 0.1, -0.2] })),
      K(380, H([-0.3, 0.1, 0.26], "forward", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      K(420, H([-0.34, -0.08, 0.26], "forward", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      K(400, H([-0.34, -0.08, 0.26], "forward", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      REST(),
    ],
  },
  brother: {
    label: "Brother",
    gloss: "brother",
    confidence: "needs-review",
    source: "CISLR clip UDcg2skGRXM_1.mp4 frame-checked sequence (phase 1: 0.62-2.12s right loose fist at right cheek, identical form to mother's hold; phase 2: 2.25-5.25s right arm flexes out at shoulder height loose fist/hook sweeping outward-down, same arm-out as sister phase 3, long hold at side). INC present; FDMSE present. Why brother contains the mother-form fist phase is unresolved component analysis — encoded as filmed. See docs/vocab_expansion_research.md.",
    note: "Handshape: phase 1 right fist thumb override 0.45 (exactly as mother); phase 2 right loose fist/hook. Location: fist at right cheek -> arm flexed out at shoulder sweeping out-down. Movement: cheek fist entry 380ms + hold 550ms -> flex out (380ms) -> sweep (420ms) + hold 500ms -> rest (finger movement: static per phase). Orientation: phase 1 palm inward + fingerDirection [-0.3,0.2,-0.9] (as mother); phase 2 palm forward. Non-manual: neutral throughout.",
    keyframes: [
      REST(),
      K(380, H([-0.19, 0.1, 0.14], "inward", "fist", { fingers: { thumb: 0.75, index: 1, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [0, 0, -1] })),
      K(550, H([-0.19, 0.1, 0.14], "inward", "fist", { fingers: { thumb: 0.75, index: 1, middle: 1, ring: 1, pinky: 1 }, fingerDirection: [0, 0, -1] })),
      K(380, H([-0.3, 0.1, 0.26], "forward", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      K(420, H([-0.34, -0.08, 0.26], "forward", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      K(500, H([-0.34, -0.08, 0.26], "forward", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      REST(),
    ],
  },
  family: {
    label: "Family",
    gloss: "family",
    confidence: "needs-review",
    source: "CISLR clip 7swvJrXBA3I_1.mp4 frame-checked (phase 1: 1.25-2.12s both index fingers point down/inward fingertips meeting/tapping at centre waist; phase 2: 2.25-3.50s both hands rise to chest as loose cup/claw palms-up apart fingers curled held; peak crops confirm both phases). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: phase 1 both point; phase 2 both cup (dog claw overrides, spread 0.45). Location: phase 1 centre waist meeting; phase 2 chest palms-up apart. Movement: phase 1 entry 360ms + two small taps (meet->apart ±0.03->meet, 220ms legs, explicit); phase 2 rise (360ms) + hold 500ms -> rest (finger movement: static per phase). Orientation: phase 1 palm forward + fingerDirection inward-down (R [0.3,-1,0], L [-0.3,-1,0] toward centre meet; research palm down is parallel to the down component in the rig and its R x-sign pointed outward away from the filmed centre meet, so palm forward + inward-down dirs preserve the filmed meeting tips); phase 2 palm up. Non-manual: mouth open on phase 1, otherwise neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.04, -0.14, 0.32], "forward", "point", { fingerDirection: [0.3, -1, 0] }), {
        left: H([0.04, -0.14, 0.32], "forward", "point", { fingerDirection: [-0.3, -1, 0] }), mouth: "open",
      }),
      K(220, H([-0.07, -0.14, 0.32], "forward", "point", { fingerDirection: [0.3, -1, 0] }), {
        left: H([0.07, -0.14, 0.32], "forward", "point", { fingerDirection: [-0.3, -1, 0] }), mouth: "open",
      }),
      K(220, H([-0.04, -0.14, 0.32], "forward", "point", { fingerDirection: [0.3, -1, 0] }), {
        left: H([0.04, -0.14, 0.32], "forward", "point", { fingerDirection: [-0.3, -1, 0] }), mouth: "open",
      }),
      K(220, H([-0.07, -0.14, 0.32], "forward", "point", { fingerDirection: [0.3, -1, 0] }), {
        left: H([0.07, -0.14, 0.32], "forward", "point", { fingerDirection: [-0.3, -1, 0] }), mouth: "open",
      }),
      K(220, H([-0.04, -0.14, 0.32], "forward", "point", { fingerDirection: [0.3, -1, 0] }), {
        left: H([0.04, -0.14, 0.32], "forward", "point", { fingerDirection: [-0.3, -1, 0] }), mouth: "open",
      }),
      K(360, H([-0.16, -0.02, 0.32], "up", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.45 }), {
        left: H([0.16, -0.02, 0.32], "up", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.45 }),
      }),
      K(500, H([-0.16, -0.02, 0.32], "up", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.45 }), {
        left: H([0.16, -0.02, 0.32], "up", "cup", { fingers: { thumb: 0.15, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 }, spread: 0.45 }),
      }),
      REST(),
    ],
  },
  baby: {
    label: "Baby",
    gloss: "baby",
    confidence: "needs-review",
    source: "CISLR clip DPQ-TcGykDw_1.mp4 frame-checked (both hands cupped palms-up apart at waist 0.75-2.88s holding imagined baby, gentle rocking oscillation hands tilt/bob alternately left-right ~3 rocks; head still, mouth neutral; pale object in right hand treated as part of cup hold, not a prop). INC present; FDMSE present. Rocking count ±1 cycle at 8fps. See docs/vocab_expansion_research.md.",
    note: "Handshape: both cup, spread 0.35 (static cup curls). Location: waist height palms-up apart holding imagined baby. Movement: entry 360ms, rocking x3 cycles = explicit 260ms legs alternating R-up/L-down, neutral, R-down/L-up, neutral (y ∓0.02 + slight palm roll via array palms [±0.25,1,0] on rock poses), rest (finger movement: static cup curls). Orientation: palm up, array-palm roll on rock keyframes. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }), {
        left: H([0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.14, 0.31], [0.25, 1, 0], "cup", { spread: 0.35 }), {
        left: H([0.17, -0.18, 0.31], [-0.25, 1, 0], "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }), {
        left: H([0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.18, 0.31], [-0.25, 1, 0], "cup", { spread: 0.35 }), {
        left: H([0.17, -0.14, 0.31], [0.25, 1, 0], "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }), {
        left: H([0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.14, 0.31], [0.25, 1, 0], "cup", { spread: 0.35 }), {
        left: H([0.17, -0.18, 0.31], [-0.25, 1, 0], "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }), {
        left: H([0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.18, 0.31], [-0.25, 1, 0], "cup", { spread: 0.35 }), {
        left: H([0.17, -0.14, 0.31], [0.25, 1, 0], "cup", { spread: 0.35 }),
      }),
      K(260, H([-0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }), {
        left: H([0.17, -0.16, 0.31], "up", "cup", { spread: 0.35 }),
      }),
      REST(),
    ],
  },
  kitchen: {
    label: "Kitchen",
    gloss: "kitchen",
    confidence: "needs-review",
    source: "CISLR clip EzA7vpG_mnw.mp4 frame-checked (phase 1: 1.25-1.88s right flat palm-down sweeps horizontally across at chin height right-to-left over left palm-up base — brief, 3 frames, low-detail flagged; phase 2: 2.00-2.25s right elbow lifts out, left base held; phase 3: 2.50-4.00s both index fingers point up at chest and wiggle/bob rapidly, mouth pursed; cooking/flame reading inferred). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: phase 1/2 right+left flat; phase 3 both point (static point curls — wiggle is wrist bob, do NOT invent finger-by-finger wiggle). Location: phase 1 sweep at chin height over left base; phase 3 both index-up at chest. Movement: sweep [-0.14,0.08,0.28]->[0.14,0.08,0.28] (300+300ms, left palm-up base static) -> brief elbow-out pose (200ms) -> both point up (300ms) -> alternating y ±0.018 wiggle x4 legs (170ms each, hands synchronous as filmed) -> rest. Orientation: phase 1 right palm down/left palm up; phase 3 palm forward. Non-manual: mouth pursed on phase 3.",
    keyframes: [
      REST(),
      K(300, H([-0.14, 0.08, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] }), { left: H([0.05, -0.12, 0.32], "up", "flat", { fingerDirection: [1, 0, 0] }) }),
      K(300, H([0.14, 0.06, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] }), { left: H([0.05, -0.12, 0.32], "up", "flat", { fingerDirection: [1, 0, 0] }) }),
      K(200, H([-0.22, 0.04, 0.3], "down", "flat", { fingerDirection: [1, 0, 0] }), { left: H([0.05, -0.12, 0.32], "up", "flat", { fingerDirection: [1, 0, 0] }) }),
      K(300, H([-0.12, 0.0, 0.32], "forward", "point"), {
        left: H([0.12, 0.0, 0.32], "forward", "point"), mouth: "pursed",
      }),
      K(170, H([-0.12, 0.018, 0.32], "forward", "point"), {
        left: H([0.12, 0.018, 0.32], "forward", "point"), mouth: "pursed",
      }),
      K(170, H([-0.12, -0.018, 0.32], "forward", "point"), {
        left: H([0.12, -0.018, 0.32], "forward", "point"), mouth: "pursed",
      }),
      K(170, H([-0.12, 0.018, 0.32], "forward", "point"), {
        left: H([0.12, 0.018, 0.32], "forward", "point"), mouth: "pursed",
      }),
      K(170, H([-0.12, -0.018, 0.32], "forward", "point"), {
        left: H([0.12, -0.018, 0.32], "forward", "point"), mouth: "pursed",
      }),
      REST(),
    ],
  },
  room: {
    label: "Room",
    gloss: "room",
    confidence: "needs-review",
    source: "CISLR clip hHLoe4rXNNk_1.mp4 frame-checked (both index fingers point up fingertips meeting at centre chest 0.88-1.38s; separate outward to sides indexes pointing diagonally out 1.50-2.12s; return to centre meeting 2.25-3.12s hold; peak crops confirm centre-meet -> out -> centre; walls-of-room reading inferred). INC absent; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both point (static curls). Location: centre chest meeting, out to sides. Movement: centre meet (360ms entry) -> out (340ms + hold 250ms) -> centre meet (340ms + hold 450ms) -> rest. Orientation: palm forward both; out pose fingerDirection diagonal out (R [-0.6,0.7,0], L [0.6,0.7,0]). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.04, 0.02, 0.33], "forward", "point"), { left: H([0.04, 0.02, 0.33], "forward", "point") }),
      K(340, H([-0.24, 0.06, 0.32], "forward", "point", { fingerDirection: [-0.6, 0.7, 0] }), {
        left: H([0.24, 0.06, 0.32], "forward", "point", { fingerDirection: [0.6, 0.7, 0] }),
      }),
      K(250, H([-0.24, 0.06, 0.32], "forward", "point", { fingerDirection: [-0.6, 0.7, 0] }), {
        left: H([0.24, 0.06, 0.32], "forward", "point", { fingerDirection: [0.6, 0.7, 0] }),
      }),
      K(340, H([-0.04, 0.02, 0.33], "forward", "point"), { left: H([0.04, 0.02, 0.33], "forward", "point") }),
      K(450, H([-0.04, 0.02, 0.33], "forward", "point"), { left: H([0.04, 0.02, 0.33], "forward", "point") }),
      REST(),
    ],
  },
  door: {
    label: "Door",
    gloss: "door",
    confidence: "needs-review",
    source: "CISLR clip EXJmDDFi-5g.mp4 frame-checked (both flat hands vertical palms forward/facing fingers up at face/chest: together near centre 1.12s, swing open apart 1.50-1.62s, together again 1.88s, open again 2.12-2.25s — double-door open-close x2 — then lower; peak crop flat vertical hands wide apart palms forward). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: both flat, spread 0.4 (static flat). Location: face/chest height, together centre <-> wide apart. Movement: closed (360ms entry) -> open (320ms) -> closed (280ms) -> open (320ms) -> closed (280ms + hold 250ms) -> rest — explicit keyframes (no repeat). Orientation: palm forward both (vertical doors). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }), {
        left: H([0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }),
      }),
      K(320, H([-0.3, 0.12, 0.28], "forward", "flat", { spread: 0.4 }), {
        left: H([0.3, 0.12, 0.28], "forward", "flat", { spread: 0.4 }),
      }),
      K(280, H([-0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }), {
        left: H([0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }),
      }),
      K(320, H([-0.3, 0.12, 0.28], "forward", "flat", { spread: 0.4 }), {
        left: H([0.3, 0.12, 0.28], "forward", "flat", { spread: 0.4 }),
      }),
      K(280, H([-0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }), {
        left: H([0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }),
      }),
      K(250, H([-0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }), {
        left: H([0.07, 0.12, 0.28], "forward", "flat", { spread: 0.4 }),
      }),
      REST(),
    ],
  },
  sleep: {
    label: "Sleep",
    gloss: "sleep",
    confidence: "needs-review",
    source: "CISLR clip e4lux9dnPcw_1.mp4 frame-checked (both flat hands together at right cheek palms together hands stacked forming pillow 0.75s; head tilts strongly onto hands toward signer's right holds 0.88-2.12s; head lifts, hands lower). INC absent; FDMSE absent (no Sleep title; CISLR clip evidence). See docs/vocab_expansion_research.md.",
    note: "Handshape: both flat, palms facing each other stacked at right cheek (left hand crosses to right cheek as filmed). Location: right cheek pillow. Movement: entry 400ms, head tilts onto hands and holds 600ms, rest (finger movement: static flat). Orientation: both palm inward (palms facing each other). Non-manual (the sign): head pitch 10, tilt -22 (toward avatar-right, i.e. top of head to -X; research tilt 22 flagged sign-verify — rig tilt+ tips to avatar-left, so encoded -22) during hold, mouth/brow neutral. Rig risk: stage-3 screenshot must confirm tilt direction.",
    keyframes: [
      REST(),
      K(400, H([-0.19, 0.02, 0.18], "inward", "flat"), {
        left: H([-0.15, 0.0, 0.2], "inward", "flat"), head: { pitch: 10, tilt: -22 },
      }),
      K(600, H([-0.19, 0.02, 0.18], "inward", "flat"), {
        left: H([-0.15, 0.0, 0.2], "inward", "flat"), head: { pitch: 10, tilt: -22 },
      }),
      REST(),
    ],
  },
  house: {
    label: "House",
    gloss: "house",
    confidence: "needs-review",
    source: "CISLR clip 9in2Hz7k60U_1.mp4 frame-checked (phase 1: 1.50-2.12s both index fingertips meet at nose bridge forming peak/roof apex at face centre; phase 2: 2.25-3.12s hands slide outward+down to chest sides indexes pointing outward-down held; peak crop index tips touching at nose). INC present; FDMSE absent exact (merged Home/House title — do NOT merge with existing home; existing home is flat-hand roof from chin, this is index-peak-at-nose -> outward trace: different filmed forms, keep both, pair flagged for human variety check). See docs/vocab_expansion_research.md.",
    note: "Handshape: both point (static curls). Location: phase 1 fingertips meet at nose centre; phase 2 chest sides. Movement: peak entry 400ms + hold 350ms -> slide out-down (420ms) + hold 450ms -> rest. Orientation: palm forward both (research palm inward is near-parallel to the centre-up fingerDirections in the rig; palm forward preserves the specified diagonal index directions) with fingerDirection toward centre-up phase 1 (R [0.8,0.45,-0.15], L [-0.8,0.45,-0.15], wrists ±0.15/0.08/0.19 so tips meet at the nose — stage-3 fix: previous ±0.10/0.16 targets put the palms over the eyes with fingers crossing the forehead in screenshots), out-down phase 2 (R [-0.7,-0.5,0], L [0.7,-0.5,0]). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(400, H([-0.15, 0.08, 0.19], "forward", "point", { fingerDirection: [0.8, 0.45, -0.15] }), {
        left: H([0.15, 0.08, 0.19], "forward", "point", { fingerDirection: [-0.8, 0.45, -0.15] }),
      }),
      K(350, H([-0.15, 0.08, 0.19], "forward", "point", { fingerDirection: [0.8, 0.45, -0.15] }), {
        left: H([0.15, 0.08, 0.19], "forward", "point", { fingerDirection: [-0.8, 0.45, -0.15] }),
      }),
      K(420, H([-0.24, 0.0, 0.3], "forward", "point", { fingerDirection: [-0.7, -0.5, 0] }), {
        left: H([0.24, 0.0, 0.3], "forward", "point", { fingerDirection: [0.7, -0.5, 0] }),
      }),
      K(450, H([-0.24, 0.0, 0.3], "forward", "point", { fingerDirection: [-0.7, -0.5, 0] }), {
        left: H([0.24, 0.0, 0.3], "forward", "point", { fingerDirection: [0.7, -0.5, 0] }),
      }),
      REST(),
    ],
  },

  // ---- Vocabulary expansion 2026-12-15: Societal needs ----
  // doctor/toilet below supersede the removed quarantined guesses (see audit comments
  // above home/time): doctor is a two-handed waist-rub (NOT wrist pulse-tap), toilet is
  // a palm-down sweep down + low hold (NOT sitting mime), per frame-checked CISLR clips.
  doctor: {
    label: "Doctor",
    gloss: "doctor",
    confidence: "needs-review",
    source: "CISLR clip -5lgXJQG0EM_1.mp4 frame-checked (phase 1: 0.62-0.88s right index points horizontally toward signer's left at chest; phase 2: 1.00-2.12s both hands meet at low waist centre — left hand below fist/flat palm-up, right flat palm-down resting on it fingers extended to signer's left, small back-and-forth rub/pat slide ~x3; full-res low crop confirms right palm-down hand over left at waist). INC present (14 videos); FDMSE present (Doctor). STS-IN variant conflicts (one-handed chest fist, media.spreadthesign.com/video/mp4/29/130430.mp4) — CISLR/ISLRTC form adopted per project precedent, variety choice flagged unresolved. Supersedes removed quarantined wrist-pulse-tap guess — must NOT be used. See docs/vocab_expansion_research.md Special section 2.",
    note: "Handshape: phase 1 right point; phase 2 left flat palm-up base (stage-3 fix: fist base rendered fingers poking up through the right hand; flat base — within research fist/flat reading — screenshots as a clean palm-down-over-palm-up stack), right flat resting palm-down on it. Location: phase 1 chest height; phase 2 low waist centre. Movement: sideways point (300ms) -> two-handed waist rub: small x-slide ±0.03m (220ms legs, explicit keyframes — stage-3 fix added one oscillation pair so the slide makes 3 rightward excursions as filmed) hold-integrated -> rest (finger movement: static flat/fist; rub is wrist slide, no finger rub filmed). Orientation: phase 1 palm down + fingerDirection [1,-0.15,0] (index -> avatar-left); phase 2 right palm down + fingerDirection [0.9,0,0.2] (fingers pointing avatar-left), left palm up. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(300, H([-0.05, 0.0, 0.32], "down", "point", { fingerDirection: [1, -0.15, 0] })),
      K(340, H([0.03, -0.11, 0.31], "down", "flat", { fingerDirection: [0.9, 0, 0.2] }), {
        left: H([0.03, -0.15, 0.31], "up", "flat", { fingerDirection: [0.9, 0, 0.1] }),
      }),
      K(220, H([0.06, -0.11, 0.31], "down", "flat", { fingerDirection: [0.9, 0, 0.2] }), {
        left: H([0.03, -0.15, 0.31], "up", "flat", { fingerDirection: [0.9, 0, 0.1] }),
      }),
      K(220, H([0.0, -0.11, 0.31], "down", "flat", { fingerDirection: [0.9, 0, 0.2] }), {
        left: H([0.03, -0.15, 0.31], "up", "flat", { fingerDirection: [0.9, 0, 0.1] }),
      }),
      K(220, H([0.06, -0.11, 0.31], "down", "flat", { fingerDirection: [0.9, 0, 0.2] }), {
        left: H([0.03, -0.15, 0.31], "up", "flat", { fingerDirection: [0.9, 0, 0.1] }),
      }),
      K(220, H([0.0, -0.11, 0.31], "down", "flat", { fingerDirection: [0.9, 0, 0.2] }), {
        left: H([0.03, -0.15, 0.31], "up", "flat", { fingerDirection: [0.9, 0, 0.1] }),
      }),
      K(220, H([0.06, -0.11, 0.31], "down", "flat", { fingerDirection: [0.9, 0, 0.2] }), {
        left: H([0.03, -0.15, 0.31], "up", "flat", { fingerDirection: [0.9, 0, 0.1] }),
      }),
      K(200, H([0.03, -0.11, 0.31], "down", "flat", { fingerDirection: [0.9, 0, 0.2] }), {
        left: H([0.03, -0.15, 0.31], "up", "flat", { fingerDirection: [0.9, 0, 0.1] }),
      }),
      REST(),
    ],
  },
  toilet: {
    label: "Toilet",
    gloss: "toilet",
    confidence: "needs-review",
    source: "CISLR clip 8gg1c5ZzWQc_1.mp4 frame-checked (phase 1: 0.50-0.75s right flat hand palm down horizontal at waist; phase 2: 0.88-1.88s flat hand sweeps down along signer's right side extending down-out below waist palm down held low; frame 1 is a different-signer leftover of the edited clip — ignore t=0). INC absent (bathroom only); FDMSE present (Toilet). STS-IN variant conflicts (both index points up palms together, media.spreadthesign.com/video/mp4/29/131537.mp4) — CISLR form adopted, variety flagged unresolved. Supersedes removed quarantined sitting-mime placeholder — must NOT be used. See docs/vocab_expansion_research.md Special section 2.",
    note: "Handshape: right flat (static). Left hand at rest throughout. Location: waist height sweeping down right side to low hold. Movement: waist pose (300ms + hold 200ms) -> sweep down-out (420ms) -> low hold 500ms -> rest (finger movement: static flat; no squat/sitting mime, no two-handed action). Orientation: palm down. Non-manual: neutral. Reach kept at research target [-0.26,-0.34,0.28] (~83% from right shoulder) — do not push z/x further.",
    keyframes: [
      REST(),
      K(300, H([-0.1, -0.1, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] })),
      K(200, H([-0.1, -0.1, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] })),
      K(420, H([-0.26, -0.34, 0.28], "down", "flat")),
      K(500, H([-0.26, -0.34, 0.28], "down", "flat")),
      REST(),
    ],
  },
  hospital: {
    label: "Hospital",
    gloss: "hospital",
    confidence: "needs-review",
    source: "CISLR clip Za7gQoC8eaA_1.mp4 frame-checked (right flat hand extends across to touch/point at left shoulder/upper arm 0.50-1.62s: first flat palm-down tap on shoulder, then index/flat points at shoulder repeatedly small tapping x2-3, held at left shoulder; peak crop right flat hand horizontal fingers pointing avatar-left contacting left shoulder). INC present; FDMSE present (class 21). See docs/vocab_expansion_research.md.",
    note: "Handshape: right flat (static). Location: cross-body to avatar's own left shoulder (left hand stays down at rest). Movement: reach across (380ms), tap down 2cm x2 (explicit 200ms legs), hold flat at shoulder 400ms, rest (finger movement: static flat). Orientation: palm down + fingerDirection [1,0,0] (fingers -> avatar-left onto shoulder). Non-manual: neutral. Reach at research target [0.14,0.08,0.28] (~81% from right shoulder) — implementer must not push z/x further.",
    keyframes: [
      REST(),
      K(380, H([0.14, 0.08, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] })),
      K(200, H([0.14, 0.06, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] })),
      K(200, H([0.14, 0.08, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] })),
      K(200, H([0.14, 0.06, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] })),
      K(200, H([0.14, 0.08, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] })),
      K(400, H([0.14, 0.08, 0.28], "down", "flat", { fingerDirection: [1, 0, 0] })),
      REST(),
    ],
  },
  medicine: {
    label: "Medicine",
    gloss: "medicine",
    confidence: "needs-review",
    source: "CISLR clip 9odwds_amPo_1.mp4 frame-checked (phase 1: 0.88-1.38s left flat palm-up open at waist, right curled/pinch fingers touch/rub left palm taking/combining a pill; phase 2: 1.50-2.25s right loose fist rises to mouth/chin and holds taking it; peak crops confirm both phases). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: phase 1 left flat palm-up base static, right pinch (pinch 0.7); phase 2 right fist (thumb override 0.4). Location: phase 1 over left palm at waist; phase 2 at mouth. Movement: rub jiggle x3 (180ms legs, ±0.015m, wrist contact jiggle) -> fist rises to mouth (360ms) + hold 450ms -> rest (left hand returns with rest) (finger movement: pinch curls static phase 1, fist static phase 2). Orientation: right palm down + fingerDirection [0.3,-1,0.1] phase 1; palm back phase 2; left palm up. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([0.02, -0.06, 0.33], "down", "pinch", { pinch: 0.7, fingerDirection: [0.3, -1, 0.1] }), {
        left: H([0.05, -0.14, 0.32], "up", "flat"),
      }),
      K(180, H([0.035, -0.055, 0.33], "down", "pinch", { pinch: 0.7, fingerDirection: [0.3, -1, 0.1] }), {
        left: H([0.05, -0.14, 0.32], "up", "flat"),
      }),
      K(180, H([0.005, -0.07, 0.33], "down", "pinch", { pinch: 0.7, fingerDirection: [0.3, -1, 0.1] }), {
        left: H([0.05, -0.14, 0.32], "up", "flat"),
      }),
      K(180, H([0.035, -0.055, 0.33], "down", "pinch", { pinch: 0.7, fingerDirection: [0.3, -1, 0.1] }), {
        left: H([0.05, -0.14, 0.32], "up", "flat"),
      }),
      K(360, H([-0.07, 0.08, 0.2], "back", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      K(450, H([-0.07, 0.08, 0.2], "back", "fist", { fingers: { thumb: 0.4, index: 1, middle: 1, ring: 1, pinky: 1 } })),
      REST(),
    ],
  },
  police: {
    label: "Police",
    gloss: "police",
    confidence: "needs-review",
    source: "CISLR clip 20ZBNdEFT6c_1.mp4 frame-checked (right flat hand pressed flat against upper chest/left-shoulder area badge/appearance, fingers pointing to signer's left palm toward body, held 0.50-1.62s with slight press, mouth pursed o; peak crops flat hand on chest fingers leftward). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: right flat (static). Location: pressed flat on upper chest. Movement: entry 380ms, hold with one 1.5cm press-in keyframe mid-hold, rest (finger movement: static flat). Orientation: palm back + fingerDirection [1,0,0.15] (fingers -> avatar-left across chest). Non-manual: mouth o during hold, brow neutral, head 0.",
    keyframes: [
      REST(),
      K(380, H([0.02, 0.04, 0.22], "back", "flat", { fingerDirection: [1, 0, 0.15] }), { mouth: "o" }),
      K(400, H([0.02, 0.04, 0.22], "back", "flat", { fingerDirection: [1, 0, 0.15] }), { mouth: "o" }),
      K(200, H([0.02, 0.04, 0.205], "back", "flat", { fingerDirection: [1, 0, 0.15] }), { mouth: "o" }),
      K(200, H([0.02, 0.04, 0.22], "back", "flat", { fingerDirection: [1, 0, 0.15] }), { mouth: "o" }),
      REST(),
    ],
  },
  money: {
    label: "Money",
    gloss: "money",
    confidence: "needs-review",
    source: "CISLR clip NZwNyVXvpTo_1.mp4 frame-checked (right hand at chest 0.50-1.25s: thumb extended up, index/middle curled pinching against thumb, small thumb-rub oscillation thumb flexes against index ~x3 small amplitude; peak crop thumb-up pinch at chest. Zeshan: money/pay/rich share one handshape differing in place/movement — consistent with existing how-much pinch-rub). INC present; FDMSE present. Conflict: STS-IN money (media.spreadthesign.com/video/mp4/29/131093.mp4) shows two-finger point — CISLR adopted, variety flagged. See docs/vocab_expansion_research.md.",
    note: "Handshape: right pinch with overrides (fingers thumb .12/index .55/middle .9/ring 1/pinky 1, pinch .7). Location: chest height. Movement: thumb-rub pulse encoded explicitly (per finger-audit lesson): alternate fingers.thumb .12<->.38 and index .55<->.72 on explicit keyframes x3 pulses (200ms legs; true sliding contact is a rig limit — pulse approximation as in existing how much) (finger movement: this thumb/index rub pulse only). Orientation: palm forward. Non-manual: neutral.",
    keyframes: [
      REST(),
      K(340, H([-0.1, 0.0, 0.32], "forward", "pinch", { thumbOut: 0.05, pinch: 0.85, fingers: { thumb: 0.05, index: 0.5, middle: 0.9, ring: 1, pinky: 1 } })),
      K(200, H([-0.1, 0.0, 0.32], "forward", "pinch", { thumbOut: 0.05, pinch: 0.85, fingers: { thumb: 0.3, index: 0.68, middle: 0.95, ring: 1, pinky: 1 } })),
      K(200, H([-0.1, 0.0, 0.32], "forward", "pinch", { thumbOut: 0.05, pinch: 0.85, fingers: { thumb: 0.05, index: 0.5, middle: 0.9, ring: 1, pinky: 1 } })),
      K(200, H([-0.1, 0.0, 0.32], "forward", "pinch", { thumbOut: 0.05, pinch: 0.85, fingers: { thumb: 0.3, index: 0.68, middle: 0.95, ring: 1, pinky: 1 } })),
      K(200, H([-0.1, 0.0, 0.32], "forward", "pinch", { thumbOut: 0.05, pinch: 0.85, fingers: { thumb: 0.05, index: 0.5, middle: 0.9, ring: 1, pinky: 1 } })),
      K(200, H([-0.1, 0.0, 0.32], "forward", "pinch", { thumbOut: 0.05, pinch: 0.85, fingers: { thumb: 0.3, index: 0.68, middle: 0.95, ring: 1, pinky: 1 } })),
      K(200, H([-0.1, 0.0, 0.32], "forward", "pinch", { thumbOut: 0.05, pinch: 0.85, fingers: { thumb: 0.05, index: 0.5, middle: 0.9, ring: 1, pinky: 1 } })),
      REST(),
    ],
  },
  shop: {
    label: "Shop",
    gloss: "shop",
    confidence: "needs-review",
    source: "CISLR clip 2yJXBFhvqk0_1.mp4 frame-checked (both flat hands rise to face height palms forward 1.00-1.12s, sweep outward+down wide to sides 1.25-1.50s mouth open o brows furrowed, then lower to loose fists at sides 1.62-2.25s; sweep frames motion-blurred, start/end poses clear). INC absent; FDMSE present (Shop). See docs/vocab_expansion_research.md.",
    note: "Handshape: phases 1-2 both flat spread 0.6; phase 3 both loose fists (thumb override 0.5). Location: face height -> wide sides -> fists at sides y -0.10. Movement: rise (380ms + hold 200ms) -> sweep out-down (360ms) -> loose fists at sides (300ms + hold 300ms) -> rest (finger movement: static per phase). Orientation: palm forward phases 1-2. Non-manual: mouth o + brow furrowed on phase 2 only (signer's expression), neutral otherwise.",
    keyframes: [
      REST(),
      K(380, H([-0.14, 0.16, 0.26], "forward", "flat", { spread: 0.6 }), {
        left: H([0.14, 0.16, 0.26], "forward", "flat", { spread: 0.6 }),
      }),
      K(200, H([-0.14, 0.16, 0.26], "forward", "flat", { spread: 0.6 }), {
        left: H([0.14, 0.16, 0.26], "forward", "flat", { spread: 0.6 }),
      }),
      K(360, H([-0.32, -0.02, 0.3], "forward", "flat", { spread: 0.6 }), {
        left: H([0.32, -0.02, 0.3], "forward", "flat", { spread: 0.6 }), brow: "furrowed", mouth: "o",
      }),
      K(300, H([-0.32, -0.1, 0.3], "forward", "fist", { fingers: { thumb: 0.5, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.32, -0.1, 0.3], "forward", "fist", { fingers: { thumb: 0.5, index: 1, middle: 1, ring: 1, pinky: 1 } }),
      }),
      K(300, H([-0.32, -0.1, 0.3], "forward", "fist", { fingers: { thumb: 0.5, index: 1, middle: 1, ring: 1, pinky: 1 } }), {
        left: H([0.32, -0.1, 0.3], "forward", "fist", { fingers: { thumb: 0.5, index: 1, middle: 1, ring: 1, pinky: 1 } }),
      }),
      REST(),
    ],
  },
  bus: {
    label: "Bus",
    gloss: "bus",
    confidence: "needs-review",
    source: "CISLR clip CX_0sOJ8AiI_1.mp4 frame-checked (left flat hand vertical at chest palm facing right/medial; right index+middle two extended horizontally pointing avatar-left fingertips touching/pressing into left hand's edge; held 0.75-1.50s small pressing jiggle, then both lower; peak crop confirms two-finger point into left flat hand). INC present; FDMSE present. See docs/vocab_expansion_research.md.",
    note: "Handshape: left flat vertical base; right two (static). Location: chest height, right fingertips reach left hand. Movement: entry both 360ms, hold 550ms total with one 1.5cm press (explicit keyframes), rest (finger movement: static two). Orientation: left palm inward (facing the right hand); right palm down + fingerDirection [1,0,0.1] (two-finger tips -> avatar-left into left hand; research palm inward is parallel to that direction in the rig, so palm down preserves the specified pointing direction). Non-manual: neutral.",
    keyframes: [
      REST(),
      K(360, H([-0.02, 0.02, 0.31], "down", "two", { fingerDirection: [1, 0, 0.1] }), {
        left: H([0.14, 0.02, 0.3], "inward", "flat"),
      }),
      K(350, H([-0.02, 0.02, 0.31], "down", "two", { fingerDirection: [1, 0, 0.1] }), {
        left: H([0.14, 0.02, 0.3], "inward", "flat"),
      }),
      K(200, H([-0.005, 0.02, 0.31], "down", "two", { fingerDirection: [1, 0, 0.1] }), {
        left: H([0.14, 0.02, 0.3], "inward", "flat"),
      }),
      K(200, H([-0.02, 0.02, 0.31], "down", "two", { fingerDirection: [1, 0, 0.1] }), {
        left: H([0.14, 0.02, 0.3], "inward", "flat"),
      }),
      REST(),
    ],
  },
  sick: {
    label: "Sick",
    gloss: "sick",
    confidence: "needs-review",
    source: "CISLR clip NGJkhj4AWbA_1.mp4 frame-checked (right flat hand pressed to forehead 0.62-1.62s, head bowed/tilted down onto hand, eyes downcast/closed, brow furrowed, held still, then lifts; peak frames forehead touch + bowed head throughout). INC present; FDMSE present (Sick). See docs/vocab_expansion_research.md.",
    note: "Handshape: right flat (static). Location: forehead (fingertips up at forehead, palm to forehead). Movement: entry 400ms, static hold 650ms, rest (finger movement: static flat). Orientation: palm back. Non-manual (the sign): head pitch 16, tilt -10 bowed toward right-side hand (research tilt 10 encoded -10 per rig sign) for whole hold, brow furrowed, mouth neutral (no grimace enum — do not invent).",
    keyframes: [
      REST(),
      K(400, H([-0.12, 0.22, 0.2], "back", "flat"), { head: { pitch: 16, tilt: -10 }, brow: "furrowed" }),
      K(650, H([-0.12, 0.22, 0.2], "back", "flat"), { head: { pitch: 16, tilt: -10 }, brow: "furrowed" }),
      REST(),
    ],
  },
  pain: {
    label: "Pain",
    gloss: "pain",
    confidence: "needs-review",
    source: "CISLR clip B71wV1k7n4M.mp4 frame-checked (right claw/C hand at chest-face height fingers curled spread over top thumb extended medially horizontal C silhouette palm forward/inward, held still 0.88-2.12s while face grimaces brows furrowed mouth tense/teeth; peak crop confirms claw + grimace). INC absent; FDMSE present (Pain). See docs/vocab_expansion_research.md.",
    note: "Handshape: right cup with claw overrides (fingers thumb .1/index .6/middle .6/ring .65/pinky .7, spread 0.75). Location: chest-face height. Movement: entry 380ms, static claw hold 650ms, rest (finger movement: static claw curls). Orientation: palm forward. Non-manual (essential): brow furrowed whole hold, mouth pursed (closest rig enum to filmed grimace — flagged approximation), head pitch 4.",
    keyframes: [
      REST(),
      K(380, H([-0.13, 0.08, 0.28], "forward", "cup", { fingers: { thumb: 0.1, index: 0.6, middle: 0.6, ring: 0.65, pinky: 0.7 }, spread: 0.75 }), { head: { pitch: 4 }, brow: "furrowed", mouth: "pursed" }),
      K(650, H([-0.13, 0.08, 0.28], "forward", "cup", { fingers: { thumb: 0.1, index: 0.6, middle: 0.6, ring: 0.65, pinky: 0.7 }, spread: 0.75 }), { head: { pitch: 4 }, brow: "furrowed", mouth: "pursed" }),
      REST(),
    ],
  },
  work: {
    label: "Work",
    gloss: "work",
    confidence: "needs-review",
    source: "CISLR clip FlZ8Xekr-JA.mp4 frame-checked (left flat hand horizontal palm-down at chest/waist as base; right flat hand palm-down slides back-and-forth rubbing over left hand/forearm ~3 strokes 0.75-1.88s; mouth open; low crop both flat horizontal right sliding over left). INC absent; FDMSE absent (no Work title; CISLR clip evidence). See docs/vocab_expansion_research.md.",
    note: "Handshape: both flat (static). Location: left base at chest/waist, right sliding over it. Movement: entry 340ms, rub x3 strokes (explicit 240ms legs, target x -0.02 <-> 0.12 at y -0.02, z 0.32), rest (finger movement: static flat; rub is wrist translation). Orientation: both palm down; right fingers pointing avatar-left (fingerDirection [1,0,0]). Non-manual: mouth open during rub, head 0.",
    keyframes: [
      REST(),
      K(340, H([-0.02, -0.02, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] }), {
        left: H([0.08, -0.06, 0.31], "down", "flat"), mouth: "open",
      }),
      K(240, H([0.12, -0.02, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] }), {
        left: H([0.08, -0.06, 0.31], "down", "flat"), mouth: "open",
      }),
      K(240, H([-0.02, -0.02, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] }), {
        left: H([0.08, -0.06, 0.31], "down", "flat"), mouth: "open",
      }),
      K(240, H([0.12, -0.02, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] }), {
        left: H([0.08, -0.06, 0.31], "down", "flat"), mouth: "open",
      }),
      K(240, H([-0.02, -0.02, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] }), {
        left: H([0.08, -0.06, 0.31], "down", "flat"), mouth: "open",
      }),
      K(240, H([0.12, -0.02, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] }), {
        left: H([0.08, -0.06, 0.31], "down", "flat"), mouth: "open",
      }),
      K(240, H([-0.02, -0.02, 0.32], "down", "flat", { fingerDirection: [1, 0, 0] }), {
        left: H([0.08, -0.06, 0.31], "down", "flat"), mouth: "open",
      }),
      REST(),
    ],
  },
  phone: {
    label: "Phone",
    gloss: "phone",
    confidence: "needs-review",
    source: "CISLR clip YhHAI3h-Pno.mp4 frame-checked (right hand classic telephone shape at right side of head: thumb up at ear, pinky extended toward mouth/chin, middle fingers curled; held 1.12-2.25s; contact sheet unmistakable Y-silhouette beside head). INC absent; FDMSE absent exact (telephone/smart phone are separate titles — CISLR phone clip followed as scoped). See docs/vocab_expansion_research.md.",
    note: "Handshape: right yPhone (new rig shape: curls thumb 0/index 1/middle 1/ring 1/pinky 0, spread 0.35, thumbOut 0.9). Location: wrist beside jaw at right side of head. Movement: entry 400ms, static hold 650ms, rest (finger movement: static). Orientation: palm back + fingerDirection [1,0,0] (pinky -> avatar-left toward mouth, thumb rides up beside ear; research palm inward is parallel to that direction in the rig, so palm back preserves the specified pinky direction with thumb up). Non-manual: neutral, head 0. Rig risk (research Unresolved 5): stage-3 screenshot must confirm Y orientation.",
    keyframes: [
      REST(),
      K(400, H([-0.24, 0.18, 0.2], "back", "yPhone", { fingerDirection: [1, 0, 0] })),
      K(650, H([-0.24, 0.18, 0.2], "back", "yPhone", { fingerDirection: [1, 0, 0] })),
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
  "my name is": ["my", "name"],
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
    "0 of the signs are verified: gloss existence was checked against CISLR (HF dataset card + local reference index) and the INCLUDE label map, and IPSL grammar facts (head place for understand; question words typically final) against the Wikipedia IPSL summary, but no sign's exact handshape/movement/orientation was verified against a published phonological description or frame-checked video. All keyframes are best-effort reconstructions flagged needs-review; 'who', 'need' and 'water' carry the highest uncertainty. Quarantined during main-agent audit integration (docs/avatar_accuracy_audit.md §S7): derived 'going' was REMOVED until its cited clip is checked — that word now honestly shows 'No sign: …'. ('doctor' and 'toilet' reinstated 2026-12-15 with frame-checked CISLR forms per docs/vocab_expansion_research.md, superseding the removed guesses; 'how are you', 'good morning' and 'good afternoon' reinstated after frame-checks vs MVI_0033 / MVI_0042 / MVI_0046, all 2026-12-14; 'my'/'name' added 2026-12-15 from CISLR EI3Z7yP6_JQ / 3I1fwIgGXv8 / VfQpOfUkVg8 frame-checks.) Human review against the cited clips (filenames in each source field) is required before upgrading any entry to verified.",
};
