/**
 * Floating UI Card — Motion Template Library
 * Doc: ./floating-ui-card.md · Logic + self-check: ./floating-ui-card-layout.ts
 *
 * A screenshot (or live content) presented as a physical object: rounded corners,
 * a two-layer shadow, a few degrees of tilt, and a slow drift while held. Stacks
 * of two or three imply sequence or comparison without needing labels.
 *
 * Brand-agnostic: no colours are assumed beyond the shadow model, which adapts to
 * the ground's tone. Pure CSS transforms — no 3D library, so it renders fast on CPU.
 */
import React from "react";
import { Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_EDITORIAL_BEZIER } from "./spring-presets";
import {
  type ShadowPreset,
  type Tone,
  cardBox,
  clampTilt,
  shadowFor,
  stackExtent,
  stackLayout,
} from "./floating-ui-card-layout";

const EASE_EDITORIAL = Easing.bezier(...EASE_EDITORIAL_BEZIER);

export type FloatingUiCardProps = {
  /** Front card image. Omit when passing `children` instead. */
  src?: string;
  /** Images stacked behind the front card, nearest first. */
  stack?: string[];
  /** Live content for the front card — an alternative to `src`. */
  children?: React.ReactNode;

  /** Frame the group starts entering. */
  at?: number;
  enterFrames?: number;
  /** Frames the drift spans — set to the card's on-screen life. */
  driftFrames?: number;
  /** Px the group rises while held. 0 disables (do this when a camera is moving). */
  driftPx?: number;

  /** Degrees. Clamped to ±12; beyond that it reads as a gimmick, not depth. */
  tiltY?: number;
  tiltX?: number;

  /** Front card width as a fraction of frame width. */
  widthFraction?: number;
  /** w/h. Fixes the card's height; omit to let content set it. */
  aspect?: number;

  radius?: number;
  shadow?: ShadowPreset;
  /** Tone of the ground behind the card — drives shadow strength and rim. */
  tone?: Tone;
  /**
   * Card surface colour, from the project's style bible. Only matters when the card
   * holds live `children` or a transparent image; a full-bleed screenshot covers it.
   */
  panel?: string;
  elevation?: number;
  /** Frames between stack cards entering. */
  stagger?: number;
};

export const FloatingUiCard: React.FC<FloatingUiCardProps> = ({
  src,
  stack = [],
  children,
  at = 0,
  enterFrames = 14,
  driftFrames = 150,
  driftPx = 18,
  tiltY = 6,
  tiltX = 0,
  widthFraction = 0.62,
  aspect,
  radius = 18,
  shadow = "lifted",
  tone = "light",
  panel,
  elevation = 1,
  stagger = 7,
}) => {
  const frame = useCurrentFrame();
  const { width: frameWidth } = useVideoConfig();

  const box = cardBox(frameWidth, widthFraction, aspect);
  const shadowStyle = shadowFor(shadow, tone, elevation);
  // Front card first, then whatever sits behind it.
  const items = stackLayout(1 + stack.length, { stagger });
  const shots = [src, ...stack];
  // Centre what the eye sees (the whole cluster), not just the front card's box.
  const extent = stackExtent(items);

  /** 0 → 1 as a card at `delay` settles in. */
  const enter = (delay: number) =>
    interpolate(frame, [at + delay, at + delay + enterFrames], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASE_EDITORIAL,
    });

  const cardFace: React.CSSProperties = {
    borderRadius: radius,
    overflow: "hidden",
    boxShadow: shadowStyle.boxShadow,
    border: shadowStyle.border,
    backgroundColor: panel,
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1400,
      }}
    >
      {/* The stack tilts and drifts as one object, so cards stay parallel. */}
      <div
        style={{
          position: "relative",
          width: box.width,
          height: box.height,
          rotate: `y ${clampTilt(tiltY)}deg`,
          translate: `${-extent.dx}px ${
            -extent.dy +
            (driftPx
              ? interpolate(frame, [at, at + driftFrames], [0, -driftPx], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0)
          }px`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Back-to-front so the front card, which carries the content, lands last. */}
        {items
          .slice()
          .reverse()
          .map((item) => {
            const isFront = item.depth === 0;
            const t = enter(item.delay);
            const style: React.CSSProperties = {
              ...cardFace,
              position: isFront ? "relative" : "absolute",
              inset: isFront ? undefined : 0,
              zIndex: item.zIndex,
              opacity: item.opacity * t,
              translate: `${item.dx}px ${item.dy}px`,
              // Entrance scale folds into the depth scale so they don't fight.
              scale: item.scale * interpolate(t, [0, 1], [0.94, 1]),
              rotate: tiltX ? `x ${clampTilt(tiltX)}deg` : undefined,
            };

            const shot = shots[item.depth];
            return (
              <div key={item.depth} style={style}>
                {isFront && children ? (
                  children
                ) : shot ? (
                  <Img src={shot} style={{ display: "block", width: "100%", height: "100%" }} />
                ) : null}
              </div>
            );
          })}
      </div>
    </div>
  );
};
