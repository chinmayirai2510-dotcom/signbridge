// SignBridge v2 — Speak mode with a Three.js avatar (no videos).
// Text/speech -> tokeniseToSigns() -> avatar performs parametric ISL signs.
import { createAvatar } from "./avatar/avatar.js";
import { SIGNS, PHRASE_SEQUENCES } from "./data/signDictionary.js";
import { FINGERSPELLING } from "./data/fingerspelling.js";
import { tokeniseToSigns, normaliseText } from "./textToSign.js";

const PHRASES = [
  { id: "hello", text: "Hello", category: "Greetings", alternatives: ["hi", "hey", "namaste", "hello there"] },
  { id: "thank-you", text: "Thank you", category: "Greetings", alternatives: ["thanks", "thank you very much", "thanks a lot", "thankyou"] },
  { id: "sorry", text: "Sorry", category: "Greetings", alternatives: ["i am sorry", "im sorry", "excuse me", "apologies", "pardon me"] },
  { id: "how-are-you", text: "How are you?", category: "Greetings", alternatives: ["how are you doing", "how do you do", "how r u"] },
  { id: "what-is-your-name", text: "What is your name?", category: "Greetings", alternatives: ["whats your name", "what's your name", "your name", "tell me your name"] },
  { id: "do-you-need-help", text: "Do you need help?", category: "Needs", alternatives: ["need help", "can i help you", "may i help you", "do you want help", "need any help"] },
  { id: "do-you-want-water", text: "Do you want water?", category: "Needs", alternatives: ["want water", "would you like water", "do you need water", "water please", "want some water"] },
  { id: "are-you-hungry", text: "Are you hungry?", category: "Needs", alternatives: ["you hungry", "do you want food", "want to eat", "are u hungry"] },
  { id: "please-wait", text: "Please wait", category: "Needs", alternatives: ["wait", "wait please", "one moment", "just a moment", "hold on", "wait a minute"] },
  { id: "please-repeat", text: "Please repeat", category: "Needs", alternatives: ["repeat", "repeat please", "say that again", "can you repeat", "please say again"] },
  { id: "where-are-you-going", text: "Where are you going?", category: "Everyday", alternatives: ["where r u going", "where are u going", "where you going"] },
  { id: "how-much-is-it", text: "How much is it?", category: "Everyday", alternatives: ["how much", "what is the price", "whats the price", "what's the price", "how much does it cost", "how much for this"] },
  { id: "what-time-is-it", text: "What time is it?", category: "Everyday", alternatives: ["whats the time", "what's the time", "what is the time", "tell me the time", "time please"] },
  { id: "come-here", text: "Come here", category: "Everyday", alternatives: ["please come here", "come over here", "come"] },
  { id: "i-dont-understand", text: "I don't understand", category: "Everyday", alternatives: ["i do not understand", "dont understand", "do not understand", "not understanding", "i didn't understand"] },
];

const $ = (id) => document.getElementById(id);
const homeScreen = $("home-screen"), speakScreen = $("speak-screen");
const goSpeakBtn = $("go-speak-btn"), goSignBtn = $("go-sign-btn");
const speakBackBtn = $("speak-back-btn");
const avatarContainer = $("avatar-container"), avatarPlaceholder = $("avatar-placeholder");
const avatarCard = $("avatar-card"), avatarCardText = $("avatar-card-text"), avatarCardSub = $("avatar-card-sub");
const stageWord = $("stage-word"), stageWordText = $("stage-word-text");
const missingBanner = $("missing-words-banner"), grammarNote = $("grammar-note");
const caption = $("video-caption"), sequenceBar = $("sequence-bar");
const replayBtn = $("replay-btn"), stopBtn = $("stop-btn"), slowBtn = $("slow-btn"), slowBtnLabel = $("slow-btn-label");
const suggestionsBox = $("suggestions-box"), suggestionsList = $("suggestions-list");
const micBtn = $("mic-btn"), micBtnLabel = $("mic-btn-label"), speechStatus = $("speech-status");
const textForm = $("text-form"), phraseInput = $("phrase-input");
const phrasePanel = $("phrase-panel");
const tabButtons = [...document.querySelectorAll(".tab-btn")];

