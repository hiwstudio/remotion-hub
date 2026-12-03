/**
 * Word-Synced Editorial Typography — Motion Template Library
 * Doc: ./word-synced-editorial-type.md · Logic + self-check: ./word-sync-markup.ts
 *
 * Sentences accrete word-by-word in time with the voiceover. Emphasis comes from
 * markup in the script, not hand-styling:
 *   plain        normal weight
 *   *em*         italic, same size
 *   **key**      bold, scaled up
 *   ==block==    inverted block (ink-on-fill), spans multiple words
 *
 * Brand-agnostic: every colour and font arrives as a token. Word timings come from
 * the Timing Map (ms), converted to frames at the composition's fps.
 */
import React, { useMemo } from "react";
import { Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_EDITORIAL_BEZIER } from "./spring-presets";
import {
  Parsed,
  Run,
  TypedWord,
  clampContrast,
  groupRuns,
  parseWords,
} from "./word-sync-markup";

const EASE_EDITORIAL = Easing.bezier(...EASE_EDITORIAL_BEZIER);

export type { TypedWord } from "./word-sync-markup";
export { evenTimings } from "./word-sync-markup";

export type TypeTokens = {
  fontFamily: string;
  /** Main text colour. */
  ink: string;
  /** Secondary colour for *em* — auto-clamped to 4.5:1 against `ground`. */
  muted: string;
  /** Background the text sits on; used for the contrast clamp. */
  ground: string;
  /** Fill behind ==block== phrases. */
  blockBg: string;
  /** Text colour inside ==block== phrases. */
  blockInk: string;
};

export type WordSyncedTypeProps = {
  words: TypedWord[];
  tokens: TypeTokens;
  /** Base size in px; emphasis scales from this. */
  fontSize?: number;
  emphasisScale?: number;
  /** Frames a word takes to settle. */
  enterFrames?: number;
  /** Blur (px) a word enters from. 0 disables. */
  blurIn?: number;
  /** Px a word rises from. */
  riseFrom?: number;
  align?: "left" | "center";
  /** Safe insets in px — keeps text clear of platform UI. */
  safeArea?: { top: number; bottom: number; side: number };
  /** Vertical placement of the block within the safe area. */
  justify?: "flex-start" | "center" | "flex-end";
  /**
   * Trailing value ramp. A word enters at `tokens.muted` and darkens to `tokens.ink`
   * as it settles, so the newest few words sit in a light-to-dark gradient behind the
   * one currently being spoken.
   *
   * This is not decoration. Measured off references/ref-001: words that all arrive at
   * full value read mechanical, and the ramp is what makes accreting type feel spoken
   * rather than printed. See CREATIVE-DIRECTION.md, "Motion rules worth stealing".
   */
  valueRamp?: boolean;
  /** Frames a word takes to reach full value. Longer = a longer visible trail. */
  settleFrames?: number;
  /**
   * How much of the beat is on screen at once.
   *
   *   "all"       every word accretes and stays — fine for a short line.
   *   "sentence"  only the sentence being spoken is shown; the previous one clears.
   *
   * "all" cannot work for a long beat: a 48-word paragraph at 62px overruns any
   * caption band and collides with whatever sits below it. The reference never holds
   * more than a phrase or two on screen, so "sentence" is both the faithful choice
   * and the one that bounds the layout.
   */
  window?: "all" | "sentence";
  /** Frames the outgoing sentence takes to clear. */
  clearFrames?: number;
};

