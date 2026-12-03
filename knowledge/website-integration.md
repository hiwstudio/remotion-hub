# Remotion & motion on websites

## Remotion appears on websites in exactly two ways

1. **Rendered video assets** — a Remotion-produced mp4/webm embedded as a file: hero background, product demo, feature showcase.
2. **`@remotion/player`** — an embedded live composition for data-driven or personalized video sections (props-driven, renders in the browser). See the official `remotion-saas` skill.

**Never use Remotion for UI motion.** Remotion is frame-timeline video; websites are event-driven (scroll, hover, viewport, gestures).

## UI-motion tooling ladder (smallest tool first)

1. **CSS transitions/animations** — default: hover, focus, entrances, simple polish. Free, no JS.
2. **Motion (framer-motion)** — React springs, scroll-linked/viewport-triggered animation, layout animation, gestures.
3. **GSAP** — only for complex multi-element timeline choreography the first two can't express.
4. **Lottie** — only for designer-supplied vector animations.

## One motion language

Videos and sites share the same motion VALUES — spring character, stagger timing, easing, durations — defined as tokens from the project's style bible, used by both UI code and Remotion compositions. Carry the values across, never the framework.

## Proactive rule

When building a website, actively look for natural spots for the two legit Remotion uses (heroes, demos, data sections) and suggest them — suggest, don't silently build. Also flag where motion/video would HURT (load, distraction, a11y, mobile).