let avatar = null;
let avatarError = "";
let activeCategory = "Greetings";
let currentPhraseId = null;
let playId = 0;            // increment to cancel an in-progress sequence
let lastTokens = null;     // for Replay
let lastRawText = "";
let slow = false;
let recognition = null;
let isListening = false;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function ensureAvatar() {
  if (avatar || avatarError) return avatar;
  try {
    avatar = createAvatar(avatarContainer, {
      width: avatarContainer.clientWidth || 640,
      height: avatarContainer.clientHeight || 480,
    });
    avatarPlaceholder.hidden = true;
  } catch (err) {
    avatarError = err?.message || String(err);
    avatarPlaceholder.hidden = false;
    $("avatar-placeholder-text").textContent =
      "Avatar could not start (WebGL or network may be unavailable). Signs will be shown as text cards instead.";
  }
  return avatar;
}

function scaledDef(def) {
  if (!slow || !def?.keyframes) return def;
  const clone = JSON.parse(JSON.stringify(def));
  clone.keyframes = clone.keyframes.map((k) => ({ ...k, ms: Math.round((k.ms || 400) * 1.8) }));
  return clone;
}

// Fingerspelling letters are poses, not full signDefs — adapt defensively to either shape.
function letterToSignDef(letter) {
  if (letter?.keyframes) return letter;
  const kf = { ms: 750 };
  if (letter?.right) kf.right = letter.right;
  if (letter?.left) kf.left = letter.left;
  if (letter?.head) kf.head = letter.head;
  return {
    label: "fingerspell",
    keyframes: [kf, { ms: 300, right: { target: null }, left: { target: null } }],
  };
}

function tokenLabel(token) {
  if (token.type === "sign" || token.type === "phraseSign") return token.gloss;
  if (token.type === "fingerspell") return `Fingerspelled: ${token.text}`;
  return `No sign: ${token.text}`;
}

function renderChips(tokens, activeIndex = -1) {
  sequenceBar.innerHTML = "";
  sequenceBar.hidden = tokens.length === 0;
  tokens.forEach((token, i) => {
    const chip = document.createElement("span");
    chip.className = "sequence-chip" + (i === activeIndex ? " is-active" : "");
    if (token.type === "missing") chip.classList.add("is-missing");
    chip.textContent = tokenLabel(token);
    sequenceBar.appendChild(chip);
  });
}

function showAvatarCard(text, sub = "") {
  avatarCardText.textContent = text;
  avatarCardSub.textContent = sub;
  avatarCardSub.hidden = !sub;
  avatarCard.hidden = false;
}
function showStageWord(word) {
  stageWordText.textContent = word;
  stageWord.hidden = false;
}
function hideStageWord() {
  stageWord.hidden = true;
}
function hideAvatarCard() {
  avatarCard.hidden = true;
}

async function playOneToken(token) {
  hideAvatarCard();
  if (token.type === "missing") {
    ensureAvatar()?.setRestPose?.();
    // No sign for this word: show just the word itself in the avatar box (one by one
    // in sequence), instead of the avatar. Small subtext keeps it honest.
    showAvatarCard(token.text, "No sign for this word yet — shown as text");
    await wait(2000);
    hideAvatarCard();
    return;
  }
  const av = ensureAvatar();
  if (!av) { // avatar unavailable: hold the text card for the sign's nominal duration
    showAvatarCard(tokenLabel(token));
    await wait(1400);
    hideAvatarCard();
    return;
  }
  if (token.type === "fingerspell") {
    for (const letter of token.letters || []) {
      // textToSign emits letter characters; the poses live in FINGERSPELLING.letters.
      const letterDef = typeof letter === "string"
        ? (FINGERSPELLING?.letters?.[letter] ?? FINGERSPELLING?.letters?.[letter.toUpperCase()] ?? FINGERSPELLING?.letters?.[letter.toLowerCase()])
        : letter;
      if (letterDef) await av.playSign(scaledDef(letterToSignDef(letterDef)));
    }
    return;
  }
  await av.playSign(scaledDef(token.def));
}

