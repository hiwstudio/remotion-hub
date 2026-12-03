# Motion Template Library — index

The catalog. One row per template; read this first, then open only what you shortlist.
Selection rules: `SELECTION.md`. Adding a template: `ANALYSIS-PROTOCOL.md` + `TEMPLATE-SCHEMA.md`.

| Template | Type | Best for | Aspect | Status |
|---|---|---|---|---|
| [Brand End-Card Reveal](templates/brand-endcard-reveal.md) | intro-outro | channel outros, end screens, brand bumpers | both | proven |
| [Word-Synced Editorial Typography](templates/word-synced-editorial-type.md) **(code)** | text | VO-driven explainers, no-face Shorts, product/tech arguments | both (9:16 first) | proven |
| [Connector Node Map](templates/connector-node-map.md) **(code)** | layout | system/architecture explainers, "how the pieces connect", severable-connection arguments | both (9:16 first) | proven |
| [Decelerating Count-Up](templates/decelerating-count-up.md) **(code)** | text | proof beats, stat reveals, pricing/savings, benchmark numbers | both | proven |
| [Sub-Perceptual Camera](templates/sub-perceptual-camera.md) **(code)** | camera | any piece with static frames; parallax depth on flat layouts | both | proven |
| [Masked Section Wipe](templates/masked-section-wipe.md) **(code)** | transition | chapter boundaries, tonal changes, swapping a whole layout without a visible cut | both | proven |
| [Floating UI Card](templates/floating-ui-card.md) **(code)** | layout | product demos, tech explainers, proof beats, before/after | both | proven |
| [Tonal Section Flip](templates/tonal-section-flip.md) | editing-pattern | long-form Shorts, multi-chapter explainers | both | untested |
| [Quiet Lower Third](templates/quiet-lower-third.md) **(code)** | text | interviews, documentary talking-heads, Mode 2 overlays | both | untested |
| [Continuous-World Documentary](templates/continuous-world-documentary.md) | editing-pattern | **start here** for narrated stories with real artifacts: workflow, rules, sound | both | untested (one private test) |
| [Continuous World Camera](templates/continuous-world-camera.md) **(code)** | camera | one camera over one big world, no cuts | both (21:9 proofed) | proven (lab only) |
| [Word-Locked Annotation](templates/word-locked-annotation.md) **(code)** | effect | circles, underlines, stamps, dropped prints on the spoken word | both (21:9 proofed) | proven (lab only) |
| [Creator Explainer Packaging](templates/creator-explainer-packaging.md) | editing-pattern | presenter tutorials with screen recordings | 16:9 | untested |

## Coverage gaps

What the library still lacks — send references that show these and they get filled.
**Do not invent these from a research essay; run ANALYSIS-PROTOCOL.md on a real reference.**

Priority (2026-08-18): **callouts / arrows over footage** · kinetic captions over picture ·
then: whip/snap/morph transitions · handheld camera feel · scene layouts · light/colour ·
loop/hold for Shorts.

**Lower thirds:** `quiet-lower-third` exists, **untested**. Enter/exit are craft defaults
(12f / 8f), not a measured broadcast super — PBS NewsHour 403'd. Replace those numbers
when a real L3 is analysed. NASA talking-heads we *did* measure had no name super.

Partly closed 2026-11-28 (`zanehoyer-ai-documentary`): handheld camera feel; pen callouts on documents.
Still open: arrows/callouts over **moving footage**; whip/glitch/particle-morph transitions (seen in that
reference, not built).

Closed by the 2026-07-28 pass: **data/number reveals** (Decelerating Count-Up) ·
**connector-line diagram overlays** (Connector Node Map) · **camera push-in / parallax**
(Sub-Perceptual Camera) · **masked transitions** (Masked Section Wipe).

## Conventions

- Templates with **(code)** ship a `.tsx` component next to the doc; import it rather than
  copy-pasting.
- Pure logic lives in a **separately-named** `.ts` module with an assert-based `*.check.ts` runner
  (`connector-node-map-layout.ts`, `count-up-math.ts`, `camera-math.ts`, `wipe-math.ts`,
  `word-sync-markup.ts`, `spring-presets.ts`, `quiet-lower-third-math.ts`). Never give the logic module the same basename as the component — the
  bare import resolves to the `.ts` and the component comes back `undefined`.
- Library modules are bundled for the browser, so they must be **side-effect free**: no import-time
  execution, no Node globals at the top level.
- Run every check before shipping:
  `cd templates && for f in *.check.ts; do node --experimental-strip-types $f; done`
- Templates only reach `status: proven` after rendering in `remotion-projects/motion-lab`
  (`src/TemplateProofs.tsx`, compositions prefixed `proof-`).
