# ref-001 — InsiderForce, "most powerful free coding agent" (Short)

Source: https://youtube.com/shorts/enFgYQvI1dM · 78.6s · 1080x1920 · 30fps · 230k views

## Evidence quality (read this before trusting any claim below)

**Re-run 2026-07-28 against the real 1080x1920 master.** Everything below is now *directly
observed* from extracted frames unless explicitly marked inferred.

Evidence: 13 cut frames, 39 uniform 2s samples, 2 contact sheets, and two 15fps dense windows
(`frames/zoom_connector/` 15.0–23.0s, `frames/zoom_numbers/` 29.0–38.0s) sampled at 5 frames/s,
which is what makes the easing claims measurable.

> **Supersedes the 2026-07-26 pass**, which concluded the video was DRM-protected and analysed
> 81 storyboard thumbnails at 101x180. That conclusion was wrong — the full stream downloads
> fine. The earlier pass could not see easing, per-frame timing, or transition mechanics, and
> three templates were extracted from it on that basis. See "Corrections" at the bottom.

## Measured

| Metric | Value |
|---|---|
| Duration | 78.6s |
| Resolution / fps | 1080x1920 · 30fps |
| Hard changes (scene>0.1) | **13** → `cuts.txt` |
| Strong changes (scdet>8) | 6 → `scdet.txt` |
| Average gap | **6.05s** |
| Changes per minute | **9.9** |

The low number is not a slow video — it is a video with almost no *cuts*. Content changes
continuously via word accretion, which does not trip scene detection at any threshold (0.05
through 0.3 all return the same set). The 13 events are section/tonal changes, not shot changes.
Anything that quotes a cuts-per-minute figure for this piece without that caveat is misleading.

Sampled base colours: `#E5E8E6` (0–35s) · `#EFF2EE` (numbers section) · `#31312E` (dark terminal
section ~55s) · `#DEE0DE` (close). Light editorial base with one dark inversion, confirmed.

## What it is

A 78.6-second VO-driven explainer Short arguing that a free open-source coding agent beats paid
ones. No talking head, no footage — motion typography, product screenshots, and one diagram.

## Production language (directly observed)

**Word accretion, ~0.2–0.4s per word.** Text builds word by word in sync with the VO. The
newly-arrived word enters in **muted grey and resolves to black** as the next one lands — so the
live word is always the lightest thing on screen. Weight and style vary *within* a sentence
(light for connective tissue, bold italic for the load-bearing noun: "Middle **Layer**",
"**Harness**", "GETS GOOD"). Key phrases get an inverted black block behind them.

**Orthogonal connector diagram, ~1.0–1.6s to draw.** A right-angle line with a small circular
terminus at each end brackets the hero image (human hand meeting robot hand) and points to a
label list. It draws on progressively, and *re-routes* mid-section to bracket a different part of
the image rather than being replaced. This is the piece's one genuinely diagrammatic device and
it is used exactly once.

**Staggered label list, ~0.8–1.2s per item.** "Your Prompts / Your Tools / Your Memory / Your
Sessions", each with a small icon chip, each entering muted and settling to black — the same
two-tone resolve as the words. An abstract claim ("there is a layer between you and the AI")
becomes spatial.

**Number reveals are animated count-ups with ease-out deceleration.** Measured from the 15fps
window: the first counts `6 → 10 → 14 → 18 → 20` and holds; the second `23 → 34 → 48 → 61 → 63`
and holds. Both run ~1.0s. The step size shrinks toward the end (+14, +13, +2) — it is decelerating,
not linear. Numbers get their own frame, isolated from prose.

**Underline draw, ~0.8s.** Left-to-right rule under "scratch in rust".

**Masked wipe between sections**, not a hard cut — a large soft panel sweeps the frame and clears.
This is what most of the 13 "cuts" actually are.

**Persistent drifting background element.** A large soft grey ribbon/swoosh sits behind the numbers
section and drifts slowly across it. Plus a faint graph-paper grid texture.

**Accent marks scale in over ~0.6s** from near-zero: a salmon starburst beside "efficient than",
a blue dot beside "faster than". Sparse — two accents in the whole section.

**Floating cards.** Screenshots (pricing pages, GitHub, editor, terminal) float with soft drop
shadows and a slight perspective tilt, often stacked two or three deep. Depth from shadow +
rotation only.

**Close.** 3D ebook mockup + comment-keyword CTA + brand mark. A persistent low-opacity
`insiderforce.io` watermark sits bottom-centre throughout.

## Why it works

1. **Word-sync collapses the gap between hearing and reading** — the viewer never reads ahead or
   falls behind, so comprehension is effortless with sound off or on.
