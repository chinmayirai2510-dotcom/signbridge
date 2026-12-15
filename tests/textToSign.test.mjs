// Runnable with plain node (no test framework):
//   node tests/textToSign.test.mjs
// Exits non-zero on the first failing assertion.
import assert from "node:assert/strict";
import { normaliseText, tokeniseToSigns } from "../textToSign.js";

// ---- tiny fake signs table ---------------------------------------------
function fakeDef(gloss) {
  return { gloss, confidence: "needs-review", keyframes: [] };
}

const signs = {
  hello: fakeDef("hello"),
  thank: fakeDef("thank"),
  you: fakeDef("you"),
  very: fakeDef("very"),
  much: fakeDef("much"),
  good: fakeDef("good"),
  morning: fakeDef("morning"),
  "good morning": fakeDef("good morning"),
  say: fakeDef("say"),
  friend: fakeDef("friend"),
  i: fakeDef("i"),
  not: fakeDef("not"),
  understand: fakeDef("understand"),
  need: fakeDef("need"),
  help: fakeDef("help"),
  wait: fakeDef("wait"),
  for: fakeDef("for"),
  bus: fakeDef("bus"),
  apple: fakeDef("apple"),
  baby: fakeDef("baby"),
  go: fakeDef("go"),
  where: fakeDef("where"),
  what: fakeDef("what"),
  it: fakeDef("it"),
  here: fakeDef("here"),
  want: fakeDef("want")
  // deliberately no "waited", "do", "no", or "xyznotaword"
};

// Phrase sequences (v1-card style, cf. INTERFACES.md example).
// "do you need help" and "i do not understand" are whole-sentence phrases;
// "thank you very much" proves whole-sentence matching because the fake
// signs table contains very/much as separate words too.
const phraseSequences = {
  "thank you very much": ["thank", "you"],
  "i do not understand": ["i", "not", "understand"],
  "do you need help": ["you", "need", "help"]
};

const FF_OFF = { available: false, letters: {} };
const FF_ALL = {
  available: true,
  letters: Object.fromEntries(
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((ch) => [ch, {}])
  )
};
const FF_MISSING_X = {
  available: true,
  letters: Object.fromEntries(
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter((ch) => ch !== "X").map((ch) => [ch, {}])
  )
};

function tok(text, opts = {}) {
  return tokeniseToSigns(text, {
    signs,
    phraseSequences,
    fingerspelling: FF_OFF,
    ...opts
  });
}

// Label for assertions: gloss for signs, text for missing/fingerspell.
const labels = (result) =>
  result.map((item) =>
    item.type === "missing" || item.type === "fingerspell" ? item.text : item.gloss
  );
const types = (result) => result.map((item) => item.type);

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`ok ${passed} - ${name}`);
  } catch (err) {
    console.error(`not ok - ${name}`);
    console.error(err);
    process.exit(1);
  }
}

// ---- normalisation ------------------------------------------------------
check("normaliseText lowercases, strips punctuation, expands contractions", () => {
  assert.equal(normaliseText("I DON'T understand!"), "i do not understand");
  assert.equal(normaliseText("What's your name?"), "what is your name");
  assert.equal(normaliseText("  Hello,   WORLD. "), "hello world");
});

check("normaliseText / tokeniseToSigns handle empty and null input", () => {
  assert.equal(normaliseText(null), "");
  assert.equal(normaliseText(undefined), "");
  assert.equal(normaliseText(""), "");
  const empty = tok(null);
  assert.ok(Array.isArray(empty));
  assert.equal(empty.length, 0);
  assert.deepEqual(empty.tokens, []);
  assert.equal(empty.normalised, "");
  assert.equal(tok("").length, 0);
  assert.equal(tok("   ").length, 0);
});

// ---- whole-sentence phrase match ----------------------------------------
check("whole-phrase: 'Thank you very much!' -> thank/you via phraseSequences", () => {
  const result = tok("Thank you very much!");
  assert.deepEqual(labels(result), ["thank", "you"]);
  assert.deepEqual(types(result), ["sign", "sign"]);
  assert.equal(result[0].def, signs.thank);
});

check("whole-phrase: \"I don't understand\" -> i/not/understand", () => {
  // Contraction expands to "i do not understand", which is a whole-sentence
  // phraseSequence (as in v1's curated card), hence no "do" sign.
  assert.deepEqual(labels(tok("I don't understand")), ["i", "not", "understand"]);
});

// ---- greedy longest-phrase ----------------------------------------------
check("greedy longest: 'good morning' beats good+morning (stand-alone)", () => {
  const result = tok("good morning");
  assert.equal(result.length, 1);
  assert.equal(result[0].type, "phraseSign");
  assert.equal(result[0].gloss, "good morning");
  assert.equal(result[0].def, signs["good morning"]);
});

check("greedy longest: 'say good morning friend' -> say / [good morning] / friend", () => {
  const result = tok("say good morning friend");
  assert.deepEqual(labels(result), ["say", "good morning", "friend"]);
  assert.deepEqual(types(result), ["sign", "phraseSign", "sign"]);
});

