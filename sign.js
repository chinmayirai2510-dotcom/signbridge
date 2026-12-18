import {
  SIGN_WORDS,
  TARGET_FRAMES,
  extractFrameFeatures,
  initLandmarkers
} from "./sign_features.js";

const CONFIDENCE_THRESHOLD = 0.60;
const SAMPLE_INTERVAL_MS = 85; // ~12 fps -> 30 frames = ~2.55s

const wordPills = document.getElementById("word-pills");
const signCam = document.getElementById("sign-cam");
const signCanvas = document.getElementById("sign-canvas");
const camIdleMsg = document.getElementById("cam-idle-msg");
const toggleCamBtn = document.getElementById("toggle-cam-btn");
const modelStatus = document.getElementById("model-status");
const predictionCaption = document.getElementById("prediction-caption");
const recogniseBtn = document.getElementById("recognise-btn");

let stream = null;
let rafId = null;
let model = null;
let modelWords = SIGN_WORDS;
let modelThresholds = null; // per-class thresholds from model metadata (optional)
let frameBuffer = [];
let lastSampleTime = 0;
let frameCounter = 0;
let lastSpokenLabel = "";
let recording = false; // true only while collecting exactly TARGET_FRAMES frames for one judgement

// Ask the browser for the remembered camera permission BEFORE calling
// getUserMedia, so a blocked site shows fix instructions instead of a fresh
// prompt/error every time. Permission is remembered per exact origin
// (http://127.0.0.1:8127) — switching localhost/127.0.0.1/port re-asks.
async function cameraPermissionState() {
  try {
    const status = await navigator.permissions?.query({ name: "camera" });
    return status?.state || "prompt";
  } catch {
    return "prompt";
  }
}

let cameraHintListening = false;
// Show the exact one-time fix up front when the camera is blocked/not yet
// allowed, instead of waiting for a failed Start Camera attempt.
async function showCameraPermissionHint() {
  let permStatus = null;
  try {
    permStatus = await navigator.permissions?.query({ name: "camera" });
  } catch { /* Permissions API unavailable */ }
  if (permStatus && !cameraHintListening) {
    cameraHintListening = true;
    permStatus.onchange = () => showCameraPermissionHint();
  }
  const state = permStatus?.state || "prompt";
  if (state === "denied") {
    modelStatus.classList.add("is-warn");
    modelStatus.textContent = "Camera is blocked for this site. Click the lock/camera icon in the address bar → Site settings → Camera → Allow, then reload this page (always via http://127.0.0.1:8127/ — permission remembers per exact address).";
  } else if (state === "prompt") {
    modelStatus.classList.add("is-warn");
    modelStatus.textContent = "Camera not allowed yet. Press Start Camera and choose Allow (not 'Allow this time' if offered) — it will remember for http://127.0.0.1:8127.";
  }
}

// Display-only filter: show pills only for words with at least 10 usable
// training clips (counts from samples_all_v26.json; update after each training
// merge). Classes below the threshold stay in the model/SIGN_WORDS — they are
// simply not shown as supported words yet. "no sign" is always shown: it is
// trained on derived rest-segment clips (not counted as dataset samples).
const TRAINING_SAMPLE_COUNTS = {
  "hello": 29, "how are you": 26, "alright": 28, "good morning": 27,
  "good afternoon": 28, "bird": 30, "cat": 32, "cow": 21, "dog": 45,
  "fish": 32, "mouse": 19, "horse": 16, "animal": 20, "good": 39,
  "good evening": 37, "good night": 21, "mother": 23, "father": 20,
  "name": 26, "pleased": 40, "sit": 15, "sorry": 24, "thank you": 27,
  "understand": 25, "wait": 24, "water": 18, "why": 22, "tomorrow": 11,
  "yesterday": 13, "week": 13, "month": 14, "year": 15, "hour": 11,
  "minute": 14
};
const MIN_DISPLAY_SAMPLES = 10;
const displayedWords = SIGN_WORDS.filter(
  (w) => w === "no sign" || (TRAINING_SAMPLE_COUNTS[w] || 0) >= MIN_DISPLAY_SAMPLES
);
for (const word of displayedWords) {
  const span = document.createElement("span");
  span.className = "word-pill";
  span.textContent = word;
  wordPills.appendChild(span);
}
const vocabHeading = document.getElementById("vocab-heading");
if (vocabHeading) {
  vocabHeading.textContent = `Sign Mode Words (${displayedWords.length} Classes)`;
}

