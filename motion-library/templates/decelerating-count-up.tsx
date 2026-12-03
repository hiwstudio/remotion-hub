/**
 * Decelerating Count-Up — Motion Template Library
 * Doc: ./decelerating-count-up.md · Logic + self-check: ./count-up-math.ts
 *
 * A number races up and settles rather than appearing typed. Measured from
 * ref-001, where the step size shrinks toward the landing (+14, +13, +2) — that
 * deceleration is what makes the figure read as a measurement arriving instead
 * of a claim being asserted.
 *
 * Brand-agnostic: colours and fonts arrive as tokens.
 */
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CountUpOpts, countUpValue, formatValue } from "./count-up-math";

export type CountUpTokens = {
  fontFamily: string;
  /** The number itself. */
  ink: string;
  /** Unit / suffix, one step down the hierarchy. */
  muted: string;
  /** Optional emphasis colour applied to the number once it lands. */
  accent?: string;
};

export type DeceleratingCountUpProps = Omit<CountUpOpts, "durationInFrames"> & {
  tokens: CountUpTokens;
  /** Frames the count takes. */
  durationInFrames: number;
  /** Frame the count begins. */
  startAt?: number;
  unit?: string;
  prefix?: string;
  suffix?: string;
  group?: boolean;
  fontSize?: number;
  unitScale?: number;
  /** Tint the number with `tokens.accent` once it lands. */
  accentOnLand?: boolean;
  /** Scale bump on landing. 1 disables. */
  landPop?: number;
};

export const DeceleratingCountUp: React.FC<DeceleratingCountUpProps> = ({
  tokens,
  durationInFrames,
  startAt = 0,
  unit,
  prefix,
  suffix,
  group = true,
  fontSize = 120,
  unitScale = 0.42,
  accentOnLand = true,
  landPop = 1.04,
  decimals = 0,
  ...countOpts
}) => {
  const frame = useCurrentFrame();
  const local = frame - startAt;

  const value = countUpValue(local, { ...countOpts, decimals, durationInFrames });
  const landed = local >= durationInFrames;

  // A short pop on landing — the beat that says "this is the number".
  const pop = interpolate(local, [durationInFrames, durationInFrames + 5, durationInFrames + 14], [1, landPop, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = interpolate(local, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: `${fontSize * 0.14}px`,
        fontFamily: tokens.fontFamily,
        opacity,
        transform: `scale(${pop})`,
        transformOrigin: "left center",
      }}
    >
      <span
        style={{
          fontSize,
          fontWeight: 700,
          lineHeight: 1,
          // Tabular figures stop the layout jittering as digits change width.
          fontVariantNumeric: "tabular-nums",
          fontFeatureSettings: '"tnum"',
          color: landed && accentOnLand && tokens.accent ? tokens.accent : tokens.ink,
        }}
      >
        {formatValue(value, { decimals, prefix, suffix, group })}
      </span>
      {unit ? (
        <span style={{ fontSize: fontSize * unitScale, color: tokens.muted, lineHeight: 1 }}>
          {unit}
        </span>
      ) : null}
    </span>
  );
};
