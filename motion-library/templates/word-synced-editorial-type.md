---
name: Word-Synced Editorial Typography
type: text
best_for: VO-driven explainers, no-face Shorts, product/tech arguments, listicles, any script where comprehension matters more than footage
aspect: both (designed for 9:16)
tools: remotion (core) + Timing Map word timestamps
source: references/ref-001
status: proven
code: ./word-synced-editorial-type.tsx (component) · ./word-sync-markup.ts (logic + selfCheck)
motion_language: editorial
spring: SPRING_EDITORIAL (easing currently EASE_EDITORIAL — same bezier the proof used)
---

## Use it

```tsx
import { WordSyncedType, evenTimings } from "<path>/motion-library/templates/word-synced-editorial-type";

<WordSyncedType
  words={evenTimings("plain **key** *em* ==block phrase==", 200, 340)} // or Timing Map words
  tokens={{ fontFamily, ink, muted, ground, blockBg, blockInk }}
  fontSize={72}
/>
```

`words` takes `{text, startMs}[]` straight from the Timing Map; `evenTimings()` is for drafts before
a real VO exists. Run the logic check with `node word-sync-markup.check.ts`.

Proven 2026-07-27 in `remotion-projects/motion-lab` (`WordSyncDemo`, 1080×1920): all four emphasis
modes render, block phrases wrap across lines with per-line fills, and the contrast clamp lifted a
`#8A8A8A` muted token to `#666666` (3.09:1 → 5.14:1) against a `#F4F2EE` ground.

## What it is
Sentences typeset as one composed block that **accretes word by word in time with the voiceover**,
where each word carries its own weight/size/style from the script itself. Connective words stay
small and light; the load-bearing noun lands large, bold, or inside an inverted block.

## Why it works
Word-sync removes the gap between hearing and reading — the viewer can neither read ahead nor fall
behind, so the sentence lands once instead of twice. Because emphasis is set *within* the sentence,
hierarchy exists at word level: the eye is pulled to exactly the term the narrator stresses, so the
line teaches itself. It also survives muted autoplay, which is how most of a Short's audience
watches, without needing separate captions.

## How it works
Text is a flex-wrapped row of `<span>`s in one container — never absolutely positioned per word, so
the block reflows and never overlaps. Each word has an appear frame taken from the Timing Map, and
renders through the same three-property entrance:

```tsx
// word i, appearing at its VO timestamp
const at = msToFrames(word.startMs);
<span style={{
  opacity:   interpolate(frame, [at, at + 4], [0, 1], {extrapolateLeft:"clamp", extrapolateRight:"clamp"}),
  translate: `0px ${interpolate(frame, [at, at + 7], [14, 0], {extrapolateLeft:"clamp", extrapolateRight:"clamp", easing: EASE_OUT})}px`,
  filter:    `blur(${interpolate(frame, [at, at + 5], [4, 0], {extrapolateLeft:"clamp", extrapolateRight:"clamp"})}px)`,
}}>{word.text}</span>
```

Emphasis comes from markup in the script, not hand-styling: `plain`, `*em*` (italic, same size),
`**key**` (1.6× size, bold), `==block==` (inverted: text in base colour on an accent/ink block,
6px radius, 0.15em padding). A parser maps each token to a style object at build time.

Timing: word entrance 4–7 frames (0.13–0.23s); a sentence clears 8–14 frames after its last word,
or holds if the next sentence replaces it in place.

## Parameters
`words[]` (text + startMs from the Timing Map) · `emphasisScale` (1.6) · `enterFrames` (7) ·
`blurIn` (4px, 0 to disable) · `stagger` mode: `word` | `phrase` · palette tokens `ink`,
`muted`, `blockBg`, `blockInk` · `maxLines` before the block clears · `align` · safe-area insets.

## When to use it
Any narration-led piece with no B-roll to carry it, especially 9:16. Strongest on argument or
explanation, where the key noun matters.
**Not** for emotional/documentary pieces (the constant motion undercuts stillness), not over busy
footage (needs a calm ground), and not for text the viewer must re-read — it's for linear listening.

## Workflow integration
Sits at composition build, downstream of the Timing Map (needs word-level timestamps — this
template is unusable without them) and the style bible (supplies fonts and the ink/muted/accent
tokens). Renders either as a full frame over a solid ground or as an alpha overlay above footage.

## Improvements over the original

- **Trailing value ramp** (`valueRamp`, default on, `settleFrames` 26). A word enters at the muted
  token and darkens to ink as it settles, so the newest few words form a light-to-dark gradient.
  Taken from ref-001 `frames/zoom_connector/c_008.jpg`, where "every coding / agent / has" runs
  near-black to light grey. Uniform-opacity accretion reads mechanical; this is what makes typed
  narration feel spoken. Runs that set their own colour (`*em*`, `==block==`) opt out automatically.

1. **Eased entrance instead of hard appearance** — 14px rise + 4px blur dissolve over ~6 frames
   reads as motion design rather than a teleprompter.
2. **Emphasis as script markup, not hand-set words** — the reference appears hand-styled per word,
   which doesn't scale; here any script is typeset automatically and consistently.
3. **Safe-area constrained** — the reference lets text sit in the Shorts caption/handle strip;
   this reserves 150px top / 170px bottom / 60px sides at 1080×1920.
4. **Contrast floor enforced** — muted words never drop below 4.5:1 against the ground, fixing the
   thin-grey-on-white readability risk on small bright screens.
5. **Reflow-safe by construction** — flex wrap with reserved block height, so a long word or a
   translated script can never collide with the next element.

## Combines with
`floating-ui-card` (text block above, card below — the reference's core pairing) and
`tonal-section-flip` (palette tokens swap at chapter boundaries; the type system is unchanged).
Conflicts with any other continuously-animating text treatment in the same video — pick one.