async function loadTrainedModel() {
  try {
    const metaRes = await fetch("sign_model.json");
    if (!metaRes.ok) throw new Error("No model file");
    const metaJson = await metaRes.json();
    if (Array.isArray(metaJson?.signbridgeMetadata?.words)) {
      modelWords = metaJson.signbridgeMetadata.words;
    }
    if (Array.isArray(metaJson?.signbridgeMetadata?.thresholds)) {
      modelThresholds = metaJson.signbridgeMetadata.thresholds;
    }

    if (!window.tf) {
      throw new Error("TensorFlow.js failed to load");
    }
    model = await window.tf.loadLayersModel("sign_model.json");
    modelStatus.classList.remove("is-warn");
    modelStatus.textContent =
      "Trained TensorFlow.js model loaded. Start Camera to recognise signs.";
    if (stream) recogniseBtn.disabled = false;
    await showCameraPermissionHint();
  } catch {
    model = null;
    predictionCaption.hidden = true;
    predictionCaption.textContent = "";
    modelStatus.classList.add("is-warn");
    modelStatus.textContent =
      "No trained model loaded yet. Collect samples in Collect / Record Samples and train a model before predictions can appear.";
  }
}

// Trim the collected buffer to the hand-active segment and resample to 30
// frames — this matches how training samples were prepared (live capture
// often includes rest frames before/after the sign).
function resampleSegment(seg) {
  if (seg.length === TARGET_FRAMES) return seg;
  const out = [];
  for (let i = 0; i < TARGET_FRAMES; i++) {
    const pos = seg.length === 1 ? 0 : (i * (seg.length - 1)) / (TARGET_FRAMES - 1);
    const loI = Math.floor(pos);
    const hiI = Math.min(loI + 1, seg.length - 1);
    const a = pos - loI;
    out.push(seg[loI].map((v, j) => (j >= 159 ? Math.round(v + (seg[hiI][j] - v) * a) : v + (seg[hiI][j] - v) * a)));
  }
  return out;
}

function trimAndResample(frames) {
  const active = [];
  frames.forEach((f, i) => { if (f[160] > 0.5 || f[161] > 0.5) active.push(i); });
  let seg = frames;
  if (active.length >= 4) {
    const lo = Math.max(0, active[0] - 1);
    const hi = Math.min(frames.length, active[active.length - 1] + 2);
    seg = frames.slice(lo, hi);
  }
  return resampleSegment(seg);
}

function withVelocity(frames162) {
  return frames162.map((f, i) => {
    const vel = i === 0 ? new Array(f.length).fill(0) : f.map((v, j) => v - frames162[i - 1][j]);
    return [...f, ...vel];
  });
}

// Test-time augmentation: judge the trimmed sign plus two slight temporal
// crops of it and average the probabilities (more stable than one view).
function prepareModelInputs(frames) {
  const trimmed = trimAndResample(frames);
  const inCh = model?.inputs?.[0]?.shape?.[2];
  const variants162 = [
    trimmed,
    resampleSegment(trimmed.slice(2, 28)),
    resampleSegment(trimmed.slice(0, 27)),
  ];
  return inCh === 324 ? variants162.map(withVelocity) : variants162;
}

function runPredictionIfReady() {
  if (!model || frameBuffer.length < TARGET_FRAMES) return;

  const probs = window.tf.tidy(() => {
    const variants = prepareModelInputs(frameBuffer);
    const acc = new Float32Array(modelWords.length);
    for (const variant of variants) {
      const input = window.tf.tensor3d([variant]);
      const out = model.predict(input);
      const data = out.dataSync();
      input.dispose(); out.dispose();
      for (let i = 0; i < data.length; i++) acc[i] += data[i] / variants.length;
    }
    return acc;
  });

  let bestIdx = 0;
  let bestProb = probs[0] || 0;
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > bestProb) {
      bestProb = probs[i];
      bestIdx = i;
    }
  }

  const pct = Math.round(bestProb * 100);
  predictionCaption.hidden = false;
  const threshold = modelThresholds?.[bestIdx] ?? CONFIDENCE_THRESHOLD;
  const label = modelWords[bestIdx] || SIGN_WORDS[bestIdx];
  // Words below the display threshold (<10 training clips) are not shown as
  // supported: suppress their predictions as "Not recognised".
  if (bestProb < threshold || !displayedWords.includes(label)) {
    predictionCaption.textContent = `Not recognised (${pct}%)`;
  } else {
    predictionCaption.textContent = `${label} (${pct}%)`;
    if (label !== lastSpokenLabel) {
      lastSpokenLabel = label;
      try {
        const utterance = new SpeechSynthesisUtterance(label);
        utterance.lang = "en-IN";
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } catch { /* speech output is optional; text caption above is the primary output */ }
    }
  }
}

