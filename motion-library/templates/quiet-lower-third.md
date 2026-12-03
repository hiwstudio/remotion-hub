---
name: Quiet Lower Third
type: text
best_for: interviews, documentary talking-heads, Mode 2 overlays on footage
aspect: both
tools: remotion (alpha WebM/ProRes)
source: original — timings from knowledge/motion-craft.md; NASA talking-heads (nasa-meir-l3, Koch presser) had no name super
status: untested
motion_language: cinematic
spring: SPRING_EDITORIAL
code: ./quiet-lower-third.tsx · ./quiet-lower-third-math.ts
---

## Use it

```tsx
import { QuietLowerThird } from "<path>/motion-library/templates/quiet-lower-third";

<QuietLowerThird
  name="Name Here"
  role="Role or affiliation"
  tokens={{ fontFamily, name: ink, role: muted, bar: accent }}
  at={wordFrame}
  holdFrames={90}
/>
```

Mark `untested` in the shot list. Do not call this proven.

## What it is
A name over a quieter role, left, title-safe, with an optional 48px accent rule. Bar leads by 4 frames, name, then role 3 frames later. Editorial spring, no bounce. Exit is faster than enter.

## Why it works
Footage overlays inform; they do not perform. Peripheral vision will watch the graphic instead of the face (NN/g). Stagger keeps bar / name / role from reading as one slab. Enter > exit matches NN/g + craft: the graphic is allowed to arrive; it should leave.

**Measured (2026-08-18):** NASA *Meet Artemis Team Member Jessica Meir* (Wikimedia, 159s) and the first 8 min of the Koch post-flight presser — talking-head and two-shot frames have **no name super**. Restraint includes "no L3 at all." PBS NewsHour, the intended L3 reference, 403'd on download.

## How it works
At 30fps. `holdProgress` is a linear envelope (12f in / 8f out). Position uses `SPRING_EDITORIAL` so the rise settles without overshoot. 16:9 insets ~8–10% (title-safe). 9:16 uses Hub 150/170/60. Name size 42 (16:9) / 36 (9:16); role is 0.55×.

## Parameters
`name` · `role` · `tokens {fontFamily, name, role, bar}` · `at` (0) · `holdFrames` (90, must exceed 20) · `bar` (true)

## When to use it
Interview or documentary Mode 2, once per new speaker, after they start talking. **Not** on every shot. **Not** over a mouth. **Not** as a kinetic social sting. Skip if the person is already identified in VO and the frame is a two-shot (the NASA presser does this).

## Workflow integration
Overlay layer. Needs style-bible tokens. Clock `at` off the Timing Map word where the person is named, or the first readable face. Render alpha WebM/ProRes.

## Improvements over the original
No copied L3 to improve — this is a craft-default. Replace `ENTER_FRAMES` / `EXIT_FRAMES` in the math file when a broadcast L3 is measured.

## Combines with
Word-synced captions (keep this left, captions centre/bottom). Conflicts with a busy lower-frame graphic. Do not stack with Floating UI Card in the same band.
