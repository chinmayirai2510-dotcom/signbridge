// SignBridge v2 avatar — video-free ISL signing mannequin.
//
// Coordinate system (see docs/INTERFACES.md): origin is the centre between
// the shoulders, +Y up, +Z out of the chest toward the viewer, and +X to the
// avatar's anatomical left (viewer's right). Shoulder joints sit at
// x = -0.19 (avatar right) and x = +0.19 (avatar left).
//
// The rig is built entirely from Three.js primitives. Arms use two-bone IK
// from a wrist target plus a down/back/out elbow pole. Hands are driven by
// handshape names, optional per-finger curls/spread, and a palm orientation.
//
// Visual rebuild (v2 polish): waist-up framing, rounded lathe torso with
// collar/sleeves, composite rounded palms with tapered jointed fingers,
// detailed face (layered eyes, lip-ring mouth), neat short hair, and a
// seamless warm-cream studio whose only shadow catcher is the ground plane
// under the feet (the backdrop never receives shadows, so no grey wall
// silhouette can appear behind the figure). The public API, pose/keyframe
// format, handshape tables and playback semantics are unchanged.

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const UPPER_ARM_LENGTH = 0.28;
const FOREARM_LENGTH = 0.26;
const SHOULDER_X = 0.19;
const HIP_PIVOT_Y = -0.52; // torso group pivot, in avatar (root) space
const SHOULDER_LOCAL_Y = -HIP_PIVOT_Y; // shoulder height inside torso group
const DOWN = new THREE.Vector3(0, -1, 0);
const FINGER_NAMES = ["thumb", "index", "middle", "ring", "pinky"];
// Total bend at curl = 1, split across proximal / middle / distal joints.
const JOINT_WEIGHTS = [1.12, 0.82, 0.56];

// ---------------------------------------------------------------------------
// Handshape table. Curls are 0 (open) .. 1 (fully curled).
// thumbOut: radians the thumb tilts away from the finger direction towards
// the thumb side (negative = tilts across the palm, used for pinch/O).
// pinch: 0..1 opposition amount (thumb moves to meet the index fingertip).
// ---------------------------------------------------------------------------
const HANDSHAPES = {
  flat: {
    curls: { thumb: 0.08, index: 0.03, middle: 0.03, ring: 0.04, pinky: 0.05 },
    spread: 0.06, thumbOut: 0.55, pinch: 0,
  },
  openspread: {
    curls: { thumb: 0.05, index: 0.0, middle: 0.0, ring: 0.0, pinky: 0.0 },
    spread: 1.0, thumbOut: 1.05, pinch: 0,
  },
  fist: {
    curls: { thumb: 0.8, index: 1.0, middle: 1.0, ring: 1.0, pinky: 1.0 },
    spread: 0.0, thumbOut: 0.35, pinch: 0,
  },
  point: {
    curls: { thumb: 0.75, index: 0.0, middle: 0.95, ring: 1.0, pinky: 1.0 },
    spread: 0.04, thumbOut: 0.45, pinch: 0,
  },
  pinch: {
    curls: { thumb: 0.5, index: 0.7, middle: 0.95, ring: 1.0, pinky: 1.0 },
    spread: 0.05, thumbOut: -0.35, pinch: 1.0,
  },
  hook: {
    curls: { thumb: 0.35, index: 0.8, middle: 0.7, ring: 0.95, pinky: 0.95 },
    spread: 0.12, thumbOut: 0.55, pinch: 0,
  },
  cup: {
    curls: { thumb: 0.3, index: 0.55, middle: 0.55, ring: 0.6, pinky: 0.65 },
    spread: 0.28, thumbOut: 0.7, pinch: 0,
  },
  thumbsup: {
    curls: { thumb: 0.0, index: 1.0, middle: 1.0, ring: 1.0, pinky: 1.0 },
    spread: 0.0, thumbOut: 0.05, pinch: 0,
  },
  thumbsdown: {
    curls: { thumb: 0.0, index: 1.0, middle: 1.0, ring: 1.0, pinky: 1.0 },
    spread: 0.0, thumbOut: 2.85, pinch: 0,
  },
  relaxed: {
    curls: { thumb: 0.35, index: 0.3, middle: 0.34, ring: 0.38, pinky: 0.42 },
    spread: 0.18, thumbOut: 0.8, pinch: 0,
  },
  two: {
    curls: { thumb: 0.85, index: 0.0, middle: 0.0, ring: 1.0, pinky: 1.0 },
    spread: 0.38, thumbOut: 0.3, pinch: 0,
  },
  three: {
    // Index, middle and ring extended; thumb holds the pinky down.
    curls: { thumb: 0.85, index: 0.0, middle: 0.0, ring: 0.0, pinky: 1.0 },
    spread: 0.3, thumbOut: 0.3, pinch: 0,
  },
  flatthumbsup: {
    curls: { thumb: 0.0, index: 0.03, middle: 0.03, ring: 0.04, pinky: 0.05 },
    spread: 0.08, thumbOut: 0.1, pinch: 0,
  },
  oshape: {
    curls: { thumb: 0.45, index: 0.78, middle: 0.82, ring: 0.9, pinky: 0.92 },
    spread: 0.0, thumbOut: -0.3, pinch: 0.9,
  },
  fring: {
    // "Super/OK" F-hand (frame-checked vs INCLUDE good-morning/how-are-you clips):
    // thumb tip meets index tip forming a ring, middle/ring/pinky extended+spread.
    curls: { thumb: 0.45, index: 0.72, middle: 0.0, ring: 0.0, pinky: 0.0 },
    spread: 0.85, thumbOut: -0.35, pinch: 1.0,
  },
  // Vocabulary-expansion handshapes (2026-12-15, docs/vocab_expansion_research.md §3,
  // exact values). Dictionary data uses camelCase names (yPhone, sevenArch);
  // compactName() lowercases them to these keys.
  yphone: {
    // phone: thumb up (ear) + pinky extended (mouth), middle fingers curled.
    curls: { thumb: 0, index: 1, middle: 1, ring: 1, pinky: 0 },
    spread: 0.35, thumbOut: 0.9, pinch: 0,
  },
  four: {
    // four: four fingers extended, thumb folded across palm front.
    curls: { thumb: 1, index: 0, middle: 0, ring: 0, pinky: 0 },
    spread: 0.55, thumbOut: 0.3, pinch: 0,
  },
  eight: {
    // eight: outer two fingers up (palm-forward right hand), centre two curled, thumb out sideways.
    curls: { thumb: 0, index: 1, middle: 1, ring: 0, pinky: 0 },
    spread: 0.45, thumbOut: 1.0, pinch: 0,
  },
  nine: {
    // nine: index extended, thumb hangs down (thumbOut -2.2 flips it below the palm plane).
    curls: { thumb: 0, index: 0, middle: 0.9, ring: 1, pinky: 1 },
    spread: 0.2, thumbOut: -2.2, pinch: 0,
  },
  sevenarch: {
    // sevenArch: index hooked over the thumb forming an arch.
    curls: { thumb: 0.3, index: 0.55, middle: 1, ring: 1, pinky: 1 },
    spread: 0.1, thumbOut: -0.2, pinch: 0.55,
  },
};

