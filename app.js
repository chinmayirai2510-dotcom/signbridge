(() => {
  "use strict";

  // Single source of truth for curated quick phrase cards
  const PHRASES = [
    // Greetings
    {
      id: "hello",
      text: "Hello",
      category: "Greetings",
      alternatives: ["hi", "hey", "namaste", "hello there"],
      video: "videos/hello.mp4"
    },
    {
      id: "thank-you",
      text: "Thank you",
      category: "Greetings",
      alternatives: ["thanks", "thank you very much", "thanks a lot", "thankyou"],
      video: "videos/thank-you.mp4",
      signGlosses: ["thank you"]
    },
    {
      id: "sorry",
      text: "Sorry",
      category: "Greetings",
      alternatives: ["i am sorry", "im sorry", "excuse me", "apologies", "pardon me"],
      video: "videos/sorry.mp4",
      signGlosses: ["sorry"]
    },
    {
      id: "how-are-you",
      text: "How are you?",
      category: "Greetings",
      alternatives: ["how are you doing", "how do you do", "how r u"],
      video: "videos/how-are-you.mp4"
    },
    {
      id: "what-is-your-name",
      text: "What is your name?",
      category: "Greetings",
      alternatives: ["whats your name", "what's your name", "your name", "tell me your name"],
      video: "videos/what-is-your-name.mp4",
      signGlosses: ["what is your name"]
    },

    // Needs
    {
      id: "do-you-need-help",
      text: "Do you need help?",
      category: "Needs",
      alternatives: ["need help", "can i help you", "may i help you", "do you want help", "need any help"],
      video: "videos/do-you-need-help.mp4",
      signGlosses: ["you", "need", "help"]
    },
    {
      id: "do-you-want-water",
      text: "Do you want water?",
      category: "Needs",
      alternatives: ["want water", "would you like water", "do you need water", "water please", "want some water"],
      video: "videos/do-you-want-water.mp4",
      signGlosses: ["you", "want", "water"]
    },
    {
      id: "are-you-hungry",
      text: "Are you hungry?",
      category: "Needs",
      alternatives: ["you hungry", "do you want food", "want to eat", "are u hungry"],
      video: "videos/are-you-hungry.mp4",
      signGlosses: ["you", "hungry"]
    },
    {
      id: "please-wait",
      text: "Please wait",
      category: "Needs",
      alternatives: ["wait", "wait please", "one moment", "just a moment", "hold on", "wait a minute"],
      video: "videos/please-wait.mp4",
      signGlosses: ["please", "wait"]
    },
    {
      id: "please-repeat",
      text: "Please repeat",
      category: "Needs",
      alternatives: ["repeat", "repeat please", "say that again", "can you repeat", "please say again"],
      video: "videos/please-repeat.mp4",
      signGlosses: ["please", "repeat"]
    },

    // Everyday
    {
      id: "where-are-you-going",
      text: "Where are you going?",
      category: "Everyday",
      alternatives: ["where r u going", "where are u going", "where you going"],
      video: "videos/where-are-you-going.mp4",
      signGlosses: ["where", "you", "go"]
    },
    {
      id: "how-much-is-it",
      text: "How much is it?",
      category: "Everyday",
      alternatives: ["how much", "what is the price", "whats the price", "what's the price", "how much does it cost", "how much for this"],
      video: "videos/how-much-is-it.mp4",
      signGlosses: ["how much"]
    },
    {
      id: "what-time-is-it",
      text: "What time is it?",
      category: "Everyday",
      alternatives: ["whats the time", "what's the time", "what is the time", "tell me the time", "time please"],
      video: "videos/what-time-is-it.mp4",
      signGlosses: ["what time"]
    },
    {
      id: "come-here",
      text: "Come here",
      category: "Everyday",
      alternatives: ["please come here", "come over here", "come"],
      video: "videos/come-here.mp4",
      signGlosses: ["come", "here"]
    },
    {
      id: "i-dont-understand",
      text: "I don't understand",
      category: "Everyday",
      alternatives: ["i do not understand", "dont understand", "do not understand", "not understanding", "i didn't understand"],
      video: "videos/i-dont-understand.mp4",
      signGlosses: ["i", "not", "understand"]
    }
  ];

  // Skip ONLY these 6 words; skip "do/does" only when starting a question or after a question word.
  // Never skip "not" or "no".
  const SKIP_WORDS = new Set(["a", "an", "the", "is", "am", "are"]);
  const QUESTION_WORDS = new Set([
    "what",
    "where",
    "when",
    "who",
    "whom",
    "whose",
    "which",
    "why",
    "how"
  ]);

  const CONTRACTIONS = {
    "don't": "do not",
    "dont": "do not",
    "doesn't": "does not",
    "doesnt": "does not",
    "didn't": "did not",
    "didnt": "did not",
    "can't": "can not",
    "cant": "can not",
    "cannot": "can not",
    "won't": "will not",
    "wont": "will not",
    "isn't": "is not",
    "isnt": "is not",
    "aren't": "are not",
    "arent": "are not",
    "wasn't": "was not",
    "wasnt": "was not",
    "weren't": "were not",
    "werent": "were not",
    "i'm": "i am",
    "im": "i am",
    "you're": "you are",
    "youre": "you are",
    "we're": "we are",
    "they're": "they are",
    "he's": "he is",
    "she's": "she is",
    "it's": "it is",
    "what's": "what is",
    "whats": "what is",
    "where's": "where is",
    "wheres": "where is",
    "who's": "who is",
    "when's": "when is",
    "why's": "why is",
    "how's": "how is",
    "i've": "i have",
    "you've": "you have",
    "we've": "we have",
    "they've": "they have",
    "i'll": "i will",
    "you'll": "you will",
    "we'll": "we will",
    "they'll": "they will",
    "he'll": "he will",
    "she'll": "she will",
    "i'd": "i would",
    "you'd": "you would",
    "he'd": "he would",
    "she'd": "she would",
    "we'd": "we would",
    "they'd": "they would"
  };

  // DOM Elements
  const homeScreen = document.getElementById("home-screen");
  const signScreen = document.getElementById("sign-screen");
  const speakScreen = document.getElementById("speak-screen");

  const goSpeakBtn = document.getElementById("go-speak-btn");
  const goSignBtn = document.getElementById("go-sign-btn");
  const signBackBtn = document.getElementById("sign-back-btn");
  const signBackCta = document.getElementById("sign-back-cta");
  const speakBackBtn = document.getElementById("speak-back-btn");

  const missingWordsBanner = document.getElementById("missing-words-banner");
  const signVideo = document.getElementById("sign-video");
  const videoPlaceholder = document.getElementById("video-placeholder");
  const videoPlaceholderText = document.getElementById("video-placeholder-text");
  const grammarNote = document.getElementById("grammar-note");
  const videoCaption = document.getElementById("video-caption");
  const sequenceBar = document.getElementById("sequence-bar");
  const replayBtn = document.getElementById("replay-btn");
  const slowBtn = document.getElementById("slow-btn");
  const slowBtnLabel = document.getElementById("slow-btn-label");

  const suggestionsBox = document.getElementById("suggestions-box");
  const suggestionsList = document.getElementById("suggestions-list");

  const micBtn = document.getElementById("mic-btn");
  const micBtnLabel = document.getElementById("mic-btn-label");
  const speechStatus = document.getElementById("speech-status");

  const textForm = document.getElementById("text-form");
  const phraseInput = document.getElementById("phrase-input");

  const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
  const phrasePanel = document.getElementById("phrase-panel");

  // App State
  let activeCategory = "Greetings";
  let currentPhraseId = null;
  let playbackQueue = [];
  let playbackIndex = -1;
  let isSequenceMode = false;
  let isSlowMode = false;
  let isListening = false;
  let recognition = null;
  let missingCardTimer = null;

  let signsIndex = null;
  let maxSignNGram = 6;
  let signsLoadPromise = null;

  // ---------- TEXT NORMALIZATION & CONTRACTION EXPANSION ----------
  function normalizeText(str) {
    const rawTokens = str
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/[^a-z0-9'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean);

    const expanded = [];
    for (const tok of rawTokens) {
      const cleanTok = tok.replace(/^'+|'+$/g, "");
      if (!cleanTok) continue;
      if (CONTRACTIONS[cleanTok]) {
        expanded.push(...CONTRACTIONS[cleanTok].split(" "));
      } else {
        expanded.push(cleanTok.replace(/'/g, ""));
      }
    }
    return expanded.join(" ");
  }

  async function ensureSignsLoaded() {
    if (signsIndex !== null) return signsIndex;
    if (!signsLoadPromise) {
      signsLoadPromise = fetch("signs.json")
        .then((res) => (res.ok ? res.json() : {}))
        .then((data) => {
          signsIndex = data && typeof data === "object" ? data : {};
          let maxLen = 1;
          for (const key of Object.keys(signsIndex)) {
            const count = key.split(" ").length;
            if (count > maxLen) maxLen = count;
          }
          maxSignNGram = Math.min(maxLen, 10);
          return signsIndex;
        })
        .catch(() => {
          signsIndex = {};
          return signsIndex;
        });
    }
    return signsLoadPromise;
  }

  function findCuratedPhraseMatch(rawInput) {
    const normalized = normalizeText(rawInput);
    if (!normalized) return null;

    for (const phrase of PHRASES) {
      if (normalizeText(phrase.text) === normalized) {
        return phrase;
      }
      for (const alt of phrase.alternatives) {
        if (normalizeText(alt) === normalized) {
          return phrase;
        }
      }
    }
    return null;
  }

  function findBaseFormEntry(word, signs) {
    // Only -ing and plurals, and only if the base exists in signs.json.
    // Never convert -ed or -ied words.
    const candidates = [];

    if (word.endsWith("ing") && word.length > 4) {
      const stem = word.slice(0, -3);
      candidates.push(stem);
      candidates.push(stem + "e");
      if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
        candidates.push(stem.slice(0, -1));
      }
    }

    if (word.endsWith("ies") && word.length > 4) {
      candidates.push(word.slice(0, -3) + "y");
    }
    if (word.endsWith("es") && word.length > 3) {
      candidates.push(word.slice(0, -2));
    }
    if (word.endsWith("s") && !word.endsWith("ss") && word.length > 2) {
      candidates.push(word.slice(0, -1));
    }

    for (const candidate of candidates) {
      if (signs[candidate]) {
        return signs[candidate];
      }
    }
    return null;
  }

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[m][n];
  }

  function scoreSimilarity(queryNorm, candidateNorm) {
    if (!queryNorm || !candidateNorm) return 0;

    const qWords = new Set(queryNorm.split(" "));
    const cWords = new Set(candidateNorm.split(" "));
    let overlap = 0;
    for (const w of qWords) {
      if (cWords.has(w)) overlap++;
    }
    const unionSize = new Set([...qWords, ...cWords]).size;
    const jaccard = unionSize > 0 ? overlap / unionSize : 0;

    const maxLen = Math.max(queryNorm.length, candidateNorm.length);
    const editSim = maxLen > 0 ? 1 - levenshtein(queryNorm, candidateNorm) / maxLen : 0;

    const containsBonus =
      candidateNorm.includes(queryNorm) || queryNorm.includes(candidateNorm) ? 0.2 : 0;

    return jaccard * 0.6 + editSim * 0.4 + containsBonus;
  }

  function getCloseSuggestions(rawInput, limit = 3) {
    const queryNorm = normalizeText(rawInput);
    if (!queryNorm) return [];

    const scored = PHRASES.map((phrase) => {
      const candidates = [phrase.text, ...phrase.alternatives];
      let best = 0;
      for (const c of candidates) {
        best = Math.max(best, scoreSimilarity(queryNorm, normalizeText(c)));
      }
      return { phrase, score: best };
    });

    return scored
      .filter((item) => item.score >= 0.25)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((item) => item.phrase);
  }

  // ---------- NAVIGATION ----------
  function clearMissingTimer() {
    if (missingCardTimer !== null) {
      clearTimeout(missingCardTimer);
      missingCardTimer = null;
    }
  }

  function showScreen(target) {
    homeScreen.hidden = target !== "home";
    signScreen.hidden = target !== "sign";
    speakScreen.hidden = target !== "speak";

    if (target !== "speak") {
      clearMissingTimer();
      if (isListening && recognition) {
        recognition.stop();
      }
    }

    if (target === "home") {
      goSpeakBtn.focus();
    } else if (target === "sign") {
      signBackBtn.focus();
    } else if (target === "speak") {
      ensureSignsLoaded();
      speakBackBtn.focus();
    }
  }

  goSpeakBtn.addEventListener("click", () => showScreen("speak"));
  goSignBtn.addEventListener("click", () => {
    window.location.href = "sign.html";
  });
  signBackBtn.addEventListener("click", () => showScreen("home"));
  signBackCta.addEventListener("click", () => showScreen("home"));
  speakBackBtn.addEventListener("click", () => showScreen("home"));

  // ---------- VIDEO PLAYER (LAZY LOADING + 2s MISSING CARDS) ----------
  function resetVideoElement() {
    signVideo.pause();
    signVideo.removeAttribute("src");
    signVideo.load();
    signVideo.hidden = true;
  }

  function showPlaceholder(message, isNoSignCard = false) {
    resetVideoElement();
    videoPlaceholderText.textContent = message;
    videoPlaceholderText.classList.toggle("is-no-sign-card", isNoSignCard);
    videoPlaceholder.hidden = false;
  }

  function clearSequenceUI() {
    grammarNote.hidden = true;
    sequenceBar.hidden = true;
    sequenceBar.innerHTML = "";
    missingWordsBanner.hidden = true;
    missingWordsBanner.textContent = "";
  }

  function renderSequenceBar() {
    sequenceBar.innerHTML = "";
    if (!isSequenceMode || playbackQueue.length === 0) {
      sequenceBar.hidden = true;
      return;
    }

    playbackQueue.forEach((item, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "sequence-chip";
      if (idx === playbackIndex) {
        chip.classList.add("is-playing");
        chip.setAttribute("aria-current", "true");
      }
      chip.textContent = item.type === "missing" ? `No sign: ${item.label}` : item.label;
      chip.addEventListener("click", () => {
        playQueueItem(idx);
      });
      sequenceBar.appendChild(chip);
    });
    sequenceBar.hidden = false;
  }

  function playQueueItem(index) {
    if (index < 0 || index >= playbackQueue.length) return;
    clearMissingTimer();

    playbackIndex = index;
    const item = playbackQueue[index];

    renderSequenceBar();

    if (item.type === "missing") {
      const text = `No sign: ${item.label}`;
      videoCaption.textContent = isSequenceMode
        ? `${text} (${index + 1}/${playbackQueue.length})`
        : text;
      showPlaceholder(text, true);

      missingCardTimer = setTimeout(() => {
        missingCardTimer = null;
        if (isSequenceMode && playbackIndex === index && playbackIndex + 1 < playbackQueue.length) {
          playQueueItem(playbackIndex + 1);
        }
      }, 2000);
      return;
    }

    videoCaption.textContent = isSequenceMode
      ? `${item.label} (${index + 1}/${playbackQueue.length})`
      : item.label;

    videoPlaceholderText.classList.remove("is-no-sign-card");
    videoPlaceholder.hidden = true;
    signVideo.hidden = false;
    // Load video only when it is needed
    signVideo.src = item.video;
    signVideo.playbackRate = isSlowMode ? 0.6 : 1.0;
    signVideo.load();

    const playPromise = signVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  function startPlayback(items, { sequence = false, phraseId = null, missingWords = [] } = {}) {
    clearMissingTimer();
    currentPhraseId = phraseId;
    playbackQueue = items;
    playbackIndex = 0;
    isSequenceMode = sequence;

    suggestionsBox.hidden = true;
    suggestionsList.innerHTML = "";
    grammarNote.hidden = !sequence;
    replayBtn.disabled = items.length === 0;

    if (missingWords.length > 0) {
      missingWordsBanner.textContent = `Missing signs: ${missingWords.join(", ")}`;
      missingWordsBanner.hidden = false;
    } else {
      missingWordsBanner.hidden = true;
      missingWordsBanner.textContent = "";
    }

    renderPhraseCards();
    playQueueItem(0);
  }

  signVideo.addEventListener("ended", () => {
    if (isSequenceMode && playbackIndex + 1 < playbackQueue.length) {
      playQueueItem(playbackIndex + 1);
    }
  });

  signVideo.addEventListener("error", () => {
    const active = playbackQueue[playbackIndex];
    if (!active || active.type === "missing") return;
    showPlaceholder(`Video not added yet (${active.video})`);
  });

  signVideo.addEventListener("loadeddata", () => {
    signVideo.playbackRate = isSlowMode ? 0.6 : 1.0;
    signVideo.dataset.videoWidth = String(signVideo.videoWidth);
    signVideo.dataset.videoHeight = String(signVideo.videoHeight);
    signVideo.dataset.readyState = String(signVideo.readyState);
  });

  signVideo.addEventListener("playing", () => {
    signVideo.dataset.videoWidth = String(signVideo.videoWidth);
    signVideo.dataset.videoHeight = String(signVideo.videoHeight);
    signVideo.dataset.readyState = String(signVideo.readyState);
  });

  replayBtn.addEventListener("click", () => {
    if (playbackQueue.length === 0) return;
    if (isSequenceMode || signVideo.hidden) {
      playQueueItem(0);
      return;
    }
    signVideo.currentTime = 0;
    signVideo.playbackRate = isSlowMode ? 0.6 : 1.0;
    const playPromise = signVideo.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  });

  slowBtn.addEventListener("click", () => {
    isSlowMode = !isSlowMode;
    slowBtn.setAttribute("aria-pressed", String(isSlowMode));
    slowBtnLabel.textContent = isSlowMode ? "Play slowly: On (0.6x)" : "Play slowly: Off";
    signVideo.playbackRate = isSlowMode ? 0.6 : 1.0;
  });

  // ---------- INPUT HANDLING ----------
  function showUnavailable(captionText, placeholderText, rawInput) {
    clearMissingTimer();
    currentPhraseId = null;
    playbackQueue = [];
    playbackIndex = -1;
    isSequenceMode = false;
    replayBtn.disabled = true;

    clearSequenceUI();
    videoCaption.textContent = captionText;
    showPlaceholder(placeholderText);
    renderPhraseCards();

    const suggestions = getCloseSuggestions(rawInput);
    suggestionsList.innerHTML = "";
    if (suggestions.length > 0) {
      for (const item of suggestions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "suggestion-chip";
        btn.textContent = item.text;
        btn.addEventListener("click", () => {
          phraseInput.value = item.text;
          playCuratedPhrase(item);
        });
        suggestionsList.appendChild(btn);
      }
      suggestionsBox.hidden = false;
    } else {
      suggestionsBox.hidden = true;
    }
  }

  async function localVideoExists(url) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function playCuratedPhrase(phrase) {
    if (await localVideoExists(phrase.video)) {
      startPlayback([{ type: "sign", label: phrase.text, video: phrase.video }], {
        sequence: false,
        phraseId: phrase.id
      });
      return;
    }

    const signs = await ensureSignsLoaded();

    if (Array.isArray(phrase.signGlosses) && phrase.signGlosses.length > 0) {
      const items = [];
      const missingWords = [];

      for (const gloss of phrase.signGlosses) {
        const entry = signs[normalizeText(gloss)];
        if (entry) {
          items.push({ type: "sign", label: entry.gloss, video: entry.video });
        } else {
          missingWords.push(gloss);
          items.push({ type: "missing", label: gloss });
        }
      }

      if (items.length === 1 && items[0].type === "sign") {
        startPlayback([{ type: "sign", label: phrase.text, video: items[0].video }], {
          sequence: false,
          phraseId: phrase.id
        });
        return;
      }

      startPlayback(items, {
        sequence: true,
        phraseId: phrase.id,
        missingWords
      });
      return;
    }

    startPlayback([{ type: "sign", label: phrase.text, video: phrase.video }], {
      sequence: false,
      phraseId: phrase.id
    });
  }

  async function handleUserPhrase(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      setStatus("Please speak or type a phrase first.", true);
      return;
    }

    // 1. Match curated whole phrases first (cards, typing, speech all share this)
    const curatedMatch = findCuratedPhraseMatch(trimmed);
    if (curatedMatch) {
      await playCuratedPhrase(curatedMatch);
      return;
    }

    const signs = await ensureSignsLoaded();
    const normalized = normalizeText(trimmed);

    if (!normalized) {
      showUnavailable(
        "Phrase not available",
        `Phrase not available for "${trimmed}". Choose a close suggestion or a card below.`,
        trimmed
      );
      return;
    }

    // 2. Try the whole sentence in signs.json
    if (signs[normalized]) {
      const entry = signs[normalized];
      startPlayback([{ type: "sign", label: entry.gloss, video: entry.video }], {
        sequence: false,
        phraseId: null
      });
      return;
    }

    // 3. Greedy longest-phrase match, then single words & base forms (-ing, plurals)
    const tokens = normalized.split(" ");
    const queue = [];
    const missingWords = [];
    let idx = 0;

    while (idx < tokens.length) {
      let matchedPhrase = false;
      const maxLen = Math.min(maxSignNGram, tokens.length - idx);

      for (let len = maxLen; len >= 2; len--) {
        const candidatePhrase = tokens.slice(idx, idx + len).join(" ");
        if (signs[candidatePhrase]) {
          const entry = signs[candidatePhrase];
          queue.push({ type: "sign", label: entry.gloss, video: entry.video });
          idx += len;
          matchedPhrase = true;
          break;
        }
      }

      if (matchedPhrase) continue;

      const word = tokens[idx];

      // Skip only: a, an, the, is, am, are; and do/does only at start or after a question word.
      // Never skip not or no.
      const isSkippedFiller = SKIP_WORDS.has(word);
      const isSkippedDo =
        (word === "do" || word === "does") &&
        (idx === 0 || QUESTION_WORDS.has(tokens[idx - 1]));

      if (isSkippedFiller || isSkippedDo) {
        idx += 1;
        continue;
      }

      const exactEntry = signs[word];
      if (exactEntry) {
        queue.push({ type: "sign", label: exactEntry.gloss, video: exactEntry.video });
      } else {
        const baseEntry = findBaseFormEntry(word, signs);
        if (baseEntry) {
          queue.push({ type: "sign", label: baseEntry.gloss, video: baseEntry.video });
        } else {
          if (!missingWords.includes(word)) {
            missingWords.push(word);
          }
          queue.push({ type: "missing", label: word });
        }
      }

      idx += 1;
    }

    if (queue.length === 0) {
      showUnavailable(
        "Phrase not available",
        `Phrase not available for "${trimmed}". Choose a close suggestion or a card below.`,
        trimmed
      );
      return;
    }

    // Single exact sign without missing words doesn't need sequence mode
    if (queue.length === 1 && queue[0].type === "sign") {
      startPlayback(queue, {
        sequence: false,
        phraseId: null
      });
      return;
    }

    startPlayback(queue, {
      sequence: true,
      phraseId: null,
      missingWords
    });
  }

  textForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleUserPhrase(phraseInput.value);
  });

  // ---------- SPEECH RECOGNITION (en-IN) ----------
  function setStatus(message, isWarning = false) {
    speechStatus.textContent = message;
    speechStatus.classList.toggle("is-warning", isWarning);
  }

  function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      micBtn.disabled = true;
      micBtnLabel.textContent = "Microphone not supported";
      setStatus(
        "Speech recognition is not supported in this browser. You can type a phrase or tap a card below.",
        true
      );
      return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.addEventListener("start", () => {
      isListening = true;
      micBtn.setAttribute("aria-pressed", "true");
      micBtnLabel.textContent = "Listening... (Tap to stop)";
      setStatus("Listening...");
    });

    recognition.addEventListener("result", (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setStatus(`Heard: "${transcript}"`);
      phraseInput.value = transcript;
      handleUserPhrase(transcript);
    });

    recognition.addEventListener("error", (event) => {
      if (event.error === "aborted") {
        setStatus("Listening stopped. Tap the microphone, type, or tap a card below.");
      } else if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setStatus(
          "Microphone access is blocked. Allow microphone permission in your browser, or type a phrase or tap a card below.",
          true
        );
      } else if (event.error === "no-speech") {
        setStatus(
          "No speech was heard. Try speaking again, or type a phrase or tap a card below.",
          true
        );
      } else if (event.error === "network") {
        setStatus(
          "Network error during speech recognition. Check your connection, or type a phrase or tap a card below.",
          true
        );
      } else if (event.error === "audio-capture") {
        setStatus(
          "No microphone was found. You can type a phrase or tap a card below.",
          true
        );
      } else {
        setStatus(
          "Could not use speech recognition right now. You can type a phrase or tap a card below.",
          true
        );
      }
    });

    recognition.addEventListener("end", () => {
      isListening = false;
      micBtn.setAttribute("aria-pressed", "false");
      micBtnLabel.textContent = "Tap to Speak (en-IN)";
    });

    micBtn.addEventListener("click", () => {
      if (isListening) {
        recognition.stop();
        return;
      }
      try {
        recognition.start();
      } catch {
        setStatus(
          "Microphone could not start. You can type a phrase or tap a card below.",
          true
        );
      }
    });
  }

  // ---------- TABS & PHRASE CARDS ----------
  function selectCategory(category, focusTab = false) {
    activeCategory = category;

    for (const tab of tabButtons) {
      const isSelected = tab.dataset.category === category;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      if (isSelected) {
        phrasePanel.setAttribute("aria-labelledby", tab.id);
        if (focusTab) tab.focus();
      }
    }

    renderPhraseCards();
  }

  function renderPhraseCards() {
    phrasePanel.innerHTML = "";
    const filtered = PHRASES.filter((p) => p.category === activeCategory);

    for (const phrase of filtered) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "phrase-card";
      if (currentPhraseId && currentPhraseId === phrase.id) {
        card.classList.add("is-active");
        card.setAttribute("aria-current", "true");
      }

      const label = document.createElement("span");
      label.textContent = phrase.text;

      const arrow = document.createElement("span");
      arrow.className = "phrase-card-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "▶";

      card.append(label, arrow);
      card.addEventListener("click", () => {
        phraseInput.value = phrase.text;
        playCuratedPhrase(phrase);
      });

      phrasePanel.appendChild(card);
    }
  }

  tabButtons.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      selectCategory(tab.dataset.category);
    });

    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const next = tabButtons[(index + 1) % tabButtons.length];
        selectCategory(next.dataset.category, true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        const prev = tabButtons[(index - 1 + tabButtons.length) % tabButtons.length];
        selectCategory(prev.dataset.category, true);
      }
    });
  });

  // Initialize
  initSpeechRecognition();
  renderPhraseCards();
})();
