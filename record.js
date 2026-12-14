import {
  SIGN_WORDS,
  TARGET_FRAMES,
  sampleVideoTo30Frames
} from "./sign_features.js";

const RECORD_DURATION_MS = 2500;
const MIN_HAND_FRAMES = Math.ceil(TARGET_FRAMES / 2); // 15 of 30 frames (flag if fewer than half)

const wordSelect = document.getElementById("word-select");
const sourceSelect = document.getElementById("source-select");
const signerInput = document.getElementById("signer-input");

const folderInput = document.getElementById("folder-input");
const filesInput = document.getElementById("files-input");

const webcamVideo = document.getElementById("webcam-video");
const previewVideo = document.getElementById("preview-video");
const countdownOverlay = document.getElementById("countdown-overlay");
const webcamIdleMsg = document.getElementById("webcam-idle-msg");

const startCamBtn = document.getElementById("start-cam-btn");
const recordBtn = document.getElementById("record-btn");
const retakeBtn = document.getElementById("retake-btn");
const saveClipBtn = document.getElementById("save-clip-btn");
const deleteClipBtn = document.getElementById("delete-clip-btn");

const recordStatus = document.getElementById("record-status");
const sampleCountEl = document.getElementById("sample-count");
const loadJsonInput = document.getElementById("load-json-input");
const exportJsonBtn = document.getElementById("export-json-btn");
const samplesTbody = document.getElementById("samples-tbody");

let samples = [];
let hasUnsavedChanges = false;

let mediaStream = null;
let mediaRecorder = null;
let recordedBlob = null;
let previewUrl = null;
let isBusy = false;

function setStatus(msg, isWarn = false) {
  recordStatus.textContent = msg;
  recordStatus.classList.toggle("is-warn", isWarn);
}

function getMetadataOrWarn() {
  const word = wordSelect.value;
  const source = sourceSelect.value;
  const signer = signerInput.value.trim();
  if (!signer) {
    setStatus("Please enter a signer name before adding videos.", true);
    signerInput.focus();
    return null;
  }
  return { word, source, signer };
}

function evaluateFlag(word, handsDetectedFrames) {
  if (word === "no sign") {
    if (handsDetectedFrames >= MIN_HAND_FRAMES) {
      return {
        flagged: true,
        flagReason: `Hands seen in ${handsDetectedFrames}/${TARGET_FRAMES} frames on "no sign"`
      };
    }
    return { flagged: false, flagReason: "OK (no sign)" };
  }

  if (handsDetectedFrames === 0) {
    return { flagged: true, flagReason: `No hands (0/${TARGET_FRAMES})` };
  }
  if (handsDetectedFrames < MIN_HAND_FRAMES) {
    return {
      flagged: true,
      flagReason: `Low hands (${handsDetectedFrames}/${TARGET_FRAMES})`
    };
  }
  return { flagged: false, flagReason: "OK" };
}

function renderSamplesTable() {
  samplesTbody.innerHTML = "";
  sampleCountEl.textContent = String(samples.length);
  exportJsonBtn.disabled = samples.length === 0;

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const tr = document.createElement("tr");

    // Use checkbox
    const tdUse = document.createElement("td");
    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = s.included !== false;
    chk.setAttribute("aria-label", `Include ${s.filename}`);
    chk.addEventListener("change", () => {
      s.included = chk.checked;
      hasUnsavedChanges = true;
    });
    tdUse.appendChild(chk);

    const tdWord = document.createElement("td");
    tdWord.textContent = s.word;

    const tdFile = document.createElement("td");
    tdFile.textContent = s.filename;

    const tdSource = document.createElement("td");
    tdSource.textContent = s.source;

    const tdSigner = document.createElement("td");
    tdSigner.textContent = s.signer;

    const tdHands = document.createElement("td");
    tdHands.textContent = `${s.handsDetectedFrames}/${TARGET_FRAMES}`;

    const tdShoulders = document.createElement("td");
    tdShoulders.textContent = `${s.shouldersDetectedFrames}/${TARGET_FRAMES}`;

    const tdFlag = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `flag-badge ${s.flagged ? "flag-warn" : "flag-ok"}`;
    badge.textContent = s.flagReason;
    tdFlag.appendChild(badge);

    const tdAct = document.createElement("td");
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-secondary";
    delBtn.style.minHeight = "40px";
    delBtn.style.padding = "4px 10px";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      samples.splice(i, 1);
      hasUnsavedChanges = true;
      renderSamplesTable();
    });
    tdAct.appendChild(delBtn);

    tr.append(tdUse, tdWord, tdFile, tdSource, tdSigner, tdHands, tdShoulders, tdFlag, tdAct);
    samplesTbody.appendChild(tr);
  }
}

