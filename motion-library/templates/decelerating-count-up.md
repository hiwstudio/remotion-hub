---
name: Decelerating Count-Up
type: text
best_for: proof beats, stat reveals, pricing and savings claims, benchmark numbers, any figure that is the point of the sentence
aspect: both
tools: remotion
source: references/ref-001
status: proven
motion_language: data
spring: SPRING_DATA (= SPRING_EDITORIAL). Count envelope is still the measured power-3 ease; do not swap in default bounce.
---

## What it is

A number races upward and settles onto its final value, rather than appearing typed. The step size
shrinks toward the end, so the figure decelerates into place and then holds with a small scale pop.

## Why it works

Measured from ref-001: the two proof numbers count `6 → 10 → 14 → 18 → 20` and
`23 → 34 → 48 → 61 → 63`, each over roughly a second, with the last steps far smaller than the
first (+14, +13, +2). That deceleration is doing real work — a number that arrives instantly reads
as a *claim*, while a number that races and settles reads as a *measurement being taken*. The
viewer's eye tracks the motion and lands with it, which buys about a second of attention on the
single most persuasive frame in an explainer.

It also makes the number the beat. Numbers isolated into their own moment are the most re-watchable
frames in this format; a figure buried mid-sentence is skimmed past.

## How it works

At 30fps.

- Value at frame `t` of `durationInFrames`: `from + (to - from) * (1 - (1 - t)^power)`, `power`
  default 3 (matched to the reference's observed step decay).
- **Past the duration the function returns `to` itself**, not an eased approximation. This matters:
  an interpolation that stops at 62.97 and gets rounded for display flickers between 62 and 63 on
  adjacent frames.
- Optional `step` snapping (count in multiples of 4, 5, 10…) is clamped so it can never reach the
  target early — the landing has to stay a distinct beat.
- Entrance: opacity 0→1 over 4 frames. Landing: scale `1 → landPop (1.04) → 1` over 14 frames, and
  the number optionally re-tints to `tokens.accent`.
- Digits render with `font-variant-numeric: tabular-nums` so the layout does not jitter as digit
  widths change mid-count.

## Parameters

| Param | Default | Notes |
|---|---|---|
| `to` / `from` | — / 0 | Counts down as happily as up. |
| `durationInFrames` | — | ~30 (1s) matches the reference. |
| `startAt` | 0 | Frame the count begins, for staggering several. |
| `power` | 3 | 1 = linear. Higher = lands sooner, crawls in. |
| `decimals` | 0 | |
| `step` | — | Snap to multiples while counting. |
| `unit` / `prefix` / `suffix` | — | `unit` renders smaller and muted; prefix/suffix join the number. |
| `group` | true | Thousands separators. |
| `fontSize` / `unitScale` | 120 / 0.42 | |
| `accentOnLand` / `landPop` | true / 1.04 | |
| `tokens` | — | `{fontFamily, ink, muted, accent?}` |

## When to use it

Use it for a figure the argument depends on, once or twice in a short. Use `step` for large round
numbers where every integer would be noise.

**Do not** use it for more than two or three numbers in a 60–90s piece — the device stops being a
beat and becomes a tic. Do not use it for dates, version numbers, or IDs, where counting up through
wrong values is nonsense. Do not use it for figures the viewer cannot verify; a dramatic count-up on
an invented number is exactly the fabricated-authority move that gets a channel distrusted.

## Workflow integration

Plugs into the composition build, timed off the Timing Map word timestamp for the number's own word
so the count lands as it is spoken. Needs tokens from the style bible. Hands downstream nothing —
it is a leaf.

## Improvements over the original

- **Unit-aware formatting fixes a named ceiling in the reference**, where "20 times" is two separate
  text runs that can wrap apart mid-count. Joined here with a non-breaking space at the data layer,
  so no CSS is required to hold them together.
- **Exact landing.** The reference's numbers are hand-set per frame; this guarantees the final value
  is `to` and cannot flicker on rounding.
- **Tabular figures** stop the horizontal jitter the reference shows as digits change width.
- **Thousands grouping and prefix/suffix** make it work for currency and rates, not just "N times".
- **Counting down** is supported and asserted, which the reference never does.

## Combines with

Sits naturally inside **Word-Synced Editorial Typography** as the payload of a proof beat, and on a
node of a **Connector Node Map** when the metric belongs to one component. Fine under
**Sub-Perceptual Camera**.

Avoid stacking two count-ups animating simultaneously — stagger them with `startAt`, as the
reference does.