const HANDSHAPE_ALIASES = {
  open: "openspread",
  openhand: "openspread",
  spread: "openspread",
  flathand: "flat",
  closedfist: "fist",
  pointing: "point",
  index: "point",
  pointindex: "point",
  v: "two",
  twofingers: "two",
  threefingers: "three",
  fistthumbsup: "thumbsup",
  ok: "oshape",
  circle: "oshape",
};

const BROW_SHAPES = {
  neutral: { y: 0, in: 0, angle: 0 },
  raised: { y: 0.016, in: -0.0015, angle: -0.1 },
  furrowed: { y: -0.009, in: 0.014, angle: 0.42 },
};

const MOUTH_SHAPES = {
  neutral: { w: 0.95, h: 0.3, y: 0, smile: 0 },
  open: { w: 0.8, h: 1.3, y: -0.002, smile: 0 },
  smile: { w: 1.25, h: 0.28, y: 0.001, smile: 1 },
  pursed: { w: 0.45, h: 0.55, y: 0, smile: 0 },
  o: { w: 0.55, h: 0.95, y: -0.001, smile: 0 },
};

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function clamp01(value) {
  return clamp(value, 0, 1);
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function smoothstep(t) {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}
function numOr(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
function compactName(name) {
  return String(name ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
function vec3From(value, fallback = null) {
  if (Array.isArray(value) && value.length >= 3) {
    const v = new THREE.Vector3(numOr(value[0], 0), numOr(value[1], 0), numOr(value[2], 0));
    return v.lengthSq() > 1e-10 ? v : fallback;
  }
  if (value && typeof value === "object" && "x" in value) {
    const v = new THREE.Vector3(numOr(value.x, 0), numOr(value.y, 0), numOr(value.z, 0));
    return v.lengthSq() > 1e-10 ? v : fallback;
  }
  return fallback;
}

// Directions are expressed in avatar space. "left" is +X (the avatar's
// anatomical left), "right" is -X. Inward/outward are relative to the side.
function directionFromName(name, side) {
  const shoulderSign = side === "right" ? -1 : 1;
  if (Array.isArray(name) || (name && typeof name === "object")) {
    return vec3From(name);
  }
  switch (compactName(name)) {
    case "forward":
    case "front":
    case "towardsviewer":
    case "outofchest":
    case "palmforward":
      return new THREE.Vector3(0, 0, 1);
    case "back":
    case "backward":
    case "backwards":
    case "towardsbody":
    case "towardbody":
    case "towardschest":
    case "palmback":
      return new THREE.Vector3(0, 0, -1);
    case "up":
    case "palmup":
      return new THREE.Vector3(0, 1, 0);
    case "down":
    case "palmdown":
      return new THREE.Vector3(0, -1, 0);
    case "left":
      return new THREE.Vector3(1, 0, 0);
    case "right":
      return new THREE.Vector3(-1, 0, 0);
    case "inward":
    case "medial":
    case "towardsmidline":
      return new THREE.Vector3(-shoulderSign, 0, 0);
    case "outward":
    case "lateral":
      return new THREE.Vector3(shoulderSign, 0, 0);
    default:
      return null;
  }
}

function orthogonalAgainst(dir, normal) {
  const out = dir.clone().addScaledVector(normal, -dir.dot(normal));
  if (out.lengthSq() < 1e-10) {
    const candidates = [
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(1, 0, 0),
    ];
    for (const candidate of candidates) {
      out.copy(candidate).addScaledVector(normal, -candidate.dot(normal));
      if (out.lengthSq() > 1e-6) break;
    }
  }
  return out.normalize();
}

// Default elbow pole: down, back and out to the side of the arm.
function defaultPole(side) {
  const shoulderSign = side === "right" ? -1 : 1;
  return new THREE.Vector3(shoulderSign * 0.85, -1, -0.55);
}

function parsePole(value, side) {
  if (value == null) return null;
  const vec = vec3From(value);
  if (vec) return vec;
  if (typeof value === "string") {
    const shoulderSign = side === "right" ? -1 : 1;
    const key = compactName(value);
    const pole = new THREE.Vector3(0, 0, 0);
    if (key.includes("down")) pole.y -= 1;
    if (key.includes("back")) pole.z -= 1;
    if (key.includes("fwd") || key.includes("forward") || key.includes("front")) pole.z += 1;
    if (key.includes("out")) pole.x += shoulderSign;
    if (key.includes("in")) pole.x -= shoulderSign;
    if (key.includes("up")) pole.y += 1;
    if (pole.lengthSq() > 1e-10) return pole;
  }
  return null;
}

// Two-bone IK. The wrist target is clamped to the reachable length, and the
// elbow is placed toward the (orthogonalised) pole direction.
function solveArmIK(shoulder, target, pole) {
  const toTarget = new THREE.Vector3().subVectors(target, shoulder);
  let distance = toTarget.length();
  if (distance < 1e-6) {
    toTarget.set(0, -1, 0);
    distance = 1;
  }
  const clamped = clamp(
    distance,
    Math.abs(UPPER_ARM_LENGTH - FOREARM_LENGTH) + 0.02,
    UPPER_ARM_LENGTH + FOREARM_LENGTH - 0.001
  );
  const u = toTarget.multiplyScalar(1 / distance);
  const wrist = shoulder.clone().addScaledVector(u, clamped);
  const cosA = clamp(
    (UPPER_ARM_LENGTH * UPPER_ARM_LENGTH + clamped * clamped - FOREARM_LENGTH * FOREARM_LENGTH) /
      (2 * UPPER_ARM_LENGTH * clamped),
    -1,
    1
  );
  const along = UPPER_ARM_LENGTH * cosA;
  const height = Math.sqrt(Math.max(UPPER_ARM_LENGTH * UPPER_ARM_LENGTH - along * along, 0));
  const poleDir = orthogonalAgainst(pole, u);
  const elbow = shoulder
    .clone()
    .addScaledVector(u, along)
    .addScaledVector(poleDir, height);
  return { elbow, wrist };
}

// ---------------------------------------------------------------------------
// Pose resolution: turn a keyframe (as authored in a sign definition) into a
// fully numeric pose that can be interpolated and applied to the rig.
// Omitted/null hands fall back to that side's rest position; omitted
// head/torso default to 0 degrees and omitted brow/mouth to neutral.
// ---------------------------------------------------------------------------
function handshapeFor(name) {
  const key = compactName(name);
  const actual = HANDSHAPE_ALIASES[key] || key;
  const shape = HANDSHAPES[actual] || HANDSHAPES.relaxed;
  return {
    curls: { ...shape.curls },
    spread: shape.spread,
    thumbOut: shape.thumbOut,
    pinch: shape.pinch || 0,
  };
}

function tableFingerDir(palmInput, target, side) {
  switch (compactName(palmInput)) {
    case "up":
    case "palmup":
    case "down":
    case "palmdown":
      return new THREE.Vector3(0, 0, 1); // fingers reach forward
    case "inward":
    case "medial":
    case "outward":
    case "lateral":
      return target.y < -0.18 ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 1, 0);
    default:
      return new THREE.Vector3(0, 1, 0);
  }
}

function resolveHandPose(input, side) {
  const shoulderSign = side === "right" ? -1 : 1;
  const restTarget = new THREE.Vector3(shoulderSign * 0.27, -0.49, 0.04);

  let pose = input;
  if (pose == null) pose = { target: null, palm: "inward", handshape: "relaxed" };
  else if (Array.isArray(pose)) pose = { target: pose };
  else if (typeof pose === "string") pose = { handshape: pose };
  else if (typeof pose !== "object") pose = {};

  const rawTarget = pose.target !== undefined ? pose.target : pose.position;
  const target = vec3From(rawTarget) || restTarget.clone();

  const shape = handshapeFor(pose.handshape || pose.shape || "relaxed");
  const curls = { ...shape.curls };
  const overrides =
    pose.fingers || pose.curls || pose.curl || pose.fingerCurls || pose.fingerCurl || {};
  if (overrides && typeof overrides === "object") {
    for (const finger of FINGER_NAMES) {
      if (overrides[finger] !== undefined) curls[finger] = clamp01(numOr(overrides[finger], curls[finger]));
    }
  }
  const spread = clamp01(numOr(pose.spread ?? pose.fingerSpread, shape.spread));
  const thumbOut = numOr(pose.thumbOut ?? pose.thumbAngle, shape.thumbOut);
  const pinch = clamp01(numOr(pose.pinch, shape.pinch));

  const palmInput = pose.palm ?? pose.palmOrientation ?? pose.orientation ?? "forward";
  const palmNormal = (directionFromName(palmInput, side) || new THREE.Vector3(0, 0, 1)).normalize();

  // Finger direction: an explicit fingerDirection wins; otherwise use the
  // conventional direction for the palm orientation (tableFingerDir). This
  // is deliberately predictable — e.g. palm "forward" means fingers up,
  // palm "down" means fingers forward — regardless of forearm angle.
  const fingerInput =
    pose.fingerDirection ?? pose.fingersDirection ?? pose.fingerDir ?? pose.direction ?? null;
  let fingerDir = directionFromName(fingerInput, side) || tableFingerDir(palmInput, target, side);
  fingerDir = orthogonalAgainst(fingerDir, palmNormal);

  // Hand local axes: +Y fingers, +Z palm normal, +X = Y x Z.
  const xAxis = new THREE.Vector3().crossVectors(fingerDir, palmNormal).normalize();
  const basis = new THREE.Matrix4().makeBasis(xAxis, fingerDir, palmNormal);
  const palmQuat = new THREE.Quaternion().setFromRotationMatrix(basis);

  return {
    position: target,
    palmQuat,
    curls,
    spread,
    thumbOut,
    pinch,
    pole: parsePole(pose.elbowPole ?? pose.pole ?? pose.elbow, side),
  };
}

function resolveKeyframe(keyframe) {
  const kf = keyframe && typeof keyframe === "object" ? keyframe : {};
  const head = kf.head || kf.headPose || {};
  const torso = kf.torso || kf.body || {};
  const browKey = compactName(kf.brow ?? kf.brows ?? kf.eyebrows ?? "neutral");
  const mouthKey = compactName(kf.mouth ?? kf.lips ?? "neutral");
  return {
    right: resolveHandPose(kf.right ?? null, "right"),
    left: resolveHandPose(kf.left ?? null, "left"),
    head: {
      pitch: numOr(head.pitch, 0),
      yaw: numOr(head.yaw, 0),
      tilt: numOr(head.tilt, 0),
    },
    torso: {
      lean: numOr(torso.lean ?? torso.pitch, 0),
      yaw: numOr(torso.yaw, 0),
    },
    brow: { ...(BROW_SHAPES[browKey] || BROW_SHAPES.neutral) },
    mouth: { ...(MOUTH_SHAPES[mouthKey] || MOUTH_SHAPES.neutral) },
  };
}

function cloneHandPose(hand) {
  return {
    position: hand.position.clone(),
    palmQuat: hand.palmQuat.clone(),
    curls: { ...hand.curls },
    spread: hand.spread,
    thumbOut: hand.thumbOut,
    pinch: hand.pinch,
    pole: hand.pole ? hand.pole.clone() : null,
  };
}

function clonePose(pose) {
  return {
    right: cloneHandPose(pose.right),
    left: cloneHandPose(pose.left),
    head: { ...pose.head },
    torso: { ...pose.torso },
    brow: { ...pose.brow },
    mouth: { ...pose.mouth },
  };
}

function interpolateHand(a, b, t) {
  const curls = {};
  for (const finger of FINGER_NAMES) curls[finger] = lerp(a.curls[finger], b.curls[finger], t);
  return {
    position: new THREE.Vector3().lerpVectors(a.position, b.position, t),
    palmQuat: new THREE.Quaternion().copy(a.palmQuat).slerp(b.palmQuat, t),
    curls,
    spread: lerp(a.spread, b.spread, t),
    thumbOut: lerp(a.thumbOut, b.thumbOut, t),
    pinch: lerp(a.pinch, b.pinch, t),
    pole: b.pole || a.pole,
  };
}

function interpolatePose(a, b, t) {
  const brow = {};
  for (const key of Object.keys(a.brow)) brow[key] = lerp(a.brow[key], b.brow[key], t);
  const mouth = {};
  for (const key of Object.keys(a.mouth)) mouth[key] = lerp(a.mouth[key], b.mouth[key], t);
  return {
    right: interpolateHand(a.right, b.right, t),
    left: interpolateHand(a.left, b.left, t),
    head: {
      pitch: lerp(a.head.pitch, b.head.pitch, t),
      yaw: lerp(a.head.yaw, b.head.yaw, t),
      tilt: lerp(a.head.tilt, b.head.tilt, t),
    },
    torso: {
      lean: lerp(a.torso.lean, b.torso.lean, t),
      yaw: lerp(a.torso.yaw, b.torso.yaw, t),
    },
    brow,
    mouth,
  };
}

function keyframesOf(signDef) {
  if (Array.isArray(signDef)) return signDef;
  if (!signDef || typeof signDef !== "object") return [];
  const frames = signDef.keyframes || signDef.frames || signDef.poses;
  return Array.isArray(frames) ? frames : [];
}

// ---------------------------------------------------------------------------
// Rig construction (primitives only — rounded forms throughout, no bare boxes)
// ---------------------------------------------------------------------------
function capsuleMesh(radius, length, material) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 14), material);
  mesh.castShadow = true;
  return mesh;
}

