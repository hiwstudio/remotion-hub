# Remotion in the video workflow

Remotion is ALWAYS active in video work, in one of two modes:

## Mode 1 — Full-Remotion videos
Motion-graphics explainers, data videos, animated shorts. Pipeline:
1. Creative direction first (style bible: palette hex, typography, motion language) — fixed BEFORE any scene is built. Pick **one** language from `motion-library/SELECTION.md` (editorial / cinematic / product / kinetic / data). Declare a named creative direction ("editorial investigation — The New Yorker meets forensic autopsy") and lock it per batch of scenes; rotate the lock between sections for controlled variety.
2. Voice-first: finalize the voiceover, transcribe to word-level timestamps (Timing Map). For watched-video work the Timing Map is the clock — never a UI duration token. Every scene duration and animation trigger derives from it.
3. Draft all scenes from the script (meaning → visuals, never verbatim text-on-screen), then build in batches of ~5.
4. Render per `render-settings.md`, QA-gate, done.

## Mode 2 — Enhancement layers on footage
For any footage-producing engine (clips, recaps, ads, talking-head): Remotion renders transparent WebM/ProRes overlays — animated titles, word-synced captions, data callouts, lower thirds, transitions — composited over footage with FFmpeg. Proactively propose these wherever they add life; the human decides. Every graphic needs a motivated purpose — "alive, not busy."

Overlays are restraint jobs (see `motion-craft.md`): title-safe, inform, do not cover a mouth or eyes, exit faster than enter. Prefer cinematic or editorial language. Reach for `quiet-lower-third` before inventing a new super.

For interview stories with reconstructed scenes, make a location-and-time continuity ledger before generating images. Lock one approved master frame for each place (subject clothing/age, doorway and props, camera axis, light direction), derive adjacent shots from that reference, and inspect the full sequence together. Keep distinct real-world locations distinct even when the speaker revisits them out of order. Keep generated-visual disclosure in the publishing plan; use an on-screen label only when the project calls for it. Return to the interview whenever a visual would imply an unverified historical fact.

For geographic story beats, use a recognizable regional map with named coastlines, cities, borders or islands that the narration identifies; a few floating dots rarely orient the viewer. A raised relief panel, defined shoreline edge and restrained terrain/marine-chart texture can add depth, while the location itself stays geographically legible. When the speaker gives only an approximate area, mark a broad corridor and label it approximate rather than placing a precise pin or implying sensor data. Time the insert from the Timing Map and inspect the full-resolution composite plus its entry and exit frames. Throughcut Fravor #1361 R01 (7.60–14.00s) is the example: a San Diego–Ensenada relief map with an approximate offshore corridor, not claimed encounter coordinates.

When the reviewer uses CutLab, hand over an editable EDL instead of only the final MP4. Conform just the selected source windows with short trim handles, import video and dialogue separately, and place cuts, zooms, reconstructed stills, motion cards, and watermark on distinct tracks. Keep any on-screen disclosure wording on a separate removable track; the Throughcut owner requested no reconstruction label in the current edit, while generated-media disclosure remains a publishing step. Keep the Timing Map and Remotion source with the production folder. Verify asset ingest, EDL validation, and exact CutLab previews before calling the handoff ready. The Throughcut Tyson #1532 `cutlab-import` folder is the working example.

For static CutLab cutaways, render a short exact-preview window inside every image hold from the live EDL and inspect the composited frame, not only the source image or timeline thumbnail. This catches fit, crop, layer order, and persistent-watermark problems. After replacing an image, rerender that location at the new revision; keep the preview frames and a small revision/range manifest beside the CutLab import state. Leave scene approval and audio listening as separate review gates.

For a sensitive first-person interview, prefer sparse images of explicitly named objects or empty places when the owner does not want generated people. The Goggins #1906 revision 13 uses a blank book, an ordinary landline and a generic empty bunk for 28 seconds across a 14:37 cut. Each image is tied to its spoken trigger, remains an editable CutLab overlay, and avoids implying that a generated face, home or artifact is archival. Reject outputs with implausible object anatomy before import; the first telephone attempt lacked a believable dialing surface and was replaced.

Throughcut's owner now requires a story-matched soundtrack throughout every video and a sustained close speaker frame when requesting a crop. For CutLab, score consecutive narrative sections using cues from the shared music library, measure each cue's LUFS before setting clip gains, and preview every join. Keep unreviewed cues in a review draft until auditioned. Use `set_crop` with one manually chosen source rectangle on all relevant footage clips for a true persistent crop; reset earlier short `set_transform` zoom pulses so the frame does not jump in and out. The Goggins #1906 production has the cue sheet, source-gain measurements and `persistent_crop.py` as an example.

For a long YouTube source, select windows from captions first and fetch only those windows. MixFix's 2026-09-28 Tyson fix uses H.264 range requests in short resumable chunks, reads the configured live Firefox cookie session before an exported cookie file, and checks actual video duration plus audio continuity before caching. A 180-second range 49 minutes into the source assembled at 1080p from four pieces (57.89 MB final), without downloading the full episode. An auth denial stops immediately; a transient failure keeps completed chunks for the next run. Do not silently replace this with a full-upload fetch.

