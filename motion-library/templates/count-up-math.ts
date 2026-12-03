/**
 * Decelerating Count-Up — pure value and formatting logic.
 * Doc: ./decelerating-count-up.md · Component: ./decelerating-count-up.tsx
 *
 * Side-effect free: bundled into the browser build, and runs under
 * `node --experimental-strip-types` for its self-check.
 */

export type CountUpOpts = {
  from?: number;
  to: number;
  /** Frames the count takes. */
  durationInFrames: number;
  /**
   * Deceleration strength. 1 = linear. Higher lands sooner and crawls in.
   * Measured from ref-001: steps of +14, +13, +2 over the last three samples,
   * which sits around 3.
   */
  power?: number;
  /** Round to this many decimals. */
  decimals?: number;
  /** Snap to multiples of this while counting (e.g. 1 for integers, 5 for coarse ticks). */
  step?: number;
};

/**
 * Value at `frame`, easing out to land EXACTLY on `to`.
 *
 * The exactness matters: an eased interpolation that stops at 62.97 and gets
 * rounded for display will flicker between 62 and 63 on adjacent frames. Past
 * the duration this returns `to` itself, not an approximation of it.
 */
export const countUpValue = (frame: number, opts: CountUpOpts): number => {
  const { from = 0, to, durationInFrames, power = 3, decimals = 0, step } = opts;
  if (durationInFrames <= 0) return to;
  if (frame >= durationInFrames) return to;
  if (frame <= 0) return from;

  const t = frame / durationInFrames;
  const eased = 1 - Math.pow(1 - t, power);
  let v = from + (to - from) * eased;

  if (step && step > 0) {
    const snapped = Math.round(v / step) * step;
    // Never let snapping reach the final value early — the landing should be a beat.
    v = to > from ? Math.min(snapped, to - step) : Math.max(snapped, to + step);
    if ((to > from && v < from) || (to < from && v > from)) v = from;
  }

  const m = Math.pow(10, decimals);
  return Math.round(v * m) / m;
};

/**
 * Format a value with its unit as a SINGLE non-breaking run.
 *
 * ref-001's ceiling: "20 times" is two separate text runs there, so the number
 * and its unit can wrap apart mid-count and the layout jumps. Joining with a
 * non-breaking space fixes it at the data layer rather than with CSS.
 */
export const formatValue = (
  value: number,
  opts: { decimals?: number; prefix?: string; suffix?: string; unit?: string; group?: boolean } = {},
): string => {
  const { decimals = 0, prefix = "", suffix = "", unit, group = true } = opts;
  const fixed = value.toFixed(decimals);
  const [whole, frac] = fixed.split(".");
  const grouped = group ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : whole;
  const num = frac ? `${grouped}.${frac}` : grouped;
  //   = non-breaking space
  return `${prefix}${num}${suffix}${unit ? ` ${unit}` : ""}`;
};

/** Assert-based self-check. Runner: ./decelerating-count-up.check.ts */
export const selfCheck = (): void => {
  const assert = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(`decelerating-count-up: ${msg}`);
  };

  const o: CountUpOpts = { to: 63, durationInFrames: 30 };

  // Endpoints are exact
  assert(countUpValue(0, o) === 0, "frame 0 should be `from`");
  assert(countUpValue(30, o) === 63, "final frame should land exactly on `to`");
  assert(countUpValue(999, o) === 63, "past the end should hold `to`");
  assert(countUpValue(-5, o) === 0, "before the start should hold `from`");

  // Monotonic and decelerating
  let prev = -Infinity;
  const deltas: number[] = [];
  for (let i = 0; i <= 30; i++) {
    const v = countUpValue(i, o);
    assert(v >= prev, `count must not go backwards at frame ${i}`);
    if (i > 0) deltas.push(v - prev);
    prev = v;
  }
  const early = deltas.slice(0, 5).reduce((a, b) => a + b, 0);
  const late = deltas.slice(-5).reduce((a, b) => a + b, 0);
  assert(early > late, `should decelerate: early ${early} must exceed late ${late}`);

  // Linear power really is linear
  const lin = countUpValue(15, { to: 100, durationInFrames: 30, power: 1 });
  assert(Math.abs(lin - 50) < 0.5, `power 1 at halfway should be ~50, got ${lin}`);

  // Counting down works
  assert(countUpValue(30, { from: 100, to: 10, durationInFrames: 30 }) === 10, "should count down");
  const mid = countUpValue(10, { from: 100, to: 10, durationInFrames: 30 });
  assert(mid < 100 && mid > 10, `descending midpoint out of range: ${mid}`);

  // Degenerate duration must not divide by zero
  assert(countUpValue(0, { to: 42, durationInFrames: 0 }) === 42, "zero duration should return `to`");

  // Step snapping never reaches the target early
  for (let i = 0; i < 30; i++) {
    assert(
      countUpValue(i, { to: 20, durationInFrames: 30, step: 4 }) < 20,
      `stepped count hit the target early at frame ${i}`,
    );
  }
  assert(countUpValue(30, { to: 20, durationInFrames: 30, step: 4 }) === 20, "stepped should land");

  // Decimals
  assert(
    countUpValue(30, { to: 6.8, durationInFrames: 30, decimals: 1 }) === 6.8,
    "decimals should land exactly",
  );

  // Formatting keeps number and unit together
  const f = formatValue(20, { unit: "times" });
  assert(f === "20 times", `unit should join with a non-breaking space, got ${JSON.stringify(f)}`);
  assert(!f.includes(" "), "formatted output must contain no breaking space");
  assert(formatValue(1234567) === "1,234,567", "should group thousands");
  assert(formatValue(1234, { group: false }) === "1234", "grouping should be disableable");
  assert(formatValue(6.8, { decimals: 1, suffix: "x" }) === "6.8x", "suffix should attach");
  assert(formatValue(49, { prefix: "$" }) === "$49", "prefix should attach");

  console.log("decelerating-count-up: all checks passed — endpoints exact, monotonic, decelerating");
};