function sphereMesh(radius, material, scale = null) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), material);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  return mesh;
}

// Tapered limb segment extending down local -Y from its origin, closed with
// spheres at both ends so joints never show gaps when the segment bends.
function taperedSegment(length, radiusTop, radiusBottom, material) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 20),
    material
  );
  body.position.y = -length / 2;
  body.castShadow = true;
  group.add(body);
  const topCap = sphereMesh(radiusTop, material);
  group.add(topCap);
  const bottomCap = sphereMesh(radiusBottom, material);
  bottomCap.position.y = -length;
  group.add(bottomCap);
  return group;
}

// Places a segment group (built extending down its local -Y) between two points.
function placeSegment(group, from, to) {
  group.position.copy(from);
  const dir = new THREE.Vector3().subVectors(to, from);
  if (dir.lengthSq() < 1e-10) dir.set(0, -1, 0);
  group.quaternion.setFromUnitVectors(DOWN, dir.normalize());
}

function buildFinger(matSkin, matNail, lengths, radius) {
  const joints = [];
  let parent = new THREE.Group();
  const base = parent;
  joints.push(base);
  // Rounded knuckle at the finger base.
  const baseBall = sphereMesh(radius * 1.03, matSkin, [1, 0.9, 1]);
  parent.add(baseBall);
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i];
    const r = radius * (1 - i * 0.16);
    const seg = capsuleMesh(r, Math.max(len - r * 0.6, 0.004), matSkin);
    seg.position.y = len / 2;
    parent.add(seg);
    if (i === lengths.length - 1) {
      // Rounded nail plate on the back of the fingertip (-Z local).
      const nail = sphereMesh(r * 0.82, matNail, [1.02, 1.3, 0.38]);
      nail.position.set(0, len * 0.60, -r * 0.78);
      nail.castShadow = false;
      parent.add(nail);
    }
    if (i < lengths.length - 1) {
      const joint = new THREE.Group();
      joint.position.y = len;
      parent.add(joint);
      joints.push(joint);
      // Knuckle joint sphere so bends stay smooth and gap-free.
      const knuckle = sphereMesh(r * 0.99, matSkin, [1, 0.92, 1]);
      joint.add(knuckle);
      parent = joint;
    }
  }
  return { base, joints };
}

