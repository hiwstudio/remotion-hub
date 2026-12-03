/**
 * Continuous World Camera — pure pose math.
 * Doc: ./continuous-world-camera.md · Component: ./continuous-world-camera.tsx
 *
 * One camera over one large world. Between stations it follows a quintic Hermite
 * curve whose end velocities equal the drift of the holds on either side, so it
 * eases in and out but never stops and never jerks. Side-effect free.
 */

export type Station = {
  id: string;
  /** World coordinate the camera centres on. */
  x: number;
  y: number;
  zoom: number;
  /** Frame the camera has arrived. Take it from the Timing Map, never guess. */
  arrive: number;
  /** Frames spent travelling here from the previous station. Ignored on the first. */
  travel?: number;
  /** Camera roll in degrees at this station. */
  rotate?: number;
};

export type WorldCameraOpts = {
  width: number;
  fps: number;
  /** Hold creep toward the next station, as a fraction of frame width per second. */
  drift?: number;
  /** Hold push-in, as fractional zoom per second. */
  push?: number;
  /** Largest zoom-out in the middle of a long travel (0.35 = 35% wider). */
  pullback?: number;
  /** A hold shorter than this cannot be read, so the plan is rejected. */
  minHold?: number;
  /** Seconds after arrival for the creep to slow to half speed. Keeps long holds framed. */
  settle?: number;
};

export type Pose = { x: number; y: number; zoom: number; rotate: number };

const DEFAULTS = { drift: 0.025, push: 0.015, pullback: 0.35, minHold: 24, travel: 30, settle: 3 };

const travelOf = (s: Station) => s.travel ?? DEFAULTS.travel;

/** Throws with the station ids when the plan leaves no time to read a station. */
export const validateStations = (st: Station[], minHold = DEFAULTS.minHold): void => {
  if (st.length === 0) throw new Error("world camera: no stations");
  st.forEach((s, i) => {
    if (!(s.zoom > 0)) throw new Error(`world camera: ${s.id} needs zoom > 0`);
    if (i === 0) return;
    if (!(travelOf(s) > 0)) throw new Error(`world camera: ${s.id} needs travel > 0`);
    const hold = s.arrive - travelOf(s) - st[i - 1].arrive;
    if (hold < minHold) {
      throw new Error(
        `world camera: only ${hold}f to read "${st[i - 1].id}" before leaving for "${s.id}" (min ${minHold}f)`,
      );
    }
  });
};

/** Drift velocity during hold i: world units per frame, plus log-zoom per frame. */
const holdVelocity = (st: Station[], i: number, o: WorldCameraOpts) => {
  const a = st[i];
  const b = st[i + 1];
  const lz = (o.push ?? DEFAULTS.push) / o.fps;
  if (!b) return { x: 0, y: 0, lz };
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  if (dist === 0) return { x: 0, y: 0, lz };
  const speed = ((o.drift ?? DEFAULTS.drift) * o.width) / o.fps / a.zoom;
  return { x: ((b.x - a.x) / dist) * speed, y: ((b.y - a.y) / dist) * speed, lz };
};

const tauOf = (o: WorldCameraOpts) => (o.settle ?? DEFAULTS.settle) * o.fps;

/**
 * Creep clock. A constant drift walks the hero off frame on a long hold (15s = 37% of the
 * width), so it decays as 1/(1+k/tau): distance grows only logarithmically and speed never hits zero.
 */
const creep = (k: number, tau: number) => (k <= 0 ? k : tau * Math.log(1 + k / tau));
const creepRate = (k: number, tau: number) => 1 / (1 + Math.max(0, k) / tau);

const holdPose = (st: Station[], i: number, frame: number, o: WorldCameraOpts): Pose => {
  const s = st[i];
  const v = holdVelocity(st, i, o);
  const k = creep(frame - s.arrive, tauOf(o));
  return { x: s.x + v.x * k, y: s.y + v.y * k, zoom: s.zoom * Math.exp(v.lz * k), rotate: s.rotate ?? 0 };
};

