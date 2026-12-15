# Vocabulary expansion scope (main agent, 2026-12-15)

Existing 40 signs in `data/signDictionary.js` (do not duplicate):
hello, thank you, sorry, how are you, what is your name, how much, what time,
good morning, good afternoon, you, i, me, here, need, want, help, water, food,
eat, hungry, please, wait, repeat, again, go, come, where, what, who, when, why,
not, no, yes, understand, home, time, good, alright, fine.

## Candidate new signs (research trims to what is sourced / frame-checkable)

### Numbers (11) — systematic set, research the ISL number formation first
zero, one, two, three, four, five, six, seven, eight, nine, ten

### Animals (14)
dog, cat, cow, goat, hen, duck, bird, fish, elephant, lion, tiger, monkey, snake, horse

### School (12)
school, book, pencil, teacher, student, learn, write, read, exam, friend, question, answer

### Home — new (11) (`home` already exists)
mother, father, sister, brother, family, baby, kitchen, room, door, sleep, house

### Societal needs (12) — includes two quarantined revisits
doctor (quarantined research-X before — revisit via clip), toilet (quarantined placeholder —
revisit via clip), hospital, medicine, police, money, shop, bus, sick, pain, work, phone

Total candidates: 60. Research may drop/replace items with justification; implementer
adds only research-approved specs. Priority order for implementation: numbers, then
societal needs, school, home, animals (user's listing order: numbers, animals, school,
home, societal — research covers all; implementation order may follow research confidence).

## Evidence rules (learned from earlier corrections)
- Handshape must be confirmed from FULL-RESOLUTION zoomed frames (the fRing lesson:
  low-res thumbnails misread ring as open-spread). 8 fps timeline for movement.
- Local evidence first: `reference/signs_v1.json` (CISLR gloss->clip index) +
  `D:\signbridge_project\CISLR_dataset\cislr_h264\CISLR_v1.5-a_videos\<uid>.mp4` clips,
  and `D:\signbridge_project\training_data\` folders. Frame-check a candidate when its
  clip exists locally; record timestamps of movement phases.
- Web/dataset sources second: ISLRTC, SpreadTheSign-IN, INCLUDE/FDMSE lists
  (`D:\signbridge_project\dataset_research\`), ISH lessons, papers — each with URL.
- Finger movements must be specified explicitly per sign: repetitions, wiggles,
  rubs, taps, curl progressions, gait alternation, holds — or "static handshape".
- All new signs start/return to rest, reach ≤90% (rig total 0.54 m, shoulders ±0.19),
  existing rig handshapes preferred; propose a new handshape only with a rig spec.
- Confidence stays `needs-review` (single-signer clip evidence ≠ verified).
- Never invent: if neither clip nor source confirms a form, it stays out (or is listed
  as unresolved with the exact clip/source a human must check).
