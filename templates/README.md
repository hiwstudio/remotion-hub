Reusable Remotion composition templates. When a composition pattern works well (caption style, title system, data scene), copy it here with a short header comment saying what it's for and what props it takes.

## Proven projects to copy from

- **Channel outro / end screen** — `C:\Users\ALLTRON\remotion-projects\recap-lab-outro`
  5s branded end screen, 1920x1080. Pattern worth reusing for any channel: brand tokens +
  shared easings in `src/brand.ts`; logo rebuilt as animated SVG (ring draws, mark pops) instead
  of fading a PNG; all copy exposed as props; reserved slots for YouTube's subscribe + watch-next
  end-screen elements; no fade-out on the final frame. Local font loaded via `FontFace` +
  `delayRender`. Audio deliberately left unnormalized — the host video's master pass owns loudness.