/** Quintic Hermite: matches position and velocity, zero acceleration at both ends. A cubic starts with a visible lurch. */
const hermite = (u: number, p0: number, m0: number, p1: number, m1: number) => {
  const u3 = u * u * u;
  const u4 = u3 * u;
  const u5 = u4 * u;
  const s = 10 * u3 - 15 * u4 + 6 * u5;
  return (1 - s) * p0 + (u - 6 * u3 + 8 * u4 - 3 * u5) * m0 + s * p1 + (-4 * u3 + 7 * u4 - 3 * u5) * m1;
};

const smooth = (u: number) => u * u * (3 - 2 * u);

/** Where we are: holding on `from`, or `u` of the way from `from` to `to`. */
export const segmentAt = (st: Station[], frame: number): { from: number; to: number; u: number } => {
  for (let i = 1; i < st.length; i++) {
    const start = st[i].arrive - travelOf(st[i]);
    if (frame < start) return { from: i - 1, to: i - 1, u: 0 };
    if (frame < st[i].arrive) return { from: i - 1, to: i, u: (frame - start) / travelOf(st[i]) };
  }
  return { from: st.length - 1, to: st.length - 1, u: 0 };
};

export const cameraPose = (st: Station[], frame: number, o: WorldCameraOpts): Pose => {
  const { from, to, u } = segmentAt(st, frame);
  if (from === to) return holdPose(st, from, frame, o);

  const T = travelOf(st[to]);
  const p0 = holdPose(st, from, st[to].arrive - T, o);
  const p1 = holdPose(st, to, st[to].arrive, o);
  const raw = holdVelocity(st, from, o);
  const slow = creepRate(st[to].arrive - T - st[from].arrive, tauOf(o));
  const v0 = { x: raw.x * slow, y: raw.y * slow, lz: raw.lz * slow };
  const v1 = holdVelocity(st, to, o);

  const lz = hermite(u, Math.log(p0.zoom), v0.lz * T, Math.log(p1.zoom), v1.lz * T);
  // Zoom out in proportion to how far we travel on screen. sin² has zero slope at
  // both ends, so the pull-back adds no jerk where it joins the holds.
  const screens = (Math.hypot(p1.x - p0.x, p1.y - p0.y) * p0.zoom) / o.width;
  const dip = (o.pullback ?? DEFAULTS.pullback) * Math.min(1, screens / 2) * Math.sin(Math.PI * u) ** 2;

  return {
    x: hermite(u, p0.x, v0.x * T, p1.x, v1.x * T),
    y: hermite(u, p0.y, v0.y * T, p1.y, v1.y * T),
    zoom: Math.exp(lz) * (1 - dip),
    rotate: p0.rotate + (p1.rotate - p0.rotate) * smooth(u),
  };
};

/** 0..1 "this station is the hero right now". Drive the dimming of everything else with it. */
export const heroWeight = (st: Station[], frame: number, id: string): number => {
  const { from, to, u } = segmentAt(st, frame);
  if (from === to) return st[from].id === id ? 1 : 0;
  if (st[from].id === id) return 1 - smooth(u);
  if (st[to].id === id) return smooth(u);
  return 0;
};

/** Deterministic handheld breathing, in screen px and degrees. */
export const handheld = (frame: number, amountPx: number, seed = 1) => {
  const w = (a: number, b: number) =>
    (Math.sin(frame * a + seed * 1.7) + 0.5 * Math.sin(frame * b + seed * 4.1)) / 1.5;
  return { x: amountPx * w(0.067, 0.171), y: amountPx * w(0.053, 0.139), rotate: amountPx * 0.025 * w(0.031, 0.089) };
};

/** Directional blur (SVG stdDeviation) from on-screen speed; zero unless the move is fast. */
export const motionBlur = (
  st: Station[],
  frame: number,
  o: WorldCameraOpts,
  threshold = 0.006,
  strength = 0.22,
  max = 18,
) => {
  const a = cameraPose(st, frame - 0.5, o);
  const b = cameraPose(st, frame + 0.5, o);
  const z = (a.zoom + b.zoom) / 2;
  const axis = (d: number) => Math.min(max, Math.max(0, Math.abs(d * z) - threshold * o.width) * strength);
  return { x: axis(b.x - a.x), y: axis(b.y - a.y) };
};

