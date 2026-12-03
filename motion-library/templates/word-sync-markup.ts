/**
 * Pure logic for the Word-Synced Editorial Typography template:
 * emphasis markup parsing, word timings, and the contrast clamp.
 *
 * Kept free of JSX/React so it runs directly for a self-check:
 *   node word-sync-markup.ts
 */

export type TypedWord = { text: string; startMs: number };
export type Emphasis = "plain" | "em" | "key" | "block";
export type Parsed = { text: string; startMs: number; emphasis: Emphasis };
export type Run = { emphasis: Emphasis; words: Parsed[] };

/* ---------- markup ---------- */

/**
 * Strips emphasis markers, carrying an open emphasis across words until it
 * closes — so `==when` … `it==` styles the whole phrase, not just two words.
 */
export const parseWords = (words: TypedWord[]): Parsed[] => {
  let open: Emphasis = "plain";
  return words.map((w) => {
    let t = w.text;
    let emphasis: Emphasis = open;

    // Longest marker first: ** must win over *.
    const openers: [string, Emphasis][] = [
      ["==", "block"],
      ["**", "key"],
      ["*", "em"],
    ];
    if (open === "plain") {
      for (const [marker, kind] of openers) {
        if (t.startsWith(marker)) {
          t = t.slice(marker.length);
          open = kind;
          emphasis = kind;
          break;
        }
      }
    }

    const closer =
      emphasis === "block" ? "==" : emphasis === "key" ? "**" : emphasis === "em" ? "*" : "";
    if (closer && t.endsWith(closer)) {
      t = t.slice(0, -closer.length);
      open = "plain";
    }

    return { text: t, startMs: w.startMs, emphasis };
  });
};

/** Groups adjacent words sharing an emphasis, so a block renders as one fill. */
export const groupRuns = (words: Parsed[]): Run[] =>
  words.reduce<Run[]>((runs, w) => {
    const last = runs[runs.length - 1];
    if (last && last.emphasis === w.emphasis) last.words.push(w);
    else runs.push({ emphasis: w.emphasis, words: [w] });
    return runs;
  }, []);

/** Even word timings for drafts, before a real Timing Map exists. */
export const evenTimings = (text: string, startMs: number, msPerWord = 380): TypedWord[] =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((t, i) => ({ text: t, startMs: startMs + i * msPerWord }));

/* ---------- contrast ---------- */

const toRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
};

const luminance = (hex: string) => {
  const srgb = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
};

export const contrastRatio = (a: string, b: string) => {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const mixHex = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = toRgb(a);
  const [r2, g2, b2] = toRgb(b);
  const c = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
};

/**
 * Nudges `muted` toward `ink` until it clears WCAG AA (4.5:1) against `ground`.
 * Thin grey on a light ground is the readability failure this prevents.
 */
export const clampContrast = (muted: string, ink: string, ground: string) => {
  if (contrastRatio(muted, ground) >= 4.5) return muted;
  for (let t = 0.1; t <= 1.001; t += 0.1) {
    const candidate = mixHex(muted, ink, t);
    if (contrastRatio(candidate, ground) >= 4.5) return candidate;
  }
  return ink;
};

/* ---------- self-check ---------- */

export const selfCheck = () => {
  const assert = (cond: boolean, msg: string) => {
    if (!cond) throw new Error(`FAIL: ${msg}`);
  };

  // Multi-word block phrase: emphasis carries from opener to closer.
  const p = parseWords(evenTimings("plain **key** ==a b c== tail", 0, 100));
  assert(p[0].emphasis === "plain", "plain word stays plain");
  assert(p[1].emphasis === "key" && p[1].text === "key", "**key** parsed and stripped");
  assert(
    p[2].emphasis === "block" && p[3].emphasis === "block" && p[4].emphasis === "block",
    "block spans every word between markers",
  );
  assert(p[2].text === "a" && p[4].text === "c", "block markers stripped from both ends");
  assert(p[5].emphasis === "plain", "emphasis closes — following words return to plain");

  // ** must not be mistaken for *.
  const q = parseWords(evenTimings("*em* **strong**", 0, 100));
  assert(q[0].emphasis === "em" && q[0].text === "em", "*em* parsed");
  assert(q[1].emphasis === "key" && q[1].text === "strong", "** wins over * (longest marker)");

  // Runs group adjacent same-emphasis words, so a block is one fill.
  const runs = groupRuns(p);
  assert(runs.filter((r) => r.emphasis === "block").length === 1, "block words form ONE run");

  // Timings advance per word.
  const t = evenTimings("one two three", 200, 340);
  assert(t[0].startMs === 200 && t[2].startMs === 880, "even timings advance per word");

  // Contrast: too-light grey gets darkened; already-passing colour is untouched.
  const ground = "#F4F2EE";
  assert(contrastRatio("#8A8A8A", ground) < 4.5, "test fixture is genuinely too light");
  const fixed = clampContrast("#8A8A8A", "#111111", ground);
  assert(contrastRatio(fixed, ground) >= 4.5, `clamped colour ${fixed} must pass AA`);
  assert(clampContrast("#111111", "#111111", ground) === "#111111", "passing colour untouched");

  console.log("word-sync-markup: all checks passed");
};
