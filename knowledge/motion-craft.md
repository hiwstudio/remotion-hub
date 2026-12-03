# Motion craft — numbers and languages

Read with `workflow.md` (how Remotion is used) and `motion-library/SELECTION.md` (which template).
This file is the **physics and taste layer**: how motion should behave. Sourced 2026-08-18
(`scientist/projects/motion-design-craft-2026/`). Do not grow a second folder tree.

Frames below assume **30fps**. Convert: frames × 33.3ms.

## Two timing regimes — never mix them in one beat

| Regime | Use for | Duration | Easing |
|---|---|---|---|
| **UI / product** | In-app motion, SaaS mock, toggles, cards that pretend to be a product | 100–500ms (3–15f). Micro ~100ms (3f). Move 200–300ms (6–9f). 500ms (15f) is the ceiling | Ease-out on enter, ease-in on exit. Enter *longer* than exit (e.g. 9f in / 6–8f out). Linear is wrong |
| **Watched video** | Titles, kinetic type, cinematic moves, overlays on footage | Clock off the Timing Map / beat, not off a duration token. Camera: slow, one move. Type: land on the word | `spring()` or ease-out. Default Remotion bounce is a *style choice*, not the premium default |

Sources: NN/g 2020, Val Head 2016, Material 3, Apple HIG, School of Motion, prior cinematic-craft report.

## Remotion spring knobs

Default `spring()` is `{mass: 1, damping: 10, stiffness: 100}` — **visible bounce**.

| Intent | Config (start here) |
|---|---|
| Editorial / luxury / documentary overlay | `damping: 200` (settles ~23f @30fps), `overshootClamping: true` |
| Product / SaaS | `damping: 20–40`, tiny overshoot OK |
| Playful / social kinetic | leave default, or drop damping toward 8–10 |
| Never | linear interpolation on position/scale of a hero |

`measureSpring({fps, config})` before you guess a duration.

## Principles that transfer (and the ones that don't)

Use: **easing, offset/stagger, mass/weight, anticipation, arcs, overlap/follow-through,
exaggeration-with-a-budget, staging (one hero per frame).**

Stagger is hierarchy: if several things move at the same speed they read as one object
(UX-in-Motion "offset & delay"; Hub already: never simultaneous).

Skip unless the scene *is* a character or a real UI: solid drawing, straight-ahead action,
parenting-as-drag, frosted obscuration, cloning-from-a-cursor.

## Five motion languages

One primary per video, at most one secondary for contrast. These are **languages**, not folders.
Luxury / tech / handmade / experimental are modifiers (palette, texture, exaggeration).

| Language | Timing | Spring | What the eye should feel |
|---|---|---|---|
| Editorial | Staggered type, 8–16f settles, no bounce | high damping | Calm authority |
| Cinematic / documentary | Slow camera, long holds, quiet overlays | high damping, overshoot off | Atmosphere, not decoration |
| Product / SaaS | UI regime 100–500ms | medium damping | The mock is the subject |
| Kinetic / social | On-beat, faster, more exaggeration | default bounce OK | Energy; still motivated |
| Data / infographic | Count-ups, diagram draws, one number at a time | high damping on the number | Proof, not spectacle |

## Footage + graphics (Mode 2)

Overlays are **jobs**: lower third, callout/arrow, caption, map/stat. They inform; they do not
compete with the face. Peripheral vision will watch the animation instead of the person.

- Title-safe: keep type inside Hub safe zones (150/170/60 on 1080×1920; ~central 90% on 16:9).
- Documentary/interview: understated; animation is a flourish; hold long enough to read; exit faster than enter.
- Broadcast/social can be denser — that is a language choice, not a default.
- Always alpha WebM/ProRes, never a green-screen key.
- Lower thirds: use `quiet-lower-third` (untested; enter 12f / exit 8f are craft defaults). Callouts still missing — run `ANALYSIS-PROTOCOL.md` on a reference, do not invent them here.

## Quality checks (binary, not a "Motion Critic")

Before calling a scene done:

1. Is there a hero, or is this type on a flat ground? (empty frame ≠ more easing)
2. Did more than one element start on the same frame? Stagger or cut.
3. Linear on a hero move? Replace with spring/ease-out.
4. Does the motion have a purpose you can say in one clause? Else cut.
5. Overlay covering a mouth/eyes? Move it.
6. Same spring + type treatment as the last video? Vary parameters (YouTube inauthentic: interchangeable template bodies fail even if the intro is branded).

A vibe-scoring LLM is not a substitute for 1–6. Pairwise "A vs B against a named reference" is
the only judge shape the research did not kill.

## What not to build

No `Motion Intelligence/` tree. No 14 style directories. No Motion Critic agent. Knowledge
stays: this file + `CREATIVE-DIRECTION.md` + `templates/` grown from references.