/** Assert-based self-check. Runner: ./continuous-world-camera.check.ts */
export const selfCheck = (): void => {
  const assert = (c: boolean, m: string) => {
    if (!c) throw new Error(`continuous-world-camera: ${m}`);
  };
  const o: WorldCameraOpts = { width: 1920, fps: 30 };
  const st: Station[] = [
    { id: "a", x: 0, y: 0, zoom: 1, arrive: 0 },
    { id: "b", x: 3000, y: 400, zoom: 1.6, arrive: 120, travel: 33 },
    { id: "c", x: 3600, y: -900, zoom: 1.2, arrive: 240, travel: 33 },
  ];
  validateStations(st);

  // Screen-space step between consecutive frames
  const step = (f: number) => {
    const a = cameraPose(st, f, o);
    const b = cameraPose(st, f + 1, o);
    return Math.hypot((b.x - a.x) * a.zoom, (b.y - a.y) * a.zoom) + Math.abs(b.zoom / a.zoom - 1) * 960;
  };
  let prev = step(0);
  let peak = 0;
  for (let f = 0; f < 330; f++) {
    const s = step(f);
    assert(s > 0.2, `camera stopped dead at frame ${f}`);
    assert(Math.abs(s - prev) < 60, `jerk at frame ${f}: ${prev.toFixed(1)} -> ${s.toFixed(1)} px/f`);
    prev = s;
    peak = Math.max(peak, s);
  }
  assert(peak > 40, "travel should be much faster than a hold");

  // Velocity is continuous where travel meets hold (no kink)
  for (const edge of [87, 120, 207, 240]) {
    assert(Math.abs(step(edge) - step(edge - 1)) < 8, `velocity kink at ${edge}`);
  }

  const at = cameraPose(st, 120, o);
  assert(Math.abs(at.x - 3000) < 1e-6 && Math.abs(at.zoom - 1.6) < 1e-6, "should arrive exactly on station");
  assert(cameraPose(st, 104, o).zoom < 1.15, "long travel should pull back");

  assert(heroWeight(st, 40, "a") === 1 && heroWeight(st, 40, "b") === 0, "one hero during a hold");
  const mix = heroWeight(st, 103, "a") + heroWeight(st, 103, "b");
  assert(Math.abs(mix - 1) < 1e-9, "hero weight should cross-fade");

  assert(motionBlur(st, 40, o).x === 0, "holds stay sharp");
  assert(motionBlur(st, 103, o).x > 0, "fast travel blurs");
  assert(handheld(10, 2).x === handheld(10, 2).x, "handheld must be deterministic");

  // A 15s hold keeps its hero framed and is still moving at the end
  const long: Station[] = [st[0], { id: "far", x: 3000, y: 0, zoom: 1, arrive: 490, travel: 33 }];
  const late = cameraPose(long, 450, o);
  assert(Math.hypot(late.x, late.y) < 0.15 * o.width, `long hold drifted ${late.x.toFixed(0)}px off its station`);
  assert(cameraPose(long, 451, o).x > late.x, "long hold must still creep");
  for (const edge of [457, 490]) {
    const a = cameraPose(long, edge - 1, o).x, b = cameraPose(long, edge, o).x, c = cameraPose(long, edge + 1, o).x;
    assert(Math.abs(c - b - (b - a)) < 8, `velocity kink after a long hold at ${edge}`);
  }

  let threw = false;
  try {
    validateStations([st[0], { ...st[1], arrive: 40 }]);
  } catch {
    threw = true;
  }
  assert(threw, "an unreadably short hold must be rejected");
  console.log(`continuous-world-camera: all checks passed — peak ${peak.toFixed(0)} px/f, never below 0.2`);
};
