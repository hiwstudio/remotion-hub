# Template schema

One file per template: `templates/<kebab-slug>.md`. Keep it under ~80 lines — agents read these at production time. Every field is required; write "none" rather than deleting a heading.

```markdown
---
name: <Descriptive name>
type: motion | transition | text | intro-outro | camera | layout | effect | editing-pattern | cinematic
best_for: <content types this suits, comma separated>
aspect: 16:9 | 9:16 | both
tools: <remotion | ffmpeg | both> + any packages
source: references/<slug>  (or "original" if we invented it)
status: proven | untested
---

## What it is
One paragraph: the mechanism, in plain terms.

## Why it works
The function it serves — what it does to attention, comprehension, or emotion. This is the part
that makes it reusable; without it the template is just a recipe.

## How it works
The actual construction: elements, layer order, the animated properties, easing, and the frame
timings (at 30fps). Numbers, not adjectives. Include a code sketch when it's a Remotion pattern.

## Parameters
The knobs, with sane defaults — durations, sizes, colours (as brand tokens, never hardcoded),
counts, direction. A template with no parameters isn't modular.

## When to use it
The situations it fits — and, explicitly, when NOT to use it.

## Workflow integration
Which stage it plugs into (composition build, overlay layer, assembly), what it needs upstream
(Timing Map beats, an asset, a colour token), and what it hands downstream.

## Improvements over the original
What we changed and why. At least one concrete item.

## Combines with
Other templates it stacks with; any it conflicts with.
```

## Rules

- **Brand-agnostic.** Templates take colours/fonts from the project's style bible as parameters. Never bake in one channel's palette.
- **Timing in frames at 30fps**, with the seconds in brackets — Remotion compositions are frame-based.
- **Proven vs untested.** Mark `proven` only once it has shipped in a real render. Untested templates are allowed; lying about them is not.
- **Reusable code goes next to the doc** when it's a real Remotion component: `templates/<slug>.tsx`, imported into projects rather than copy-pasted.
