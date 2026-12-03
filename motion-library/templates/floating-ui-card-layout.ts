/**
 * Floating UI Card — pure layout/appearance logic.
 * Component: ./floating-ui-card.tsx · Doc: ./floating-ui-card.md
 *
 * No JSX and no Remotion imports, so this runs directly under Node
 * (`node floating-ui-card-layout.check.ts`). Keep it side-effect free — it gets
 * webpack-bundled into browser builds.
 */

export type ShadowPreset = "lifted" | "flat" | "none";
export type Tone = "light" | "dark";

export type StackItem = {
  /** 0 = front card; higher = further back. */
  depth: number;
  dx: number;
  dy: number;
  scale: number;
  opacity: number;
  /** Frames after the group's entrance that this card starts. */
  delay: number;
  zIndex: number;
};

export type StackOptions = {
  offsetX: number;
  offsetY: number;
  scaleStep: number;
  opacityStep: number;
  /** Frames between consecutive cards entering. */
  stagger: number;
};

export const STACK_DEFAULTS: StackOptions = {
  offsetX: 34,
  offsetY: 26,
  scaleStep: 0.03,
  opacityStep: 0.15,
  stagger: 7,
};

/**
 * Geometry for a stack of `count` cards, front card first.
 *
 * Back cards sit up and to the right (matching how stacked pages read) and enter
 * FIRST — the stack builds backward-to-forward so the front card, which carries the
 * actual content, is the last thing to land.
 */
export const stackLayout = (count: number, opts: Partial<StackOptions> = {}): StackItem[] => {
  const o = { ...STACK_DEFAULTS, ...opts };
  const n = Math.max(1, Math.floor(count));
  const maxDepth = n - 1;

  return Array.from({ length: n }, (_, depth) => ({
    depth,
    dx: depth * o.offsetX,
    dy: depth * -o.offsetY,
    scale: 1 - depth * o.scaleStep,
    opacity: Math.max(0, 1 - depth * o.opacityStep),
    delay: (maxDepth - depth) * o.stagger,
    zIndex: n - depth,
  }));
};

/**
 * How far the stack reaches past the front card's box.
 *
 * The group container is sized to the front card, so back cards overhang it. Centring
 * the container therefore centres the *front card*, not the stack — the cluster reads
 * as sitting off to one side. Shift the group by half this extent to centre what the
 * eye actually sees.
 */
export const stackExtent = (items: StackItem[]): { dx: number; dy: number } => {
  const dx = items.reduce((m, i) => Math.max(m, Math.abs(i.dx)), 0);
  const dy = items.reduce((m, i) => Math.max(m, Math.abs(i.dy)), 0);
  const signX = items.some((i) => i.dx > 0) ? 1 : -1;
  const signY = items.some((i) => i.dy > 0) ? 1 : -1;
  return { dx: (dx * signX) / 2, dy: (dy * signY) / 2 };
};

export type ShadowStyle = {
  boxShadow?: string;
  /** Hairline rim — the only thing that separates a card from a dark ground. */
  border?: string;
};

/**
 * Two-layer shadow: a large soft one for lift, a tight one for contact. The contact
 * layer is what stops a card reading as pasted-on.
 *
 * On a dark ground a dark shadow is invisible, so `dark` raises opacity and adds a
 * light hairline rim instead of pretending the shadow still works.
 */
export const shadowFor = (
  preset: ShadowPreset,
  tone: Tone = "light",
  elevation = 1,
): ShadowStyle => {
  if (preset === "none") return {};

  const e = Math.max(0, elevation);
  const dark = tone === "dark";
  const big = dark ? 0.55 : 0.28;
  const contact = dark ? 0.4 : 0.16;

  if (preset === "flat") {
    return {
      boxShadow: `0 ${Math.round(10 * e)}px ${Math.round(24 * e)}px rgba(0,0,0,${big * 0.6})`,
      border: dark ? "1px solid rgba(255,255,255,0.10)" : undefined,
    };
  }

  return {
    boxShadow:
      `0 ${Math.round(30 * e)}px ${Math.round(60 * e)}px rgba(0,0,0,${big}), ` +
      `0 ${Math.round(4 * e)}px ${Math.round(12 * e)}px rgba(0,0,0,${contact})`,
    border: dark ? "1px solid rgba(255,255,255,0.10)" : undefined,
  };
};

