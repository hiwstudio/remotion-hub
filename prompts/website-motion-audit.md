# Prompt: website motion + Remotion audit

Paste into any agent session inside a website project. It assumes the agent already knows the site.

---

I've upgraded my workflow with a complete motion system for websites — both Remotion integration and a UI-motion tooling ladder — and I want you to audit this site against all of it.

THE RULES OF THE SETUP:

A) UI motion (making the interface itself feel alive) — smallest tool first:
   1. CSS transitions/animations — default for hover, focus, entrances, simple polish.
   2. Motion (framer-motion) — React springs, scroll-linked or viewport-triggered animation, layout animation, gestures.
   3. GSAP — only for complex multi-element timeline choreography the first two can't express. Lottie — only for designer-supplied vector animations.
   Remotion is NEVER used for UI motion.

B) Remotion on websites — exactly two legit uses:
   1. Rendered video assets — a Remotion-produced mp4/webm as hero background, product demo, or feature showcase, embedded as a file.
   2. @remotion/player — embedded live composition for data-driven or personalized video sections.

C) One motion language everywhere: the same spring character, stagger, and easing values across UI motion AND any Remotion videos.

You already know this website — its purpose, audience, pages, and design. With that knowledge:

1. Audit the site page by page for BOTH tracks:
   - UI motion: where is the site static or lifeless, and which rung of the ladder fixes each spot? Also flag existing animation that's over-engineered.
   - Remotion: every spot where use 1 or 2 would genuinely make the site better — heroes, product demos, feature explainers, data/stats sections.
2. For each suggestion: which tool, what it would look like, and why it beats the current version.
3. Define the shared motion language for this site (easing, spring settings, stagger timing, durations) as tokens both the UI code and any Remotion compositions will use.
4. Rank everything by impact vs effort, and flag anywhere motion or video would HURT (load time, distraction, accessibility, mobile). Honest calls — the goal is alive, not busy.
5. Don't build anything yet. Give me the ranked plan first; I'll pick what we implement.
