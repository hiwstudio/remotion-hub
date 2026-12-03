/**
 * Sub-Perceptual Camera — Motion Template Library
 * Doc: ./sub-perceptual-camera.md · Logic + self-check: ./camera-math.ts
 *
 * Wraps a layer in a continuous, eased, deliberately-too-small-to-notice move
 * across the whole clip. The point is momentum, not a visible zoom: a frame that
 * is perfectly static reads as a slideshow, and a frame that visibly zooms reads
 * as a stock template. This sits underneath both.
 *
 * Give several layers different `depth` values off the same settings and the
 * single camera becomes parallax.
 *
 * Brand-agnostic: no colours or fonts involved at all.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraOpts, cameraTransform, toCss } from "./camera-math";

export type SubPerceptualCameraProps = CameraOpts & {
  children: React.ReactNode;
  /**
   * Override the span the move is measured across. Defaults to the composition
   * duration, which is almost always what you want — the move should span the
   * whole piece, not restart per sequence.
   */
  overDurationInFrames?: number;
  style?: React.CSSProperties;
};

export const SubPerceptualCamera: React.FC<SubPerceptualCameraProps> = ({
  children,
  overDurationInFrames,
  style,
  ...opts
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const span = overDurationInFrames ?? durationInFrames;

  return (
    <AbsoluteFill style={{ ...style, transform: toCss(cameraTransform(frame, span, opts)) }}>
      {children}
    </AbsoluteFill>
  );
};