function buildHand(side, mats) {
  const thumbSign = side === "right" ? 1 : -1; // thumb points toward the midline
  const group = new THREE.Group();

  // Composite rounded palm: main flattened form + thumb/hypothenar mounds.
  const palm = sphereMesh(0.045, mats.skin, [0.96, 1.12, 0.42]);
  palm.position.y = 0.052;
  group.add(palm);
  const thenar = sphereMesh(0.027, mats.skin, [0.82, 1.12, 0.6]); // thumb mound
  thenar.position.set(thumbSign * 0.024, 0.034, 0.007);
  group.add(thenar);
  const hypothenar = sphereMesh(0.021, mats.skin, [0.72, 1.0, 0.52]);
  hypothenar.position.set(-thumbSign * 0.028, 0.032, 0.004);
  group.add(hypothenar);
  const wrist = sphereMesh(0.028, mats.skin, [0.95, 0.85, 0.66]);
  wrist.position.y = -0.004;
  group.add(wrist);

  const fingerDefs = [
    { name: "index", x: thumbSign * 0.028, lengths: [0.034, 0.026, 0.019], radius: 0.0103 },
    { name: "middle", x: thumbSign * 0.0095, lengths: [0.038, 0.029, 0.021], radius: 0.011 },
    { name: "ring", x: thumbSign * -0.0095, lengths: [0.035, 0.027, 0.02], radius: 0.0103 },
    { name: "pinky", x: thumbSign * -0.027, lengths: [0.027, 0.021, 0.016], radius: 0.009 },
  ];
  const fingers = {};
  for (const def of fingerDefs) {
    const finger = buildFinger(mats.skin, mats.nail, def.lengths, def.radius);
    finger.base.position.set(def.x, 0.091, 0.003);
    group.add(finger.base);
    fingers[def.name] = finger;
  }

  // Thumb with a proper opposed base sitting inside the thenar mound.
  const thumb = buildFinger(mats.skin, mats.nail, [0.03, 0.024, 0.019], 0.0123);
  thumb.base.position.set(thumbSign * 0.038, 0.03, 0.017);
  thumb.base.rotation.order = "ZXY";
  group.add(thumb.base);
  fingers.thumb = thumb;

  return { group, fingers, thumbSign };
}

