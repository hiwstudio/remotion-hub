---
name: Word-Locked Annotation
type: effect
best_for: documents, headlines, photos and quotes shown while narration names them
aspect: both (proof rendered 21:9 only)
tools: remotion
source: references/zanehoyer-ai-documentary
status: proven
---

Proven = renders in `motion-lab` (`proof-continuous-world`). Also used in a 62s private test (`neanderthal-world-test`).
No production has shipped with it yet.

## What it is
Physical marks on real-looking artifacts, each clocked to one spoken word: dropped print, pen circle,
underline, slammed stamp.

## Why it works
The eye is told where to look at the moment the ear gets the word, so a dense page reads in one
glance. The phrase is not retyped on screen, so nothing competes with it.

## How it works (30fps, `word` = frame from the Timing Map)
| Piece | Timing | Reference |
|---|---|---|
| `PenStroke` circle | **starts** on word, 9f | "Can machines think?" 19.85s vs word 19.90s |
| `PenStroke` underline | starts on word, 13f | "be conscious" 35.4s vs 35.32s |
| `Stamp` | falls 3f, **contact** on word, 7f flash | FAILED 38.20s vs "fails" 38.20s |
| `DroppedArtifact` | **lands** on word, 10f, blur+tilt+shadow settle | print falls ~13f, around the name |

Strokes are `handEllipse` / `handLine` paths (seeded wobble, ellipse overshoots its start), revealed
with `strokeDashoffset`. The reference also adds a ~7f sliced-row glitch on the stamp; not built here.

## Parameters
`word`, `duration`, `color`, stroke `width` (7px at 1920 wide), stamp `text/size/rotate/fontFamily`,
artifact `x/y/width/height/rotate/hero`. Colour and font come from the project style bible.

## When to use it
One mark per narration line, two or three when the narration lists items. One stamp per video: it is
the turning point. Not on running footage, and not on a phrase that is also typed elsewhere.

## Workflow integration
Word frames come from the Timing Map (`timing-map` skill); never eyeball them. Lay out the document so
the target phrase sits on its own line, large. Body copy = grey bars. SFX (pen, stamp hit, paper) is
placed on the same frame from the same value.

## Improvements over the original
- One number drives picture and sound.
- Seeded paths: identical on every render.
- Strokes widened after the first proof: 5px vanished at preview size.
- Factual guard: a recreated page must be labelled as a recreation, or use a licensed original.
  Verify every quoted line and date before it is circled.

## Combines with
`continuous-world-camera` (place inside the world), `quiet-lower-third`.
