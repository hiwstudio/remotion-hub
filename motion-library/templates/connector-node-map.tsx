/**
 * Connector Node Map — Motion Template Library
 * Doc: ./connector-node-map.md · Logic + self-check: ./connector-node-map-layout.ts
 *
 * A diagram that assembles itself: labelled nodes enter, connector lines draw on
 * between them, individual parts light up as they're discussed, and a nominated
 * edge can SEVER and rejoin — so the diagram carries an argument rather than
 * decorating one.
 *
 * Brand-agnostic: every colour and font arrives as a token.
 *
 * Timing contract: all `appear` / `focus` / `severAt` / `restoreAt` values are in
 * seconds measured from THIS COMPONENT'S first frame. If you mount it inside a
 * <Sequence from={n}>, Remotion rebases useCurrentFrame() to 0 there, so pass times
 * relative to the sequence — or mount it bare and use composition-absolute times.
 * Getting this wrong is silent: the diagram simply plays late, or past the end.
 */
import React, { useMemo } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_EDITORIAL_BEZIER } from "./spring-presets";
import {
  EdgeSpec,
  MapSpec,
  NodeSpec,
  pathLength,
  routeFor,
  toPathD,
} from "./connector-node-map-layout";

const EASE_EDITORIAL = Easing.bezier(...EASE_EDITORIAL_BEZIER);

export type MapTokens = {
  fontFamily: string;
  /** Node fill. */
  panel: string;
  /** Inactive stroke + inactive label. */
  line: string;
  /** Active stroke, glow, flow dot — the accent. Use sparingly. */
  accent: string;
  /** Active label colour. */
  ink: string;
  /** Inactive label colour. */
  muted: string;
};

export type ConnectorNodeMapProps = {
  spec: MapSpec;
  tokens: MapTokens;
  /** Frames a node or edge takes to enter. */
  enterFrames?: number;
  /** Frames a focus pulse holds before settling back. */
  focusHoldFrames?: number;
  /** Level the focus settles to after its hold. 0 = fully cold. */
  focusRest?: number;
  /** Show a travelling dot along an edge while it is focused. */
  flowDot?: boolean;
  /** Radius of the terminus dot at each end of an edge. 0 disables. */
  terminusRadius?: number;
  /** Show an arrowhead at the receiving end. */
  arrowheads?: boolean;
  fontSize?: number;
  strokeWidth?: number;
};

export const ConnectorNodeMap: React.FC<ConnectorNodeMapProps> = ({
  spec,
  tokens,
  enterFrames = 14,
  focusHoldFrames = 110,
  focusRest = 0.28,
  flowDot = true,
  terminusRadius = 7,
  arrowheads = true,
  fontSize = 34,
  strokeWidth = 2,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const f = useMemo(() => (sec: number) => Math.round(sec * fps), [fps]);

  /** 0 to 1 entrance progress for something appearing at `sec`. */
  const enter = (sec: number) =>
    interpolate(frame, [f(sec), f(sec) + enterFrames], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASE_EDITORIAL,
    });

  /** Rises to 1 as a part is explained, then settles to `focusRest`. */
  const focus = (sec?: number) => {
    if (sec === undefined) return 0;
    const a = f(sec);
    return interpolate(
      frame,
      [a - 4, a + 8, a + focusHoldFrames, a + focusHoldFrames + 20],
      [0, 1, 1, focusRest],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  };

  /** 1 while an edge is intact, 0 while severed. */
  const alive = (e: EdgeSpec) => {
    if (e.severAt === undefined || e.restoreAt === undefined) return 1;
    return interpolate(
      frame,
      [f(e.severAt), f(e.severAt) + 10, f(e.restoreAt), f(e.restoreAt) + 12],
      [1, 0, 0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_EDITORIAL },
    );
  };

  const routes = useMemo(
    () =>
      spec.edges.map((e) => {
        const pts = routeFor(spec, e);
        return { e, pts, d: toPathD(pts), len: pathLength(pts), end: pts[pts.length - 1] };
      }),
    [spec],
  );

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        {routes.map(({ e, pts, d, len, end }) => {
          const drawn = enter(e.appear);
          if (drawn <= 0) return null;
          const live = alive(e);
          const hot = focus(e.focus) * live;
          const stroke = hot > 0.02 ? tokens.accent : tokens.line;
          const broken = live < 0.5;

          // Angle of the final leg, so the arrowhead points along the actual approach.
          const p0 = pts[pts.length - 2];
          const angle = (Math.atan2(end.y - p0.y, end.x - p0.x) * 180) / Math.PI;

          return (
            <g key={e.id} opacity={0.25 + live * 0.75}>
              <path
                d={d}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth + hot * strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                // Severed renders dashed: a cut connection has to read differently
                // from one that was never drawn.
                strokeDasharray={broken ? "10 16" : len}
                strokeDashoffset={broken ? 0 : len * (1 - drawn)}
                style={
                  hot > 0.02
                    ? { filter: `drop-shadow(0 0 ${6 + hot * 10}px ${tokens.accent}66)` }
                    : undefined
                }
              />

              {terminusRadius > 0 && drawn > 0.02 ? (
                <circle
                  cx={pts[0].x}
                  cy={pts[0].y}
                  r={terminusRadius}
                  fill={tokens.panel}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  opacity={drawn}
                />
              ) : null}

              {flowDot && hot > 0.25 && drawn > 0.99 && !broken ? (
                <circle
                  r={5}
                  fill={tokens.accent}
                  cx={interpolate((frame % 46) / 46, [0, 1], [pts[0].x, end.x])}
                  cy={interpolate((frame % 46) / 46, [0, 1], [pts[0].y, end.y])}
                  opacity={hot}
                />
              ) : null}

              {arrowheads && drawn > 0.98 ? (
                <polygon
                  points="0,-7 15,0 0,7"
                  fill={stroke}
                  opacity={0.9}
                  transform={`translate(${end.x} ${end.y}) rotate(${angle})`}
                />
              ) : null}
            </g>
          );
        })}
      </svg>

      {/* Nodes sit above the lines so edges visually terminate at the boxes. */}
      {spec.nodes.map((n: NodeSpec) => {
        const p = enter(n.appear);
        if (p <= 0) return null;
        const hot = focus(n.focus);
        return (
          <div
            key={n.id}
            style={{
              position: "absolute",
              left: n.at.x - spec.nodeW / 2,
              top: n.at.y - spec.nodeH / 2,
              width: spec.nodeW,
              height: spec.nodeH,
              borderRadius: 18,
              background: tokens.panel,
              border: `${strokeWidth}px solid ${hot > 0.02 ? tokens.accent : tokens.line}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: tokens.fontFamily,
              fontSize,
              letterSpacing: 3,
              color: hot > 0.02 ? tokens.ink : tokens.muted,
              opacity: p,
              transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})`,
              filter: `blur(${interpolate(p, [0, 1], [5, 0])}px)`,
              boxShadow: hot > 0.02 ? `0 0 ${16 + hot * 26}px ${tokens.accent}40` : "none",
            }}
          >
            {n.label}
          </div>
        );
      })}
    </div>
  );
};
