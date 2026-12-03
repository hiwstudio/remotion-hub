---
name: Floating UI Card
type: layout
best_for: product demos, tech explainers, SaaS/app content, proof beats, before/after comparisons
aspect: both
tools: remotion (core, CSS only — no 3D library)
source: references/ref-001
status: proven
code: ./floating-ui-card.tsx (component) · ./floating-ui-card-layout.ts (logic + selfCheck)
motion_language: product
spring: SPRING_PRODUCT for UI-regime work; entrance still uses EASE_EDITORIAL_BEZIER (the proven proof)
---

## Use it

```tsx
import { FloatingUiCard } from "<path>/motion-library/templates/floating-ui-card";

// Screenshot stack
<FloatingUiCard
  src={staticFile("pricing.png")}
  stack={[staticFile("repo.png"), staticFile("terminal.png")]}
  at={10} aspect={1200 / 800} widthFraction={0.68}
/>

// Live content instead of an image, on a dark ground
<FloatingUiCard tone="dark" panel={tokens.panel} shadow="flat" tiltY={0} aspect={3 / 2}>
  <TerminalMock />
</FloatingUiCard>
```

Check the logic with `node floating-ui-card-layout.check.ts`.

Proven 2026-07-28 in `remotion-projects/motion-lab` (`proof-floating-ui-card`,
`proof-floating-ui-card-live`, 1080×1920): back-to-front stack entry, extent-centring,
tilt, two-layer shadow, the dark-ground rim, and live children all render.

## What it is
A screenshot or UI capture presented as a physical object: rounded corners, a soft directional
shadow, a few degrees of perspective tilt, and a slow drift while on screen. Cards can stack two or
three deep to show a sequence or a comparison.

## Why it works
A flat, axis-aligned screenshot reads as a slide — the viewer files it as reference material and
disengages. Tilt plus shadow reads as *an object being shown to you*, which is a social gesture:
attention follows things people hand you. It also creates depth cheaply, so the frame gains
dimension without 3D rendering cost. Stacking implies sequence or comparison without labels.

## How it works
Pure CSS transforms in a perspective container — no Three.js, no WebGL, so it renders fast on CPU.

```tsx
<div style={{perspective: 1400}}>
  <div style={{
    rotate: `y ${tiltY}deg`,               // 4–8deg reads as depth; >12 reads as gimmick
    scale: interpolate(frame, [at, at+14], [0.94, 1], {extrapolateLeft:"clamp", extrapolateRight:"clamp", easing: EASE_OUT}),
    opacity: interpolate(frame, [at, at+8], [0, 1], {extrapolateLeft:"clamp", extrapolateRight:"clamp"}),
    translate: `0px ${interpolate(frame, [at, at+140], [0, -18], {extrapolateLeft:"clamp"})}px`, // slow drift
    borderRadius: 14,
    boxShadow: "0 30px 60px rgba(0,0,0,0.28), 0 4px 12px rgba(0,0,0,0.16)",
  }}>
    <Img src={staticFile(shot)} />
  </div>
</div>
```

Two-shadow stack is what sells it: a large soft one for lift, a tight one for contact. Stacked
cards offset 28–40px on both axes, back cards at 0.85 opacity, each entering 6–8 frames after the
one behind it.

## Parameters
`src` (image) or `children` (live content) · `stack[]` (shots behind, nearest first) · `at` /
`enterFrames` (14) · `tiltY` / `tiltX` (deg, default 6/0, clamped to ±12) · `driftPx` (18) /
`driftFrames` (150) · `widthFraction` (0.62 of frame width) · `aspect` (w/h; omit for
content-driven height) · `radius` (18) · `shadow` (`lifted` | `flat` | `none`) · `tone`
(`light` | `dark`) · `panel` (surface colour token) · `elevation` · `stagger` (7).

## When to use it
Whenever a claim needs on-screen proof — pricing pages, repo pages, terminals, dashboards, chat
transcripts. Also for before/after via a two-card stack.
**Not** for full-frame footage, not when the UI's text must actually be read (tilt costs
legibility — show it flat and zoomed instead), and not more than ~3 cards in one frame.

## Workflow integration
Composition build, downstream of asset capture (screenshots via browser automation or
`ffmpeg`-grabbed frames). Pairs directly beneath a text block; the card's entrance frame should be
offset 4–8 frames from the text's so the two don't land simultaneously.

## Improvements over the original
1. **Slow drift while held** — the reference's cards are static, which reads as a slideshow; an 18px
   translate over the card's life keeps the frame alive at zero render cost.
2. **Two-shadow contact model** instead of a single blur, so cards feel seated rather than pasted.
3. **Staggered stack entry** — back-to-front, 6–8 frames apart, instead of a stack appearing whole.
4. **Legibility escape hatch** — a `flat` preset for when the UI's own text carries information,
   which tilt would sacrifice.
5. **Frame-fraction sizing** rather than fixed pixels, so one card spec works in 16:9 and 9:16.
6. **Live content, not just images** — `children` lets the card hold a Remotion-rendered mock,
   code block, or chart, so it stays sharp at any scale and can animate inside the card. The
   reference only ever used flat screenshots.
7. **Extent-centring.** Found while proving this: the group box is the front card's size, so back
   cards overhang it and centring the container centres the *front card* while the visible cluster
   sits off to one side. `stackExtent()` shifts the group by half the overhang so the eye sees a
   centred stack. Any composite that overhangs its container has this bug.

## Combines with
`word-synced-editorial-type` (text above, card below — the reference's main pairing) and
`tonal-section-flip` (pass the section's `tone`; shadow strength and the rim follow it).
With `sub-perceptual-camera`, set `driftPx={0}` — otherwise the card drifts against a moving
camera and the two motions read as drift error rather than intent.
