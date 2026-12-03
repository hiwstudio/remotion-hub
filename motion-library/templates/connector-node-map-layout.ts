/**
 * Connector Node Map — pure geometry and choreography.
 * Doc: ./connector-node-map.md · Component: ./connector-node-map.tsx
 *
 * No JSX, no Remotion imports, no import-time side effects — this module gets
 * webpack-bundled into the browser build, and it also has to run under plain
 * `node --experimental-strip-types` for its self-check.
 */

export type Point = { x: number; y: number };

export type NodeSpec = {
  id: string;
  label: string;
  at: Point;
  /** Seconds (composition-absolute) this node enters. */
  appear: number;
  /** Seconds this node is emphasised. Omit for never. */
  focus?: number;
};

export type EdgeSpec = {
  id: string;
  from: string;
  to: string;
  appear: number;
  focus?: number;
  /**
   * A severable edge breaks at `severAt` and rejoins at `restoreAt`. This is the
   * argument-carrying case: a connection that is cut reads differently from one
   * that was never drawn.
   */
  severAt?: number;
  restoreAt?: number;
};

export type MapSpec = {
  nodes: NodeSpec[];
  edges: EdgeSpec[];
  nodeW: number;
  nodeH: number;
  /** How far a line stops short of a node centre so it meets the box, not the middle. */
  trim: number;
  routing: "straight" | "orthogonal";
};

export type Segment = { from: Point; to: Point; len: number; angle: number };

const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

export const nodeById = (spec: MapSpec, id: string): NodeSpec => {
  const n = spec.nodes.find((x) => x.id === id);
  if (!n) throw new Error(`connector-node-map: no node "${id}"`);
  return n;
};

/** Shorten a segment at both ends so it starts and stops outside the node boxes. */
export const trimSegment = (a: Point, b: Point, by: number): Segment => {
  const len = dist(a, b) || 1;
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  return {
    from: { x: a.x + ux * by, y: a.y + uy * by },
    to: { x: b.x - ux * by, y: b.y - uy * by },
    len: Math.max(len - by * 2, 1),
    angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
  };
};

/**
 * Orthogonal (right-angle) route with a single elbow, matching the reference's
 * connector device. Returns the polyline points; the elbow takes the vertical
 * leg first, which is what reads as "dropping down and across".
 */
export const orthogonalRoute = (a: Point, b: Point, by: number): Point[] => {
  const seg = trimSegment(a, b, by);
  const elbow: Point = { x: seg.from.x, y: seg.to.y };
  return [seg.from, elbow, seg.to];
};

/** Total length of a polyline — needed for stroke-dash draw-on. */
export const pathLength = (pts: Point[]): number => {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += dist(pts[i - 1], pts[i]);
  return total;
};

export const toPathD = (pts: Point[]): string =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

export const routeFor = (spec: MapSpec, e: EdgeSpec): Point[] => {
  const a = nodeById(spec, e.from).at;
  const b = nodeById(spec, e.to).at;
  return spec.routing === "orthogonal"
    ? orthogonalRoute(a, b, spec.trim)
    : (() => {
        const s = trimSegment(a, b, spec.trim);
        return [s.from, s.to];
      })();
};

export type Box = { left: number; right: number; top: number; bottom: number };

export const nodeBox = (spec: MapSpec, n: NodeSpec): Box => ({
  left: n.at.x - spec.nodeW / 2,
  right: n.at.x + spec.nodeW / 2,
  top: n.at.y - spec.nodeH / 2,
  bottom: n.at.y + spec.nodeH / 2,
});

export const boxesOverlap = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

export type SafeArea = { top: number; bottom: number; side: number };

/**
 * Validate a spec against a frame. Returns a list of problems — empty means valid.
 * Callers should assert on this in their own self-check; a composition that draws
 * a map outside the safe area or with overlapping nodes is a layout bug, not a
 * style choice.
 */
export const validate = (
  spec: MapSpec,
  frame: { width: number; height: number },
  safe: SafeArea,
  /** Optional: the map may only occupy below this y (text owns above it). */
  floor?: number,
): string[] => {
  const problems: string[] = [];

  for (const n of spec.nodes) {
    const b = nodeBox(spec, n);
    if (b.left < safe.side) problems.push(`node "${n.id}" crosses left safe area`);
    if (b.right > frame.width - safe.side) problems.push(`node "${n.id}" crosses right safe area`);
    if (b.top < safe.top) problems.push(`node "${n.id}" crosses top safe area`);
    if (b.bottom > frame.height - safe.bottom)
      problems.push(`node "${n.id}" crosses bottom safe area`);
    if (floor !== undefined && b.top < floor)
      problems.push(`node "${n.id}" rises above the map floor (${floor})`);
  }

  for (let i = 0; i < spec.nodes.length; i++) {
    for (let j = i + 1; j < spec.nodes.length; j++) {
      if (boxesOverlap(nodeBox(spec, spec.nodes[i]), nodeBox(spec, spec.nodes[j])))
        problems.push(`nodes "${spec.nodes[i].id}" and "${spec.nodes[j].id}" overlap`);
    }
  }

  for (const e of spec.edges) {
    nodeById(spec, e.from);
    nodeById(spec, e.to);
    const endpointAppear = Math.max(nodeById(spec, e.from).appear, nodeById(spec, e.to).appear);
    if (e.appear < endpointAppear)
      problems.push(`edge "${e.id}" draws before both endpoints exist`);
    if (e.severAt !== undefined) {
      if (e.restoreAt === undefined) problems.push(`edge "${e.id}" severs but never restores`);
      else if (e.restoreAt <= e.severAt)
        problems.push(`edge "${e.id}" restores at or before it severs`);
      if (e.severAt < e.appear) problems.push(`edge "${e.id}" severs before it is drawn`);
    }
  }

  return problems;
};