// ---- do / does skipping ---------------------------------------------------
check("'Do you need help?' -> you/need/help", () => {
  // Whole-sentence phraseSequence in this fake table.
  assert.deepEqual(labels(tok("Do you need help?")), ["you", "need", "help"]);
});

check("do at sentence start is skipped even without a phraseSequence", () => {
  // "do you understand" is NOT in phraseSequences, so this isolates the skip rule.
  const result = tok("Do you understand?");
  assert.deepEqual(labels(result), ["you", "understand"]);
  assert.deepEqual(types(result), ["sign", "sign"]);
});

check("do right after a question word is skipped", () => {
  assert.deepEqual(labels(tok("What do you need?")), ["what", "you", "need"]);
});

check("do mid-sentence (not after a question word) is NOT skipped", () => {
  const result = tok("I do understand");
  assert.deepEqual(labels(result), ["i", "do", "understand"]);
  assert.equal(result[1].type, "missing"); // no "do" sign in the fake table
});

// ---- -ed is never converted ----------------------------------------------
check("'I waited for the bus' -> waited is missing, NOT converted to wait", () => {
  const result = tok("I waited for the bus");
  assert.deepEqual(labels(result), ["i", "waited", "for", "bus"]); // "the" skipped
  assert.deepEqual(types(result), ["sign", "missing", "sign", "sign"]);
  assert.equal(result[1].text, "waited");
  assert.ok(!result.some((item) => item.gloss === "wait"));
});

// ---- base forms: plurals and -ing only ------------------------------------
check("plural: 'apples' -> apple", () => {
  const result = tok("apples");
  assert.deepEqual(labels(result), ["apple"]);
  assert.equal(result[0].type, "sign");
  assert.equal(result[0].def, signs.apple);
});

check("plural: 'babies' -> baby (-ies plural)", () => {
  assert.deepEqual(labels(tok("babies")), ["baby"]);
});

check("-ing: 'going' -> go", () => {
  const result = tok("going");
  assert.deepEqual(labels(result), ["go"]);
  assert.equal(result[0].def, signs.go);
});

check("'Where are you going?' -> where/you/go (are skipped, going -> go)", () => {
  assert.deepEqual(labels(tok("Where are you going?")), ["where", "you", "go"]);
});

// ---- unknown words: missing, never substituted ----------------------------
check("unknown word 'xyznotaword' -> missing when fingerspelling unavailable", () => {
  const result = tok("xyznotaword");
  assert.equal(result.length, 1);
  assert.deepEqual(result[0], { type: "missing", text: "xyznotaword" });
});

check("unknown word is fingerspelled only when available and all letters exist", () => {
  const spelled = tok("xyz", { fingerspelling: FF_ALL });
  assert.equal(spelled[0].type, "fingerspell");
  assert.equal(spelled[0].text, "xyz");
  assert.deepEqual(spelled[0].letters, ["X", "Y", "Z"]);

  const longSpelled = tok("xyznotaword", { fingerspelling: FF_ALL });
  assert.equal(longSpelled[0].type, "fingerspell");
  assert.deepEqual(longSpelled[0].letters, "XYZNOTAWORD".split(""));

  // Available, but letter X is absent -> missing, never a substitute sign.
  const incomplete = tok("xyz", { fingerspelling: FF_MISSING_X });
  assert.deepEqual(incomplete[0], { type: "missing", text: "xyz" });
});

// ---- skipping a/an/the/is/am/are; never not/no -----------------------------
check("skips a/an/the/is (and am/are)", () => {
  assert.deepEqual(labels(tok("the apple is good")), ["apple", "good"]);
  assert.deepEqual(labels(tok("a bus")), ["bus"]);
  assert.deepEqual(labels(tok("an apple")), ["apple"]);
  assert.deepEqual(labels(tok("it is good")), ["it", "good"]);
  assert.deepEqual(labels(tok("you are here")), ["you", "here"]);
  assert.deepEqual(labels(tok("I am here")), ["i", "here"]);
});

check("never skips not/no", () => {
  assert.deepEqual(labels(tok("not good")), ["not", "good"]);
  const result = tok("no help"); // no "no" sign in fake table -> missing, not skipped
  assert.deepEqual(labels(result), ["no", "help"]);
  assert.equal(result[0].type, "missing");
});

// ---- captions tokens --------------------------------------------------------
check("result is an Array carrying normalised tokens for captions", () => {
  const result = tok("I don't understand.");
  assert.ok(Array.isArray(result));
  assert.deepEqual(result.tokens, ["i", "do", "not", "understand"]);
  assert.deepEqual(result.normalisedTokens, ["i", "do", "not", "understand"]);
  assert.equal(result.normalised, "i do not understand");
  assert.deepEqual(labels(result.signs), ["i", "not", "understand"]);
  const { tokens, signs: seq } = result;
  assert.deepEqual(tokens, ["i", "do", "not", "understand"]);
  assert.deepEqual(labels(seq), ["i", "not", "understand"]);
});

console.log(`\nAll ${passed} tests passed.`);