async function playTokens(tokens, rawText) {
  const myPlay = ++playId;
  lastTokens = tokens;
  lastRawText = rawText;
  ensureAvatar();
  const missing = tokens.filter((t) => t.type === "missing");
  missingBanner.hidden = missing.length === 0;
  missingBanner.textContent = missing.length
    ? `Missing signs: ${missing.map((t) => t.text).join(", ")}` : "";
  grammarNote.hidden = tokens.length <= 1;
  suggestionsBox.hidden = true;
  replayBtn.disabled = tokens.length === 0;
  stopBtn.disabled = tokens.length === 0;

  for (let i = 0; i < tokens.length; i++) {
    if (myPlay !== playId) return; // stopped / superseded
    const token = tokens[i];
    if (token.type === "missing") {
      hideStageWord(); // the big text card shows this word instead
    } else {
      showStageWord(token.gloss || token.text || tokenLabel(token));
    }
    renderChips(tokens, i);
    const review = token.def?.confidence === "needs-review" ? " (sign needs review)" : "";
    caption.textContent = `${tokenLabel(token)} (${i + 1}/${tokens.length})${review}`;
    await playOneToken(token);
  }
  if (myPlay !== playId) return;
  renderChips(tokens, -1);
  hideStageWord();
  hideAvatarCard();
  caption.textContent = rawText ? `Done: ${rawText}` : "Ready to show a sign";
  stopBtn.disabled = true;
  replayBtn.disabled = tokens.length === 0;
}

function canonicalCardText(raw) {
  const n = normaliseText(raw);
  for (const p of PHRASES) {
    if (normaliseText(p.text) === n) return p;
    if ((p.alternatives || []).some((a) => normaliseText(a) === n)) return p;
  }
  return null;
}

async function handleUserPhrase(rawInput) {
  const raw = (rawInput || "").trim();
  if (!raw) return;
  phraseInput.value = raw;
  const card = canonicalCardText(raw);
  currentPhraseId = card?.id || null;
  renderPhraseCards();
  const tokens = tokeniseToSigns(card ? card.text : raw, {
    signs: SIGNS,
    phraseSequences: PHRASE_SEQUENCES,
    fingerspelling: FINGERSPELLING,
  });
  if (!tokens?.length) {
    caption.textContent = "Phrase not available";
    showAvatarCard("Phrase not available");
    return;
  }
  // If absolutely nothing could be signed and nothing fingerspelled, offer close cards (v1 behaviour).
  if (tokens.every((t) => t.type === "missing")) {
    caption.textContent = "Phrase not available";
    const close = PHRASES.filter((p) => tokeniseToSigns(p.text, { signs: SIGNS, phraseSequences: PHRASE_SEQUENCES, fingerspelling: FINGERSPELLING }).some((t) => t.type === "sign"))
      .slice(0, 3);
    if (close.length) {
      suggestionsBox.hidden = false;
      suggestionsList.innerHTML = "";
      for (const p of close) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "suggestion-chip"; b.textContent = p.text;
        b.addEventListener("click", () => handleUserPhrase(p.text));
        suggestionsList.appendChild(b);
      }
    }
  }
  await playTokens(tokens, raw);
}

// ---------- Navigation ----------
function showScreen(target) {
  homeScreen.hidden = target !== "home";
  speakScreen.hidden = target !== "speak";
  if (target !== "speak") {
    playId++;
    avatar?.stop?.();
    hideStageWord();
    hideAvatarCard();
    if (isListening && recognition) recognition.stop();
  }
  if (target === "speak") { ensureAvatar(); speakBackBtn.focus(); }
  else if (target === "home") goSpeakBtn.focus();
}
goSpeakBtn.addEventListener("click", () => showScreen("speak"));
goSignBtn.addEventListener("click", () => { window.location.href = "sign.html"; });
speakBackBtn.addEventListener("click", () => showScreen("home"));

// ---------- Controls ----------
replayBtn.addEventListener("click", () => { if (lastTokens) playTokens(lastTokens, lastRawText); });
stopBtn.addEventListener("click", () => {
  playId++; avatar?.stop?.(); hideAvatarCard(); hideStageWord();
  caption.textContent = "Stopped"; stopBtn.disabled = true;
});
slowBtn.addEventListener("click", () => {
  slow = !slow;
  slowBtn.setAttribute("aria-pressed", String(slow));
  slowBtnLabel.textContent = slow ? "Play slowly: On (0.6x)" : "Play slowly: Off";
});

