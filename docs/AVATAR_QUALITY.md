# Avatar quality acceptance checklist (main agent verifies in browser)

The rebuild is judged by screenshots, not by code claims. All must pass:

## Framing
- [ ] Default view is waist-up: face + both hands large; legs do not dominate the frame.
- [ ] Raised-hand sign (hello wave, target y≈+0.35) fully in frame — fingertips not clipped.
- [ ] Low signs (lap/waist height, y≈-0.3) still in frame.
- [ ] Front-left / front-right camera angles still frame the signer sensibly.

## Hands (the accuracy-critical part)
- [ ] `flat`: fingers together, palm plane clearly readable, thumb placement natural.
- [ ] `point`: exactly one extended index, others folded.
- [ ] `pinch`: thumb tip visibly meets index tip.
- [ ] `fist` / `thumbsUp` / `two` / `cup` / `oShape`: each recognisable in a still screenshot.
- [ ] No gaps at knuckles/wrist; elbow bend never inverts or clips through the torso.

## Face & body
- [ ] Eyes/brows/mouth readable at stage size; brow raised vs furrowed visibly different.
- [ ] Mouth shapes neutral/open/smile/pursed/o visibly different.
- [ ] Hair looks like hair (not a bowl/cap slab); skin/cloth materials have soft shading, no flat plastic glare.
- [ ] Shadow grounds the figure on the floor — no silhouette shadow on the backdrop wall.

## Compatibility (existing dictionary must just work)
- [ ] `avatar/demo.html`: wave/chest-tap/point sequence + all handshape buttons play, zero console errors.
- [ ] Main app: Hello card signs; typed “Do you need help?” plays you→need→help;
      “I waited for the bus” still shows `No sign:` cards in position.
- [ ] Rest pose between signs; Stop returns to rest immediately.

## Accuracy audit follow-through
- `docs/avatar_accuracy_audit.md` (audit agent): apply its blocking/major fixes to
  `data/signDictionary.js` targets/palms, then re-screenshot affected signs.