/**
 * Card width from a fraction of the frame, so one spec works in 16:9 and 9:16.
 * `aspect` (w/h) is optional — when the card holds live children, height is content-driven.
 */
export const cardBox = (
  frameWidth: number,
  widthFraction: number,
  aspect?: number,
): { width: number; height?: number } => {
  const width = Math.round(frameWidth * clamp01(widthFraction));
  return aspect && aspect > 0 ? { width, height: Math.round(width / aspect) } : { width };
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Tilt beyond ~12deg stops reading as depth and starts reading as a gimmick. */
export const TILT_SANE_MAX = 12;
export const clampTilt = (deg: number) =>
  Math.max(-TILT_SANE_MAX, Math.min(TILT_SANE_MAX, deg));

export const selfCheck = () => {
  const assert = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(`floating-ui-card-layout: ${msg}`);
  };

  const s = stackLayout(3);
  assert(s.length === 3, "stackLayout returns one item per card");
  assert(s[0].depth === 0 && s[0].dx === 0 && s[0].dy === 0, "front card is unoffset");
  assert(s[2].dy < 0, "back cards sit above the front card");
  assert(s[0].opacity > s[1].opacity && s[1].opacity > s[2].opacity, "opacity falls off with depth");
  assert(s[0].scale > s[2].scale, "scale falls off with depth");
  assert(s[0].zIndex > s[1].zIndex, "front card stacks above");
  // The load-bearing one: back-to-front entry.
  assert(s[2].delay === 0, "deepest card enters first");
  assert(s[0].delay === 14, "front card enters last (2 * stagger for 3 cards)");

  const single = stackLayout(1);
  assert(single.length === 1 && single[0].delay === 0, "a lone card has no delay");
  assert(stackLayout(0).length === 1, "count is floored at one card");

  assert(stackLayout(5).every((i) => i.opacity >= 0), "opacity never goes negative");

  const ext = stackExtent(s);
  assert(ext.dx === 34, `extent is half the full overhang, got ${ext.dx}`);
  assert(ext.dy === -26, `extent keeps the overhang's direction, got ${ext.dy}`);
  const lone = stackExtent(stackLayout(1));
  assert(lone.dx === 0 && lone.dy === 0, "a lone card needs no recentring");

  assert(shadowFor("none").boxShadow === undefined, "none preset draws no shadow");
  assert(shadowFor("lifted").boxShadow!.split(",").length >= 4, "lifted is a two-layer shadow");
  assert(shadowFor("flat").boxShadow!.includes("rgba"), "flat still casts something");
  assert(
    shadowFor("lifted", "dark").border !== undefined &&
      shadowFor("lifted", "light").border === undefined,
    "only the dark tone gets a rim",
  );
  assert(
    opacityOf(shadowFor("lifted", "dark").boxShadow!) >
      opacityOf(shadowFor("lifted", "light").boxShadow!),
    "dark ground uses a stronger shadow",
  );

  const box = cardBox(1080, 0.62, 1200 / 800);
  assert(box.width === 670, `cardBox width from fraction, got ${box.width}`);
  assert(box.height === 447, `cardBox height from aspect, got ${box.height}`);
  assert(cardBox(1080, 0.62).height === undefined, "no aspect means content-driven height");
  assert(cardBox(1080, 5).width === 1080, "width fraction is clamped to the frame");

  assert(clampTilt(40) === TILT_SANE_MAX && clampTilt(-40) === -TILT_SANE_MAX, "tilt is clamped");
  assert(clampTilt(6) === 6, "sane tilt passes through");

  console.log("floating-ui-card-layout: all checks passed");
};

/** First alpha value in a box-shadow string — used only by the self-check. */
const opacityOf = (shadow: string): number =>
  Number(shadow.match(/rgba\([^)]*,\s*([\d.]+)\)/)?.[1] ?? 0);