async function runFrameLoop() {
  if (!stream) return;
  const { handLandmarker, poseLandmarker } = await initLandmarkers();
  const ctx = signCanvas.getContext("2d", { willReadFrequently: true });
  frameBuffer = [];
  lastSampleTime = 0;
  frameCounter = 0;

  const step = (now) => {
    if (!stream) return;
    if (signCam.readyState >= 2) {
      signCanvas.width = signCam.videoWidth || 640;
      signCanvas.height = signCam.videoHeight || 480;
      ctx.drawImage(signCam, 0, 0, signCanvas.width, signCanvas.height);

      const feat = extractFrameFeatures(signCanvas, handLandmarker, poseLandmarker);

      if (feat.rawPose) {
        ctx.fillStyle = "#22c55e";
        for (const idx of [11, 12, 13, 14, 15, 16]) {
          const pt = feat.rawPose[idx];
          if (pt) {
            ctx.beginPath();
            ctx.arc(pt.x * signCanvas.width, pt.y * signCanvas.height, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      for (const hand of [feat.rawLeftHand, feat.rawRightHand]) {
        if (!hand) continue;
        ctx.fillStyle = "#38bdf8";
        for (const pt of hand) {
          ctx.beginPath();
          ctx.arc(pt.x * signCanvas.width, pt.y * signCanvas.height, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (recording && model && now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
        lastSampleTime = now;
        frameBuffer.push(feat.vector);
        frameCounter++;

        if (frameBuffer.length < TARGET_FRAMES) {
          predictionCaption.hidden = false;
          predictionCaption.textContent = `Watching the whole sign... (${frameBuffer.length}/${TARGET_FRAMES})`;
        } else {
          // Whole sign seen: stop collecting at exactly 30 frames and judge once.
          recording = false;
          predictionCaption.hidden = false;
          predictionCaption.textContent = "Judging...";
          runPredictionIfReady();
          recogniseBtn.disabled = false;
        }
      }
    }
    rafId = requestAnimationFrame(step);
  };

  rafId = requestAnimationFrame(step);
}

toggleCamBtn.addEventListener("click", async () => {
  if (stream) {
    if (rafId) cancelAnimationFrame(rafId);
    for (const t of stream.getTracks()) t.stop();
    stream = null;
    signCam.srcObject = null;
    signCanvas.hidden = true;
    camIdleMsg.hidden = false;
    toggleCamBtn.textContent = "Start Camera";
    frameBuffer = [];
    lastSpokenLabel = "";
    recording = false;
    recogniseBtn.disabled = true;
    if (!model) {
      predictionCaption.hidden = true;
    }
    return;
  }

  try {
    toggleCamBtn.disabled = true;
    if ((await cameraPermissionState()) === "denied") {
      modelStatus.classList.add("is-warn");
      modelStatus.textContent = "Camera is blocked for this site. Click the lock/camera icon in the address bar → Site settings → Camera → Allow (always via http://127.0.0.1:8127/ — permission remembers per exact address), then press Start Camera again.";
      return;
    }
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    signCam.srcObject = stream;
    await signCam.play();
    camIdleMsg.hidden = true;
    signCanvas.hidden = false;
    toggleCamBtn.textContent = "Stop Camera";
    recogniseBtn.disabled = !model;
    if (model) {
      modelStatus.classList.remove("is-warn");
      modelStatus.textContent = "Camera started. Press Record sign, then perform the whole sign.";
    }
    runFrameLoop();
  } catch (err) {
    modelStatus.classList.add("is-warn");
    modelStatus.textContent = `Camera error: ${err.message}`;
  } finally {
    toggleCamBtn.disabled = false;
  }
});

recogniseBtn.addEventListener("click", () => {
  if (!stream || !model || recording) return;
  frameBuffer = [];
  frameCounter = 0;
  lastSampleTime = 0;
  recording = true;
  recogniseBtn.disabled = true;
  predictionCaption.hidden = false;
  predictionCaption.textContent = `Watching — perform the whole sign... (0/${TARGET_FRAMES})`;
});

loadTrainedModel();
