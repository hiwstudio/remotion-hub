/**
 * Sub-Perceptual Camera — pure transform math.
 * Doc: ./sub-perceptual-camera.md · Component: ./sub-perceptual-camera.tsx
 *
 * Side-effect free: bundled into the browser build, and runs under
 * `node --experimental-strip-types` for its self-check.
 */

export type CameraOpts = {
  /** Total scale gained across the whole clip. 0.03 = a 3% push. */
  amount?: number;
  /** "in" pushes toward the viewer, "out" pulls back. */
  direction?: "in" | "out";
  /** Horizontal drift in px across the clip. */
  driftX?: number;
  /** Vertical drift in px across the clip. */
  driftY?: number;
  /**
   * Parallax multiplier for this layer. 1 = the camera itself. Backgrounds take
   * <1, foregrounds >1. This is what turns one camera into depth.
   */
  depth?: number;
  /**
   * Ease the push instead of running it linearly. A linear push is perceptible as
   * a mechanical creep; an eased one reads as settling.
   */
  ease?: boolean;
};

/** The ceiling above which a push stops being subliminal and becomes a visible zoom. */
export const PERCEPTIBILITY_LIMIT = 0.06;

export type CameraTransform = { scale: number; x: number; y: number };

/**
 * Ease-out applied across the WHOLE clip, not an entrance. Most of the movement
 * happens early and it settles toward the end, which is why it stays unnoticed —
 * a constant-rate move is what the eye catches.
 */
const easeWhole = (t: number) => 1 - Math.pow(1 - t, 1.8);

export const cameraTransform = (
  frame: number,
  durationInFrames: number,
  opts: CameraOpts = {},
): CameraTransform => {
  const {
    amount = 0.03,
    direction = "in",
    driftX = 0,
    driftY = 0,
    depth = 1,
    ease = true,
  } = opts;

  if (durationInFrames <= 0) return { scale: 1, x: 0, y: 0 };

  const raw = Math.min(Math.max(frame / durationInFrames, 0), 1);
  const t = ease ? easeWhole(raw) : raw;
  const signed = direction === "in" ? amount : -amount;

  return {
    scale: 1 + signed * t * depth,
    x: driftX * t * depth,
    y: driftY * t * depth,
  };
};

export const toCss = (t: CameraTransform): string =>
  `translate(${t.x}px, ${t.y}px) scale(${t.scale})`;

/**
 * True when the configured move would be visible as a zoom rather than felt as
 * momentum. Call it in a composition self-check — the whole point of the template
 * is the restraint, so exceeding it should fail a build, not pass silently.
 */
export const isPerceptible = (opts: CameraOpts = {}): boolean => {
  const { amount = 0.03, depth = 1 } = opts;
  return Math.abs(amount * depth) > PERCEPTIBILITY_LIMIT;
};

/** Assert-based self-check. Runner: ./sub-perceptual-camera.check.ts */
export const selfCheck = (): void => {
  const assert = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(`sub-perceptual-camera: ${msg}`);
  };

  const D = 1800;

  // Endpoints
  const start = cameraTransform(0, D);
  const end = cameraTransform(D, D);
  assert(start.scale === 1, `should start at scale 1, got ${start.scale}`);
  assert(Math.abs(end.scale - 1.03) < 1e-9, `should end at 1.03, got ${end.scale}`);

  // Clamped beyond the ends — a still rendered past the duration must not explode
  assert(cameraTransform(D * 3, D).scale === end.scale, "should clamp past the end");
  assert(cameraTransform(-50, D).scale === 1, "should clamp before the start");

  // Monotonic
  let prev = -Infinity;
  for (let i = 0; i <= D; i += 30) {
    const s = cameraTransform(i, D).scale;
    assert(s >= prev, `scale must not go backwards at frame ${i}`);
    prev = s;
  }

  // Eased front-loads: past halfway by the midpoint
  const mid = cameraTransform(D / 2, D).scale - 1;
  const total = end.scale - 1;
  assert(mid > total * 0.5, `eased push should front-load, got ${mid} of ${total}`);

  // Linear really is linear
  const linMid = cameraTransform(D / 2, D, { ease: false }).scale - 1;
  assert(Math.abs(linMid - total / 2) < 1e-9, `linear midpoint should be half, got ${linMid}`);

  // Direction
  assert(cameraTransform(D, D, { direction: "out" }).scale < 1, "pull-out should shrink");

  // Depth scales the move; a background at depth 0 never moves
  assert(cameraTransform(D, D, { depth: 0 }).scale === 1, "depth 0 should be static");
  assert(
    cameraTransform(D, D, { depth: 2 }).scale > cameraTransform(D, D, { depth: 1 }).scale,
    "greater depth should move more",
  );

  // Drift
  const drift = cameraTransform(D, D, { driftX: 40, driftY: -20 });
  assert(Math.abs(drift.x - 40) < 1e-9, `driftX should reach 40, got ${drift.x}`);
  assert(Math.abs(drift.y + 20) < 1e-9, `driftY should reach -20, got ${drift.y}`);
  assert(cameraTransform(0, D, { driftX: 40 }).x === 0, "drift should start at 0");

  // Degenerate duration
  assert(cameraTransform(10, 0).scale === 1, "zero duration should be identity");

  // The restraint guard
  assert(!isPerceptible({ amount: 0.03 }), "3% should not be perceptible");
  assert(isPerceptible({ amount: 0.12 }), "12% should be flagged perceptible");
  assert(isPerceptible({ amount: 0.04, depth: 2 }), "depth should count toward the limit");

  assert(toCss(start).includes("scale(1)"), "css should serialise the scale");

  console.log(
    `sub-perceptual-camera: all checks passed — limit ${PERCEPTIBILITY_LIMIT}, eased front-load verified`,
  );
};
