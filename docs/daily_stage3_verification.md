# SignBridge v2 — daily-vocabulary stage-3 screenshot verification

**Scope:** screenshot-verify the 114 new daily-vocabulary signs (220 keys / 215 unique
defs in `data/signDictionary.js`) + 20 daily-sentence phrase sequences from stage 2,
against `docs/daily_vocab_research.md` specs and CISLR clip peak frames; fix wrong
renderings in code. **Files changed:** `data/signDictionary.js` only (43 entries,
incl. 1 existing-sign pair-consistency fix to `water`) + this report.
`avatar/avatar.js` needed **no** changes — every fix was expressible with existing
pose fields (palm / fingerDirection / thumbOut / fingers / targets), including the
flagged gun/thumb cases (no `gunL` handshape was needed; palm-basis + thumbOut
achieved thumb-up for play/bad/fast/night/this). No research-sourced handshape or
location was changed wholesale; where the rig could not render the filmed form
after tested variants, the sign is flagged partial below instead of invented.

## Method

- Temp server on port **8142** (python, logged/served from temp; the running 8127
  server was never touched and was still responding 200 at the end; 8142 stopped).
- CDP/headless-Chrome driver in temp (`daily_stage3/drive.mjs`, same approach as the
  previous stage-3: real `createAvatar` + `SIGNS`, 3x slowed timing, canvas captured
  at computed peak keyframe ends −80 ms). Every new sign was shot at **every distinct
  pose phase** (first arrival of each distinct consecutive pose; oscillation/gait
  signs shot at both extremes and successive steps): **262 initial stills** for the
  114, plus 18 pair/regression stills (phone, water, question, baby, sleep,
  understand, toilet, hello, good morning, how are you, you, good).
- CISLR peak frames: stage-1 extracted frames reused
  (`daily_vocab/frames/<gloss>/fNNN.png`, 8 fps, from the uid in the table);
  flagged signs compared avatar-zoom vs clip-frame side by side
  (`clips_flagged/`, `zooms_initial/`, 40 zoom crops).
- Variant experiments (custom peak-pose defs through the same rig, 107 variant
  stills in `shots_variants`, `shots_variants2` ... `shots_variants6`) chose every fix below; adopted variants
  were applied to the dictionary and re-screenshotted in a full **final** run
  (95 stills, `shots_final/`). Before/after evidence kept for every fixed sign.
- Main-app UI spot-checks through the real app (Speak -> type -> Show sign):
  8 mandated daily sentences + hello / good morning / how are you (`shots_ui/`).
