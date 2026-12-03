# Motion Template Library

A growing, curated library of production techniques — extracted from reference videos, improved, and turned into reusable templates that any production can pull from.

**Not a clip library and not a copy machine.** It stores *how motion behaves and why that works*, parameterised so it can serve content the reference never imagined.

## Files

| Path | Purpose |
|---|---|
| `INDEX.md` | The catalog — every template in one table, plus current coverage gaps |
| `ANALYSIS-PROTOCOL.md` | What to do when the user sends a reference video (7 steps, evidence-first) |
| `TEMPLATE-SCHEMA.md` | The required shape of a template file |
| `SELECTION.md` | How a production picks templates — matching heuristics and hard rules |
| `templates/` | The templates themselves (`.md`, plus `.tsx`/`.ts` when there's shared code) |
| `references/` | Per-reference evidence: video, transcript, measured cuts, frames, contact sheets |
| `scripts/reference-kit.sh` | Turns a URL or file into that evidence in one command |

## The loop

1. User sends a reference video.
2. `bash scripts/reference-kit.sh "<url>" <slug>` → evidence in `references/<slug>/`.
3. Analyse per `ANALYSIS-PROTOCOL.md` — frames, not memory; why, not just what.
4. Write template(s) per `TEMPLATE-SCHEMA.md`, each with a concrete improvement on the original.
5. Add the row to `INDEX.md`.
6. Future productions consult `INDEX.md` → `SELECTION.md` at the shot-list stage.

## Code templates

When a technique is worth shipping (not just describing), it gets real code next to its doc, and the
doc's `status` becomes `proven` only after it renders in `remotion-projects/motion-lab` — the
library's proving ground. Rules learned the hard way:

- **Library modules must be side-effect free.** They get webpack-bundled into browser builds, so no
  import-time execution and no `process`/Node globals at module top level. Self-checks live in a
  separate `*.check.ts` runner.
- **Pure logic goes in a plain `.ts`** (no JSX) so it runs directly — `node <file>.check.ts` — and
  can carry assert-based checks with zero test framework.
- **Projects import from this folder by relative path**; the bundler resolves it. Templates take
  brand tokens as props so nothing channel-specific leaks in.

## Requirements

`yt-dlp` and `ffmpeg` (both installed). Frame reading is how motion is actually analysed — the
scripts exist so analysis is measured (cuts per minute, shot lengths, sampled colours) instead of
impressionistic.
