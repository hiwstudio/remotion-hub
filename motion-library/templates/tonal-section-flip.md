---
name: Tonal Section Flip
type: editing-pattern
best_for: long-form Shorts (45s+), multi-chapter explainers, any script with distinct argument stages
aspect: both
tools: remotion (core) — palette tokens only
source: references/ref-001
status: untested
---

## What it is
Chapter structure expressed by inverting the frame's tonality — a light editorial ground flips to a
dark ground (and back) at each section boundary — instead of using a transition effect. Everything
else in the frame keeps its system; only the palette tokens swap.

## Why it works
Viewers track structure by contrast change more reliably than by any wipe or slide: the flip is felt
peripherally, so a new chapter registers before the first word is read. It costs nothing to render,
never dates the way effect-driven transitions do, and it doubles as pacing relief — a long Short
that stays one tone flattens perceptually, while alternation resets attention. Crucially it also
gives the piece a *reason* for each section to look different, which is what stops a long video
feeling like one undifferentiated scroll.

## How it works
The composition holds two palette sets and interpolates between them at boundaries taken from the
Timing Map's section marks:

```tsx
const t = interpolate(frame, [flipAt, flipAt + 8], [0, 1], {extrapolateLeft:"clamp", extrapolateRight:"clamp", easing: EASE_OUT});
const ground = interpolateColors(t, [0, 1], [light.ground, dark.ground]);
const ink    = interpolateColors(t, [0, 1], [light.ink,    dark.ink]);
```

An 8-frame (0.27s) crossfade of ground + ink reads as a deliberate turn; an instant swap reads as a
glitch, and anything past ~15 frames reads as a dissolve and loses the "chapter" feel. Content
entering the new section starts 4–6 frames *after* the flip completes, so the flip is its own beat.

Alternate on meaning, not on a timer: flip when the argument changes stage (problem → mechanism →
proof → offer), typically every 15–25s.

## Parameters
`sections[]` (start frame + tone) · `flipFrames` (8) · `light` / `dark` token sets from the style
bible (`ground`, `ink`, `muted`, `accent`, `shadowStrength`) · `contentDelay` (5) ·
`accentPolicy`: keep accent constant across tones (recommended — it becomes the through-line) or
swap it.

## When to use it
Scripts with genuine stages, running long enough that a single tone would flatten (45s+ vertical,
2min+ horizontal). Especially strong when some sections are naturally dark (terminals, code, night
footage) — let the content dictate which tone each section takes.
**Not** for short pieces (under ~30s there aren't enough stages, and flipping reads as flicker),
and never on brand-locked assets like intros/outros where tone is fixed identity.

## Workflow integration
Sits above every other template: it supplies the palette tokens they consume, so text, cards, and
overlays inherit the current tone automatically. Requires section boundaries in the Timing Map —
if the script hasn't been segmented into stages, do that first; the flip is only as good as the
segmentation. Verify both tones in QA (contrast is the usual failure).

## Improvements over the original
1. **8-frame crossfade instead of a hard swap** — keeps the chapter read while removing the flicker
   of an instant cut between grounds.
2. **Content delayed 5 frames after the flip**, so the boundary is its own beat rather than
   competing with the incoming text's entrance.
3. **Constant accent across tones** — the reference changes little accents per section; holding one
   accent through both palettes gives the piece a visual through-line.
4. **Shadow strength scales with tone**, so cards stay seated on dark grounds instead of vanishing.
5. **Boundaries driven by script stages in the Timing Map**, not eyeballed — repeatable across
   videos and automatable per engine.

## Combines with
Everything in the library — it's a ground-level system, not a scene effect. Conflicts only with
templates that hardcode colours instead of consuming tokens (which the schema forbids).
