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
const fastCountInput = document.getElementById("fast-count-input");
const fastRecordBtn = document.getElementById("fast-record-btn");

const currentWordBadge = document.getElementById("current-word-badge");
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

// Fast Record: capture reps back-to-back while clips are analyzed one by one
// in a background queue (no preview / Use-Recording click per rep).
let fastQueue = [];
let fastAnalyzing = false;
let fastRunning = false;
let fastStopRequested = false;
let fastSeq = 0;

function setStatus(msg, isWarn = false) {
  recordStatus.textContent = msg;
  recordStatus.classList.toggle("is-warn", isWarn);
}

function getMetadataOrWarn() {
  // Free-text word entry: any word can be typed (datalist only suggests the
  // trained model words). Normalize so filenames/labels stay consistent.
  const word = wordSelect.value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^\p{L}\p{N} \-'&]/gu, "")
    .trim();
  if (!word) {
    setStatus("Please type a word (e.g. hello, school, balloon) before recording.", true);
    wordSelect.focus();
    return null;
  }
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

async function cameraPermissionState() {
  try {
    const status = await navigator.permissions?.query({ name: "camera" });
    return status?.state || "prompt";
  } catch {
    return "prompt";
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
    fastRecordBtn.disabled = true;
    clearPreview();
    return;
  }

  if ((await cameraPermissionState()) === "denied") {
    setStatus("Camera is blocked for this site. Click the lock/camera icon in the address bar → Site settings → Camera → Allow (always via http://127.0.0.1:8127/ — permission remembers per exact address), then press Start Camera again. You can still upload video files.", true);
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
    fastRecordBtn.disabled = false;
    setStatus("Camera ready. Record one clip, or Fast Record for back-to-back reps.");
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

// ---------- FAST RECORD (back-to-back reps, analyzed one by one) ----------
async function recordOneClip(countdownSeconds, label) {
  countdownOverlay.hidden = false;
  if (countdownSeconds >= 3) {
    for (let s = 3; s >= 1; s--) {
      countdownOverlay.textContent = String(s);
      setStatus(`${label}: get ready... ${s}`);
      await sleep(1000);
    }
  } else {
    countdownOverlay.textContent = label;
    setStatus(`${label}: next rep soon...`);
    await sleep(countdownSeconds * 1000);
  }
  countdownOverlay.hidden = true;

  const chunks = [];
  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
    ? "video/webm;codecs=vp8"
    : "video/webm";
  const recorder = new MediaRecorder(mediaStream, { mimeType });
  const donePromise = new Promise((resolve) => {
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => resolve();
  });
  recorder.start();
  await sleep(RECORD_DURATION_MS);
  recorder.stop();
  await donePromise;
  return new Blob(chunks, { type: mimeType });
}

async function processFastQueue(meta) {
  if (fastAnalyzing) return;
  fastAnalyzing = true;
  try {
    while (fastQueue.length) {
      const item = fastQueue.shift();
      try {
        setStatus(
          `Fast mode: analyzing rep ${item.seq} one by one (${fastQueue.length} still queued)...`
        );
        const res = await sampleVideoTo30Frames(item.blob);
        const { flagged, flagReason } = evaluateFlag(meta.word, res.handsDetectedFrames);
        samples.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          word: meta.word,
          filename: `webcam_${meta.word.replace(/\s+/g, "_")}_${item.seq}.webm`,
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
      } catch (err) {
        setStatus(`Fast mode: rep ${item.seq} analysis failed: ${err.message}`, true);
      }
    }
  } finally {
    fastAnalyzing = false;
  }
}

fastRecordBtn.addEventListener("click", async () => {
  if (fastRunning) {
    fastStopRequested = true;
    setStatus("Stopping fast record after the current rep...");
    return;
  }
  if (!mediaStream || isBusy) return;
  const meta = getMetadataOrWarn();
  if (!meta) return;

  const total = Math.min(50, Math.max(1, parseInt(fastCountInput.value || "20", 10) || 20));
  fastRunning = true;
  fastStopRequested = false;
  fastSeq = samples.length + 1;
  isBusy = true;
  wordSelect.disabled = true;
  sourceSelect.disabled = true;
  recordBtn.disabled = true;
  fastCountInput.disabled = true;
  fastRecordBtn.textContent = "Stop Fast Record";

  let recorded = 0;
  try {
    for (let i = 1; i <= total; i++) {
      if (fastStopRequested) break;
      const label = `Fast rep ${i}/${total} ("${meta.word}")`;
      const blob = await recordOneClip(i === 1 ? 3 : 1, label);
      recorded++;
      fastQueue.push({ blob, seq: fastSeq++ });
      void processFastQueue(meta); // analyzes one by one while recording continues
    }
    while (fastQueue.length || fastAnalyzing) {
      await sleep(300);
    }
    setStatus(
      `Fast record done: ${recorded} rep(s) of "${meta.word}" captured, analyzed one by one, and saved. ` +
        `Change the word, or press Fast Record again for the next word.`
    );
  } catch (err) {
    setStatus(`Fast record error: ${err.message}`, true);
  } finally {
    fastRunning = false;
    isBusy = false;
    wordSelect.disabled = false;
    sourceSelect.disabled = false;
    fastCountInput.disabled = false;
    recordBtn.disabled = !mediaStream;
    fastRecordBtn.textContent = "Fast Record (auto-save)";
    countdownOverlay.hidden = true;
  }
});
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

// Free-text word entry: the datalist suggests the trained model words
// (SIGN_WORDS) but does not restrict entry — type any word/sign to collect
// samples for it (it will appear in the samples table and export JSON).
const wordDatalist = document.getElementById("word-datalist");
if (wordDatalist) {
  wordDatalist.innerHTML = SIGN_WORDS.map((w) => `<option value="${w}">`).join("");
}

function updateCurrentWordBadge() {
  const word = wordSelect.value.trim().toLowerCase();
  if (currentWordBadge) {
    currentWordBadge.textContent = `Recording word: ${word || "(type a word first)"}`;
  }
}
wordSelect.addEventListener("input", updateCurrentWordBadge);
updateCurrentWordBadge();

renderSamplesTable();
