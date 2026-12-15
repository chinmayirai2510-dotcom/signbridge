# Accuracy policy — what "100% accurate" can and cannot mean here

## The honest position
Nobody can honestly promise 100% linguistic accuracy for *all* of Indian Sign Language from a
hand-built dictionary: ISL varies by region/signer (e.g. Chennai vs Coimbatore vs Delhi variants),
dictionaries disagree, and true validation requires Deaf native signers reviewing each sign.
This project will NOT claim otherwise.

## What v2 guarantees instead (operational accuracy)
1. **Deterministic rendering** — the avatar plays exactly the keyframes in `data/signDictionary.js`,
   nothing more, nothing less. Same input → same animation, every time.
2. **No wrong signs, ever** — the text engine never substitutes a similar word/sign. Unknown words
   either fingerspell (only if real ISL fingerspelling poses are implemented and sourced) or show a
   `No sign: <word>` card in place. This rule carried over from v1.
3. **Sourced definitions** — every sign entry carries `source` + `confidence`
   (`verified` = checked against a published ISL source; `needs-review` = best available description,
   explicitly flagged in the UI/data). No invented signs labelled as verified.
4. **Coverage honesty** — the UI labels sign-by-sign output ("Sign-by-sign, not full ISL grammar"),
   fingerspelled words ("Fingerspelled: …"), and missing signs. The caption never presents a fallback
   as if it were the sign.
5. **Measurable dictionary quality** — `DICTIONARY_META` reports counts of verified vs needs-review
   signs; `docs/isl_sign_research.md` records where sources disagreed or were absent.

## Path toward stronger accuracy (future, with people)
- Review every `needs-review` sign with Deaf ISL signers; promote to `verified` only after review.
- Add regional-variant support (variant parameter per sign) if signers request it.
- Record signer-reviewed reference descriptions for the core everyday vocabulary first
  (the 15 phrase cards + the 10 target words from the dataset research), then expand.
- Fingerspelling must be confirmed against ISLRTC/published charts before `available: true`.
