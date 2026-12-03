---
name: Creator Explainer Packaging
type: editing-pattern
best_for: presenter-led tutorials and build breakdowns with screen recordings
aspect: 16:9 (9:16 not studied)
tools: both
source: references/zanehoyer-ai-documentary
status: untested
---

## What it is
The edit around a tutorial: finished result first, presenter with sparse typed notes, then screen
recording with the presenter in a side card.

## Why it works
The viewer sees what they will be able to make before being asked to learn it. Notes mark the two or
three ideas worth keeping; the side card keeps a face present without covering the work.

## How it works
- **0-15s:** speak while alternating presenter and 1-4s result teasers. Reference: bars open + punch-in,
  cut at 1.0s, 2x2 split of four results at 3.0s (3f dissolve).
- **15s:** play the full result uninterrupted (reference: 40s).
- **A-roll notes:** small clean sans beside the head, letters filling in scattered order over ~0.5s;
  lists build one line per spoken point. No running captions in the reference.
- **Punch:** hook lines push 3-8%/s; calm lines static or ~1%/s; change framing between thoughts.
- **Screen:** straight cut to a window on a dark plate, zoomed to the control being named.
  Presenter card on the right: ~17.5% of width, ~70% of height, rounded, soft shadow, ~3% margin.
- **Proof on screen:** while explaining, inset or cut to result clips.
- **Show failures:** put rejected versions next to the feedback that fixed them.
- **End:** a second variant of the result as the reward for staying.

## Parameters
Teaser count and length, card side/size/radius, note face and position, punch rate.

## When to use it
Build-in-public and how-to videos (SystemLab, Smart System Guy style work). Not for faceless
documentaries or Shorts. The card must not cover the UI being discussed (the reference's card hides
part of several screens).

## Workflow integration
Edit stage (CutLab or Remotion). Needs the finished demo before the tutorial is cut.

## Improvements over the original
- Reframe the screen so the card never hides a control.
- Check note size on a phone; the reference notes are small.
- Whether this raises retention is untested for us.

## Combines with
`quiet-lower-third`, `floating-ui-card`.