function buildArm(side, mats, root) {
  const shoulderSign = side === "right" ? -1 : 1;
  const upper = new THREE.Group();

  // Shirt sleeve over the upper arm, ending toward the elbow with a cuff…
  const sleeve = capsuleMesh(0.053, 0.13, mats.shirt);
  sleeve.position.y = -0.09;
  upper.add(sleeve);
  // …over a tapered skin segment underneath (visible below the sleeve).
  const upperSkin = taperedSegment(0.19, 0.047, 0.0375, mats.skin);
  upperSkin.position.y = -0.09;
  upper.add(upperSkin);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.0115, 10, 24), mats.shirtDark);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.y = -0.178; // embedded in the sleeve end so it reads as a cuff band
  cuff.castShadow = true;
  upper.add(cuff);
  root.add(upper);

  const forearm = new THREE.Group();
  forearm.add(taperedSegment(FOREARM_LENGTH, 0.041, 0.0275, mats.skin));
  root.add(forearm);

  const elbow = sphereMesh(0.042, mats.skin);
  root.add(elbow);

  const hand = buildHand(side, mats);
  root.add(hand.group);

  return {
    side,
    shoulderSign,
    upper,
    forearm,
    elbow,
    hand,
    pole: defaultPole(side),
    shoulderLocal: new THREE.Vector3(shoulderSign * SHOULDER_X, SHOULDER_LOCAL_Y, 0),
  };
}

function limbBetween(a, b, radiusTop, radiusBottom, material, parent) {
  const group = new THREE.Group();
  const dist = a.distanceTo(b);
  group.add(taperedSegment(dist, radiusTop, radiusBottom, material));
  parent.add(group);
  placeSegment(group, a, b);
  return group;
}

