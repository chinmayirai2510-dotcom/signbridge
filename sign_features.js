// Shared MediaPipe Pose + Hands feature extraction for record.html and sign.html.
// Does not touch Speak mode.

import {
  FilesetResolver,
  HandLandmarker,
  PoseLandmarker
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

// Must match the installed model's metadata word order (train_model_v4.py classes).
export const SIGN_WORDS = [
  "hello",
  "how are you",
  "alright",
  "good morning",
  "good afternoon",
  "bird",
  "cat",
  "cow",
  "dog",
  "fish",
  "mouse",
  "horse",
  "animal",
  "good",
  "good evening",
  "good night",
  "mother",
  "father",
  "name",
  "pleased",
  "sit",
  "sorry",
  "thank you",
  "understand",
  "wait",
  "water",
  "why",
  "tomorrow",
  "yesterday",
  "week",
  "month",
  "year",
  "hour",
  "minute",
  "no sign"
];

// Pose indices: face area (nose, eyes, ears) + shoulders + elbows + wrists
export const POSE_INDICES = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16];
export const POSE_LEFT_SHOULDER = 11;
export const POSE_RIGHT_SHOULDER = 12;
export const POSE_LEFT_WRIST = 15;
export const POSE_RIGHT_WRIST = 16;

export const TARGET_FRAMES = 30;
// Feature vector per frame:
// 11 pose pts * 3 (33) + left hand 21 * 3 (63) + right hand 21 * 3 (63) + 3 flags (shoulders, leftHand, rightHand) = 162
export const FEATURES_PER_FRAME = 162;

let landmarkersPromise = null;

export async function initLandmarkers() {
  if (!landmarkersPromise) {
    landmarkersPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );

      const [handLandmarker, poseLandmarker] = await Promise.all([
        HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "CPU"
          },
          runningMode: "IMAGE",
          numHands: 2,
          minHandDetectionConfidence: 0.35,
          minHandPresenceConfidence: 0.35
        }),
        PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "CPU"
          },
          runningMode: "IMAGE",
          numPoses: 1,
          minPoseDetectionConfidence: 0.35,
          minPosePresenceConfidence: 0.35
        })
      ]);

      return { handLandmarker, poseLandmarker };
    })();
  }
  return landmarkersPromise;
}