- Evidence root (outside repo):
  `C:\Users\Admin\AppData\Local\Temp\opencode\daily_stage3\`
  (`shots_initial/`, `shots_final/`, `shots_variants*/`, `shots_ui/`,
  `zooms_initial/`, `clips_flagged/`, `sheet_initial_*.png`, `kf_summary.txt`,
  `validate_final.txt`, drivers `drive.mjs`/`drive_variants.mjs`/`ui_daily.mjs`).

Console: **zero JS exceptions / app console errors** in every run (harness, variants,
main-app UI). Only headless artifacts: WebGL `ReadPixels` performance warnings and
one `favicon.ico` 404 per page load from the temp server.

Known capture artifact (not a sign bug): a few last-leg stills
(stand kf4, wash kf4, tea kf3, rice kf4, car kf3) caught the return-to-rest leg
because capture latency exceeds the −80 ms offset on short final legs; the sign
structure is verified by the preceding phase stills. Church's peak entry-leg
slerp transiently crosses the face mid-leg (left hand rising from rest) and settles
into the correct peak — verified with a dedicated hold-frame reshoot
(`shots_churchcheck/church_hold.png`).

## A. Per-sign verdicts (114 new signs)

Phases = keyframe indices shot at peak (initial run; fixed signs re-shot at the
same phases in `shots_final/`). Clip = CISLR uid (300x300, 8 fps frames in
`daily_vocab/frames/<gloss>/`); peak timestamps are the research entry's phase
times (see `docs/daily_vocab_research.md` per gloss).

| Gloss | Phases shot | Verdict | Evidence / fix values | Clip uid | Stills |
|---|---|---|---|---|---|
| your | kf1 | fixed | thumb curl 0.4->0.8 wrapped (protruding thumb gone); fist thrust forward matches clip f13/f16 | 7fdPaEyfc9Y_1 | shots_initial/your_p*.png, shots_final/your_p*.png + variants |
| we | kf1+kf2 | fixed | arc start palm inward->back thumbOut 1.2 lower target: ring at ear -> fist at shoulder thumb out; arc end thumb points avatar-left at left chest (verified correct) | AzVqMQPhOWI_1 | shots_initial/we_p*.png, shots_final/we_p*.png + variants |
| he | kf1+kf3+kf5 | fixed-partial | phase2 lowered to chest thumbOut -0.8; thumb-up exit NOT achieved on this rig (14 combos tested, thumb points forward/medial) - exit reads as forward fist, phase-1 index-cheek contrast intact | Qu5KH6X5dd8_1 | shots_initial/he_p*.png, shots_final/he_p*.png + variants |
| she | kf1+kf3 | fixed-partial | phase2 as he (lowered, thumbOut -0.8); thumb-up not achieved; flat-cheek phase1 correct | BXw0xmFB8pQ_1 | shots_initial/she_p*.png, shots_final/she_p*.png + variants |
| they | kf1+kf3 | match | index horizontal to avatar-left locus, head yaw 16, sweep kf3 | 7qLPwuH3tVw | shots_initial/they_p*.png |
| his | kf1+kf3 | fixed | forward fist thumb wrapped 0.45->0.8 | gxFroPz8ydI_1 | shots_initial/his_p*.png, shots_final/his_p*.png + variants |
| her | kf1+kf2+kf3 | fixed-partial | phase2 palm left + thumbOut 1.2: thumb now rides up, index toward viewer preserved but foreshortened index not readable as a point from front (rig limit) | qBNL8tfKk_8_1 | shots_initial/her_p*.png, shots_final/her_p*.png + variants |
| their | kf1+kf3 | fixed | throat phase palm inward->back thumbOut -0.8 (ring at nose -> fist at throat); forward-left fist thumb wrapped; reach ~81% renders bent-elbow, no clamp | qtblK4nxVok_1 | shots_initial/their_p*.png, shots_final/their_p*.png + variants |
| our | kf1+kf2 | fixed | arc start as we; centre-chest press lowered thumbOut -0.8 (fist at upper chest) | 8mXwd_VuW1k_1 | shots_initial/our_p*.png, shots_final/our_p*.png + variants |
| it | kf1 | fixed | palm array [0.35,0.85,0] perpendicular to fd: index now points down-left (was orthogonalised horizontal) | 1R3n6vTHqzs_1 | shots_initial/it_p*.png, shots_final/it_p*.png + variants |
| this | kf1+kf3 | fixed | thumbOut 2.85: thumb now up beside down index (was sideways); tap kf3 | 0oWHR36xnT8_1 | shots_initial/this_p*.png, shots_final/this_p*.png + variants |
| that | kf1+kf2 | match | index forward thrust, head pitch 8; contrast with this (down) reads | AEfFAtmkt6o | shots_initial/that_p*.png |
| how | kf1+kf2+kf3+kf4 | fixed-partial | palm forward + thumbOut -0.8: ring at ear -> fist at shoulder with thumb medial segment; thumb distinctness weak at 300px but location/shape correct | gSoXECyR_-s_1 | shots_initial/how_p*.png, shots_final/how_p*.png + variants |
| which | kf1+kf3 | match | pinch at chin -> open flat present head back | H0G_jCcuCWU | shots_initial/which_p*.png |
| whose | kf1+kf3 | match | fist at chin -> index up beside chin | b03dkzGkDV4_1 | shots_initial/whose_p*.png |
| today | kf1+kf2 | match | index down at side, 2 down-taps kf1/kf2 extremes differ | 1XLi2MXWjGc_1 | shots_initial/today_p*.png |
| tomorrow | kf1+kf2+kf3+kf5 | match | 4 phases in order: fwd-up, down, back-over-shoulder (head yaw -18), pinch chest | 0DYb-qL1t0A | shots_initial/tomorrow_p*.png |
| yesterday | kf1+kf3 | match | index up at cheek, flick extremes kf1/kf3, head yaw -16 | 3fKtgE9aQso | shots_initial/yesterday_p*.png |
| day | kf1+kf3 | match | index-up + left forearm base -> claw drape over base | 11derBixy2I_1 | shots_initial/day_p*.png |
| night | kf1+kf2+kf3 | fixed | phase2 palm forward + thumbOut 1.2: thumb up beside avatar-right index (clip f15); wipe phases correct; head tilt -8 toward hand verified | 0vx6xWIEP_0_1 | shots_initial/night_p*.png, shots_final/night_p*.png + variants |
| evening | kf1+kf3+kf4 | match | open high -> descend with curl close kf3 | 32OshNWYUgE_1 | shots_initial/evening_p*.png |
| week | kf1+kf2 | match | palms-up shoulders -> claw palms-down chest | 3SRqBpgSrqI_1 | shots_initial/week_p*.png |
| month | kf1+kf3 | fixed-partial | pinch phase lowered to chin (was temple); thumb segment still hangs beside cheek - minor | 9ZFVsuD_DOA_1 | shots_initial/month_p*.png, shots_final/month_p*.png + variants |
| year | kf1 | fixed | right palm back: index now horizontal onto left index base (was index-up fallback from parallel pair) | 7usxzuFAysI_1 | shots_initial/year_p*.png, shots_final/year_p*.png + variants |
| now | kf1+kf2 | match | index down single tap; near-identical to today as filmed in both clips (pair section) | b7EQniqN7rs_1 | shots_initial/now_p*.png |
| sit | kf1+kf2 | fixed | palm back both fists: rings at shoulders -> compact fists press/sink sides | 2AGfP7x3obk_1 | shots_initial/sit_p*.png, shots_final/sit_p*.png + variants |
| stand | kf1+kf3+kf4 | match | two-fingers down onto left palm-up base, press kf3 (kf4 still caught return leg - timing artifact, structure in kf1-kf3) | 1GJkBoBf-S0_1 | shots_initial/stand_p*.png |
| drink | kf1+kf2 | fixed | mouth phase palm up at lips + head pitch -10 back (was flat hand covering face from array tilt) | 6X8mSzwuKWw_1 | shots_initial/drink_p*.png, shots_final/drink_p*.png + variants |
| walk | kf1+kf2+kf4+kf7 | match | two-down traverse right->left across body, alternating index/middle gait curls kf1/kf2/kf4/kf7 steps | ERX99VRsSPA_1 | shots_initial/walk_p*.png |
| run | kf1+kf2 | fixed | palm back: anti-phase pumping fists (was rings at ears), torso/head yaw synced | TkWzFh1m6KU_1 | shots_initial/run_p*.png, shots_final/run_p*.png + variants |
| give | kf1+kf2 | match | palm-up present forward-low reads flat at zoom; head tilt -8 toward hand verified vs clip | Codai31kUpE_1 | shots_initial/give_p*.png |
| take | kf1+kf2 | fixed | pull-in fist palm back at chest (was ring at mouth); claw reach phase1 | 4WDhqg6s8lw_1 | shots_initial/take_p*.png, shots_final/take_p*.png + variants |
| bring | kf1+kf3 | match | both flat together out-left -> clasped centre waist | JsdNgRcC4wU_1 | shots_initial/bring_p*.png |
| buy | kf1+kf3+kf5 | fixed | phase3 fists palm back at shoulders (was rings at ears); pinch->open phases correct | wyu_qsxDouM_1 | shots_initial/buy_p*.png, shots_final/buy_p*.png + variants |
| sell | kf1+kf2 | match | palm-down waist -> palms-up present at shoulders (zoom confirms flat palms-up) | qbqRDmqdD3o_1 | shots_initial/sell_p*.png |
| pay | kf1+kf3 | fixed | phase1 fist palm back; thrust palm array perpendicular: pinch cluster forward at chest (was droopy flat hand) | 1h164VbpnFo_1 | shots_initial/pay_p*.png, shots_final/pay_p*.png + variants |
| speak | kf1 | fixed-partial | target lowered out: edge-on flat hand now at chin/mouth (was covering eye); palm-inward flat is inherently thin from front - minor | Yipdqci-cG4 | shots_initial/speak_p*.png, shots_final/speak_p*.png + variants |
| talk | kf1+kf3 | match | mouth<->side-point cycles kf1/kf3, head yaw -14 on out | qXPZr651bTY_1 | shots_initial/talk_p*.png |
| listen | kf1 | match | flat spread beside ear, head forward (pair hear) | 0uvuluJqqAM | shots_initial/listen_p*.png |
| see | kf1+kf3 | fixed | eye pose palm left: fingertips back at eye (was V-up beside temple from parallel pair); out pose V up-out | UMGZsGFUVcA_1 | shots_initial/see_p*.png, shots_final/see_p*.png + variants |
| hear | kf1 | match | flat beside ear + head yaw -22 profile (distinguishes listen) | CXOPG4pJxDI_1 | shots_initial/hear_p*.png |
| know | kf1+kf3+kf4 | match | index up -> forehead taps press/hover kf3/kf4 | 6UkQusxL7SI_1 | shots_initial/know_p*.png |
| think | kf1+kf3+kf4+kf5 | match | temple press + head tilt -14 toward hand (verified vs clip), flick out kf5; contrasts know/understand | -Em79Yvwac4_1 | shots_initial/think_p*.png |
| like | kf1+kf2+kf3 | match | flat pressed on chest fingers avatar-left -> lift off | FCMh8YKvD-8_1 | shots_initial/like_p*.png |
| love | kf1+kf3 | match | both fists crossed over chest hug, squeeze kf3 | LZreqlssnWQ_1 | shots_initial/love_p*.png |
| remember | kf1+kf2+kf3 | match | flat sweep across forehead hold + smile release | 4w6FgMm-XfU_1 | shots_initial/remember_p*.png |
| forget | kf1+kf2+kf3 | match | forehead wipe -> palm-up flick out side, tilt -10 toward hand | DpoUiyIlk2k | shots_initial/forget_p*.png |
| ask | kf1+kf3 | fixed-partial | thrust palm array: pinch shape now reads forward (was droopy flat); hand projects chin-high at z0.40 from front camera - minor. Eye/forehead start vs question chin start preserved | QSg-1wqJezg_1 | shots_initial/ask_p*.png, shots_final/ask_p*.png + variants |
| open | kf1+kf3 | match | palms-in centre -> sweep apart palms forward | 3fG2P5D8Jm0_1 | shots_initial/open_p*.png |
| close | kf1+kf3 | match | wide palms-forward -> palms meet centre (reverse of open) | RJVa8OUU9pA_1 | shots_initial/close_p*.png |
| start | kf1 | match | flat spread at lower face + left base below (minor: hand rides high, covers cheek edge) | QmWhfW8wyMs | shots_initial/start_p*.png |
| stop | kf1+kf3+kf5 | match | palm-forward raise -> chop onto left palm-up base, press kf5 | FEi50jcTxxI_1 | shots_initial/stop_p*.png |
| finish | kf1+kf3 | match | crossed centre -> sweep apart wide-low palms-up | 7LIrmOTBAok_1 | shots_initial/finish_p*.png |
| wash | kf1+kf2+kf3+kf4 | match | fist small rub over left cupped palm-up, rub extremes kf2/kf3 (kf4 still caught return leg) | 6SgubmEkZQM_1 | shots_initial/wash_p*.png |
| cook | kf1+kf2 | match | claw palm-down pat/stir extremes kf1/kf2 render intended despite parallel fd (0.97) - palm-back variant tested worse, kept original | 8DJVQADbpd0_1 | shots_initial/cook_p*.png |
| call | kf1 | fixed | palm back (=phone encoding): Y thumb up at ear, pinky toward mouth (was pinky-up/thumb-to-mouth from parallel inward pair) | GiOVSFEP2UQ | shots_initial/call_p*.png, shots_final/call_p*.png + variants |
| live | kf1 | match | both index down-inward at chest thumbs up/out | ea8VG_U1OM4 | shots_initial/live_p*.png |
| play | kf1+kf2+kf3 | fixed | thumbOut 2.6 both hands: thumbs now up above fists, index down (was thumbs sideways medial) | 5jDsH5VpFBo | shots_initial/play_p*.png, shots_final/play_p*.png + variants |
| sing | kf1+kf3 | fixed | at-mouth phase lowered/out: flat hand at mouth/chin, eye clear (was covering eye); sweep-out phase correct | 4fPciu-8Bmw_1 | shots_initial/sing_p*.png, shots_final/sing_p*.png + variants |
| laugh | kf1+kf2+kf3+kf5 | match | both openSpread raised head-back flutter bobs kf1-kf3 -> settle kf5 | N0HOc0gJyRs_1 | shots_initial/laugh_p*.png |
| cry | kf1+kf3 | still-wrong (partial, unchanged) | both hands frame lower face fingers medial; index-to-cheek tear-track touch not distinct (point-shape curled-finger artefact, cf. father in stage-2 report). Raised-target variant tested worse (fingers across eyes), original kept | -oy6L89CeWU_1 | shots_initial/cry_p*.png |
| smile | kf1+kf2 | fixed | palm back: index horizontal along jaw mouth-corner -> jaw-corner trace (was index-up at nose from parallel pair) | NoKq5zdDsQk | shots_initial/smile_p*.png, shots_final/smile_p*.png + variants |
| tell | kf1+kf3 | match | single mouth->side-point cycle + long hold (pair talk) | 3kbyPG13anw_1 | shots_initial/tell_p*.png |
| bad | kf1+kf3 | fixed | gun palm back + thumbOut 0.8: thumb up/out beside avatar-left index at chest (was thumb dangling down) | 4joUJiIztMI_1 | shots_initial/bad_p*.png, shots_final/bad_p*.png + variants |
| happy | kf1+kf2 | match | claw hands centre waist -> expand wide chest sides | Jarh1WMa868_1 | shots_initial/happy_p*.png |
| sad | kf1+kf3 | fixed | fist-close lowered to centre chest (was at cheek); head droop pitch10/tilt-10 toward fist verified | P3LobzeDo9E_1 | shots_initial/sad_p*.png, shots_final/sad_p*.png + variants |
| angry | kf1+kf3 | match | forehead wipe -> sweep high palm-forward side | 1-wpwyfm1Mg_1 | shots_initial/angry_p*.png |
| tired | kf1+kf3 | fixed | phase1 palm down draped on shoulders (was vertical palms beside head); slide-down phase kept palm-back on chest | -SVSp2VtfRw_1 | shots_initial/tired_p*.png, shots_final/tired_p*.png + variants |
| hot | kf1+kf2 | match | right flick up open palm-forward mouth-o, left low base | -RTVD5tM__A_1 | shots_initial/hot_p*.png |
| cold | kf1+kf2+kf3 | fixed | palm back: compact fists at shoulders shiver extremes kf1-kf3 (was rings at ears) | 8FkwA1OENww_1 | shots_initial/cold_p*.png, shots_final/cold_p*.png + variants |
| big | kf1+kf2 | match | centre waist -> expand wide up palms-forward spread | BFYTOi2N1w8 | shots_initial/big_p*.png |
| small | kf1+kf2+kf3 | match | palms-in close together at chest fingers up (minor: fingers reach chin height as in clip) | PZONaOEO8AQ_1 | shots_initial/small_p*.png |
| new | kf1+kf3 | match | sweep up beside head -> down across chest palm-down fingers left | fCC3_lRJ2es_1 | shots_initial/new_p*.png |
| old | kf1+kf2 | fixed | flick fist palm back thumbOut 1.5 target out: thumb sticks out/back over shoulder (was pointing at head); flat palm-up phase beside head; tilt -16 toward hand verified | g8--b-O60kM | shots_initial/old_p*.png, shots_final/old_p*.png + variants |
| young | kf1+kf2+kf4 | match | palm-down chest -> rise head height -> back (height measure) | OBHeVltjXT0_1 | shots_initial/young_p*.png |
| beautiful | kf1+kf3 | match | LEFT hand dominant confirmed (left flat stroke face -> raise beside face palm-forward, smile); K-helper left handling correct, right hand rest throughout | QJDOHjM9eb8 | shots_initial/beautiful_p*.png |
| fast | kf1+kf3 | fixed | phase1 fist palm back at shoulder; gun palm back thumbOut 0.8 lowered: thumb up beside avatar-left index (as bad) | SGsTDG4Awfk_1 | shots_initial/fast_p*.png, shots_final/fast_p*.png + variants |
| slow | kf1+kf2+kf3 | match | long slow slide down cheek kf1->kf2 extremes -> pull out | BUt4lIrC0E8_1 | shots_initial/slow_p*.png |
| easy | kf1+kf2 | match | chest palm-down -> sweep up-out palm-forward relief | Q4WiRFOlOu0_1 | shots_initial/easy_p*.png |
| difficult | kf1+kf3 | fixed | claw clutch palm down draped on shoulders (was beside ears); squeeze kf3 | JW9yPJ2REK0_1 | shots_initial/difficult_p*.png, shots_final/difficult_p*.png + variants |
| right | kf1 | match | right palm-up out to signer-right + left crossed waist, head yaw -18 (directional sense as filmed) | IOp7Ml6b4sk | shots_initial/right_p*.png |
| wrong | kf1+kf2+kf4 | match | index up -> across-face avatar-left -> down-left, thumb curled (distinguishes bad/fast guns) | LUwTvq8IlG8_1 | shots_initial/wrong_p*.png |
| ready | kf1+kf2 | match | cup centre -> open wide-low palms-forward held (minor: cup phase rides at chin, fingers-up coupling) | 1dsbO78Qh5I | shots_initial/ready_p*.png |
| busy | kf1+kf2+kf3 | fixed | targets lowered 8cm: vertical palm-to-palm rub hands now at chest (were at chin/mouth), thumbs cross centre | C-rIgD-yIvg | shots_initial/busy_p*.png, shots_final/busy_p*.png + variants |
| free | kf1+kf2+kf4 | match | claw chest -> open wide -> re-close claw (minor: claw phase rides high) | EYWI_5mkrbc_1 | shots_initial/free_p*.png |
| tea | kf1+kf2+kf3 | match | left palm-up saucer + right pinch/cup above (kf3 still caught lowering leg) | XqH46D16YDI_1 | shots_initial/tea_p*.png |
| milk | kf1+kf2+kf3 | match | alternating pinch down-tugs kf1/kf2/kf3 extremes swap correctly (low-detail source, silhouette matches) | 3T5RJ1_NFrM_1 | shots_initial/milk_p*.png |
| rice | kf1+kf2+kf3+kf4 | match | right claw rub over left cup base extremes kf1-kf3 (parallel fd kept, renders intended; palm-back variant tested no better) | 8tgBgXrOn6Y_1 | shots_initial/rice_p*.png |
| bread | kf1+kf2 | match | cross-body sweep left shoulder -> centre chest (low-detail source, path firm) | LWiXmjFqjIU_1 | shots_initial/bread_p*.png |
| shirt | kf1+kf2 | match | flat tug at right collar, tug-down kf2 (minor parallel 0.23 kept, renders intended) | EYhsfoO3_ME_1 | shots_initial/shirt_p*.png |
| village | kf1+kf2+kf3 | match | both flat palms-forward raised sides + bounce kf2/kf3 | 8yWcdPX31pM_1 | shots_initial/village_p*.png |
| city | kf1+kf3 | match | claws centre-meet -> expand wide (minor: centre phase at chin) | 4oJ4RzPUxyQ_1 | shots_initial/city_p*.png |
| market | kf1+kf2 | match | palm-down centre -> sweep wide sides present | zSXKZb2Frqc_1 | shots_initial/market_p*.png |
| car | kf1+kf2+kf3 | match | right fist oscillate over left palm-up base kf1/kf2 (kf3 still caught lowering) | Rty4lN6R8LY_1 | shots_initial/car_p*.png |
| train | kf1+kf2 | match | palms-in chug apart/together kf1/kf2 (minor: together hands ride at cheeks) | 6ZaYY0vo6pk_1 | shots_initial/train_p*.png |
| road | kf1+kf3 | match | index temple -> both flat palm-down forward plane | wa6VGunvMoo | shots_initial/road_p*.png |
| place | kf1+kf3 | match | two at face + left palm-up -> two cross over base; p2 parallel (0.64) renders intended horizontal crossing, kept | xBLGhif1BWI | shots_initial/place_p*.png |
| job | kf1+kf3+kf4 | match | pinches centre chest -> right pinch raises shoulder, left fist waist | JSEGoqKaQM0 | shots_initial/job_p*.png |
| bed | kf1+kf3 | match | cheek pillow head tilt toward hand (verified) -> both flat sweep wide waist | PWuJv2FHsvA_1 | shots_initial/bed_p*.png |
| bathroom | kf1+kf3+kf5+kf7 | match | wash crown -> both index-up chest -> pinch close kf7 | 3uHfsQnqReY_1 | shots_initial/bathroom_p*.png |
| price | kf1+kf3+kf4 | fixed-partial | thumb wrapped + z0.40: compact ball hand toward viewer at chest (was loose fist thumb protruding); forward extension perspective-limited at 300px, source handshape low-detail | kfTE4DFPuN4_1 | shots_initial/price_p*.png, shots_final/price_p*.png + variants |
| birth | kf1 | match | both cup palms-up wide low cradle static (pair baby: wider/lower, no rocking) | 9yuJzZDgPRw_1 | shots_initial/birth_p*.png |
| birthday | kf1+kf3 | fixed | phase1 fists palm back wider/lower at chest sides (were heart-rings at chin); namaste lowered to chest | IUj1aN_hzQ8_1 | shots_initial/birthday_p*.png, shots_final/birthday_p*.png + variants |
| god | kf1+kf3 | fixed | namaste lowered to chin/chest (was covering nose/mouth); index-up look-up phase1 | SqjG2lMm-NU_1 | shots_initial/god_p*.png, shots_final/god_p*.png + variants |
| temple | kf1+kf3+kf5 | fixed | peak palm forward + closer wrists: fingertips meet forming peak over forehead (was vertical blades beside head) | k8gt1UnMkR4_1 | shots_initial/temple_p*.png, shots_final/temple_p*.png + variants |
| church | kf1+kf2+kf3 | fixed | peak as temple - hold frame verified identical peak (entry-leg slerp transient crosses face mid-leg only) | yHgMtQOPid4_1 | shots_initial/church_p*.png, shots_final/church_p*.png + variants |
| mosque | kf1+kf3+kf5 | fixed | peak as temple, then sweep wide palms-forward | RQ02eJz61lk_1 | shots_initial/mosque_p*.png, shots_final/mosque_p*.png + variants |
| fruits | kf1 | match | flat palm-back pressed on right cheek/jaw | Yu6K4sXguXs_1 | shots_initial/fruits_p*.png |
| vegetables | kf1+kf3 | match | two medial centre (tips meet, fist-backs bulky) -> index-up wide sides | 8WAJ_vejYOo | shots_initial/vegetables_p*.png |
| cloth | kf1+kf2+kf3 | match | sweep across chest -> both palm-up present wide waist (zoom confirms) | GM5YzHlNbtQ_1 | shots_initial/cloth_p*.png |
| cycle | kf1+kf2 | match | fists pedal anti-phase kf1/kf2 extremes | I5A2blkb1T8_1 | shots_initial/cycle_p*.png |
| good night | kf1+kf3+kf5 | fixed-partial | phase1 thumbsUp lowered thumbOut -0.8 as he/she (thumb-up rig limit); phases 2-3 flat high -> lower correct, not fRing | zxwuZPkYjrQ | shots_initial/good_night_p*.png, shots_final/good_night_p*.png + variants |
| welcome | kf1+kf2+kf3 | match | flat palm-up present forward-low fingers avatar-left | UJHjwQ7yclM | shots_initial/welcome_p*.png |
| excuse me | kf1 | match | index-up pinch silhouette at chest, thumb beside index, pursed/furrowed (thumb-contact exactness rig/source low-detail) | SMEVutE0yBw | shots_initial/excuse_me_p*.png |

Extra pair/regression signs shot (same driver): `phone` kf1/kf2 match (Y correct,
thumb up pinky to mouth — the encoding `call` was aligned to); `water` kf2 match /
kf3 **fixed** (see fixes); `question` kf1/kf3 match (chin pinch; pair with ask);
`baby` kf1 match (pair birth); `sleep` kf1 match-partial as previously recorded
(tilt direction −22 toward hands confirmed again); `understand` kf1/kf2 match
(pair know/think); `toilet` kf1/kf3 match (pair bathroom); `hello` kf2 match;
`good morning` kf3 match (fRing ring reads); `how are you` kf3/kf5 match;
`you` kf1 match as before (point toward viewer); `good` kf1 unchanged known weak
thumb silhouette (pre-existing, outside this stage's new-sign scope).

## B. Fixes applied (all in `data/signDictionary.js`; before -> after)

42 new signs + `water` (existing pair-consistency). Each entry's `note` gained a
`[Stage-3 fix: ...]` suffix. No `avatar/avatar.js` change.

1. **your** kf1-2: thumb 0.4 -> 0.8 (wrapped fist; protruding thumb gone).
2. **we** kf1: palm inward -> back, +thumbOut 1.2, target y 0.10 -> 0.02 (ring at ear -> fist at shoulder, thumb out over shoulder).
3. **our** kf1 as we; kf2-3: thumbOut -0.8, target [-0.05,0.02,0.26] -> [-0.05,-0.04,0.28].
4. **he** kf5-6 / **she** kf3-4 / **good night** kf1-2: thumbsUp target -> [-0.10,-0.04,0.36] (good night [-0.12,-0.04,0.36]), +thumbOut -0.8. Partial: thumb-up not achievable (see risks).
5. **his** kf3-4, **their** kf3-4: forward-fist thumb 0.45 -> 0.8.
6. **her** kf3-4: palm down -> left, +thumbOut 1.2 (thumb rides up; index-to-viewer preserved).
7. **their** kf1-2: palm inward -> back, thumbOut -0.8, target -> [-0.06,0.06,0.24].
8. **how** kf1-4: palm inward -> forward, +thumbOut -0.8.
9. **it** kf1-2: palm down -> array [0.35,0.85,0] (exactly perpendicular to fd [0.85,-0.35,0.2]).
10. **this** kf1-3: +thumbOut 2.85 (thumb up beside down index).
11. **year** kf1-2 (right): palm inward -> back (fd [1,0.1,0] now preserved).
12. **call** kf1-2: palm inward -> back (identical encoding to existing phone).
13. **smile** kf1-3: palm inward -> back (fd [1,0.05,0] preserved).
14. **see** eye kf1,2,5,8: palm back -> left (fd [0,0.2,-1] preserved, fingertips to eye).
15. **sit** kf1-3 both, **run** kf1-5 both, **cold** kf1-5 both, **buy** kf5-6 both, **fast** kf1-2, **pay** kf1-2: fist palm inward -> back (compact fists; removes ring hands).
16. **play** kf1-5 both: +thumbOut 2.6 (thumbs flipped up).
17. **bad** kf3-4: gun palm down -> back, +thumbOut 0.8.
18. **fast** kf3-4: gun palm down -> back, +thumbOut 0.8, target y 0.04 -> 0.0.
19. **night** kf3-4: palm down -> forward, +thumbOut 1.2 (thumb up).
20. **old** fist kf2,4,6: palm down -> back, +thumbOut 1.5, target -> [-0.24,0.24,0.22].
21. **temple** kf5-6, **church** kf3-4, **mosque** kf3-4 (peak, both hands): palm inward -> forward, targets -> [∓0.08,0.22,0.24] (fingertips meet in peak).
22. **drink** kf2-3: palm [0,0.7,-0.7]+fd -> palm up, target -> [-0.08,0.12,0.22]. **water** kf3: same proven change, target -> [-0.05,0.10,0.21], fd removed.
23. **birthday** kf1-2 both: palm inward -> back, targets -> [∓0.14,-0.02,0.30]; kf3-4 namaste targets -> [∓0.06,-0.04,0.30].
24. **god** kf3-4 both: targets y 0.06 -> 0.0, z 0.26 -> 0.28.
25. **pay** kf3-4: palm down -> array [1,0.35,-0.2] (perpendicular to fd within ~1deg), target y -0.04 -> 0.0. **ask** kf3-4: palm down -> same array, target -> [-0.06,0.02,0.40].
26. **month** kf3-4: pinch target -> [-0.13,0.0,0.28].
27. **sad** kf3-4: fist target y 0.04 -> -0.04.
28. **busy** all kf: targets y -0.04 -> -0.12 (rub x-offsets preserved per keyframe).
29. **take** kf2-3: palm inward -> back, target -> [-0.08,-0.02,0.26].
30. **price** kf1-4: target z 0.36 -> 0.40, y -> 0.0; thumb curl 0.4/0.55 -> 0.8 (pulse legs flattened, invisible at 300px).
31. **sing** kf1-2: target -> [-0.10,-0.06,0.24]. **speak** kf1-2: target -> [-0.10,-0.06,0.24].
32. **tired** kf1-2 both: palm back -> down, targets -> [∓0.16,0.04,0.28] (slide phase kf3-4 unchanged). **difficult** kf1-2 both palm back -> down targets [∓0.18,0.04,0.28]; kf3 squeeze -> [∓0.18,0.025,0.28] palm down.

Deliberately **not** fixed (screenshots prove the render already matches the spec
intent; changing palm would make it worse — tested): cook (palm-down parallel
0.97 renders claw-down pat; palm-back variant tested worse), rice (0.95 renders
rub-over-palm; palm-back variant no better), place p2 (0.64 renders intended
horizontal crossing), shirt (0.23 collar tug correct). These remain validator
warnings only (see validation below).

## C. Pair comparisons (side-by-side stills + clips)

- **today / now:** render near-identically (same index-down side locus) — faithful
  to the two clips (research Unresolved 1); tap structure differs in keyframes
  (today downs at kf2/kf4, now single press+repeat kf2). No code change warranted.
- **hear / listen:** identical flat-at-ear pose; distinguished by head yaw −22
  (hear profile) vs 0 (listen) — reads clearly side by side. Faithful to clips.
- **tell / talk:** identical trajectory; tell = 1 cycle + long hold, talk = 3
  cycles (explicit keyframes). Repetition-only distinction as filmed.
- **call / phone:** now literally the same encoding (palm back Y) — intentional
  collision of the two filmed forms, flagged for Deaf review (research Unresolved 5).
- **bad / fast / wrong:** bad = index-up -> gun (thumb up) at chest; fast = fist
  shoulder -> gun thrust (thumb up, faster leg, lower target); wrong = index arc
  up -> avatar-left -> down-left with thumb curled (point table). All three end
  shapes/paths now distinguishable in stills.
- **bathroom / toilet:** bathroom = wash crown + both index-up + pinch close;
  toilet = waist sweep -> low side hold. Clearly different.
- **birth / baby:** birth wider (±0.20), lower (y −0.16), static hold; baby
  closer (±0.17) with rocking keyframes. Distinct.
- **ask / question:** ask starts pinch at eye/forehead (y 0.18), question at chin
  (y 0.10); both thrust pinch forward (ask now pinch-cluster readable). Distinct start height preserved.
- **know / think / understand:** know = index-up then forehead taps z press/hover,
  no tilt; think = temple press sustained + tilt −14 toward hand + flick out;
  understand = temple tap then flick up above head. Three-way distinction reads.
- **ready / free / big:** ready ends wide-low open held; free opens wide then
  re-closes claw; big expands up-wide to shoulder height. Distinct end poses.
- **drink / water:** both cup-at-mouth palm-up (fixed); drink adds head pitch −10
  back + mouth open. Distinct non-manual as filmed.

Head-tilt flips by the stage-2 implementer — all verified **correct** against
clips (rig tilt− tips the head top toward the avatar's right; research specs were
written with the opposite sign): night −8 toward right-side hand (clip f15), give
−8 toward presenting hand (clip f13), think −14 toward temple hand, sad −10 +
pitch 10 droop toward fist, forget −10 toward flick-out hand, old −16 toward
raised hand (clip f18), bed toward cheek hand. No tilt values changed.

Rig-axis risks from research §15 — outcomes: her L-forward thumb (fixed-partial:
thumb up now, index foreshortening unreadable from front); how thumb-medial
(fixed-partial: fist at shoulder, thumb medial segment present but weak); we/our
arc thumb endpoints (fixed: start thumb out over shoulder, end thumb pointing
avatar-left — both verified); play thumb-up (fixed, thumbOut 2.6); old thumb-back
flick (fixed: thumb out/back, no longer pointing at head); beautiful left-hand
(check of K-helper: left hand carries the sign correctly, right stays rest —
left-dominant rendering confirmed, no mirroring bug); their forward-left fist
reach (renders bent-elbow at ~81%, no clamp/lock; target unchanged).

## D. Main-app UI spot-checks (daily sentences)

Typed in the real app (Speak view), mid-sequence screenshot + caption/chips read
from the DOM/screenshot (`shots_ui/ui_01..08`):

| Typed | Chips in order | Mid-sequence evidence | Verdict |
|---|---|---|---|
| give me water | give · me · water | caption "me (2/3)", screenshot ui_01 | correct |
| where do you live | you · live · where | caption "live (2/3)", live pose clear, ui_02 | correct (wh-final) |
| i don't know | i · not · know | caption "not (2/3)", ui_03 | correct (negation before verb) |
| how old are you | you · old · how | caption "old (2/3)", old fist raised, ui_04 | correct (wh-final) |
| sit down | sit · **No sign: down** | missing card "down — No sign for this word yet" + banner "Missing signs: down", ui_05 | correct honest missing |
| happy birthday | happy · birthday | caption "happy (1/2)" -> birthday, ui_06 | correct |
| what is this | this · what | caption "what (2/2)", ui_07 | correct (wh-final) |
| let's go | **No sign: let** · go | banner "Missing signs: let", chip "No sign: let" before go, ui_08 | correct honest missing |

Regression UI: `Hello` (wave, ui_09), `good morning` (fRing, ui_10),
`how are you` (both fRings, ui_11) — all correct, captions/chips single-token.

## E. Post-fix validation (run after all fixes)

- Syntax/import: `node` ESM import of `data/signDictionary.js` OK
  (220 keys); full playback of every fixed sign in the final screenshot run with
  zero exceptions.
- Dictionary validator (temp `validate_daily.mjs`, output in
  `validate_final.txt`): **220 keys / 215 unique defs; 0 bad rests, 0 bad enums,
  0 bad targets; repeat:1 count 0; max reach 88.1% (pre-existing `understand`),
  new-114 max 82.8% (`bread` kf1, unchanged), 0 targets over 90%.**
  Non-perpendicular palm/fingerDirection warnings (|dot|>0.20) fell
  **61 -> 32 poses**: all remaining are pre-existing signs
  (bird 4, learn 2, write 6, medicine 4) plus four deliberately-kept new-sign
  groups that screenshot-verified as rendering intended (cook 7 @0.97, rice 4
  @0.95, shirt 3 @0.23, place p2 2 @0.64).
- `node tests/textToSign.test.mjs`: **all 20 tests passed.**
- Tokeniser spot-checks (validator output): all 8 mandated sentences tokenise as
  in section D; aliases fruit->fruits, bicycle->cycle, say->tell confirmed;
  absent glosses six/whom/later/daily/look/dance confirmed absent.
- Console: zero app errors in harness + variant + UI runs (only headless
  favicon 404 + WebGL ReadPixels warnings, noted in Method).
- Temp server 8142 stopped; pre-existing 8127 server verified still responding (200) afterwards.

## F. Counts

- **Checked (screenshotted at peak phases): 114/114 new signs** (262 initial
  stills) + 12 pair/regression glosses + 11 main-app UI cases.
- **Fixed (code changed and re-screenshotted): 42 new signs + `water`**
  (43 dictionary entries). Of the 42 new fixes, 33 render clean matches;
  9 are fixed-partial (he, she, good night, her, how, speak, ask, month, price)
  — improved and structurally correct, with the residual rig limits below.
- **Match with no code change: 71 new signs** (incl. minor fingers-up-coupling
  height notes on small/ready/free/city/train/start, judged still matching spec).
- **Still-wrong: 1 unchanged partial (`cry`) + 1 strict rig limitation**
  (palm-forward `thumbsUp` thumb-up exit on he/she/good night — thumb renders
  forward/medial in all 14 tested palm/thumbOut/fingerDirection combinations;
  location and fist shape are correct, only the up-pointing thumb silhouette
  is missing). No sign was left with a wrong location, mirror side, or
  orthogonalisation-fallback direction after fixes.
- `avatar/avatar.js`: **no changes** (no handshape-level fix proved necessary;
  the suggested `gunL` fallback was not needed — palm-basis + thumbOut fixes
  achieved thumb-up for play/bad/fast/night/this/her).

## G. Remaining risks for Deaf review

1. **thumbsUp thumb-up on palm-forward (he, she, good night phase 1):** the rig's
   thumb flex-toward-palm makes the extended thumb point forward/medial from the
   front camera instead of up, in every tested palm/thumbOut/fingerDirection
   combination. The he/she exits therefore read as forward fists; he vs she is
   still distinguished by phase 1 (index-cheek vs flat-cheek), and good night by
   phases 2-3. A rig-level thumb-flex change (avatar.js, out of this stage's
   dictionary-only fixes) or a Deaf-signer-approved substitute is needed.
2. **her L-forward:** thumb up now correct, but the index pointing at the camera
   is foreshortened into unreadability from the front — check from front-left angle.
3. **how thumb-medial** and **month pinch thumb** hang/segment small at conversational
   size; **cry** index-to-cheek contact merges with curled fingers (hands frame
   the lower face) — all need a Deaf signer at conversational size.
4. **Final-leg capture artifacts** in evidence stills (stand/wash/tea/rice/car
   last phases) are screenshot-timing artifacts, not sign errors — listed so a
   reviewer does not misread them as broken signs.
5. **Kept parallel pairs** (cook 0.97, rice 0.95, place 0.64, shirt 0.23 and
   pre-existing write/medicine): renders are screenshot-correct today, but the
   authored directions are not what the rig literally solves — a future rig basis
   change could silently alter them.
6. **Variety/single-signer limits carry over unchanged** from research: today/now,
   hear/listen, tell/talk, call/phone collisions are faithful to these CISLR clips;
   `right` is directional-right only (not "correct"); price/milk/bread/excuse-me
   handshape details remain low-detail at 300x300; walk gait step count ±2.
   Sentence-level non-manual scoping across tokens (question face spanning a
   phrase) remains the known app-level limitation from the finger audit §4 —
   UI spot-checks confirm per-token playback and chip order only.
