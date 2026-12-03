---
name: Connector Node Map
type: layout
best_for: system/architecture explainers, "how the pieces connect" arguments, agent and pipeline breakdowns, any part-of-a-whole reveal
aspect: both (9:16 first)
tools: remotion
source: references/ref-001
status: proven
---

## What it is

A diagram that assembles itself in time with the narration. Labelled nodes enter one by one,
connector lines draw on between them, individual parts light up as they're discussed, and any
nominated edge can **sever** and rejoin later. The whole thing is data — a list of nodes and edges
with times attached — so the composition stays a thin caller.

## Why it works

A spoken claim about structure ("these four things are wired together") is abstract; the same claim
drawn is spatial, and spatial things are remembered. More importantly, an edge that *breaks* turns
the diagram into an argument: severing one connection and letting the viewer watch the cycle become
a dead end proves a point that narration alone only asserts. That is the difference between a
diagram that carries the argument and one that decorates it.

The build order matters too. Because the map persists and accumulates rather than being replaced
per beat, the viewer is assembling one mental model across the clip instead of watching a slideshow
of unrelated frames.

## How it works

At 30fps. Times in the spec are **seconds from the component's own first frame** (see the timing
contract below).

- **Nodes** enter over `enterFrames` (default 14 ≈ 0.47s): opacity 0→1, scale 0.92→1, blur 5→0px,
  eased `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Edges** draw on via `stroke-dasharray`/`stroke-dashoffset` set to the path length, so the line
  paints from its origin over the same 14 frames. A terminus circle sits at the start; an arrowhead
  polygon rotates to the angle of the *final leg*, so orthogonal routes point correctly.
- **Focus** is a four-stop interpolation at `[focus-4, focus+8, focus+focusHoldFrames,
  +20]` → `[0, 1, 1, focusRest]`: a rise over ~0.27s, a hold of ~3.7s while that part is explained,
  then a settle to 0.28 so the part stays warm but stops competing.
- **Sever** interpolates `[severAt, +10, restoreAt, +12]` → `[1, 0, 0, 1]`. While severed the edge
  renders **dashed** (`10 16`) at reduced opacity — a cut connection has to read differently from
  one that was never drawn, which a plain fade would not achieve.
- **Routing** is `straight` (trimmed segment) or `orthogonal` (single elbow, vertical leg first,
  matching the reference's connector device).
- Nodes render as DOM above the SVG so edges terminate visually at the boxes.

## Parameters

| Param | Default | Notes |
|---|---|---|
| `spec` | — | `{nodes, edges, nodeW, nodeH, trim, routing}`. `trim` is how far a line stops short of a node centre. |
| `tokens` | — | `{fontFamily, panel, line, accent, ink, muted}` — all from the project's style bible. |
| `enterFrames` | 14 | Entrance duration for nodes and edges. |
| `focusHoldFrames` | 110 | How long a part stays lit while explained. |
| `focusRest` | 0.28 | Level focus settles to. 0 = fully cold. |
| `flowDot` | true | Travelling dot showing direction of flow while focused. |
| `terminusRadius` | 7 | Circle at each edge origin. 0 disables. |
| `arrowheads` | true | Arrow at the receiving end. |
| `fontSize` / `strokeWidth` | 34 / 2 | |

Node/edge specs carry their own `appear`, optional `focus`, and (edges only) `severAt` / `restoreAt`.

## When to use it

Use it when the content is genuinely structural — components, flows, pipelines, dependencies — and
especially when the argument is about a *missing or broken* connection.

**Do not** use it as background decoration behind unrelated narration; the map must be what the
words are about. Do not exceed ~5 nodes in 9:16 — beyond that the boxes collide or the type drops
under readable size. Do not use it for sequential lists with no relationships; that is a staggered
list, not a graph.

## Workflow integration

Plugs into the composition build. Needs upstream: Timing Map word timestamps to place `appear` and
`focus` (never hand-guessed), and colour/font tokens from the style bible. Hands downstream: a
persistent visual layer that later beats compose over — reserve the region it occupies and keep
text out of it.

Call `validate()` from `connector-node-map-layout.ts` inside the composition's own self-check. It
returns a list of problems (safe-area breaches, overlapping nodes, edges drawn before their
endpoints exist, sever-without-restore) and an empty list means valid.

## Improvements over the original

- **The reference uses its connector exactly once, on one image, statically.** Here it is
  data-driven from a node/edge list and reusable across a whole piece.
- **Severable edges do not exist in the reference at all.** This is the addition that lets the
  diagram carry an argument rather than illustrate one, and the dashed broken state distinguishes
  "cut" from "not yet drawn".
- **Arrowheads follow the final leg's angle**, so orthogonal routes point along their actual
  approach instead of along the straight line between centres.
- **`validate()` catches the sever-without-restore case**, which is precisely the defect that
  silently shipped in SL-0002 v1 (an edge scheduled to break past the composition's end, so the
  clip's central visual argument never rendered).
- **Degenerate geometry is safe**: a zero-length segment cannot divide by zero.

## Combines with

Stacks cleanly under **Word-Synced Editorial Typography** (text upper, map lower — reserve a floor
and keep them apart) and under **Sub-Perceptual Camera** (put the map inside the camera so it drifts
with everything else). Pairs with **Decelerating Count-Up** when a node carries a metric.

Conflicts with **Tonal Section Flip** if the flip inverts the ground mid-draw — the map's stroke
colours are token-fixed and will not re-contrast. Flip before the map appears, or not at all.
