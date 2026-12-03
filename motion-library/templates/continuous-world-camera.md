---
name: Continuous World Camera
type: camera
best_for: VO-led documentary explainers, history and timelines, investigations, system stories
aspect: both (proof rendered 21:9 only)
tools: remotion
source: references/zanehoyer-ai-documentary
status: proven
---

Proven = renders in `motion-lab` (`proof-continuous-world`). Also used in a 62s private test (`neanderthal-world-test`).
No production has shipped with it yet.

## What it is
Everything lives in one large 2D world. One camera visits "stations" on it: it flies, settles, creeps,
and flies again. No scene cuts.

## Why it works
Position carries meaning: the viewer sees that the next idea is somewhere else and how you got there.
The never-still hold removes the slideshow tell; motion only gets fast between ideas, so reading
happens while it is slow.

## How it works
- Station: `{id, x, y, zoom, arrive, travel, rotate}`. `arrive` comes from the Timing Map.
- Hold: creep starts at 2.5% of frame width per second toward the next station + 1.5%/s push, then
  slows as `1/(1+t/settle)`; distance grows logarithmically and speed never reaches zero.
- Travel: quintic Hermite in x, y and log-zoom whose end velocities equal the neighbouring holds,
  so it neither stops dead nor lurches. Pull-back `sin²` up to 35% on long moves.
- Default travel 30f (1s). Reference travel ≈ 1.3s (~39f); give long moves 33–39f.
- `heroWeight()` cross-fades which station is the hero; dim the others with it.
- Directional blur only when on-screen speed passes 0.6% of width per frame.
- Seeded handheld, vignette. Grain in the FFmpeg master pass.
- `validateStations()` throws if any hold is under 24f. Raise `minHold` for text: reading time wins.

## Parameters
| Param | Default | Notes |
|---|---|---|
| `drift` / `push` | 0.025 / 0.015 | per second |
| `pullback` | 0.35 | 0 = straight line |
| `settle` | 3s | time for the creep to halve |
| `shake` | 0.0012 × width | 0 off |
| `vignette` | 0.55 | |
| `minHold` | 24f | |

## When to use it
A narrated story whose beats can be places. Not for footage-led edits, UI demos, or beats with no
spatial relation. Do not use it just to avoid cutting.

## Workflow integration
Needs: Timing Map, beat table (time → narration → one hero → on-screen text), world layout sketch with
neighbours placed so the next station peeks into frame during travel. Output: one composition.
Long runtimes: render in frame-range chunks (pose depends only on the frame number).

## Improvements over the original
- Velocity continuity and minimum hold are asserted in code, not requested in a prompt.
- Deterministic handheld, so chunked renders join cleanly.
- Layout is data, so 9:16 means new station coordinates, not a rebuild.
- Proof check: first layout had station spacing so wide that travel showed bare ground for ~1s.
  Keep neighbours about 0.7 frame-widths apart, or fill the gap (a thread, a map, a date).

## Learned in use (2026-11-28, 62s private test)
- A constant creep walked the hero off frame on a 15s hold (37% of width). `settle` fixes it.
- For frame-filling heroes still use `drift 0.012`, `push 0.01`: the default clipped a wide panel.
- Fade old artifacts out for a wide closing shot; dimming alone leaves them competing.

## Combines with
`word-locked-annotation`, `decelerating-count-up`, `connector-node-map`.
Conflicts: `sub-perceptual-camera` (two cameras), `masked-section-wipe` inside the world.
