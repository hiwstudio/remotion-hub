/**
 * Word-Locked Annotation — Motion Template Library
 * Doc: ./word-locked-annotation.md · Logic + self-check: ./word-locked-annotation-math.ts
 *
 * All components are absolutely positioned in the parent's coordinates, so they
 * sit on a document inside a ContinuousWorldCamera and travel with it.
 * Brand-agnostic: colour and font are always props.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { drawProgress, dropPose, stampPose } from "./word-locked-annotation-math";

export const PenStroke: React.FC<{
  /** From handEllipse() or handLine(). */
  d: string;
  word: number;
  duration?: number;
  color: string;
  width?: number;
}> = ({ d, word, duration, color, width = 7 }) => {
  const p = drawProgress(useCurrentFrame(), word, duration);
  if (p === 0) return null;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width="1" height="1">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
      />
    </svg>
  );
};

export const Stamp: React.FC<{
  text: string;
  x: number;
  y: number;
  word: number;
  color: string;
  fontFamily: string;
  size?: number;
  rotate?: number;
}> = ({ text, x, y, word, color, fontFamily, size = 90, rotate = -7 }) => {
  const s = stampPose(useCurrentFrame(), word);
  if (s.opacity === 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${s.scale})`,
        opacity: s.opacity,
        filter: `blur(${s.blur}px) brightness(${1 + s.flash * 0.8})`,
        color,
        fontFamily,
        fontSize: size,
        fontWeight: 800,
        letterSpacing: size * 0.06,
        whiteSpace: "nowrap",
        padding: `${size * 0.08}px ${size * 0.3}px`,
        border: `${size * 0.09}px solid ${color}`,
        boxShadow: s.flash ? `0 0 ${60 * s.flash}px ${color}` : undefined,
      }}
    >
      {text}
    </div>
  );
};

/** Wraps a print, paper or clipping so it drops into place on the spoken word. */
export const DroppedArtifact: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  word: number;
  rotate?: number;
  /** 0..1 from heroWeight(); non-heroes dim back. */
  hero?: number;
  children: React.ReactNode;
}> = ({ x, y, width, height, word, rotate = 0, hero = 1, children }) => {
  const d = dropPose(useCurrentFrame(), word);
  if (d.opacity === 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: y - height / 2,
        width,
        height,
        opacity: d.opacity,
        transform: `translateY(${d.lift * height}px) rotate(${rotate + d.tilt}deg) scale(${d.scale})`,
        filter: `blur(${d.blur}px) brightness(${0.4 + 0.6 * hero})`,
        boxShadow: `0 ${18 - d.lift * 120}px ${40 - d.lift * 120}px rgba(0,0,0,0.5)`,
      }}
    >
      {children}
    </div>
  );
};
