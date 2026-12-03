/**
 * Masked Section Wipe — pure progress and mask math.
 * Doc: ./masked-section-wipe.md · Component: ./masked-section-wipe.tsx
 *
 * Side-effect free: bundled into the browser build, and runs under
 * `node --experimental-strip-types` for its self-check.
 */

export type WipeDirection = "up" | "down" | "left" | "right";

export type WipeOpts = {
  /** Frame the wipe starts. */
  at: number;
  /** Frames the panel takes to cross the frame. */
  durationInFrames: number;
  direction?: WipeDirection;
  /**
   * Fraction of the travel the panel spends fully covering the frame. The content
   * swap happens inside this window, which is what makes the cut invisible.
   */
  holdFraction?: number;
};

/** Where the wipe is: 0 before, 1 after, with a covering plateau in the middle. */
export type WipeState = {
  /** 0 to 1 across the whole wipe including the hold. */
  progress: number;
  /** 0 to 1 how much of the frame the panel covers. */
  coverage: number;
  /** True once the swap should have happened — flip your content on this. */
  swapped: boolean;
};

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const wipeState = (frame: number, opts: WipeOpts): WipeState => {
  const { at, durationInFrames, holdFraction = 0.18 } = opts;
  if (durationInFrames <= 0) {
    return { progress: frame >= at ? 1 : 0, coverage: 0, swapped: frame >= at };
  }

  const progress = clamp01((frame - at) / durationInFrames);
  const hold = clamp01(holdFraction);
  const inEnd = (1 - hold) / 2;
  const outStart = inEnd + hold;

  let coverage: number;
  if (progress <= inEnd) {
    coverage = easeInOut(inEnd === 0 ? 1 : progress / inEnd);
  } else if (progress < outStart) {
    coverage = 1;
  } else {
    coverage = 1 - easeInOut((progress - outStart) / (1 - outStart));
  }

  // Swap at the midpoint of the covering plateau — maximum cover, zero chance of
  // the outgoing content being visible on either side of it.
  return { progress, coverage, swapped: progress >= (inEnd + outStart) / 2 };
};

/**
 * CSS inset() for the covering panel. `softness` in px feathers the leading edge;
 * a hard-edged panel reads as a slide, a feathered one reads as a sweep.
 */
export const wipeInset = (coverage: number, direction: WipeDirection = "up"): string => {
  const gap = `${(1 - coverage) * 100}%`;
  switch (direction) {
    case "up":
      return `${gap} 0% 0% 0%`;
    case "down":
      return `0% 0% ${gap} 0%`;
    case "left":
      return `0% ${gap} 0% 0%`;
    case "right":
      return `0% 0% 0% ${gap}`;
  }
};

/** Assert-based self-check. Runner: ./masked-section-wipe.check.ts */
export const selfCheck = (): void => {
  const assert = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(`masked-section-wipe: ${msg}`);
  };

  const o: WipeOpts = { at: 100, durationInFrames: 40 };

  // Before and after
  assert(wipeState(0, o).coverage === 0, "should be clear before it starts");
  assert(wipeState(99, o).coverage === 0, "should be clear one frame before");
  assert(wipeState(140, o).coverage === 0, "should be clear once complete");
  assert(wipeState(999, o).coverage === 0, "should stay clear well past the end");
  assert(!wipeState(99, o).swapped, "should not have swapped before starting");
  assert(wipeState(140, o).swapped, "should have swapped by the end");

  // Fully covers somewhere in the middle
  let peak = 0;
  for (let f = 100; f <= 140; f++) peak = Math.max(peak, wipeState(f, o).coverage);
  assert(peak === 1, `should reach full cover, peaked at ${peak}`);

  // The swap happens while fully covered — this is the whole point
  for (let f = 100; f <= 140; f++) {
    const a = wipeState(f, o);
    const b = wipeState(f + 1, o);
    if (!a.swapped && b.swapped) {
      assert(b.coverage === 1, `swap happened at coverage ${b.coverage}, must be 1`);
    }
  }

  // Coverage never leaves 0..1
  for (let f = 90; f <= 150; f++) {
    const c = wipeState(f, o).coverage;
    assert(c >= 0 && c <= 1, `coverage out of range at frame ${f}: ${c}`);
  }

  // Rises then falls, never oscillates
  let rising = true;
  let prev = 0;
  for (let f = 100; f <= 140; f++) {
    const c = wipeState(f, o).coverage;
    if (rising && c < prev - 1e-9) rising = false;
    else if (!rising) assert(c <= prev + 1e-9, `coverage rose again after falling at frame ${f}`);
    prev = c;
  }
  assert(!rising, "coverage should come back down");

  // Degenerate duration behaves like a hard cut
  const instant = wipeState(100, { at: 100, durationInFrames: 0 });
  assert(instant.swapped && instant.coverage === 0, "zero duration should be a hard cut");

  // A zero hold still reaches full cover at exactly one point
  let zeroPeak = 0;
  for (let f = 100; f <= 140; f++)
    zeroPeak = Math.max(zeroPeak, wipeState(f, { ...o, holdFraction: 0 }).coverage);
  assert(Math.abs(zeroPeak - 1) < 1e-6, `zero hold should still touch full cover, got ${zeroPeak}`);

  // Insets
  assert(wipeInset(0, "up") === "100% 0% 0% 0%", "no coverage should inset fully");
  assert(wipeInset(1, "up") === "0% 0% 0% 0%", "full coverage should inset to nothing");
  assert(wipeInset(0.5, "left") === "0% 50% 0% 0%", "left wipe should inset from the right");

  console.log("masked-section-wipe: all checks passed — swap occurs at full coverage");
};