/** Assert-based self-check. Runner: ./connector-node-map-layout.check.ts */
export const selfCheck = (): void => {
  const assert = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(`connector-node-map-layout: ${msg}`);
  };

  const spec: MapSpec = {
    nodeW: 244,
    nodeH: 100,
    trim: 132,
    routing: "straight",
    nodes: [
      { id: "a", label: "A", at: { x: 540, y: 1168 }, appear: 1 },
      { id: "b", label: "B", at: { x: 296, y: 1528 }, appear: 2 },
      { id: "c", label: "C", at: { x: 784, y: 1528 }, appear: 3 },
    ],
    edges: [
      { id: "ab", from: "a", to: "b", appear: 3 },
      { id: "ca", from: "c", to: "a", appear: 4, severAt: 6, restoreAt: 8 },
    ],
  };

  // Geometry
  const seg = trimSegment({ x: 0, y: 0 }, { x: 100, y: 0 }, 10);
  assert(seg.from.x === 10 && seg.to.x === 90, "trim should shorten both ends");
  assert(seg.len === 80, `trimmed length should be 80, got ${seg.len}`);
  assert(seg.angle === 0, "horizontal segment should have angle 0");

  // Degenerate input must not divide by zero
  const zero = trimSegment({ x: 5, y: 5 }, { x: 5, y: 5 }, 10);
  assert(Number.isFinite(zero.from.x) && zero.len >= 1, "zero-length segment must stay finite");

  // Orthogonal route has an elbow and is longer than the straight line
  const ortho = orthogonalRoute({ x: 0, y: 0 }, { x: 300, y: 400 }, 0);
  assert(ortho.length === 3, "orthogonal route should have 3 points");
  assert(ortho[1].x === 0 && ortho[1].y === 400, "elbow should take the vertical leg first");
  assert(pathLength(ortho) === 700, `orthogonal path should be 700, got ${pathLength(ortho)}`);
  assert(toPathD(ortho).startsWith("M 0 0 L"), "path d should start with a moveto");

  // A valid spec reports no problems
  assert(
    validate(spec, { width: 1080, height: 1920 }, { top: 150, bottom: 170, side: 60 }).length === 0,
    "reference spec should validate clean",
  );

  // Overlap is caught
  const overlapping: MapSpec = {
    ...spec,
    nodes: [
      { id: "a", label: "A", at: { x: 540, y: 1200 }, appear: 1 },
      { id: "b", label: "B", at: { x: 560, y: 1210 }, appear: 2 },
      { id: "c", label: "C", at: { x: 784, y: 1528 }, appear: 3 },
    ],
  };
  assert(
    validate(overlapping, { width: 1080, height: 1920 }, { top: 150, bottom: 170, side: 60 }).some(
      (p) => p.includes("overlap"),
    ),
    "overlapping nodes should be caught",
  );

  // Safe-area breach is caught
  const offscreen: MapSpec = {
    ...spec,
    nodes: [{ ...spec.nodes[0], at: { x: 20, y: 1168 } }, spec.nodes[1], spec.nodes[2]],
  };
  assert(
    validate(offscreen, { width: 1080, height: 1920 }, { top: 150, bottom: 170, side: 60 }).some(
      (p) => p.includes("left safe area"),
    ),
    "node past the left safe area should be caught",
  );

  // An edge drawing before its endpoints exist is caught
  const early: MapSpec = { ...spec, edges: [{ id: "ab", from: "a", to: "b", appear: 1 }] };
  assert(
    validate(early, { width: 1080, height: 1920 }, { top: 150, bottom: 170, side: 60 }).some((p) =>
      p.includes("before both endpoints"),
    ),
    "edge preceding its endpoints should be caught",
  );

  // Sever without restore is caught — this is the failure that silently killed SL-0002 v1
  const neverRestores: MapSpec = {
    ...spec,
    edges: [{ id: "ca", from: "c", to: "a", appear: 4, severAt: 6 }],
  };
  assert(
    validate(neverRestores, { width: 1080, height: 1920 }, { top: 150, bottom: 170, side: 60 }).some(
      (p) => p.includes("never restores"),
    ),
    "sever without restore should be caught",
  );

  // Floor constraint
  assert(
    validate(spec, { width: 1080, height: 1920 }, { top: 150, bottom: 170, side: 60 }, 1500).some(
      (p) => p.includes("map floor"),
    ),
    "node above the floor should be caught",
  );

  console.log(
    `connector-node-map-layout: all checks passed — ${spec.nodes.length} nodes, ${spec.edges.length} edges`,
  );
};
