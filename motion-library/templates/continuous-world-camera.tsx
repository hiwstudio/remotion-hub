/**
 * Continuous World Camera — Motion Template Library
 * Doc: ./continuous-world-camera.md · Logic + self-check: ./continuous-world-camera-math.ts
 *
 * Children are positioned in WORLD pixels (position: absolute). The camera does
 * the rest. Brand-agnostic: ground and content come from the caller.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Station,
  WorldCameraOpts,
  cameraPose,
  handheld,
  motionBlur,
  validateStations,
} from "./continuous-world-camera-math";

export type ContinuousWorldCameraProps = Omit<WorldCameraOpts, "width" | "fps"> & {
  stations: Station[];
  children: React.ReactNode;
  /** Handheld amplitude as a fraction of frame width. 0 turns it off. */
  shake?: number;
  /** Edge darkening, 0..1. */
  vignette?: number;
  background?: string;
};

export const ContinuousWorldCamera: React.FC<ContinuousWorldCameraProps> = ({
  stations,
  children,
  shake = 0.0012,
  vignette = 0.55,
  background = "transparent",
  ...opts
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  useMemo(() => validateStations(stations, opts.minHold), [stations, opts.minHold]);

  const o = { ...opts, width, fps };
  const p = cameraPose(stations, frame, o);
  const h = handheld(frame, shake * width);
  const blur = motionBlur(stations, frame, o);
  const blurred = blur.x > 0.3 || blur.y > 0.3;

  return (
    <AbsoluteFill style={{ background, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="world-motion-blur" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={`${blur.x} ${blur.y}`} edgeMode="duplicate" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: blurred ? "url(#world-motion-blur)" : undefined }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transformOrigin: "0 0",
            transform:
              `translate(${width / 2 + h.x}px, ${height / 2 + h.y}px) ` +
              `rotate(${p.rotate + h.rotate}deg) scale(${p.zoom}) translate(${-p.x}px, ${-p.y}px)`,
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
      {/* ponytail: no grain here, per-frame SVG noise is slow on this CPU box.
          Add it in the FFmpeg master pass: -vf noise=alls=5:allf=t */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
