// SignBridge v2 — text engine.
// Pure functions, no DOM, no imports.
//
// API (see docs/INTERFACES.md):
//   normaliseText(text) -> string
//   tokeniseToSigns(text, { signs, phraseSequences, fingerspelling })
//     -> Array< {type:"sign", gloss, def}
//               | {type:"phraseSign", gloss, def}
//               | {type:"fingerspell", text, letters:[...]}
//               | {type:"missing", text} >
//
// Matching rules (carried over from v1 app.js, adapted):
//   1. whole-sentence phrase match (phraseSequences, then a multi-word signs key)
//   2. greedy longest-phrase match at each position (phraseSequences / signs keys)
//   3. single words
//   4. base forms: -ing and plurals ONLY, and only if the base exists in signs.
//      -ed / -ied words are NEVER converted to a base form.
//   Skip ONLY a/an/the/is/am/are. Skip do/does only at the start of the
//   sentence or right after a question word. Never skip not/no.
//   An unknown word is NEVER replaced by a similar word: it is fingerspelled
//   only when fingerspelling is available and every letter exists, otherwise
//   it is emitted as {type:"missing"}.
//
// Return value: the Array above (per INTERFACES.md). The same Array also
// carries the normalised tokens for captions as non-enumerable properties,
// so plain-array behaviour (length, indexing, iteration, deep-equality
// against a plain array) is unchanged:
//   result.tokens            -> normalised tokens, e.g. ["i","do","not",...]
//   result.normalisedTokens  -> alias of tokens (also .normalizedTokens)
//   result.normalised        -> normalised string (also .normalized)
//   result.signs / .sequence -> plain copy of the Array itself, so callers
//                               may destructure { signs, tokens } if preferred.
// null / empty input yields [] with tokens [] and normalised "".

// Verbatim from v1 (app.js CONTRACTIONS).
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

// Skip ONLY these 6 words (v1 SKIP_WORDS). Never skip "not" or "no".
const SKIP_WORDS = new Set(["a", "an", "the", "is", "am", "are"]);

// v1 QUESTION_WORDS; includes what/where/when/why/who/how.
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

export function normaliseText(text) {
  if (text === null || text === undefined) return "";
  const str = typeof text === "string" ? text : String(text);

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
    if (Object.prototype.hasOwnProperty.call(CONTRACTIONS, cleanTok)) {
      expanded.push(...CONTRACTIONS[cleanTok].split(" "));
    } else {
      const stripped = cleanTok.replace(/'/g, "");
      if (stripped) expanded.push(stripped);
    }
  }
  return expanded.join(" ");
}

// US-spelling alias (v1 used normalizeText).
export const normalizeText = normaliseText;

function glossFor(def, key) {
  if (def && typeof def === "object" && typeof def.gloss === "string" && def.gloss) {
    return def.gloss;
  }
  return key;
}

