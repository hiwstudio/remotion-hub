---
name: Masked Section Wipe
type: transition
best_for: chapter boundaries in Shorts, tonal changes, swapping a whole layout without a visible cut, hiding an expensive content change
aspect: both
tools: remotion
source: references/ref-001
status: proven
---

## What it is

A soft-edged panel sweeps across the frame, the content underneath swaps while the panel is at full
coverage, and the panel clears to reveal the new section. The swap itself is never seen.

## Why it works

Measured on ref-001: scene detection finds only 13 changes across 78.6 seconds (avg 6.05s apart),
and most of them are these — not cuts. That is why the piece reads as one continuous movement rather
than an assembly of shots, across a duration where most Shorts feel chopped.

A hard cut announces a boundary. A crossfade announces a *soft* boundary and costs a two-layer
composite for its whole duration. A masked wipe announces nothing: the eye follows the panel, which
is a single moving object, and the layout change arrives already done. It's also the cheapest of the
three for most of its runtime, since only one content layer is mounted at a time.

The practical benefit is that it hides *arbitrarily large* changes. A crossfade between two very
different layouts looks like a mistake; a wipe can swap the entire frame.

## How it works

At 30fps. `coverage` is piecewise over the wipe's `durationInFrames`:

- **In:** `0 → 1` over the first `(1 - holdFraction) / 2` of the travel, eased in-out cubic.
- **Hold:** coverage pinned at `1` for `holdFraction` (default 0.18) of the travel.
- **Out:** `1 → 0` over the remainder, same easing.
- The content **swaps at the midpoint of the hold plateau** — maximum cover, so the outgoing layout
  cannot be glimpsed on either side of it.

The panel is an `AbsoluteFill` clipped with `inset()` from `wipeInset(coverage, direction)`, filled
with a `linear-gradient` that feathers its trailing edge over `softness` px (default 120). Zero
softness gives a hard slide; the feather is what makes it read as a sweep.

A `durationInFrames` of 0 degrades to a hard cut rather than erroring.

## Parameters

| Param | Default | Notes |
|---|---|---|
| `at` | — | Frame the wipe begins. |
| `durationInFrames` | — | Full travel including the hold. ~40 (1.3s) is a good starting point. |
| `direction` | `"up"` | `up` / `down` / `left` / `right`. |
| `holdFraction` | 0.18 | Share of travel at full coverage. Raise it if the swap is expensive. |
| `panelColor` | — | Usually the incoming section's ground, so the reveal feels like the panel *becoming* the new section. |
| `softness` | 120 | Feather on the trailing edge, px. 0 = hard slide. |
| `before` / `after` | — | The two content layers. |

## When to use it

Use it at genuine chapter boundaries — a change of subject, a change of tone, a change of layout —
not between every beat. Two or three in a 60–90s piece is right.

**Do not** use it as a beat-to-beat transition; at that frequency it becomes wallpaper and costs
runtime that should carry content. Do not use it when the two sections share a persistent element
that should *visibly* survive the boundary (a diagram being built, for instance) — wiping over it
implies it went away. Do not set `holdFraction` to 0 if the swap is expensive; you will see a frame
of the wrong content.

## Workflow integration

Plugs into the composition build at the top level, wrapping two content trees. Needs upstream: the
Timing Map beat boundary to place `at` (a wipe that lands off the voice reads as a mistake). Hands
downstream a single composed layer.

Place it **outside** any camera wrapper — see the conflict note below.

## Improvements over the original

- **The reference's wipes are hand-timed per instance.** Here the swap point is derived from the
  coverage curve, so it is guaranteed to happen at full cover — asserted in the self-check across
  every frame of the travel.
- **Parameterised direction and feather**, where the reference only ever sweeps one way.
- **The hold plateau is explicit.** The reference's wipes appear to pass through full coverage
  instantaneously, which works only because its swaps are cheap; an explicit hold makes the
  technique safe for heavier layout changes.
- **Degrades to a hard cut** at zero duration instead of dividing by zero.
- **Only one content layer is mounted at a time**, which a crossfade cannot do.

## Combines with

Pairs naturally with **Tonal Section Flip** — set `panelColor` to the incoming ground and the wipe
*performs* the flip rather than cutting to it. Fine around **Word-Synced Editorial Typography**.

Conflicts with **Sub-Perceptual Camera** when the camera wraps the wipe: a scaled panel can pull its
own edge inside the frame and leak a sliver of the outgoing layout. Put the wipe outside the camera,
or give the panel the camera's inverse scale.
