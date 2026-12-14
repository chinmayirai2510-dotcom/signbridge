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

let stream = null;
let rafId = null;
let model = null;
let modelWords = SIGN_WORDS;
let frameBuffer = [];
let lastSampleTime = 0;
let frameCounter = 0;

for (const word of SIGN_WORDS) {
  const span = document.createElement("span");
  span.className = "word-pill";
  span.textContent = word;
  wordPills.appendChild(span);
}

async function loadTrainedModel() {
  try {
    const metaRes = await fetch("sign_model.json");
    if (!metaRes.ok) throw new Error("No model file");
    const metaJson = await metaRes.json();
    if (Array.isArray(metaJson?.signbridgeMetadata?.words)) {
      modelWords = metaJson.signbridgeMetadata.words;
    }

    if (!window.tf) {
      throw new Error("TensorFlow.js failed to load");
    }
    model = await window.tf.loadLayersModel("sign_model.json");
    modelStatus.classList.remove("is-warn");
    modelStatus.textContent =
      "Trained TensorFlow.js model loaded. Start Camera to recognise signs.";
  } catch {
    model = null;
    predictionCaption.hidden = true;
    predictionCaption.textContent = "";
    modelStatus.classList.add("is-warn");
    modelStatus.textContent =
      "No trained model loaded yet. Collect samples in Collect / Record Samples and train a model before predictions can appear.";
  }
}

function runPredictionIfReady() {
  if (!model || frameBuffer.length < TARGET_FRAMES) return;

  const probs = window.tf.tidy(() => {
    const input = window.tf.tensor3d([frameBuffer]);
    const out = model.predict(input);
    return out.dataSync();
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
  if (bestProb < CONFIDENCE_THRESHOLD) {
    predictionCaption.textContent = `Not recognised (${pct}%)`;
  } else {
    const label = modelWords[bestIdx] || SIGN_WORDS[bestIdx];
    predictionCaption.textContent = `${label} (${pct}%)`;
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

      if (model && now - lastSampleTime >= SAMPLE_INTERVAL_MS) {
        lastSampleTime = now;
        frameBuffer.push(feat.vector);
        if (frameBuffer.length > TARGET_FRAMES) {
          frameBuffer.shift();
        }
        frameCounter++;

        if (frameBuffer.length < TARGET_FRAMES) {
          predictionCaption.hidden = false;
          predictionCaption.textContent = `Collecting frames (${frameBuffer.length}/${TARGET_FRAMES})...`;
        } else if (frameCounter % 4 === 0) {
          runPredictionIfReady();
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
    if (!model) {
      predictionCaption.hidden = true;
    }
    return;
  }

  try {
    toggleCamBtn.disabled = true;
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    signCam.srcObject = stream;
    await signCam.play();
    camIdleMsg.hidden = true;
    signCanvas.hidden = false;
    toggleCamBtn.textContent = "Stop Camera";
    runFrameLoop();
  } catch (err) {
    modelStatus.classList.add("is-warn");
    modelStatus.textContent = `Camera error: ${err.message}`;
  } finally {
    toggleCamBtn.disabled = false;
  }
});

loadTrainedModel();