2. **The two-tone resolve is a reading cursor.** Because the newest word is the lightest, the eye
   always knows where it is without any pointer, highlight, or motion.
3. **Intra-sentence emphasis is hierarchy at the word level** — the sentence teaches itself.
4. **Decelerating count-ups sell magnitude.** A number that races then settles reads as a
   measurement arriving; the same number typed instantly reads as a claim.
5. **Light editorial styling buys credibility** in a niche where everything else is dark neon.
6. **Masked wipes give free structure** — chapter boundaries are felt without a cut, which also
   keeps the piece feeling continuous rather than assembled.
7. **Constant micro-resolution** — a word landing, a list item appearing, a number ticking — holds
   attention across a duration where most Shorts lose it.

## Ceiling (where we improve)

- **Word entrances are opacity-only.** No y-offset, no blur, no spring — the two-tone resolve does
  all the work. Adding a small eased rise costs nothing and reads markedly more expensive.
- **No camera movement whatsoever.** Confirmed across the full 8s connector window: the hero image
  never scales or drifts. A continuous sub-perceptual push would add momentum for free.
- **The connector device is used once**, on one image, and then abandoned. It generalises to any
  "part of a whole" explanation and deserves to be the spine of a piece, not a single beat.
- **Text sits low in frame** in several samples, inside the zone where the Shorts caption/handle
  strip overlaps. No safe-area constraint is being applied.
- **Light theme with thin grey secondary text** risks failing contrast on small or bright screens.
- **Emphasis looks hand-set per word** — fine once, unmaintainable at scale. Systematise as inline
  markup so any script typesets automatically.
- **The count-up has no unit-aware formatting** — "20 times" is two separate text runs, so the
  number and its unit can wrap apart.

## Corrections to the 2026-07-26 storyboard pass

- "Reveals appear to be hard appearances (inferred)" — **confirmed correct**, they are opacity-only.
- "Pacing: hard cuts every ~3–6s" — **revised**: measured 6.05s average, and they are wipes, not cuts.
- Number treatment was described as static "dedicated numeric styling" — **wrong**: they are
  animated decelerating count-ups. This is the single biggest thing the storyboards could not show.
- No camera movement was noted either way — **now confirmed absent**, which matters because
  `SystemLab/brand/motion_style.md` §4 prescribes a continuous slow push and cites this channel as
  its evidence base. That prescription is not supported by this reference.

## Templates extracted

From the 2026-07-26 pass (grounded only in storyboards — re-verify against this pass before use):
- `templates/word-synced-editorial-type.md` — the signature typographic system
- `templates/floating-ui-card.md` — screenshot-as-object compositing
- `templates/tonal-section-flip.md` — chapter structure via light/dark inversion


---

## Addendum 2026-07-28 — frame-level review (supersedes the storyboard-era reading)

Earlier passes worked from 101x180 storyboard thumbnails and concluded this piece was
typography-led. With real frames that reading is wrong in one decisive way.

**Asset density is the finding.** Essentially no frame is bare type on a ground. Every scene
composes real visual assets:

- Product screenshots used as evidence (Cursor pricing, Claude Max pricing, a GitHub repo view)
- Floating browser and laptop mockups on soft-shadowed cards, tilted a few degrees into 3D
- Photoreal 3D renders (a robotic hand meeting a human hand; a 3D ebook and an open book spread)
- App icons as rounded squares strung on a horizontal connector rail with terminal dots
- Right-angle connector lines with circle termini, plus dotted curved pointer arrows
- A faint graph-paper field and soft grey swoosh shapes behind the number sequences
- Progressive glyph-led bullet reveals ("No Setup", "No Configuration")

Type occupies the **lower third** and captions the image. The image carries the argument.

**Implication for us:** the premium read is roughly **70% art direction and asset density,
30% motion technique**. SL-0002 v2 was text plus a three-node wireframe on black — which is
why it reads clean but plain. More easing would not have fixed it. See `../CREATIVE-DIRECTION.md`.

**Word accretion carries a value ramp.** Evidence: `frames/zoom_connector/c_008.jpg`, the line
"every coding agent has" — `every coding` sits near-black, `agent` mid-grey, `has` light grey.
The newest word enters at the lightest value and darkens as it settles, leaving a gradient across
the trailing few words. Words arriving at uniform full opacity read mechanical by comparison.
Implemented 2026-07-28 as `valueRamp` in `templates/word-synced-editorial-type.tsx`.

**Measured pacing** (from `stats.txt`): 78.6s, 1080x1920, 30fps, 13 hard changes, 9.9 changes/min,
avg gap 6.05s. Note that word-by-word accretion does not trip scene detection, so these are
section/tonal changes rather than conventional cuts — consistent with masked sweeps rather than
hard cuts.
