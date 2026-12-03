/**
 * Quiet Lower Third — layout + enter/exit envelope.
 * Doc: ./quiet-lower-third.md · Component: ./quiet-lower-third.tsx
 *
 * Timing defaults are from knowledge/motion-craft.md (enter > exit, stagger),
 * NOT from a measured broadcast L3 — YouTube PBS 403'd; NASA talking-heads
 * we could download had no name super. Status stays untested until a
 * reference-kit pass replaces ENTER_FRAMES / EXIT_FRAMES.
 */
export const ENTER_FRAMES = 12;
export const EXIT_FRAMES = 8;
export const BAR_LEAD_FRAMES = 4;
export const ROLE_LAG_FRAMES = 3;

export type SafeInsets = { top: number; bottom: number; side: number };

export const SAFE_9X16: SafeInsets = { top: 150, bottom: 170, side: 60 };
/** ~central 90% on 16:9 (craft / broadcast title-safe). */
export const SAFE_16X9: SafeInsets = { top: 72, bottom: 80, side: 96 };

export type L3Box = {
  x: number;
  y: number;
  maxWidth: number;
  nameSize: number;
  roleSize: number;
};

export const insetsFor = (width: number, height: number): SafeInsets =>
  height > width ? SAFE_9X16 : SAFE_16X9;

export const layoutL3 = (width: number, height: number): L3Box => {
  const safe = insetsFor(width, height);
  const nameSize = height > width ? 36 : 42;
  const roleSize = Math.round(nameSize * 0.55);
  const maxWidth = width - safe.side * 2;
  const stack = nameSize + 6 + roleSize;
  return {
    x: safe.side,
    y: height - safe.bottom - stack,
    maxWidth,
    nameSize,
    roleSize,
  };
};

/** 0 at rest-off, 1 fully on. `local` is frames since `at`. */
export const holdProgress = (
  local: number,
  holdFrames: number,
  enter = ENTER_FRAMES,
  exit = EXIT_FRAMES,
): number => {
  if (holdFrames < enter + exit) {
    throw new Error("holdFrames must cover enter + exit");
  }
  if (local < 0) return 0;
  if (local < enter) return local / enter;
  if (local < holdFrames - exit) return 1;
  if (local < holdFrames) return (holdFrames - local) / exit;
  return 0;
};

export const selfCheck = (): void => {
  const a = (c: boolean, m: string) => {
    if (!c) throw new Error(m);
  };
  a(ENTER_FRAMES > EXIT_FRAMES, "enter longer than exit");
  a(BAR_LEAD_FRAMES > 0 && ROLE_LAG_FRAMES > 0, "stagger > 0");
  const box = layoutL3(1920, 1080);
  a(box.x >= SAFE_16X9.side, "16:9 x in safe");
  a(box.y + box.nameSize + box.roleSize <= 1080 - SAFE_16X9.bottom + 1, "16:9 above bottom safe");
  const v = layoutL3(1080, 1920);
  a(v.x >= SAFE_9X16.side, "9:16 x in safe");
  a(holdProgress(-1, 60) === 0, "before");
  a(holdProgress(6, 60) === 0.5, "mid enter");
  a(holdProgress(20, 60) === 1, "hold");
  a(holdProgress(56, 60) === 0.5, "mid exit");
  a(holdProgress(60, 60) === 0, "gone");
  let threw = false;
  try {
    holdProgress(0, 10);
  } catch {
    threw = true;
  }
  a(threw, "short hold throws");
};
