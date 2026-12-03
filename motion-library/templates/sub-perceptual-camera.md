---
name: Sub-Perceptual Camera
type: camera
best_for: any motion-graphics piece with otherwise static frames, no-face explainers, text-led Shorts, parallax depth on flat layouts
aspect: both
tools: remotion
source: references/ref-001
status: proven
---

## What it is

Wraps a layer in a continuous, eased move across the whole clip — a scale change of a few percent,
optionally with a drift — calibrated to sit *below* the threshold where a viewer notices a zoom.
Give several layers different `depth` values off the same settings and the one camera becomes
parallax.

## Why it works

Two failure modes bracket this. A perfectly static frame reads as a slideshow, which is the single
most common tell of a cheaply-made explainer. A visible zoom reads as a stock template. The useful
band is between them: enough movement that the frame feels alive, little enough that no viewer could
tell you what moved.

The easing is the load-bearing part. A constant-rate push is what the eye catches — steady motion is
exactly what peripheral vision is built to detect. Front-loading the move and letting it settle
means the fastest motion happens while the viewer is still parsing a new frame, and by the time
they'd notice, it has slowed to nearly nothing.

**Evidence note:** ref-001 has *no* camera movement at all — confirmed across a full 8-second 15fps
window, the hero image never scales or drifts. So this template is not extracted from the reference;
it is a deliberate improvement on its stillness, and the reference is cited as the thing being
improved on rather than copied.

## How it works

At 30fps, across the whole composition duration (not per-sequence — the move should span the piece).

- Progress `t = clamp(frame / durationInFrames, 0, 1)`, eased by `1 - (1 - t)^1.8`. This is applied
  across the *entire clip*, so it is a settle, not an entrance.
- `scale = 1 + amount * eased * depth`; `x = driftX * eased * depth`, same for `y`.
- Serialised as `translate(Xpx, Ypx) scale(S)` on an `AbsoluteFill`.
- Clamped at both ends, so a still rendered past the duration does not explode.
- `PERCEPTIBILITY_LIMIT = 0.06`. `isPerceptible(opts)` returns true when `|amount * depth|` exceeds
  it — call this in a composition self-check so an over-cranked camera fails a build instead of
  shipping.

Defaults: `amount 0.03` (3% over the clip), `direction "in"`, `depth 1`, `ease true`.

## Parameters

| Param | Default | Notes |
|---|---|---|
| `amount` | 0.03 | Total scale gained across the clip. |
| `direction` | `"in"` | `"out"` pulls back. |
| `driftX` / `driftY` | 0 / 0 | Px of translation across the clip. |
| `depth` | 1 | Parallax multiplier. Backgrounds <1, foregrounds >1, `0` pins a layer. |
| `ease` | true | `false` gives the linear creep this template exists to avoid. |
| `overDurationInFrames` | composition duration | Override only if the move must span something else. |

## When to use it

Use it on essentially every motion-graphics piece, as the outermost wrapper. Use `depth` variations
when the layout has genuine foreground/background separation.

**Do not** use it on footage that already has camera movement — two moves fight. Do not push past
~6% (the guard will tell you). Do not restart it per sequence: a camera that resets every beat reads
as a stutter, which is the most common way this gets implemented wrong. Do not apply it to text you
need pixel-crisp at small sizes; sub-pixel scaling softens type.

## Workflow integration

Plugs in at composition build, as the outermost wrapper around everything except fixed UI (watermark,
captions, safe-area furniture — those should sit *outside* it so they do not drift off their marks).
Needs nothing upstream. Hands downstream a transformed layer.

## Improvements over the original

- **The reference has no camera at all** — this adds momentum it lacks, at zero render cost.
- **Eased rather than linear.** The naive implementation (and SL-0002 v1's hand-rolled one) is
  `interpolate(frame, [0, duration], [1, 1.03], {easing: linear})`, which is a mechanical creep.
  Front-loading it makes the same 3% genuinely unnoticeable.
- **`depth` turns one camera into parallax** without a second system.
- **A machine-checkable restraint limit.** The whole value of the technique is knowing when to stop,
  so the threshold is a function that can fail a build, not a note in a doc.
- **Clamped past its end**, so still-rendering a frame beyond the duration is safe.

## Combines with

Wraps anything: **Connector Node Map**, **Word-Synced Editorial Typography**, **Floating UI Card**
(give the card a higher `depth` than its background for real depth).

Conflicts with **Masked Section Wipe** if the camera wraps the wipe's panel — the panel must cover
the *frame*, and a scaled panel can pull its edge inside the frame and reveal a sliver. Put the wipe
outside the camera.
