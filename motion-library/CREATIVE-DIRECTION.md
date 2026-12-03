# Creative direction — how the Motion Library thinks

Read this before `SELECTION.md`. Selection tells you which template fits a beat. This tells you
whether a template is even the right answer, and what the scene is missing. Timing numbers and
the five motion languages live in `knowledge/motion-craft.md` — do not re-derive them here.

The library's failure mode is assembling. Given six beats it will produce six competent
compositions of the templates it already owns, pass every self-check, and look like a slide deck
with easing. Everything below exists to prevent that.

---

## The standard

Not "clean". Not "on-brand". The bar is: **a viewer should read quality off the motion before
they parse a single word.** If a frame would be equally well served by a PowerPoint transition,
it has failed, no matter what the checks say.

---

## Diagnose before you build

Every scene gets interrogated. Answer these in writing, per beat, before touching a composition:

1. **What is this beat's *argument*?** Not its text — its point. The visual has to carry that,
   not decorate it.
2. **What is the hero of this frame?** Every premium frame has one dominant visual element.
   If the answer is "the sentence", the frame is probably under-designed.
3. **What is missing?** Name the asset that would make this scene obviously better if it existed.
4. **Should this be visualised rather than displayed?** A number, a comparison, a relationship, a
   process, a before/after — all of these are diagrams waiting to happen. Text that *describes*
   a structure is a missed diagram.
5. **Where is the depth?** Flat elements on a flat ground read as cheap. What is in front, what is
   behind, what casts a shadow, what is out of focus.
6. **Can the transition be more elegant?** A hard swap between two beats is the default and the
   default is rarely the best answer.
7. **What is the eye doing?** Trace the path a viewer's attention takes across the beat. If it has
   nowhere to go, or everywhere, the composition is not finished.
8. **Does this frame look like our brand from a thumbnail?** Recognisable at a glance, or generic
   dark-mode tech?

A beat that cannot answer 2 and 3 is not ready to build.

---

## Density is most of the difference

Measured against `references/ref-001` (see its `ANALYSIS.md`): essentially **no frame in the
reference is bare type on a ground.** Every scene composes real assets — product screenshots,
floating UI mockups on tilted soft-shadowed cards, photoreal 3D renders, app icons on connector
rails, textured backgrounds, decorative shapes.

The premium quality read is roughly **70% art direction and asset density, 30% motion technique.**
This is the single most important finding in the library. Adding more easing to an empty frame
does not fix an empty frame.

Consequence: when a beat has no asset, that is a **gap to fill**, not a constraint to design
around. See `ASSET-REQUESTS.md`. Placeholders and "we'll do it with type instead" are how a piece
ends up looking functional.

---

## Composition rules worth stealing

Extracted from the reference with frame evidence, not impression:

- **Hero occupies the upper half; type takes the lower third.** The image argues, the words caption.
- **Cards float.** Soft, large-radius drop shadow, slight perspective tilt, never flush to the ground.
- **Connector rails with terminal dots** link elements into a relationship. Right-angle routing with
  a small circle at each terminus reads as "system", and it is cheap.
- **One warm/bright accent, used scarcely**, against an otherwise neutral field. Scarcity is what
  makes it read as signal.
- **Mixed weight inside a single sentence** — the key phrase bold or italic, secondary words in a
  muted tone. Emphasis lives in the copy's markup, not in hand-styling.
- **Background is never plain.** A faint grid, a soft gradient sweep, or a decorative curve — always
  something, always well under the content's contrast.
- **Progressive bullet reveals** with a glyph, one item at a time, rather than a block of list.

## Motion rules worth stealing

- **Word accretion carries a value ramp.** The newest word enters at the lightest value and darkens
  as it settles, leaving a gradient across the last few words. Words that all pop at full opacity
  read mechanical. This is the cheapest single upgrade available to a typography-led piece.
- **Section changes are covered, not cut.** Most of what scene-detection reads as cuts in the
  reference are masked sweeps — which is why it feels continuous rather than assembled.
- **Sub-perceptual camera under everything.** Never a visible zoom; never fully static either.
- **Sound is sparse and motivated.** A cue marks a structural event, never every transition.

---

## When to request an asset instead of compromising

Request whenever the honest answer to "what would make this scene better" is a thing that does not
exist yet: an illustration, icon, infographic, chart, product render, diagram, UI mockup, texture,
or decorative element.

Do not:
- ship a beat as bare type because no asset exists,
- substitute a wireframe for an illustration and call it minimalism,
- use a placeholder in a render that a human will review as if it were final.

Do: write the request into the project's asset-request file, keep building everything that does not
depend on it, and state plainly which beats are waiting on assets.

---

## Definition of done for a scene

- Its argument is carried by a visual, not only by its sentence.
- It has a hero element and a clear eye path.
- It has depth: at least two planes, and something casting a shadow.
- Its entrance and exit are designed, not defaults.
- It would survive being seen next to the reference without looking thin.