// Seamless studio sweep: floor curving up into a back wall (one bent sheet),
// so there is no horizon line and no flat wall to catch a stray silhouette.
function buildStudioSweep(material) {
  const floorY = -1.535;
  const profile = [];
  profile.push([5.0, floorY]);
  profile.push([1.2, floorY]);
  profile.push([-0.4, floorY]);
  profile.push([-1.0, floorY]);
  const zc = -1.0;
  const yc = -0.335;
  const R = 1.2;
  for (let i = 1; i <= 6; i++) {
    const a = (-90 - i * 15) * (Math.PI / 180); // -105° .. -180°
    profile.push([zc + R * Math.cos(a), yc + R * Math.sin(a)]);
  }
  profile.push([-2.2, 0.8]);
  profile.push([-2.2, 4.2]);

  const halfWidth = 7; // wide enough that no sweep edge enters frame at any camera angle
  const positions = [];
  const indices = [];
  profile.forEach(([z, y]) => {
    positions.push(-halfWidth, y, z, halfWidth, y, z);
  });
  for (let i = 0; i < profile.length - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = false; // shadows belong on the ground plane only
  mesh.castShadow = false;
  return mesh;
}

// Finger spread coefficients, in units of the thumb side (see buildHand).
const SPREAD_COEFF = { index: 1.0, middle: 0.25, ring: -0.25, pinky: -0.85 };
// Extra Z-rotation so fingertips converge toward the thumb side for
// pinch / O shapes (all four fingers tilt thumb-ward, index most).
const PINCH_COEFF = { index: 1.75, middle: 1.25, ring: 1.3, pinky: 1.7 };

function applyHandshape(hand, poseHand) {
  const { thumbSign } = hand;
  for (const name of ["index", "middle", "ring", "pinky"]) {
    const finger = hand.fingers[name];
    // For pinch/O the index curls extra so its fingertip drops down-forward
    // to meet the thumb tip (the table curl alone leaves a visible gap);
    // the other fingers curl a little extra so their tips cluster with it
    // into the O ring (no effect on pinch, where they are already curled).
    const curl = clamp01(
      poseHand.curls[name] +
        poseHand.pinch * (name === "index" ? 0.3 : 0.15)
    );
    let rotZ = -thumbSign * SPREAD_COEFF[name] * poseHand.spread * 0.38;
    // Pinch convergence is toward the thumb side — the same direction as the
    // index finger's spread (index/middle tilt thumb-ward, ring/pinky fold in).
    rotZ -= thumbSign * PINCH_COEFF[name] * poseHand.pinch * 0.32;
    // Positive X rotation flexes a finger toward the palm side (+Z local).
    finger.base.rotation.set(curl * JOINT_WEIGHTS[0], 0, rotZ);
    finger.joints[1].rotation.set(curl * JOINT_WEIGHTS[1], 0, 0);
    finger.joints[2].rotation.set(curl * JOINT_WEIGHTS[2], 0, 0);
  }
  const thumb = hand.fingers.thumb;
  const thumbCurl = poseHand.curls.thumb;
  const meanFingerCurl =
    (poseHand.curls.index + poseHand.curls.middle + poseHand.curls.ring + poseHand.curls.pinky) / 4;
  // Extended thumbs (curl≈0, e.g. thumbsUp) flex forward so the thumb lies in
  // FRONT of the curled fingers where the camera can see it pointing up,
  // instead of hiding behind/inside the curled index. The bonus scales with
  // how curled the fingers are, so flat/relaxed thumbs stay near the palm.
  // For pinch the flex is reduced so the thumb tip rises to meet the index
  // fingertip (which the pinch curl-boost drops down-forward to meet it).
  const thumbFlex =
    0.12 +
    (1 - thumbCurl) * 0.38 +
    thumbCurl * 0.55 +
    (1 - thumbCurl) * meanFingerCurl * 0.3 -
    poseHand.pinch * 0.45;
  // Pinch opposition cancels the across-palm tilt so the thumb tip rises to
  // the index; thumbsUp against a fist also splays the thumb outward past
  // the fist silhouette. (Skipped when thumbOut already flips it down.)
  const thumbOutEff =
    poseHand.thumbOut +
    poseHand.pinch * 0.45 +
    (poseHand.thumbOut < 1.2 ? (1 - thumbCurl) * meanFingerCurl * 0.55 : 0);
  thumb.base.rotation.set(
    thumbFlex,
    thumbSign * poseHand.pinch * 0.2,
    -thumbSign * thumbOutEff
  );
  thumb.joints[1].rotation.set(thumbCurl * 0.9, 0, 0);
  thumb.joints[2].rotation.set(thumbCurl * 0.7, 0, 0);
}

// ---------------------------------------------------------------------------
// Avatar factory
// ---------------------------------------------------------------------------
const REST_POSE = resolveKeyframe({});

export function createAvatar(container, options = {}) {
  if (!container) throw new TypeError("createAvatar requires a container element");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3ede0); // warm cream, matches the page
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 50);

  // Lighting: hemisphere fill, shadow-casting key light, soft fill and rim.
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0xcfc4ae, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(1.4, 2.0, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -1.1;
  key.shadow.camera.right = 1.1;
  key.shadow.camera.top = 1.2;
  key.shadow.camera.bottom = -1.8;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 8;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);
  key.target.position.set(0, -0.15, 0);
  scene.add(key.target);
  const fill = new THREE.DirectionalLight(0xdfeaff, 0.7);
  fill.position.set(-1.6, 0.5, 1.6);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffe9c4, 1.1);
  rim.position.set(-0.8, 1.4, -1.8);
  scene.add(rim);

  const mats = {
    skin: new THREE.MeshStandardMaterial({ color: 0xc68a59, roughness: 0.55 }),
    shirt: new THREE.MeshStandardMaterial({ color: 0x1f7a8c, roughness: 0.8 }),
    shirtDark: new THREE.MeshStandardMaterial({ color: 0x175d6b, roughness: 0.8 }),
    pants: new THREE.MeshStandardMaterial({ color: 0x35435e, roughness: 0.85 }),
    shoe: new THREE.MeshStandardMaterial({ color: 0x37313a, roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x2f241d, roughness: 0.75 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x241d19, roughness: 0.5 }),
    nail: new THREE.MeshStandardMaterial({ color: 0xecc9a3, roughness: 0.45 }),
    lip: new THREE.MeshStandardMaterial({ color: 0x9c5a4a, roughness: 0.6 }),
    mouthInner: new THREE.MeshStandardMaterial({ color: 0x53241f, roughness: 0.6 }),
    eyeWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }),
    iris: new THREE.MeshStandardMaterial({ color: 0x4b2e1a, roughness: 0.25 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x14100e, roughness: 0.25 }),
    glint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    studio: new THREE.MeshStandardMaterial({
      color: 0xf6efe0, roughness: 1, metalness: 0, side: THREE.DoubleSide,
    }),
  };

  const root = new THREE.Group();
  scene.add(root);

  // Seamless studio sweep (never receives shadows) + a transparent shadow
  // catcher on the floor under the feet, which is the ONLY shadow surface.
  scene.add(buildStudioSweep(mats.studio));
  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.ShadowMaterial({ opacity: 0.17 })
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = -1.533;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  // Pelvis and legs (static; the torso pivots at the hips above them).
  const pelvis = sphereMesh(0.15, mats.pants, [1.08, 0.72, 0.78]);
  pelvis.position.set(0, -0.55, 0);
  root.add(pelvis);
  for (const sign of [-1, 1]) {
    const hip = new THREE.Vector3(sign * 0.09, -0.6, 0);
    const knee = new THREE.Vector3(sign * 0.1, -1.03, 0.01);
    const ankle = new THREE.Vector3(sign * 0.1, -1.44, 0.01);
    const hipBall = sphereMesh(0.068, mats.pants);
    hipBall.position.copy(hip);
    root.add(hipBall);
    limbBetween(hip, knee, 0.068, 0.052, mats.pants, root);
    limbBetween(knee, ankle, 0.05, 0.035, mats.pants, root);
    const shoe = sphereMesh(0.052, mats.shoe, [0.88, 0.48, 2.1]);
    shoe.position.set(sign * 0.1, -1.5, 0.06);
    root.add(shoe);
  }

  // Torso group pivots at the hips so leaning keeps the waist in place.
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, HIP_PIVOT_Y, 0);
  torsoGroup.rotation.order = "YXZ";
  root.add(torsoGroup);

  // Tapered torso as a lathe profile (waist → chest → soft shoulder slope),
  // squashed front-to-back into an oval cross-section.
  const torsoProfile = [
    [0.001, 0.0], [0.1, 0.005], [0.128, 0.03], [0.14, 0.09], [0.148, 0.18],
    [0.155, 0.28], [0.162, 0.37], [0.166, 0.44], [0.158, 0.5], [0.135, 0.54],
    [0.095, 0.57], [0.05, 0.585], [0.001, 0.59],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 36), mats.shirt);
  torsoMesh.scale.set(1.22, 1, 0.7);
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Soft shoulder yoke blending the torso top into the neck.
  const yoke = sphereMesh(0.16, mats.shirt, [1.23, 0.5, 0.66]);
  yoke.position.y = 0.505;
  torsoGroup.add(yoke);
  // (No separate deltoid balls: the sleeve capsule at each shoulder anchor
  // provides the round shoulder cap and follows the arm when it raises.)

  // Collar and trouser waistband at the bottom edge of the waist-up frame.
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.0165, 12, 28), mats.shirtDark);
  collar.rotation.x = Math.PI / 2 - 0.1;
  collar.scale.set(1, 0.8, 1);
  collar.position.set(0, 0.578, 0.002);
  collar.castShadow = true;
  torsoGroup.add(collar);
  const waistband = new THREE.Mesh(
    new THREE.CylinderGeometry(0.148, 0.152, 0.075, 28),
    mats.pants
  );
  waistband.scale.set(1.16, 1, 0.68);
  waistband.position.y = 0.04;
  waistband.castShadow = true;
  torsoGroup.add(waistband);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.054, 0.17, 18), mats.skin);
  neck.position.y = 0.575;
  neck.castShadow = true;
  torsoGroup.add(neck);

  // Head group (child of torso) with layered eyes, brows and a lip-ring mouth.
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.565, 0); // unchanged from the audited rig (head centre y≈0.195 avatar-space)
  headGroup.rotation.order = "YXZ";
  torsoGroup.add(headGroup);

  const head = sphereMesh(0.105, mats.skin, [0.96, 1.12, 0.98]);
  head.position.y = 0.15;
  headGroup.add(head);

  // Neat short hair: cap offset back/up with a clean hairline well above the
  // brows, plus a soft swept top — not a bowl cut.
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.52),
    mats.hair
  );
  hair.position.set(0, 0.177, -0.016);
  hair.rotation.x = -0.34; // tip back: hairline arcs up at the front, sides cover toward the ears
  hair.scale.set(1.02, 1.08, 1.04);
  hair.castShadow = true;
  headGroup.add(hair);

  for (const sign of [-1, 1]) {
    const ear = sphereMesh(0.024, mats.skin, [0.45, 1.05, 0.75]);
    ear.position.set(sign * 0.097, 0.145, 0);
    headGroup.add(ear);

    // Layered eye: white + iris + pupil + glint.
    const eye = new THREE.Group();
    eye.position.set(sign * 0.037, 0.165, 0.091);
    const white = sphereMesh(0.0155, mats.eyeWhite, [1.12, 1.02, 0.5]);
    white.castShadow = false;
    eye.add(white);
    const iris = sphereMesh(0.0085, mats.iris, [1, 1.15, 0.42]);
    iris.position.z = 0.008;
    iris.castShadow = false;
    eye.add(iris);
    const pupil = sphereMesh(0.0043, mats.pupil, [1, 1.1, 0.4]);
    pupil.position.z = 0.011;
    pupil.castShadow = false;
    eye.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0018, 8, 8), mats.glint);
    glint.position.set(0.0028, 0.0032, 0.0135);
    eye.add(glint);
    headGroup.add(eye);
  }
  const nose = sphereMesh(0.0155, mats.skin, [0.75, 1.08, 0.92]);
  nose.position.set(0, 0.126, 0.095);
  headGroup.add(nose);

  // Brow strips: slim rounded capsules (no boxes) that still pose by brow enum.
  const brows = [];
  for (const sign of [-1, 1]) {
    const brow = new THREE.Group();
    const bar = capsuleMesh(0.0048, 0.034, mats.hair);
    bar.rotation.z = Math.PI / 2; // capsule axis -> horizontal
    bar.castShadow = false;
    brow.add(bar);
    brow.position.set(sign * 0.041, 0.198, 0.088);
    brow.rotation.y = -sign * 0.22; // wrap the ends slightly around the face
    brow.userData = { baseX: sign * 0.041, baseY: 0.198, sideSign: sign };
    headGroup.add(brow);
    brows.push(brow);
  }

  // Mouth: lip-coloured torus rim + dark inner disc + upper teeth that appear
  // as the mouth opens + a smile arc. Scales are driven by pose.mouth {w,h}.
  const MOUTH_BASE_Y = 0.075;
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, MOUTH_BASE_Y, 0.079);
  headGroup.add(mouthGroup);
  const mouthInner = new THREE.Mesh(new THREE.CircleGeometry(0.0158, 24), mats.mouthInner);
  mouthInner.position.z = -0.0015;
  mouthGroup.add(mouthInner);
  const teeth = sphereMesh(0.011, mats.eyeWhite, [1, 0.3, 0.35]);
  teeth.castShadow = false;
  mouthGroup.add(teeth);
  const lipRim = new THREE.Mesh(new THREE.TorusGeometry(0.0155, 0.0035, 10, 28), mats.lip);
  lipRim.castShadow = false;
  mouthGroup.add(lipRim);
  const smileMat = new THREE.MeshStandardMaterial({
    color: 0x7c3b2e, roughness: 0.55, transparent: true, opacity: 0,
  });
  const smileArc = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0028, 8, 20, Math.PI), smileMat);
  smileArc.rotation.z = Math.PI;
  smileArc.position.set(0, -0.002, 0.004);
  mouthGroup.add(smileArc);

  // Arms and hands live in root space; shoulder anchors follow the torso.
  const armRight = buildArm("right", mats, root);
  const armLeft = buildArm("left", mats, root);
  const arms = [armRight, armLeft];
  void arms;

  // -------------------------------------------------------------------------
  // Applying a resolved pose to the rig
  // -------------------------------------------------------------------------
  function applyHand(arm, poseHand) {
    const shoulder = torsoGroup.localToWorld(arm.shoulderLocal.clone());
    const ik = solveArmIK(shoulder, poseHand.position, poseHand.pole || arm.pole);
    placeSegment(arm.upper, shoulder, ik.elbow);
    arm.elbow.position.copy(ik.elbow);
    placeSegment(arm.forearm, ik.elbow, ik.wrist);
    arm.hand.group.position.copy(ik.wrist);
    arm.hand.group.quaternion.copy(poseHand.palmQuat);
    applyHandshape(arm.hand, poseHand);
  }

  function applyPose(pose) {
    torsoGroup.rotation.set(
      THREE.MathUtils.degToRad(pose.torso.lean),
      THREE.MathUtils.degToRad(pose.torso.yaw),
      0
    );
    headGroup.rotation.set(
      THREE.MathUtils.degToRad(pose.head.pitch),
      THREE.MathUtils.degToRad(pose.head.yaw),
      THREE.MathUtils.degToRad(-pose.head.tilt) // tilt+ tips the head to the avatar's left
    );
    scene.updateMatrixWorld(true);
    applyHand(armRight, pose.right);
    applyHand(armLeft, pose.left);

    for (const brow of brows) {
      const { baseX, baseY, sideSign } = brow.userData;
      brow.position.x = baseX - sideSign * pose.brow.in;
      brow.position.y = baseY + pose.brow.y;
      brow.rotation.z = sideSign * pose.brow.angle;
    }
    const m = pose.mouth;
    lipRim.scale.set(m.w, m.h, 1);
    mouthInner.scale.set(m.w * 0.94, m.h * 0.9, 1);
    const teethAmount = clamp((m.h - 0.7) / 0.65, 0, 1);
    teeth.visible = teethAmount > 0.03;
    teeth.scale.set(m.w * 0.82, teethAmount * 0.5 + 0.001, 0.35);
    teeth.position.set(0, 0.0105 * m.h, 0.0012);
    mouthGroup.position.y = MOUTH_BASE_Y + m.y;
    smileMat.opacity = clamp01(m.smile);
    smileArc.visible = m.smile > 0.02;
    smileArc.scale.set(m.w, 1, 1);
  }

  // -------------------------------------------------------------------------
  // Camera and resizing — WAIST-UP framing (face + hands large and readable)
  // -------------------------------------------------------------------------
  const CAMERA_TARGET = new THREE.Vector3(0, 0.05, 0);
  const CAMERA_PRESETS = {
    front: new THREE.Vector3(0, 0.1, 1),
    "front-left": new THREE.Vector3(0.58, 0.18, 1), // camera on the avatar's left
    "front-right": new THREE.Vector3(-0.58, 0.18, 1),
  };
  let cameraAngle = "front";

  function fitDistance() {
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const tanHalf = Math.tan(halfFov);
    // Visible height ≈1.12 m at the signing plane (target y=0.05): top edge
    // ≈+0.61 keeps a raised hand at y≈+0.35 plus hand length in frame with
    // headroom; bottom edge ≈-0.51 keeps low signs (y≈-0.3) and the waist
    // visible. Horizontal span ≈1.0 m keeps wide two-handed signs in frame.
    const distanceV = 1.12 / 2 / tanHalf;
    const distanceH = 1.0 / 2 / (tanHalf * (camera.aspect || 1));
    return Math.max(distanceV, distanceH) * 1.02;
  }

  function updateCameraTransform() {
    const dir = CAMERA_PRESETS[cameraAngle].clone().normalize();
    camera.position.copy(CAMERA_TARGET).addScaledVector(dir, fitDistance());
    camera.lookAt(CAMERA_TARGET);
  }

  function setCameraAngle(angle) {
    const key = String(angle ?? "front").toLowerCase().replace(/_/g, "-");
    if (key === "front-left" || key === "left") cameraAngle = "front-left";
    else if (key === "front-right" || key === "right") cameraAngle = "front-right";
    else cameraAngle = "front";
    updateCameraTransform();
  }

  function handleResize() {
    const width = container.clientWidth || numOr(options.width, 640);
    const height = container.clientHeight || numOr(options.height, 520);
    if (width < 2 || height < 2) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    updateCameraTransform();
  }

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(handleResize).observe(container);
  }
  window.addEventListener("resize", handleResize);

  // -------------------------------------------------------------------------
  // Playback engine. One playback token at a time; stop()/a new playback
  // cancels the old one and resolves its promise.
  // -------------------------------------------------------------------------
  let currentPose = clonePose(REST_POSE);
  let playbackToken = 0;
  let activeResolve = null;
  let frameWaiter = null;
  let sleepTimer = null;

  function waitFrame() {
    return new Promise((resolve) => {
      const waiter = { resolve, rafId: 0 };
      waiter.rafId = requestAnimationFrame(() => {
        if (frameWaiter === waiter) frameWaiter = null;
        resolve();
      });
      frameWaiter = waiter;
    });
  }

  function waitSleep(ms) {
    return new Promise((resolve) => {
      sleepTimer = {
        resolve,
        id: setTimeout(() => {
          sleepTimer = null;
          resolve();
        }, ms),
      };
    });
  }

  function flushWaiters() {
    if (frameWaiter) {
      cancelAnimationFrame(frameWaiter.rafId);
      const resolve = frameWaiter.resolve;
      frameWaiter = null;
      resolve();
    }
    if (sleepTimer) {
      clearTimeout(sleepTimer.id);
      const resolve = sleepTimer.resolve;
      sleepTimer = null;
      resolve();
    }
  }

  function cancelPlayback(jumpToRest) {
    playbackToken += 1;
    flushWaiters();
    if (activeResolve) {
      const resolve = activeResolve;
      activeResolve = null;
      resolve();
    }
    if (jumpToRest) {
      currentPose = clonePose(REST_POSE);
      applyPose(currentPose);
    }
    return playbackToken;
  }

  async function animateLeg(from, to, ms, token) {
    if (token !== playbackToken) return false;
    const duration = Math.max(0, numOr(ms, 450));
    if (duration <= 0) {
      currentPose = clonePose(to);
      applyPose(currentPose);
      return true;
    }
    const start = performance.now();
    for (;;) {
      if (token !== playbackToken) return false;
      const raw = clamp((performance.now() - start) / duration, 0, 1);
      currentPose = interpolatePose(from, to, smoothstep(raw));
      applyPose(currentPose);
      if (raw >= 1) return true;
      await waitFrame();
    }
  }

  async function runKeyframes(keyframes, token) {
    for (const keyframe of keyframes) {
      if (token !== playbackToken) return false;
      const from = clonePose(currentPose);
      const to = resolveKeyframe(keyframe);
      const repeatRaw = keyframe && typeof keyframe === "object" ? (keyframe.repeat ?? keyframe.repeats) : 1;
      const repeat = clamp(Math.floor(numOr(repeatRaw === true ? 2 : repeatRaw, 1)), 1, 12);
      const duration = keyframe && typeof keyframe === "object" ? numOr(keyframe.ms, 450) : 450;
      // The movement oscillates between the previous pose and this keyframe,
      // arriving at this keyframe `repeat` times (tap-tap, wave, ...).
      const legs = [to];
      for (let i = 1; i < repeat; i++) {
        legs.push(from);
        legs.push(to);
      }
      let legFrom = from;
      for (const legTo of legs) {
        const ok = await animateLeg(legFrom, legTo, duration, token);
        if (!ok) return false;
        legFrom = legTo;
      }
    }
    return token === playbackToken;
  }

  async function runSequence(signDefs, token) {
    for (let i = 0; i < signDefs.length; i++) {
      const ok = await runKeyframes(keyframesOf(signDefs[i]), token);
      if (!ok) return false;
      const rested = await animateLeg(clonePose(currentPose), REST_POSE, 280, token);
      if (!rested) return false;
      if (i < signDefs.length - 1) {
        await waitSleep(180);
        if (token !== playbackToken) return false;
      }
    }
    return token === playbackToken;
  }

  function startPlayback(runner) {
    const token = cancelPlayback(false);
    let resolveOuter = () => {};
    const promise = new Promise((resolve) => {
      resolveOuter = resolve;
    });
    activeResolve = resolveOuter;
    (async () => {
      try {
        await runner(token);
      } catch (error) {
        console.error("SignBridge avatar playback error:", error);
      } finally {
        if (activeResolve === resolveOuter) activeResolve = null;
        resolveOuter();
      }
    })();
    return promise;
  }

  function playSign(signDef) {
    return startPlayback((token) => runKeyframes(keyframesOf(signDef), token));
  }

  function playSequence(signDefs) {
    const defs = Array.isArray(signDefs) ? signDefs : signDefs ? [signDefs] : [];
    return startPlayback((token) => runSequence(defs, token));
  }

  function setRestPose() {
    cancelPlayback(true);
  }

  function stop() {
    cancelPlayback(true);
  }

  // Initialise, then render continuously.
  handleResize();
  applyPose(currentPose);
  renderer.setAnimationLoop(() => renderer.render(scene, camera));

  return { playSign, playSequence, setRestPose, stop, setCameraAngle };
}