For a longer selected section, probe both stitched stream durations before setting the CutLab EDL length. The Goggins #1906 cut fetched twenty direct 45-second 1080p ranges and stitched one 14-minute window; independent chunk encodes added about 0.6 seconds of packet duration beyond source-range arithmetic. The editable picture and dialogue tracks use their common usable 862.8-second span, retaining the closing beat. CutLab's long 1080p ingest spent about 18 minutes creating a 540p editor proxy, so allow that job to finish before EDL assembly and verify with exact preview renders.

ClipInn and MixFix now import `C:\Users\ALLTRON\content\creathor\segment_core.py` for the live-browser-first cookie choice and ffprobe section-integrity checks. ClipInn must validate the expected padded duration both on fresh downloads and cached segments; a file with video and aligned audio can still end early. Keep this shared module as the source of truth when changing authentication or coverage rules.

For a duplicated CutLab blur backdrop, keep both video tracks unmuted and set audio solo
on the sharp/main video track. Video-track mute hides the picture too; solo gates only
the audio mix, retaining every picture layer. WAR RANKED005 revision12 keeps three
video tracks but exactly five audio pieces for five selected windows. Verify that count
in the normalized render plan and inspect real blurred-band composites before handoff.

## Scene revisions

When reusing continuous alpha graphics over a new footage edit, enforce exclusive shot-end frames and inspect the first frame of the next face shot. HIW Theo's Flow test r01 inherited a one-frame two-writers diagram carryover at frame488; FFmpeg overlay enable `lt(n,488)` removed the face obstruction in r02 while preserving the accepted baseline. Keep failed/corrected renders and inspect dense boundary sheets, not only sparse contacts.
- Never edit in place: duplicate as `<scene>_v2` (`_v3`…); original stays render-able; revert = delete copy.
- Sharing frame with facecam/footage: REGENERATE with a region constraint ("occupy left 35%, reorient elements to fit logically") — never crop/scale the full-frame render.
- **AI video clips in Remotion explainers:** never use `loop` on `<Video />`. Match each shot's duration to the clip's native length (~5–6s), set `playbackRate={1.0}`, and cut on sentence boundaries so each animated moment plays exactly once. Precede character closeups with a wide physical establishing shot.

## Sound

