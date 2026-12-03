/**
 * Word-Locked Annotation — pure timing and path math.
 * Doc: ./word-locked-annotation.md · Components: ./word-locked-annotation.tsx
 *
 * Every function takes the frame of the SPOKEN WORD from the Timing Map.
 * Circles and underlines START on it; stamps and dropped artifacts LAND on it.
 * Side-effect free.
 */

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Seeded pseudo-noise: renders must be identical on every run. */
const noise = (i: number, seed: number) => Math.sin(i * 0.9 + seed * 12.9) * 0.6 + Math.sin(i * 0.37 + seed * 4.3) * 0.4;

/** Pen stroke progress 0..1. Reference: circle ~9f, underline ~13f at 30fps. */
export const drawProgress = (frame: number, word: number, duration = 9): number => {
  const t = clamp01((frame - word) / duration);
  return t * t * (3 - 2 * t);
};

const toPath = (pts: [number, number][]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** A slightly wobbly ellipse that overshoots its start, like a real marker circle. */
export const handEllipse = (cx: number, cy: number, rx: number, ry: number, seed = 1): string => {
  const N = 72;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    const a = -Math.PI * 0.62 + k * Math.PI * 2 * 1.12;
    const r = 1 + 0.025 * noise(i * 0.25, seed) + 0.05 * (k - 0.5);
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return toPath(pts);
};

export const handLine = (x1: number, y1: number, x2: number, y2: number, wobble = 3, seed = 1): string => {
  const N = 24;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    pts.push([x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + wobble * noise(i * 0.4, seed)]);
  }
  return toPath(pts);
};

/** Stamp: falls for `lead` frames so that contact is exactly on `word`, then a short flash. */
export const stampPose = (frame: number, word: number, lead = 3, flashFrames = 7) => {
  if (frame < word - lead) return { opacity: 0, scale: 1.6, blur: 8, flash: 0 };
  const t = clamp01((frame - (word - lead)) / lead);
  const since = frame - word;
  return {
    opacity: 0.35 + 0.65 * t,
    scale: 1.6 - 0.6 * t * t,
    blur: 8 * (1 - t),
    flash: since >= 0 && since < flashFrames ? 1 - since / flashFrames : 0,
  };
};

/** A print or paper dropping onto the world, sharp and settled on `word`. */
export const dropPose = (frame: number, word: number, duration = 10) => {
  const t = clamp01((frame - (word - duration)) / duration);
  const e = 1 - (1 - t) ** 3;
  return {
    opacity: clamp01(t / 0.7),
    /** Multiply by the artifact's height. */
    lift: -0.35 * (1 - e),
    blur: 10 * (1 - e),
    tilt: 6 * (1 - e),
    scale: 1.08 - 0.08 * e,
  };
};

/** Assert-based self-check. Runner: ./word-locked-annotation.check.ts */
export const selfCheck = (): void => {
  const assert = (c: boolean, m: string) => {
    if (!c) throw new Error(`word-locked-annotation: ${m}`);
  };
  assert(drawProgress(99, 100) === 0 && drawProgress(100, 100) === 0, "nothing drawn before the word");
  assert(drawProgress(101, 100) > 0, "stroke starts on the word");
  assert(drawProgress(109, 100) === 1, "circle completes in 9f");
  assert(stampPose(96, 100).opacity === 0, "stamp hidden before its fall");
  const hit = stampPose(100, 100);
  assert(hit.scale === 1 && hit.blur === 0 && hit.flash === 1, "stamp must make contact on the word");
  assert(stampPose(107, 100).flash === 0, "flash ends");
  assert(dropPose(89, 100).opacity === 0, "artifact hidden before drop");
  const land = dropPose(100, 100);
  assert(land.blur === 0 && land.lift === -0 && land.scale === 1, "artifact settled on the word");
  assert(handEllipse(0, 0, 100, 40, 3) === handEllipse(0, 0, 100, 40, 3), "paths must be deterministic");
  assert(handEllipse(0, 0, 100, 40, 3) !== handEllipse(0, 0, 100, 40, 4), "seed should vary the stroke");
  assert(!handLine(0, 0, 100, 0).includes("NaN"), "no NaN in paths");
  console.log("word-locked-annotation: all checks passed — strokes start, stamps and drops land, on the word");
};
