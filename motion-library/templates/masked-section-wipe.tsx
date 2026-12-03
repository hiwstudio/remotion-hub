/**
 * Masked Section Wipe — Motion Template Library
 * Doc: ./masked-section-wipe.md · Logic + self-check: ./wipe-math.ts
 *
 * A soft panel sweeps the frame, the content swaps while it is fully covered, and
 * the panel clears. Observed in ref-001, where most of what scene-detection reads
 * as "cuts" are actually these — which is why the piece feels continuous rather
 * than assembled.
 *
 * Cheaper than a crossfade (no two-layer composite for most of the duration) and
 * it gives a chapter boundary without a transition effect that draws attention to
 * itself.
 *
 * Brand-agnostic: the panel colour arrives as a token.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { WipeDirection, WipeOpts, wipeInset, wipeState } from "./wipe-math";

export type MaskedSectionWipeProps = WipeOpts & {
  /** Rendered before the swap. */
  before: React.ReactNode;
  /** Rendered after the swap. */
  after: React.ReactNode;
  /** Panel fill — usually the ground colour, or the incoming section's ground. */
  panelColor: string;
  direction?: WipeDirection;
  /** Feather on the panel's leading edge, px. 0 gives a hard slide. */
  softness?: number;
};

export const MaskedSectionWipe: React.FC<MaskedSectionWipeProps> = ({
  before,
  after,
  panelColor,
  direction = "up",
  softness = 120,
  ...opts
}) => {
  const frame = useCurrentFrame();
  const { coverage, swapped } = wipeState(frame, { ...opts, direction });

  // Feather the trailing edge of the panel so it sweeps rather than slides.
  const gradientAngle = { up: 0, down: 180, left: 270, right: 90 }[direction];

  return (
    <AbsoluteFill>
      <AbsoluteFill>{swapped ? after : before}</AbsoluteFill>

      {coverage > 0 ? (
        <AbsoluteFill
          style={{
            clipPath: `inset(${wipeInset(coverage, direction)})`,
            background:
              softness > 0
                ? `linear-gradient(${gradientAngle}deg, ${panelColor} calc(100% - ${softness}px), transparent 100%)`
                : panelColor,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
