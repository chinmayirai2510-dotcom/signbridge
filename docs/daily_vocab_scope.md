# Daily vocabulary expansion scope (main agent, 2026-12-15)

User request: many simple daily-use sentences and words are missing — add those.
Pipeline: (1) research sub-agent → specs, (2) implementer sub-agent → dictionary/rig,
(3) verifier sub-agent → screenshot-check avatar vs clips + fix. Same evidence rules as
`vocab_expansion_scope.md` (123-sign expansion): full-res zoom handshapes, 8fps movement
timelines, finger movements explicit, ≤90% reach, needs-review only, no invented signs.

Checked 2026-12-15 against dictionary (101 signs) + CISLR index (`reference/signs_v1.json`):
148 candidates → 117 present as CISLR glosses, 9 already in dictionary.

## Word candidates NOT yet in dictionary, present in CISLR (frame-check these)
- Pronouns/question (14): your, we, he, she, they, his, her, their, our, it, this, that, how, which, whose
  (whom absent from CISLR — research only if a sourced form exists, else omit)
- Time/day (10): today, tomorrow, yesterday, day, night, evening, week, month, year, now
  (later/daily absent from CISLR — check variants or omit)
- Verbs (38): sit, stand, drink, walk, run, give, take, bring, buy, sell, pay, speak, talk,
  listen, see, hear, know, think, like, love, remember, forget, ask, open, close, start,
  stop, finish, wash, cook, call, live, play, sing, laugh, cry, smile
  (look/say/dance absent — see≈look?, tell≈say? check variants or omit)
- Adjectives (21): bad, happy, sad, angry, tired, hot, cold, big, small, new, old, young,
  beautiful, fast, slow, easy, difficult, right, wrong, ready, busy, free
  (hungry/sick already in dictionary)
- Daily nouns (new): tea, milk, rice, bread, shirt, village, city, market, car, train, road,
  place, job, bed, bathroom, price, birth, birthday, god, temple, church, mosque
  (fruit/vegetable/clothes/bicycle absent — check variant glosses e.g. fruits/vegetables/cloth/cycle, else omit)

## Lexicalised phrase clips in CISLR (encode as phrase entries, not compositions)
good night, welcome, excuse me

## Daily sentences to cover via PHRASE_SEQUENCES composition (research verifies gloss order;
## wh-final etc. — tokeniser also composes word-by-word once glosses exist)
good evening, sit down, how old are you, where do you live, i don't know, i know,
thank you very much, you are welcome, help me, give me water, let's go, happy birthday,
see you later, take care, be careful, don't worry, i love you, i like you, what is this, where is

## Rules
- Research must trim: implementable = frame-checked local clip and/or strong source.
  Unresolved items listed with exact missing evidence (no invented signs).
- Finger/gesture detail mandatory per sign (audit lessons): repetitions, wiggles,
  rubs, curl progressions, head/brow/mouth per phase.
- Implementer adds dictionary entries only (existing rig handshapes preferred;
  new handshape proposals need rig values like before). UI card grouping is main-agent follow-up.
- Verifier screenshots every new sign at spec peak phases vs clips, fixes render errors.