function dist3(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z || 0) - (b.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function normalizePoint(pt, center, scale) {
  return [
    Number(((pt.x - center.x) / scale).toFixed(5)),
    Number(((pt.y - center.y) / scale).toFixed(5)),
    Number((((pt.z || 0) - center.z) / scale).toFixed(5))
  ];
}

export function extractFrameFeatures(canvas, handLandmarker, poseLandmarker) {
  const poseResult = poseLandmarker.detect(canvas);
  const handResult = handLandmarker.detect(canvas);

  const poseLandmarks = poseResult.landmarks?.[0] || null;

  let shouldersPresent = false;
  let center = { x: 0.5, y: 0.5, z: 0 };
  let scale = 1.0;

  if (poseLandmarks) {
    const lSh = poseLandmarks[POSE_LEFT_SHOULDER];
    const rSh = poseLandmarks[POSE_RIGHT_SHOULDER];
    const lVis = lSh && (lSh.visibility === undefined || lSh.visibility > 0.25);
    const rVis = rSh && (rSh.visibility === undefined || rSh.visibility > 0.25);

    if (lVis && rVis) {
      const width = dist3(lSh, rSh);
      if (width > 0.01) {
        shouldersPresent = true;
        center = {
          x: (lSh.x + rSh.x) / 2,
          y: (lSh.y + rSh.y) / 2,
          z: ((lSh.z || 0) + (rSh.z || 0)) / 2
        };
        scale = width;
      }
    }

    if (!shouldersPresent) {
      // Close-distance fallback: shoulders out of frame but face visible.
      // Estimate shoulder-centre/scale from the face using offsets calibrated
      // on training samples (medians in shoulder-width units):
      //   eye-eye gap = 0.206 x shoulder width; eye midpoint is 1.20 units
      //   above shoulder centre (y down-positive => centre is +1.20*scale in y).
      //   ear(7/8)-ear gap = 0.374 x shoulder width; ear midpoint is 1.11 above.
      const eyeL = poseLandmarks[2];
      const eyeR = poseLandmarks[5];
      const earL = poseLandmarks[7];
      const earR = poseLandmarks[8];
      const vis = (p) => p && (p.visibility === undefined || p.visibility > 0.25);
      let faceMid = null;
      let scaleEst = 0;
      if (vis(eyeL) && vis(eyeR) && dist3(eyeL, eyeR) > 0.005) {
        scaleEst = dist3(eyeL, eyeR) / 0.2056;
        faceMid = {
          x: (eyeL.x + eyeR.x) / 2,
          y: (eyeL.y + eyeR.y) / 2,
          z: ((eyeL.z || 0) + (eyeR.z || 0)) / 2,
          yOff: 1.199, zOff: 1.698
        };
      } else if (vis(earL) && vis(earR) && dist3(earL, earR) > 0.005) {
        scaleEst = dist3(earL, earR) / 0.3744;
        faceMid = {
          x: (earL.x + earR.x) / 2,
          y: (earL.y + earR.y) / 2,
          z: ((earL.z || 0) + (earR.z || 0)) / 2,
          yOff: 1.106, zOff: 0.684
        };
      }
      if (faceMid && scaleEst > 0.01) {
        center = {
          x: faceMid.x,
          y: faceMid.y + faceMid.yOff * scaleEst,
          z: faceMid.z + faceMid.zOff * scaleEst
        };
        scale = scaleEst;
        // shouldersPresent stays false: flags[0]=0 marks estimated normalization.
      }
    }
  }

  // Pose vector (11 * 3 = 33). Low-visibility points (e.g. elbows out of
  // frame at close distance) are zeroed instead of trusting hallucinated
  // positions; training augmentation teaches the model to handle that.
  const hasNormalization = shouldersPresent || scale !== 1.0;
  const poseVec = [];
  for (const idx of POSE_INDICES) {
    const pt = poseLandmarks?.[idx];
    const ptVisible = pt && (pt.visibility === undefined || pt.visibility > 0.25);
    if (ptVisible && hasNormalization) {
      poseVec.push(...normalizePoint(pt, center, scale));
    } else if (ptVisible) {
      poseVec.push(...normalizePoint(pt, center, 1.0));
    } else {
      poseVec.push(0, 0, 0);
    }
  }

  // Fixed Left / Right hand slots (21 * 3 = 63 each)
  let leftHand = null;
  let rightHand = null;

  const detectedHands = handResult.landmarks || [];
  const handednessList = handResult.handedness || [];

  for (let i = 0; i < detectedHands.length; i++) {
    const lm = detectedHands[i];
    const cat = handednessList[i]?.[0]?.categoryName || "";

    if (cat === "Left" && !leftHand) {
      leftHand = lm;
    } else if (cat === "Right" && !rightHand) {
      rightHand = lm;
    } else if (!leftHand) {
      leftHand = lm;
    } else if (!rightHand) {
      rightHand = lm;
    }
  }

  const leftHandPresent = Boolean(leftHand);
  const rightHandPresent = Boolean(rightHand);
  const anyHandPresent = leftHandPresent || rightHandPresent;

  const leftVec = [];
  if (leftHand) {
    for (let j = 0; j < 21; j++) {
      leftVec.push(...normalizePoint(leftHand[j], center, scale));
    }
  } else {
    for (let j = 0; j < 63; j++) leftVec.push(0);
  }

  const rightVec = [];
  if (rightHand) {
    for (let j = 0; j < 21; j++) {
      rightVec.push(...normalizePoint(rightHand[j], center, scale));
    }
  } else {
    for (let j = 0; j < 63; j++) rightVec.push(0);
  }

  const flags = [
    shouldersPresent ? 1 : 0,
    leftHandPresent ? 1 : 0,
    rightHandPresent ? 1 : 0
  ];

  return {
    vector: [...poseVec, ...leftVec, ...rightVec, ...flags],
    shouldersPresent,
    leftHandPresent,
    rightHandPresent,
    anyHandPresent,
    rawPose: poseLandmarks,
    rawLeftHand: leftHand,
    rawRightHand: rightHand
  };
}

function seekVideo(video, timeSec) {
  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("Video seek failed"));
    };
    const cleanup = () => {
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onError);
    };
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onError);
    video.currentTime = timeSec;
  });
}

function loadVideoMetadata(video, objectUrl) {
  return new Promise((resolve, reject) => {
    const onLoaded = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("Could not load video metadata"));
    };
    const cleanup = () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
    };
    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
    video.src = objectUrl;
    video.load();
  });
}

export async function sampleVideoTo30Frames(blobOrFile, { onProgress } = {}) {
  const { handLandmarker, poseLandmarker } = await initLandmarkers();
  const objectUrl = URL.createObjectURL(blobOrFile);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  try {
    await loadVideoMetadata(video, objectUrl);

    let duration = video.duration;
    // WebM MediaRecorder blobs sometimes report Infinity duration until seeked
    if (!Number.isFinite(duration) || duration <= 0) {
      await seekVideo(video, 1e6);
      duration = video.duration;
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      duration = 2.5;
    }

    const w = Math.min(video.videoWidth || 640, 640);
    const h = Math.round((video.videoHeight || 480) * (w / (video.videoWidth || 640)));
    canvas.width = w;
    canvas.height = h;

    const frames = [];
    let handsDetectedFrames = 0;
    let leftHandFrames = 0;
    let rightHandFrames = 0;
    let shouldersDetectedFrames = 0;

    for (let i = 0; i < TARGET_FRAMES; i++) {
      const t = Math.min(Math.max(((i + 0.5) / TARGET_FRAMES) * duration, 0), Math.max(duration - 0.02, 0));
      await seekVideo(video, t);
      ctx.drawImage(video, 0, 0, w, h);

      const feat = extractFrameFeatures(canvas, handLandmarker, poseLandmarker);
      frames.push(feat.vector);
      if (feat.anyHandPresent) handsDetectedFrames++;
      if (feat.leftHandPresent) leftHandFrames++;
      if (feat.rightHandPresent) rightHandFrames++;
      if (feat.shouldersPresent) shouldersDetectedFrames++;

      if (onProgress) onProgress(i + 1, TARGET_FRAMES);
    }

    return {
      frames,
      durationSec: Number(duration.toFixed(2)),
      handsDetectedFrames,
      leftHandFrames,
      rightHandFrames,
      shouldersDetectedFrames
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