function isVideoFile(file) {
  if (file.type && file.type.startsWith("video/")) return true;
  return /\.(mp4|mov|webm|mkv|avi|m4v)$/i.test(file.name);
}

async function processUploadedFiles(fileList) {
  if (isBusy) return;
  const meta = getMetadataOrWarn();
  if (!meta) return;

  const videoFiles = Array.from(fileList).filter(isVideoFile);
  if (videoFiles.length === 0) {
    setStatus("No video files were found in that selection.", true);
    return;
  }

  isBusy = true;
  let added = 0;
  let flaggedCount = 0;

  try {
    for (let i = 0; i < videoFiles.length; i++) {
      const file = videoFiles[i];
      setStatus(
        `Processing ${i + 1}/${videoFiles.length}: ${file.name} (loading MediaPipe & sampling ${TARGET_FRAMES} frames)...`
      );

      const res = await sampleVideoTo30Frames(file);
      const { flagged, flagReason } = evaluateFlag(meta.word, res.handsDetectedFrames);
      if (flagged) flaggedCount++;

      samples.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        word: meta.word,
        filename: file.name,
        source: meta.source,
        signer: meta.signer,
        durationSec: res.durationSec,
        handsDetectedFrames: res.handsDetectedFrames,
        leftHandFrames: res.leftHandFrames,
        rightHandFrames: res.rightHandFrames,
        shouldersDetectedFrames: res.shouldersDetectedFrames,
        flagged,
        flagReason,
        included: true,
        frames: res.frames
      });

      added++;
      hasUnsavedChanges = true;
      renderSamplesTable();
    }

    setStatus(
      `Done! Added ${added} video(s) for "${meta.word}". Flagged: ${flaggedCount}.`,
      flaggedCount > 0
    );
  } catch (err) {
    setStatus(`Error processing video: ${err.message}`, true);
  } finally {
    isBusy = false;
  }
}

folderInput.addEventListener("change", () => {
  if (folderInput.files?.length) {
    processUploadedFiles(folderInput.files);
    folderInput.value = "";
  }
});

filesInput.addEventListener("change", () => {
  if (filesInput.files?.length) {
    processUploadedFiles(filesInput.files);
    filesInput.value = "";
  }
});

// ---------- WEBCAM RECORDING ----------
function clearPreview() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }
  recordedBlob = null;
  previewVideo.pause();
  previewVideo.removeAttribute("src");
  previewVideo.hidden = true;
  retakeBtn.hidden = true;
  saveClipBtn.hidden = true;
  deleteClipBtn.hidden = true;

  if (mediaStream) {
    webcamVideo.hidden = false;
    recordBtn.disabled = false;
  }
}

