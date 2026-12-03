---
name: Brand End-Card Reveal
type: intro-outro
best_for: channel outros, end screens, sponsor stings, brand bumpers
aspect: both
tools: remotion (core only) + ffmpeg for delivery
source: original (built for Recap Lab, 2026-07-26)
status: proven
---

## What it is
A brand lockup that assembles itself in sequence — mark draws on, wordmark slides in, an accent bar
wipes underneath, tagline settles — then holds dead still while the platform's own end-screen
elements sit in reserved empty slots.

## Why it works
Sequential assembly beats a fade-in because each beat is a small event, and events hold attention
where a dissolve does not. The wipe of the accent bar reads as a progress bar completing, which
lands as a full stop — the viewer feels the video *finish* rather than stop. The long still hold at
the end is the real functional trick: end-screen CTAs need a calm, unmoving frame to be clickable,
so all motion is spent in the first third and the remainder is deliberately static.

## How it works
At 30fps, 150 frames (5s). Everything uses two shared easings: `EASE_OUT` bezier(0.16,1,0.3,1) for
entrances, `EASE_POP` bezier(0.34,1.56,0.64,1) for pops.

| Frames | Beat |
|---|---|
| 0–34 | background glow expands, horizon/texture element rises |
| 2–30 | mark's ring draws via `strokeDashoffset` (full circumference → 0), rotated −90° so it starts at top |
| 10–30 | mark's inner shape pops (EASE_POP), dots land staggered 3 frames apart |
| 20–44 | wordmark slides in from −46px with opacity |
| 34–58 | accent bar wipes via `scale: "X 1"` with `transformOrigin: left center` |
| 44–66 | tagline fades up 16px |
| 54–88 | CTA slots fade/scale in |
| 88–150 | hold: only a slow glow breathe and ~3% mark drift. No fade-out. |

```tsx
// Ring that draws itself — the load-bearing move
strokeDasharray={C}
strokeDashoffset={interpolate(frame, [2, 30], [C, 0], {extrapolateRight:"clamp", easing: EASE_OUT})}
style={{rotate: "-90deg", transformOrigin: "center", transformBox: "fill-box"}}
```

## Parameters
`durationInFrames` (150) · `mark` (any SVG with a strokable path) · `wordmark`/`tagline`/`ctaLabel`
text · palette tokens (base, accent, secondary accent, text) · `ridgeHeight` for the ambient
element · `withSound` · beat offsets (all entrances are `[start, end]` pairs in one place).

## When to use it
Any recurring brand moment that must look identical every time and coexist with platform UI.
**Not** for mid-video transitions, and not when the outro must fade to black for a hard cut —
this one holds.

## Workflow integration
Standalone composition rendered once, appended in the assembly pass (FFmpeg concat), or dropped on
the editor timeline. Needs: brand palette + font + a vector mark. Hands downstream: a fixed-length
clip whose last frame is safe to freeze-extend if a longer end screen is wanted.

## Improvements over the original
Typical channel outros fade a static PNG logo in and out over music. This: (1) rebuilds the mark as
vectors so it *performs* instead of appearing; (2) reserves real estate for platform end-screen
elements rather than letting them cover the brand; (3) keeps the final 2s completely still for CTA
clickability; (4) sound is frame-locked in code, so the whoosh always hits the ring draw exactly —
no manual timeline dragging; (5) one composition, two aspect ratios, sharing tokens.

## Combines with
Alpha-overlay templates (render on transparent background to sit over footage instead of a solid
card). Conflicts with any transition template applied on top — it is already a complete beat.