// v1 findBaseFormEntry, adapted: -ing and plurals only, only if the base
// exists in signs. Never -ed / -ied. Returns the base key or null.
function findBaseForm(word, signsMap) {
  const candidates = [];

  if (word.endsWith("ing") && word.length > 4) {
    const stem = word.slice(0, -3);
    candidates.push(stem);
    candidates.push(stem + "e");
    if (
      stem.length >= 2 &&
      stem[stem.length - 1] === stem[stem.length - 2]
    ) {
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
    if (signsMap.has(candidate)) return candidate;
  }
  return null;
}

function hasFingerLetter(letters, upperChar) {
  if (!letters) return false;
  const lowerChar = upperChar.toLowerCase();
  if (Array.isArray(letters)) {
    return letters.includes(upperChar) || letters.includes(lowerChar);
  }
  if (letters instanceof Map) {
    return letters.has(upperChar) || letters.has(lowerChar);
  }
  if (typeof letters === "object") {
    return (
      Object.prototype.hasOwnProperty.call(letters, upperChar) ||
      Object.prototype.hasOwnProperty.call(letters, lowerChar)
    );
  }
  return false;
}

function fingerspellOrMissing(word, fingerspelling) {
  const letters =
    fingerspelling && typeof fingerspelling === "object"
      ? fingerspelling.letters
      : null;

  if (fingerspelling && fingerspelling.available && letters) {
    const upperLetters = word.toUpperCase().split("");
    if (
      upperLetters.length > 0 &&
      upperLetters.every((ch) => hasFingerLetter(letters, ch))
    ) {
      return { type: "fingerspell", text: word, letters: upperLetters };
    }
  }
  return { type: "missing", text: word };
}

function attachMeta(sequence, normalised, tokens) {
  const plainCopy = [...sequence];
  Object.defineProperties(sequence, {
    tokens: { value: tokens, enumerable: false },
    normalisedTokens: { value: tokens, enumerable: false },
    normalizedTokens: { value: tokens, enumerable: false },
    normalised: { value: normalised, enumerable: false },
    normalized: { value: normalised, enumerable: false },
    signs: { value: plainCopy, enumerable: false },
    sequence: { value: plainCopy, enumerable: false }
  });
  return sequence;
}

export function tokeniseToSigns(text, options = {}) {
  const opts = options && typeof options === "object" ? options : {};
  const signsInput =
    opts.signs && typeof opts.signs === "object" ? opts.signs : {};
  const phraseSequencesInput =
    opts.phraseSequences && typeof opts.phraseSequences === "object"
      ? opts.phraseSequences
      : {};
  const fingerspelling =
    opts.fingerspelling && typeof opts.fingerspelling === "object"
      ? opts.fingerspelling
      : null;

  const normalised = normaliseText(text);
  const tokens = normalised ? normalised.split(" ") : [];
  const sequence = [];

  if (tokens.length === 0) {
    return attachMeta(sequence, normalised, tokens);
  }

  // Normalised lookup for signs (defs may omit `gloss`; keys are normalised
  // defensively so case/punctuation in a key cannot break matching).
  const signsMap = new Map();
  let maxSignNGram = 1;
  for (const [key, def] of Object.entries(signsInput)) {
    const nk = normaliseText(key);
    if (!nk || signsMap.has(nk)) continue;
    signsMap.set(nk, def);
    const words = nk.split(" ").length;
    if (words > maxSignNGram) maxSignNGram = words;
  }

  // Normalised lookup for phrase sequences: key -> array of normalised glosses.
  const phraseSeqMap = new Map();
  let maxPhraseNGram = 1;
  for (const [key, value] of Object.entries(phraseSequencesInput)) {
    const nk = normaliseText(key);
    if (!nk || phraseSeqMap.has(nk)) continue;
    let rawGlosses = null;
    if (Array.isArray(value)) rawGlosses = value;
    else if (typeof value === "string") rawGlosses = [value];
    else continue;
    const glosses = rawGlosses
      .map((g) => (typeof g === "string" ? normaliseText(g) : ""))
      .filter(Boolean);
    if (glosses.length === 0) continue;
    phraseSeqMap.set(nk, glosses);
    const words = nk.split(" ").length;
    if (words > maxPhraseNGram) maxPhraseNGram = words;
  }

  const maxNGram = Math.max(maxSignNGram, maxPhraseNGram);

  function emitSingleContentWord(word) {
    if (signsMap.has(word)) {
      const def = signsMap.get(word);
      sequence.push({ type: "sign", gloss: glossFor(def, word), def });
      return;
    }
    const base = findBaseForm(word, signsMap);
    if (base) {
      const def = signsMap.get(base);
      sequence.push({ type: "sign", gloss: glossFor(def, base), def });
      return;
    }
    sequence.push(fingerspellOrMissing(word, fingerspelling));
  }

  function emitPhraseSign(key) {
    const def = signsMap.get(key);
    sequence.push({ type: "phraseSign", gloss: glossFor(def, key), def });
  }

  function expandPhraseSequence(glosses) {
    for (const gloss of glosses) {
      if (signsMap.has(gloss)) {
        if (gloss.includes(" ")) {
          emitPhraseSign(gloss);
        } else {
          const def = signsMap.get(gloss);
          sequence.push({ type: "sign", gloss: glossFor(def, gloss), def });
        }
      } else if (gloss.includes(" ")) {
        for (const subWord of gloss.split(" ").filter(Boolean)) {
          emitSingleContentWord(subWord);
        }
      } else {
        emitSingleContentWord(gloss);
      }
    }
  }

  // 1. Whole-sentence phrase match.
  if (phraseSeqMap.has(normalised)) {
    expandPhraseSequence(phraseSeqMap.get(normalised));
    return attachMeta(sequence, normalised, tokens);
  }
  if (tokens.length > 1 && signsMap.has(normalised)) {
    emitPhraseSign(normalised);
    return attachMeta(sequence, normalised, tokens);
  }

  // 2-4. Greedy longest-phrase, then single word (skips, exact, base form,
  // fingerspell/missing).
  let idx = 0;
  while (idx < tokens.length) {
    let matchedPhrase = false;
    const maxLen = Math.min(maxNGram, tokens.length - idx);

    for (let len = maxLen; len >= 2; len--) {
      const candidate = tokens.slice(idx, idx + len).join(" ");
      if (phraseSeqMap.has(candidate)) {
        expandPhraseSequence(phraseSeqMap.get(candidate));
        idx += len;
        matchedPhrase = true;
        break;
      }
      if (signsMap.has(candidate)) {
        emitPhraseSign(candidate);
        idx += len;
        matchedPhrase = true;
        break;
      }
    }
    if (matchedPhrase) continue;

    const word = tokens[idx];

    const isSkippedFiller = SKIP_WORDS.has(word);
    const isSkippedDo =
      (word === "do" || word === "does") &&
      (idx === 0 || QUESTION_WORDS.has(tokens[idx - 1]));

    if (isSkippedFiller || isSkippedDo) {
      idx += 1;
      continue;
    }

    emitSingleContentWord(word);
    idx += 1;
  }

  return attachMeta(sequence, normalised, tokens);
}

// US-spelling alias.
export const tokenizeToSigns = tokeniseToSigns;
