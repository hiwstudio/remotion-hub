/**
 * Spring / easing presets from remotion-hub/knowledge/motion-craft.md.
 * Side-effect free, no Remotion import (the check runner is plain node).
 * In compositions: Easing.bezier(...EASE_EDITORIAL_BEZIER) and spring({config: SPRING_EDITORIAL}).
 *
 * Default Remotion spring() is {mass:1, damping:10, stiffness:100} — visible bounce.
 * That is a kinetic/social choice, not the editorial default.
 */

export type MotionLanguage =
  | "editorial"
  | "cinematic"
  | "product"
  | "kinetic"
  | "data";

export type SpringPreset = {
  mass: number;
  damping: number;
  stiffness: number;
  overshootClamping?: boolean;
};

/** Watched-video / documentary / editorial overlays. Settles ~23f @30fps. */
export const SPRING_EDITORIAL: SpringPreset = {
  mass: 1,
  damping: 200,
  stiffness: 100,
  overshootClamping: true,
};

/** Product / SaaS mocks. UI-regime 100–500ms, tiny overshoot OK. */
export const SPRING_PRODUCT: SpringPreset = {
  mass: 1,
  damping: 30,
  stiffness: 100,
};

/** Playful / social kinetic. Remotion's own default bounce. */
export const SPRING_KINETIC: SpringPreset = {
  mass: 1,
  damping: 10,
  stiffness: 100,
};

export const SPRING_DATA = SPRING_EDITORIAL;

/** Wrap with Easing.bezier(...EASE_EDITORIAL_BEZIER). Same curve proven templates already used. */
export const EASE_EDITORIAL_BEZIER = [0.16, 1, 0.3, 1] as const;

export const springFor = (language: MotionLanguage): SpringPreset => {
  if (language === "product") return SPRING_PRODUCT;
  if (language === "kinetic") return SPRING_KINETIC;
  return SPRING_EDITORIAL;
};

export const selfCheck = (): void => {
  const assert = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(msg);
  };
  assert(SPRING_EDITORIAL.damping === 200, "editorial damping");
  assert(SPRING_EDITORIAL.overshootClamping === true, "editorial no overshoot");
  assert(SPRING_PRODUCT.damping === 30, "product damping");
  assert(SPRING_KINETIC.damping === 10, "kinetic = remotion default");
  assert(
    SPRING_EDITORIAL.damping > SPRING_PRODUCT.damping &&
      SPRING_PRODUCT.damping > SPRING_KINETIC.damping,
    "damping ladder editorial > product > kinetic",
  );
  assert(springFor("data") === SPRING_EDITORIAL, "data uses editorial spring");
  assert(springFor("cinematic").damping === 200, "cinematic uses editorial");
  assert(EASE_EDITORIAL_BEZIER.length === 4, "bezier has 4 numbers");
};
