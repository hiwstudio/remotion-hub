# Template selection

How a production picks templates from this library. Applies at the shot-list stage, after the style bible exists and the Timing Map is measured.

## Order of operations

1. **Read the brief and style bible first.** Tone, audience, platform, aspect ratio, and the motion language (easing character, stagger) are the filters. Never open the library first and design backwards from a template you liked.
2. **Filter INDEX.md** by `type` needed, `aspect`, and `best_for` against the content type.
3. **Shortlist 2–3**, then choose on fit to the *emotional* register, not novelty.
4. **Check `Combines with`** before stacking. Conflicting templates fight; the doc says which.
5. **Record the choice** in the project's shot list with the template slug, so the render is traceable to the pattern.

## Motion language first

Pick **one** language from `knowledge/motion-craft.md` before you open a template. Mixing
languages is the same failure as mixing templates.

| Language | When the brief sounds like | Timing regime |
|---|---|---|
| Editorial | Calm explainer, essay, investigation | Watched video, high damping |
| Cinematic / documentary | Atmosphere, interviews, architecture, history | Watched video, slow camera, quiet overlays |
| Product / SaaS | App/UI is the subject | UI 100–500ms |
| Kinetic / social | Short-form energy, type as performer | Watched video, on-beat, bounce allowed |
| Data / infographic | Numbers, systems, proof | Watched video, one number at a time |

Luxury / tech / handmade / experimental are **modifiers** (palette, texture, exaggeration),
not extra languages.

## Matching heuristics

| Signal in the brief | Reach for |
|---|---|
| Fast, punchy, short-form retention | Kinetic language. High cuts-per-min editing patterns, snap/whip transitions, kinetic text |
| Explanatory, data, calm authority | Editorial or data language. Slow reveals, staggered entrances, diagrammatic layouts, minimal transitions |
| Emotional / documentary | Cinematic language. Slow camera moves, long holds, cross-dissolves, restrained typography |
| Narrated story with real photos, documents or places | `continuous-world-documentary` (one world, one camera, hits on the spoken word) |
| Product is on screen | Product/SaaS language. UI-regime durations, floating cards |
| Brand moment (intro, outro, sting) | Intro-outro templates, mark animations, progress-bar/underline devices |
| Overlays on real footage | Cinematic or editorial. `quiet-lower-third` (untested), callouts, caption treatments — quiet, title-safe |

## Hard rules

- **One dominant motion language per video.** Mixing three unrelated template styles is the fastest route to AI-slop incoherence. Pick one primary, at most one secondary for contrast.
- **Every template instance needs a motivated purpose.** If you can't say why this transition is here, use a cut.
- **Parameters come from the style bible**, never a template's example values — that's what stops every video looking identical.
- **Vary within a video.** Reusing one text animation for twelve callouts reads as a loop. Stagger the parameters or alternate two templates.
- **`untested` templates** get flagged to the user before shipping, not discovered in QA.

## Growing the library

Recommendations improve as templates accumulate; nothing here needs changing when a template is added. If the library outgrows a readable INDEX (~40+ rows), split INDEX.md by `type` and add a machine-readable `index.json` for engines to query — not before.