// ---------- Text form ----------
textForm.addEventListener("submit", (e) => { e.preventDefault(); handleUserPhrase(phraseInput.value); });

// ---------- Speech recognition (en-IN, same behaviour as v1) ----------
function setStatus(msg, isWarning = false) {
  speechStatus.textContent = msg;
  speechStatus.classList.toggle("is-warning", isWarning);
}
function initSpeechRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    micBtn.disabled = true;
    micBtnLabel.textContent = "Microphone not supported";
    setStatus("Speech recognition is not supported in this browser. You can type a phrase or tap a card below.", true);
    return;
  }
  recognition = new SR();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.addEventListener("start", () => {
    isListening = true; micBtn.setAttribute("aria-pressed", "true");
    micBtnLabel.textContent = "Listening... (Tap to stop)"; setStatus("Listening...");
  });
  recognition.addEventListener("result", (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    setStatus(`Heard: "${transcript}"`);
    handleUserPhrase(transcript);
  });
  recognition.addEventListener("error", (event) => {
    const msgs = {
      "not-allowed": "Microphone access is blocked. Allow microphone permission, or type a phrase or tap a card below.",
      "service-not-allowed": "Microphone access is blocked. Allow microphone permission, or type a phrase or tap a card below.",
      "no-speech": "No speech was heard. Try speaking again, or type a phrase or tap a card below.",
      "network": "Network error during speech recognition. Check your connection, or type a phrase or tap a card below.",
      "audio-capture": "No microphone was found. You can type a phrase or tap a card below.",
      "aborted": "Listening stopped. Tap the microphone, type, or tap a card below.",
    };
    setStatus(msgs[event.error] || "Could not use speech recognition right now. You can type a phrase or tap a card below.", event.error !== "aborted");
  });
  recognition.addEventListener("end", () => {
    isListening = false; micBtn.setAttribute("aria-pressed", "false");
    micBtnLabel.textContent = "Tap to Speak (en-IN)";
  });
  micBtn.addEventListener("click", async () => {
    if (isListening) { recognition.stop(); return; }
    // Check remembered mic permission first: if blocked, show the fix instead of
    // re-prompting on every tap. Granted/prompt proceeds (prompt only first time).
    try {
      const perm = await navigator.permissions?.query({ name: "microphone" });
      if (perm?.state === "denied") {
        setStatus("Microphone is blocked for this site. Click the lock/microphone icon in the address bar → Site settings → Microphone → Allow (always via http://127.0.0.1:8127/ — permission remembers per exact address), then tap the microphone again. Typing and phrase cards still work.", true);
        return;
      }
    } catch { /* permissions API unavailable — fall through to start() */ }
    try { recognition.start(); }
    catch { setStatus("Microphone could not start. You can type a phrase or tap a card below.", true); }
  });
}

// ---------- Tabs & phrase cards ----------
function renderPhraseCards() {
  phrasePanel.innerHTML = "";
  for (const phrase of PHRASES.filter((p) => p.category === activeCategory)) {
    const card = document.createElement("button");
    card.type = "button"; card.className = "phrase-card";
    if (currentPhraseId === phrase.id) { card.classList.add("is-active"); card.setAttribute("aria-current", "true"); }
    const label = document.createElement("span"); label.textContent = phrase.text;
    const arrow = document.createElement("span");
    arrow.className = "phrase-card-arrow"; arrow.setAttribute("aria-hidden", "true"); arrow.textContent = "▶";
    card.append(label, arrow);
    card.addEventListener("click", () => handleUserPhrase(phrase.text));
    phrasePanel.appendChild(card);
  }
}
function selectCategory(category, focusTab = false) {
  activeCategory = category;
  for (const tab of tabButtons) {
    const selected = tab.dataset.category === category;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) { phrasePanel.setAttribute("aria-labelledby", tab.id); if (focusTab) tab.focus(); }
  }
  renderPhraseCards();
}
tabButtons.forEach((tab, index) => {
  tab.addEventListener("click", () => selectCategory(tab.dataset.category));
  tab.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); selectCategory(tabButtons[(index + 1) % tabButtons.length].dataset.category, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); selectCategory(tabButtons[(index - 1 + tabButtons.length) % tabButtons.length].dataset.category, true); }
  });
});

initSpeechRecognition();
renderPhraseCards();