startCamBtn.addEventListener("click", async () => {
  if (mediaStream) {
    for (const track of mediaStream.getTracks()) track.stop();
    mediaStream = null;
    webcamVideo.srcObject = null;
    webcamVideo.hidden = true;
    webcamIdleMsg.hidden = false;
    startCamBtn.textContent = "Start Camera";
    recordBtn.disabled = true;
    clearPreview();
    return;
  }

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    webcamVideo.srcObject = mediaStream;
    await webcamVideo.play();
    webcamIdleMsg.hidden = true;
    webcamVideo.hidden = false;
    startCamBtn.textContent = "Stop Camera";
    recordBtn.disabled = false;
    setStatus("Camera ready. Click Record for a 3-second countdown.");
  } catch (err) {
    setStatus(`Camera error: ${err.message}. You can still upload video files.`, true);
  }
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startCountdownAndRecord() {
  if (!mediaStream || isBusy) return;
  const meta = getMetadataOrWarn();
  if (!meta) return;

  clearPreview();
  isBusy = true;
  recordBtn.disabled = true;

  try {
    countdownOverlay.hidden = false;
    for (let s = 3; s >= 1; s--) {
      countdownOverlay.textContent = String(s);
      setStatus(`Get ready... ${s}`);
      await sleep(1000);
    }
    countdownOverlay.hidden = true;

    const chunks = [];
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
      ? "video/webm;codecs=vp8"
      : "video/webm";
    mediaRecorder = new MediaRecorder(mediaStream, { mimeType });

    const donePromise = new Promise((resolve) => {
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.onstop = () => resolve();
    });

    setStatus("Recording...");
    mediaRecorder.start();
    await sleep(RECORD_DURATION_MS);
    mediaRecorder.stop();
    await donePromise;

    recordedBlob = new Blob(chunks, { type: mimeType });
    previewUrl = URL.createObjectURL(recordedBlob);

    webcamVideo.hidden = true;
    previewVideo.src = previewUrl;
    previewVideo.hidden = false;
    retakeBtn.hidden = false;
    saveClipBtn.hidden = false;
    deleteClipBtn.hidden = false;
    setStatus("Preview ready. Click Use Recording, Retake, or Delete.");
  } catch (err) {
    setStatus(`Recording error: ${err.message}`, true);
    recordBtn.disabled = false;
  } finally {
    countdownOverlay.hidden = true;
    isBusy = false;
  }
}

recordBtn.addEventListener("click", startCountdownAndRecord);
retakeBtn.addEventListener("click", startCountdownAndRecord);
deleteClipBtn.addEventListener("click", () => {
  clearPreview();
  setStatus("Recording deleted.");
});

saveClipBtn.addEventListener("click", async () => {
  if (!recordedBlob || isBusy) return;
  const meta = getMetadataOrWarn();
  if (!meta) return;

  isBusy = true;
  saveClipBtn.disabled = true;
  try {
    setStatus(`Sampling ${TARGET_FRAMES} frames from webcam recording...`);
    const res = await sampleVideoTo30Frames(recordedBlob);
    const { flagged, flagReason } = evaluateFlag(meta.word, res.handsDetectedFrames);

    samples.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      word: meta.word,
      filename: `webcam_${meta.word.replace(/\s+/g, "_")}_${samples.length + 1}.webm`,
      source: meta.source,
      signer: meta.signer,
      durationSec: res.durationSec,
      handsDetectedFrames: res.handsDetectedFrames,
      leftHandFrames: res.leftHandFrames,
      rightHandFrames: res.rightHandFrames,
      shouldersDetectedFrames: res.shouldersDetectedFrames,
      flagged,
      flagReason,
      included: true,
      frames: res.frames
    });

    hasUnsavedChanges = true;
    renderSamplesTable();
    clearPreview();
    setStatus(
      `Saved webcam recording (${res.handsDetectedFrames}/${TARGET_FRAMES} hands, ${res.shouldersDetectedFrames}/${TARGET_FRAMES} shoulders).`,
      flagged
    );
  } catch (err) {
    setStatus(`Error sampling webcam clip: ${err.message}`, true);
  } finally {
    saveClipBtn.disabled = false;
    isBusy = false;
  }
});

// ---------- LOAD / EXPORT JSON & UNSAVED WARNING ----------
loadJsonInput.addEventListener("change", async () => {
  const file = loadJsonInput.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const loaded = Array.isArray(parsed) ? parsed : parsed.samples;
    if (!Array.isArray(loaded)) {
      throw new Error("JSON must contain a samples array.");
    }

    samples = samples.concat(loaded);
    renderSamplesTable();
    setStatus(`Loaded ${loaded.length} sample(s) from ${file.name}. Total: ${samples.length}.`);
  } catch (err) {
    setStatus(`Could not load JSON: ${err.message}`, true);
  } finally {
    loadJsonInput.value = "";
  }
});

exportJsonBtn.addEventListener("click", () => {
  const includedSamples = samples.filter((s) => s.included !== false);
  const payload = {
    version: 1,
    words: SIGN_WORDS,
    targetFrames: TARGET_FRAMES,
    exportedAt: new Date().toISOString(),
    samples: includedSamples
  };

  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `signbridge_samples_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);

  hasUnsavedChanges = false;
  setStatus(`Exported ${includedSamples.length} sample(s) to JSON.`);
});

window.addEventListener("beforeunload", (event) => {
  if (hasUnsavedChanges) {
    event.preventDefault();
    event.returnValue = "";
  }
});

renderSamplesTable();
