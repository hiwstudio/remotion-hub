/**
 * Quiet Lower Third — Motion Template Library
 * Doc: ./quiet-lower-third.md · Logic: ./quiet-lower-third-math.ts
 *
 * Name + role over footage. Bar leads, name, then role. Editorial spring.
 * Untested — enter/exit frames are craft defaults, not a measured L3.
 */
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRING_EDITORIAL } from "./spring-presets";
import {
  BAR_LEAD_FRAMES,
  ENTER_FRAMES,
  EXIT_FRAMES,
  ROLE_LAG_FRAMES,
  holdProgress,
  layoutL3,
} from "./quiet-lower-third-math";

export type QuietLowerThirdTokens = {
  fontFamily: string;
  name: string;
  role: string;
  bar: string;
};

export type QuietLowerThirdProps = {
  name: string;
  role: string;
  tokens: QuietLowerThirdTokens;
  /** Frame the bar starts. */
  at?: number;
  /** Total on-screen life including enter and exit. Must be > enter+exit. */
  holdFrames?: number;
  /** Hide the accent rule. */
  bar?: boolean;
};

export const QuietLowerThird: React.FC<QuietLowerThirdProps> = ({
  name,
  role,
  tokens,
  at = 0,
  holdFrames = 90,
  bar = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const box = layoutL3(width, height);
  const local = frame - at;
  const t = holdProgress(local, holdFrames);

  const nameSpring = spring({
    frame: local - BAR_LEAD_FRAMES,
    fps,
    config: SPRING_EDITORIAL,
    durationInFrames: ENTER_FRAMES,
  });
  const roleSpring = spring({
    frame: local - BAR_LEAD_FRAMES - ROLE_LAG_FRAMES,
    fps,
    config: SPRING_EDITORIAL,
    durationInFrames: ENTER_FRAMES,
  });

  const exit = t < 1 ? t : 1;
  const nameOn = nameSpring * exit;
  const roleOn = roleSpring * exit;
  const barOn = holdProgress(local, holdFrames, ENTER_FRAMES, EXIT_FRAMES);

  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.maxWidth,
        opacity: exit,
        pointerEvents: "none",
      }}
    >
      {bar ? (
        <div
          style={{
            width: 48,
            height: 3,
            background: tokens.bar,
            marginBottom: 10,
            transform: `scaleX(${barOn})`,
            transformOrigin: "left center",
          }}
        />
      ) : null}
      <div
        style={{
          fontFamily: tokens.fontFamily,
          fontSize: box.nameSize,
          fontWeight: 650,
          color: tokens.name,
          lineHeight: 1.1,
          transform: `translateY(${(1 - nameOn) * 10}px)`,
          opacity: nameOn,
        }}
      >
        {name}
      </div>
      <div
        style={{
          fontFamily: tokens.fontFamily,
          fontSize: box.roleSize,
          fontWeight: 500,
          color: tokens.role,
          marginTop: 6,
          transform: `translateY(${(1 - roleOn) * 8}px)`,
          opacity: roleOn,
        }}
      >
        {role}
      </div>
    </div>
  );
};