export const WordSyncedType: React.FC<WordSyncedTypeProps> = ({
  words,
  tokens,
  fontSize = 68,
  emphasisScale = 1.6,
  enterFrames = 7,
  blurIn = 4,
  riseFrom = 14,
  align = "left",
  safeArea = { top: 150, bottom: 170, side: 60 },
  justify = "center",
  valueRamp = true,
  settleFrames = 26,
  window = "all",
  clearFrames = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const runs = useMemo(() => groupRuns(parseWords(words)), [words]);
  const muted = useMemo(
    () => clampContrast(tokens.muted, tokens.ink, tokens.ground),
    [tokens.muted, tokens.ink, tokens.ground],
  );

  const at = (startMs: number) => Math.round((startMs * fps) / 1000);

  // Sentence index per word: increments after any word ending in . ! or ?
  const sentenceOf = useMemo(() => {
    const map = new Map<number, number>();
    let idx = 0;
    for (const w of words) {
      map.set(w.startMs, idx);
      if (/[.!?]["')\]]?$/.test(w.text)) idx += 1;
    }
    return map;
  }, [words]);

  // The active sentence is the one owning the most recent word to have started.
  const activeSentence = useMemo(() => {
    let active = 0;
    for (const w of words) {
      if (at(w.startMs) <= frame) active = sentenceOf.get(w.startMs) ?? 0;
    }
    return active;
  }, [words, frame, sentenceOf, fps]);

  /** Opacity for a word given which sentence it belongs to. */
  const sentenceOpacity = (startMs: number): number => {
    if (window === "all") return 1;
    const s = sentenceOf.get(startMs) ?? 0;
    if (s === activeSentence) return 1;
    if (s > activeSentence) return 0;
    return 0; // previous sentences have cleared
  };

  const wordStyle = (w: Parsed, inheritsColor: boolean): React.CSSProperties => {
    const a = at(w.startMs);
    const inWindow = sentenceOpacity(w.startMs);
    // A hidden word must leave the layout, not merely go transparent. At opacity 0 it
    // still occupies its box, so every cleared sentence goes on pushing the visible
    // one further down the band until it overruns it.
    if (inWindow === 0 && window === "sentence") return { display: "none" };
    return {
      display: "inline-block",
      marginRight: "0.26em",
      // Runs that set their own colour (em, and the inverted block) opt out, or the
      // ramp would fight their styling.
      color:
        valueRamp && !inheritsColor
          ? interpolateColors(
              interpolate(frame, [a, a + settleFrames], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASE_EDITORIAL,
              }),
              [0, 1],
              [muted, tokens.ink],
            )
          : undefined,
      opacity:
        inWindow *
        interpolate(frame, [a, a + Math.round(enterFrames * 0.6)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      translate: `0px ${interpolate(frame, [a, a + enterFrames], [riseFrom, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: EASE_EDITORIAL,
      })}px`,
      filter: blurIn
        ? `blur(${interpolate(frame, [a, a + Math.round(enterFrames * 0.75)], [blurIn, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}px)`
        : undefined,
    };
  };

  const runStyle = (run: Run): React.CSSProperties => {
    if (run.emphasis === "key") {
      return { fontWeight: 700, fontSize: fontSize * emphasisScale, lineHeight: 1 };
    }
    if (run.emphasis === "em") {
      return { fontStyle: "italic", color: muted };
    }
    if (run.emphasis === "block") {
      const a = at(run.words[0].startMs);
      return {
        fontWeight: 700,
        color: tokens.blockInk,
        backgroundColor: tokens.blockBg,
        borderRadius: fontSize * 0.09,
        padding: "0.06em 0.18em",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        opacity: interpolate(frame, [a, a + 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      } as React.CSSProperties;
    }
    return {};
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: justify,
        paddingTop: safeArea.top,
        paddingBottom: safeArea.bottom,
        paddingLeft: safeArea.side,
        paddingRight: safeArea.side,
      }}
    >
      <div
        style={{
          fontFamily: tokens.fontFamily,
          fontSize,
          lineHeight: 1.22,
          color: tokens.ink,
          textAlign: align,
        }}
      >
        {runs.map((run, i) => (
          <span key={i} style={runStyle(run)}>
            {run.words.map((w, j) => (
              <span
                key={`${i}-${j}`}
                style={wordStyle(w, run.emphasis === "em" || run.emphasis === "block")}
              >
                {w.text}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
};
