# Remotion Hub — central knowledge base

Single source of truth for how Remotion is used on this machine. **Any AI agent (Claude Code, Codex, Pi, GPT, Gemini, etc.) working on video or websites must read this README first**, then open only the files relevant to the task.

## Map

| Path | What's in it |
|---|---|
| `knowledge/studio-production-craft-research.md` | Scientist directing-craft research reference; proposed performance, staging and review practices, not a replacement workflow |
| `knowledge/flow-reference-staging.md` | Separate reference identity from camera/blocking; targeted staging repairs and measured source coverage |
| `knowledge/selected-hls-source.md` | Selected YouTube HLS fragment downloads, continuous packet clocks and preview progress checks |
| `knowledge/native-footage-edge-qa.md` | Native first/last-frame cut checks, underlying-moment deduplication and versioned picture-boundary repairs |
| `knowledge/cutlab-audio-review.md` | CutLab embedded audio, exact sample padding, editable review masters and picture patch QA |
| `knowledge/cutlab-portrait-review.md` | Portrait crop parity between live preview and export, ASR zero-duration word retention and review gates |
| `knowledge/short-ad-voice-spacing.md` | Brief measured commercial takes, safe sentence handles, rhythmic reading gaps and v3 settings |
| `knowledge/persistent-ticket-poster-motion.md` | One-canvas ticket fans, pulse-staggered tier reveals, distinct square/vertical end cards and caption-lane reuse |
| `knowledge/workflow.md` | The video production workflow: when Remotion makes full videos vs. enhancement layers, quality gates, timing rules |
| `knowledge/motion-craft.md` | Craft numbers: two timing regimes, spring knobs, five motion languages, footage-overlay rules. Read with SELECTION.md |
| `knowledge/render-settings.md` | Machine-specific render flags, chunked/resumable renders, failure playbook (CPU-only, 16GB RAM) |
| `knowledge/website-integration.md` | The ONLY two ways Remotion appears on websites + the UI-motion tooling ladder |
| `prompts/website-motion-audit.md` | Paste-ready prompt: audit a website for motion + Remotion opportunities |
| `prompts/scene-revision.md` | Prompts for revising scenes (versioning, layout-aware regeneration, alpha overlays) |
| `templates/` | Reusable composition templates (grows as projects produce good ones) |
| `templates/waw-ranking-layout-v1.md` | Font-neutral approved ranking layout: 21/58/21 blur, inside-top rail, grouped title; links to the channel-owned reusable source |
| `motion-library/` | **Motion Template Library** — techniques extracted from reference videos, improved and made reusable. When the user sends a reference video, follow `motion-library/ANALYSIS-PROTOCOL.md`. When planning any video's shots, consult `motion-library/INDEX.md` + `SELECTION.md` |

## External resources (do not duplicate here)

- **Official Remotion skills** — `~/.agents/skills/remotion-*` (installed via `npx skills add remotion-dev/skills`, symlinked into Claude Code, Pi, Codex, Cursor, and 12+ other agents). Current API knowledge lives THERE; this hub holds only OUR conventions on top of it.
- **SFX library** — `C:\Users\ALLTRON\assets\sfx\` (13 categories, see its README).
- **Music library** — `C:\Users\ALLTRON\assets\music\` — mood-indexed beds driven by `music.py` (find / add / fit / gen); see its README. **Never pick a bed by filename** — run `py music.py find <mood terms> --duration <runtime>`. If nothing fits, `music.py gen` emits a brief to generate from, and the download gets registered back so coverage grows. Library is seeded-but-thin; run `py music.py scan` for current coverage before planning a music-led format.
- **Remotion docs** — https://remotion.dev/docs (or the `remotion-docs` skill).

## Non-negotiable rules (apply everywhere)

1. Remotion is for VIDEO. Never for website UI motion (see `knowledge/website-integration.md`).
2. All animation timing derives from the voiceover/Timing Map word timestamps — never guessed.
3. Deterministic compositions: no `Math.random()`/`Date.now()`; seed from props.
4. Revisions never overwrite a scene — duplicate as `_v2`.
5. Overlays over footage render with real alpha (transparent WebM/ProRes), never green-screen keying.
6. A render isn't done until QA passes (duration vs Timing Map, black/frozen frames, loudness -14 LUFS / -1 dBTP).

## Maintenance

When a session produces a better pattern, prompt, or template: update the relevant file here (or add to `templates/`) in the same session. Keep files short; this hub is read by agents with limited context.

## Shared audio contract
For music in any production, read `C:\Users\ALLTRON\assets\music\WORKFLOW.md`.
The twelve original cue briefs, role-based selection, reviewed loop registration,
scene-plan renderer and narration mixer all live in that shared library. Use the
same contract in every engine; do not make a separate library per project.

## Install on another computer

```powershell
git clone https://github.com/hiwstudio/remotion-hub.git "$HOME\remotion-hub"
```

Clone into that folder: other systems and the docs refer to it there. Docs were written on a
machine whose home is `C:\Users\ALLTRON`; read that as your own home folder. Secrets, tokens
and local data are not in this repo. To install every system at once, see
[alltron-systems](https://github.com/hiwstudio/alltron-systems).