- **Recovered voice presets versus current models (All Tron,2026-10-14):** a reference's historical model/settings are a benchmark, not proof of the latest provider capability. Verify the live catalog/current official API docs, compare a short same-text take and use only the selected model's supported controls. AL-0007's accepted Eleven v4 Liam take uses stability0.5/similarity0.75 without legacy style/speed controls; the full7,294character Create speech request returned one continuous take. Its12,406frame/48kHz timing comes from the returned audio, not the audition or an assumed WPM. Keep account role/cost and exact sample approval alongside the voice. Channel-specific release decisions/preferences remain in the channel, not a global rule for other brands.
- **Narration acceptance before the clock (All Tron, 2026-10-13):** WPM, decode and ASR checks do not establish natural delivery. The owner rejected a slowed/paused GT3 hook, then selected a connected, untagged conversational explanation at the original native speed. Keep accepted sample bytes, script and exact settings; fix concrete phrasing before chasing a numerical pace target. Verify the complete recording for omissions/repeats before deriving visual timings, and distinguish owner sample approval from full-track listening. Channel evidence: `channels/all-tron/production/AL-0006-porsche-gt3/` in the Channel Workspace. Do not globally overwrite other channels' voice choices.
- SFX placed in code on the exact frame an animation fires (whoosh on transitions, pop on entrances, tick on counters), from `C:\Users\ALLTRON\assets\sfx\` (copy into project `public/`, reference via `staticFile()`).
- Music/VO ducking via frame-based volume functions. Final loudness is ALWAYS one FFmpeg master pass: -14 LUFS integrated, -1 dBTP peak.
- For CutLab footage edits, measure the full EDL render before release. The Tyson #1532 CutLab render was -22.2 LUFS even though its earlier review MP4 was -13.8 LUFS. Apply one global FFmpeg loudness master to the finished CutLab export so approved dialogue/music balance stays intact, then measure the AAC output again: a -1.0 dBTP filter target can overshoot after encoding (it measured -0.8), while a -1.8 dBTP target measured -1.6 on that file. Keep the raw CutLab render and mastered release file distinct.

## Quality floor (all modes)

All Tron owner direction, 2026-10-10: footage-led coverage needs an editorial repetition audit, not just a footage percentage. Track used source ranges and review the chronological sequence across chapters; recrops or new captions do not make repeated moments fresh. Acquire another relevant source/angle or use accurately researched reference imagery through the owner's existing FlowDeck and Fluent Video animation workflow, verifying its installed entry point at execution. Omit routine on-picture source-credit footers for All Tron, while retaining provenance and appropriate description/documentation credits. Technical context and AI disclosure are separate. Canonical channel instructions: C:/Users/ALLTRON/channel/channels/all-tron/docs/explainer-visual-workflow.md. This feedback is forward-looking, not an instruction to re-export the reviewed AL-0005 film.

For exact owner-selected footage, compare a detected freeze with the original section before
calling it export corruption. WAR RANKED 004's 112.621-114.888s replay hold matched the source
section's 30.096-32.365s hold after subtracting its 1.5-second handle and adding the 84-second
timeline offset. Preserve locked windows; record a reviewed source exception pinned to the
exact picks/edit revision, while still rejecting unmatched freeze and black events. Inspect
composite frames and render-chunk joins before handing over the review cut.
Safe zones 150px top / 170px bottom / 60px sides (1080×1920, scale proportionally). Min font 28px @1080p. Real data over placeholders.

Motion numbers live in `motion-craft.md` — read them before setting a duration or a spring. In short:

- **Two clocks.** UI / product / SaaS mocks: 100–500ms, enter longer than exit. Watched video (titles, kinetic type, cinematic camera, overlays): clock off the Timing Map or the beat, not off a duration token.
- **Springs from `motion-library/templates/spring-presets.ts`.** Default Remotion `spring()` bounces — that is kinetic/social, not editorial. Editorial / data / documentary overlays: `SPRING_EDITORIAL` (`damping: 200`, `overshootClamping`). Product mocks: `SPRING_PRODUCT`. Never linear on a hero move.
- Staggered entrances, never simultaneous. One motion language per video (`SELECTION.md`).
- Before calling a scene done, run the binary checks in `motion-craft.md` (empty frame, same-frame starts, linear, unmotivated move, overlay on a face, identical treatment as the last video).

## Shared music selection and assembly
Before the audio stage, follow `C:\Users\ALLTRON\assets\music\WORKFLOW.md`.
The same `cues.json` and `library.json` serve every channel and engine. Build a music
cue sheet from existing Timing Map scene boundaries, then `music.py plan` and
`render-plan`. Import/review finished audio with `import-cue`; loop and key targets
in prompts are not verified properties. Feed the rendered WAV into the engine's
music input, or `music.py mix` with narration and use the final audio exactly once.
Protect original sound with explicit no-music sections. Keep plan and usage sidecars.


## Readable shot boundaries

Throughcut owner direction, 2026-10-08: plan documentary cutaways with a clear opening state, one readable action or reveal, and a resolved ending or natural exit. Request usable trim handles in generated footage; select the useful interval against actual dialogue instead of forcing the whole generated clip into the edit. Continuous atmospheric movement can cut at a stable moment. Review every join in motion with adjacent shots and listen for clipped words; sampled contact sheets and decode checks alone cannot prove that a shot or thought resolves naturally. Keep visual cuts motivated during continuous speech, and preserve complete thought boundaries at the programme opening/ending and dialogue edits. See the dated section in C:/Users/ALLTRON/channel/channels/throughcut/docs/production-workflow.md.

## Export delivery versus editor provisioning

Treat a watchable export and a native editor project as separate deliverables. Follow the selected channel's current owner direction: a direct FFmpeg/MixFix export can retain reproducible edit/timing plans, sources, crop/caption settings and audio stems without creating an editor project. Build and verify a full editable timeline when requested or required by that channel. Do not add a second import/render merely to provide a review link, and do not rerender unchanged approved bytes. Local FFmpeg rendering is compute time, not an AI-generation credit charge. This is a routing distinction, not a global opt-out from any channel's editor or QC contract.
## Common picture grades before branding

For a monochrome comparison, grade clean source picture before compositing captions and the brand overlay. A single luma/curve treatment can unify different footage sources while leaving established logo accent colors intact. Preserve the original approved master and audio. The Throughcut Tyson 2026-10-10 grade-only trial assembled frame-conformed source cuts directly through FFmpeg, then graded picture, overlaid logo/captions and muxed the original review WAV; all 850 frames passed decode and the encoded AAC packet hash matched the approved export. Generated inserts are still pending: a common grade cannot repair bad anatomy, sliding feet or incomplete action beats, and those require full motion review before use.

Tyson motion-return evidence, 2026-10-10: Four 8s training takes returned. One boxing take revealed a face despite a faceless start image; selected another take and trimmed to restored guard. Use the actual complete action interval, not the planned maximum insert length. The direct 850-frame motivational draft applied the same picture grade before branding and copied original AAC packets unchanged; decode/black/freeze/loudness checks and temporal-sample visual inspection passed. Owner real-time review remains pending: contact sequences do not prove perceived motion smoothness or listening quality. This is trial evidence, not a channel-wide style change.

Portable channel workflow audit, 2026-10-10: When a channel changes delivery or visual defaults, check all current agent/model entry points for contradictions rather than appending only to the main contract. Throughcut now links docs/START-HERE.md from AGENTS.md/CLAUDE.md and synchronizes profile, engine and root handoff; per-project manifests retain current revisions, approvals and commands. The Tyson motivational draft is owner-approved and promoted unchanged; its optional treatment is not a universal monochrome/training default. Keep historical checkpoints visibly superseded and do not claim another model will automatically follow instructions.
