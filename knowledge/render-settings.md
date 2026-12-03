
# Remotion Render — CPU-Only Production Patterns

Target machine renders on CPU with integrated graphics and 16GB RAM. These patterns exist because the default Remotion settings assume a beefier box and will OOM or thrash.

## Composition rules

- **Props from the Timing Map, never hardcoded frames.** Compositions take the Timing Map (or a scene slice) as input props; convert with `msToFrames(ms) = Math.round(ms * fps / 1000)`. `durationInFrames` is computed from `source.duration_ms`.
- **Preload heavy assets** with `prefetch()`/`staticFile()`; missing-asset failures must surface at render start, not frame 4,000.
- **Deterministic renders**: no `Math.random()`/`Date.now()` in components — seed from props. Re-rendering a chunk must produce identical frames (chunked renders depend on it).
- Keep per-frame work light: memoize derived data from props; never parse the Timing Map inside a frame render.

## Scene revisions

- **Never edit a scene in place.** A revision duplicates the composition file as `<scene>_v2` (then `_v3`…) and changes the copy; the original stays render-able. Reverting = deleting the copy.
- **Layout-aware regeneration over cropping.** When a graphic must share the frame with a facecam or footage, regenerate the scene with an explicit region constraint ("occupy left 35% of frame, reorient elements to fit logically") instead of cropping/scaling the full-frame render.
- **Overlays use real alpha.** For graphics laid over footage, render transparent WebM/ProRes-alpha directly; don't green-screen-and-key unless the downstream editor can't take alpha.

## Sound in compositions

- Shared library at `C:\Users\ALLTRON\assets\sfx\` (categories: whoosh, pop, tick, riser, impact, ui — see its README) and `assets\music\`. Copy needed files into the project's `public/` and reference with `staticFile()`.
- SFX are placed in code, synced to the exact frame an animation fires (whoosh on transitions, pop on entrances, tick on counters) — driven by the same Timing Map, never dragged manually in an editor.
- Music/VO ducking via frame-based `volume` functions. Final loudness (-14 LUFS / -1 dBTP) is always the FFmpeg master pass; for chunked renders master audio goes on in that single final pass.

## Render flags (starting point for this machine)

```
npx remotion render <comp> out/video.mp4 \
  --concurrency=2 \
  --gl=angle \
  --image-format=jpeg \
  --crf=18 \
  --timeout=120000 \
  --props=./props.json
```
- `--concurrency=2` (max 3). Higher values on 16GB cause swap-thrash that is *slower*, not faster.
- `--gl=angle` on Windows integrated graphics; if renders hang or artifacts appear, try `--gl=swangle` (pure software) — slower but reliable.
- `--image-format=jpeg` for photographic content; `png` only when alpha or crisp text demands it (roughly 2x memory/IO).
- Close Chrome and heavy apps before long renders; the bundler + browser instances compete for the same RAM.

## Chunked, resumable long renders

Anything over ~3 minutes of output renders in chunks:

1. Split the timeline at scene boundaries from the Timing Map into chunks of ~30–60s.
2. Render each chunk with `--frames=<start>-<end>` to `chunks/chunk_<n>.mp4`; record each chunk `done` + hash in pipeline-state.
3. Concat with ffmpeg stream copy: `ffmpeg -f concat -safe 0 -i list.txt -c copy out.mp4` (no re-encode; chunks must share codec/settings — they will if flags are identical).
4. On crash: resume renders only chunks not marked done. This is why determinism matters.

Audio: render video chunks muxed silent or per-chunk, then lay the master audio over the concatenated video in one final ffmpeg pass — avoids chunk-boundary audio clicks.

For CutLab's 60-second FFmpeg renders, an overlay clip that spans chunks can have its entrance fade restarted at the next chunk's first frame. Split at the chunk boundary, preserve continuous source in/out points, apply `video_fade_in_ms` only to the first piece and `video_fade_out_ms` only to the last, then inspect frames at each join. This avoids a dark mid-shot pulse without changing visual coverage.

## Failure playbook

- **Codex Windows sandbox browser connection (HIW opening, 2026-10-12)**: a Remotion `ErrorEvent` can hide `connect EACCES 127.0.0.1:<port>` to its own Chromium DevTools WebSocket. Use verbose composition/render logs to expose the actual socket error. Request scoped local render access and retry; switching ANGLE to softwareANGLE alone does not resolve a denied localhost connection. In this case an accompanying zod3-versus4 warning was not the cause: the same installed dependencies rendered the three project-local graphics successfully with local access. Do not upgrade the shared engine based only on a co-occurring warning.

- **Large repair masters versus upload delivery (All Tron, 2026-10-10)**: preserve an owner-approved high-bitrate repair master, but use a distinct efficient delivery encode for slow upstream transfer. AL-0005 fast CRF19 reduced 1,061,101,839 bytes to 302,891,729 bytes, retaining all 13,921 1080p30 frames, full-frame SSIM 0.99444, zero pure-black intervals and bit-identical copied AAC. Keep source/upload SHA-256 values and QC in a delivery manifest; never overwrite the archival master or imply an editorial revision. Save the YouTube insertion receipt before thumbnail/readback operations to prevent a later API failure from causing a duplicate upload.
- **Native CutLab single-frame joins (All Tron, 2026-10-09)**: zero EDL gaps and a complete frame count do not prove clean pixel joins. Inspect every cut before/after frame and use `blackdetect=d=0:pic_th=0.999:pix_th=0.01`; a nonzero minimum duration can miss one-frame black flashes. For verified pure-black gaps only, normalize range, select frames whose blackframe metadata is below 99.9 percent, and fill on the original fps clock, with input `-reinit_filter 0` so a full/limited-range chunk change cannot reset stateful fps. Copy continuous narration unchanged. Recheck all expected picture frames, zero black intervals, freeze events, late-shot progression and every narration window. AL-0005 repaired output: 13,921 frames / 464.033333 seconds, zero black intervals, minimum AAC/master correlation 0.9998076. Keep the corrected full MP4 in CutLab's library alongside the editable timeline; no shared engine patch is required, and re-rendering that timeline alone does not include the post-export correction.
- **Publisher source preflight (All Tron, 2026-10-09)**: probe actual dimensions rather than trusting filenames containing `1080`. Compare download bytes with publisher size when available, and decode representative picture frames and stills before admitting a file to the shot list. This caught a 640x360 W205 preview, an MP4 missing its moov index, and a truncated engine TIFF. Preserve failed downloads as excluded inspection files; do not count them as usable visual coverage.
- **Selected source windows and native replays (All Tron, 2026-10-12)**: a valid source file and non-overlapping timestamps do not prove appropriate or fresh footage. Native montages can insert presenters, another vehicle, or an end fade between broad contact-sheet samples; intros and outros can reuse the same camera moment at different timestamps. Inspect selected first/middle/last frames, densify uncertain cuts, compare recognizable imagery across chapters, and replace filler replays before conform. Keep any purposeful explanatory callback explicit. AL-0004's selected-window review caught all four cases without changing the shared editor or inventing replacement mechanics.
- **Mechanical diagrams**: verify physical coupling in animation, not just the static illustration. A turbo turbine and compressor share a shaft, so their illustrated rotation must remain synchronized. Label simplified layouts as functional schematics, not exact production packaging.
- **Mixed media concat is not guaranteed by equal fps/resolution**: Remotion diagrams can use time base 1/90000 with AAC while footage conforms use 1/15360 and a data stream. AL-0005's concat/select experiment silently skipped six diagrams while full-length audio hid the missing picture. Use genuinely normalized streams or native CutLab separate-input rendering. Verify picture-stream frame count and actual diagram frames, not only container duration, ASR or loudness.
- **Short-shot MP4 rounding in concat (HIW, 2026-10-12)**: normalized24fps clips can still have movie-header durations rounded to milliseconds, accumulating a few milliseconds across a concat. Write an explicit `duration frames/fps` for each concat entry and use a frame-compatible movie timescale; verify actual video-stream duration and average fps, not just frame count. This held the nine-shot opening at exactly942frames/39.25s/24fps. On this machine ImageMagick's old `ffmpeg.exe` shadows the newer Gyan binary on PATH and lacks `-movie_timescale`; resolve FFmpeg beside the installed modern ffprobe instead of changing packages or assuming the two PATH commands match.
- **Narration clock after loudnorm**: discontinuous filter PTS can make duration-based trimming lose samples even when the progress clock looks right. After normalization/resampling, use asetpts=N/SR/TB and exact apad=whole_len / atrim=end_sample. Verify actual PCM samples and speech continuity; AL-0005's corrected 48 kHz master has exactly 22,273,600 samples for 464.033333 s.

- **OOM / renderer crash**: drop concurrency to 1, switch to jpeg, shrink chunk size. Check for unbounded state in components (arrays growing per frame).
- **Hang at "Rendering frames 0%"**: usually `--gl` mismatch → try `swangle`; or an asset request that never resolves → check `staticFile` paths and network fetches.
- **SVG ghost strips with swangle (All Tron AL-0007, 2026-10-14):** a revised thermal SVG rendered duplicated background/diagram strips in both the PNG still and an encoded5s frame. The same composition/props at frame190 rendered clean with ANGLE. Preserve the bad revision, test an alternate renderer with identical inputs, then inspect the replacement's encoded frames. A successful decode or freeze scan does not detect this raster failure. This is a verified production case, not a universal claim about SwiftShader.
- **Slow (>4x realtime for simple comps)**: profile with `--log=verbose`; common causes are un-memoized expensive computation per frame and oversized source images (downscale assets to display size before render).
- **A/V drift after concat**: audio was per-chunk encoded — use the single-master-audio final pass instead.
- **AAC reports backward or non-monotonic DTS at chunk joins**: use `aresample=async=1:first_pts=0` before `loudnorm` in the single master pass, then verify duration and EBU R128/true peak on the AAC export.
- **VP9 alpha lost in FFmpeg**: some Windows FFmpeg builds default to a VP9 decoder that discards the alpha plane from a transparent Remotion WebM. Place `-c:v libvpx-vp9` immediately before each transparent WebM `-i`, then inspect a decoded composite frame; probing the WebM alone is insufficient.
- **Interrupted MP4 export**: a stopped render can leave a nonzero-length MP4 without a valid final index. Treat the output as incomplete until FFmpeg exits successfully and `ffprobe` confirms duration and streams; overwrite or rebuild the truncated export before QA.

## Handoff to render-qa

**CutLab integer-ms asset handles (All Tron AL-0007, 2026-10-14):** `round(end_frame*1000/fps)-round(start_frame*1000/fps)` can exceed the editor's rounded asset duration by1ms even with correct frame boundaries. API validation rejected6334ms against a6333ms asset. Supply a separately named one-frame post handle for affected editor imports, with the same rendered appearance; retain the original exact-frame delivery clip and continuous audio unchanged. Record which editor assets carry that handle. Do not shorten a clip silently or introduce timeline gaps to satisfy integer-ms validation.

**CutLab full-preview audio clock (AL-0006, 2026-10-13):** do not extrapolate a short preview's common AAC lead to an entire chunked render. A full 416.5s single-master preview had 12,495 frames and zero black joins, but measured audio lag grew from 1024 samples initially to 2560 after60s, 4096 after120s, then +1536 samples per60s, reaching10,240 samples/213.33ms in the last chunk. Fixed-clock correlation correctly failed; bounded lag search diagnosed the discontinuities, not a pass. Keep the failed preview excluded. Verify the imported original through the documented media API (byte count + SHA-256) and deliver that original/checked channel MP4 with the editor preserved. Do not patch shared engine code as part of video production or silently use changing alignment to certify continuity.

On this machine's AL-0006 FFmpeg drawtext path, a two-line textfile rendered CRLF as two square control glyphs; changing to LF alone still left one. Two independent single-line drawtext filters removed them in the verified v3 opening frame. If a multiline overlay shows boxes, inspect an actual decoded frame and use separate line layers with explicit positions; do not assume newline normalization fixed the raster result. Keep prior revisions and repair only the affected shot.

For dense exact-frame QA selection, balance long FFmpeg `eq(n,frame)+...` expressions rather than building a left-deep sum. AL-0006's168-term expression failed parsing; a recursive balanced sum of the same indices, quoting and input extracted all168frames successfully. Parser depth is the likely mechanism, not an established universal numeric limit. Keep every cut's before/after frame and save the selection log.

### CutLab video-alpha compatibility checkpoint

Before importing animated transparent video layers, inspect the installed CutLab
`render/ffgraph.py`: a non-image `format=yuv420p` chain destroys video alpha even
when the source WebM/ProRes has it. Do not treat alpha metadata as proof of the
native composite. For a bounded still-based review, render RGBA PNG checkpoints
on a separate overlay track; keep the animated Remotion/alpha master separately.
Time checkpoint changes from the same measured cue map, verify the native preview,
and disclose that checkpoint entrances differ from eased motion and raster text
is not native editable text. Do not patch the editor as part of a video task.
Evidence: HIW Theo story-pilot-r01, CutLab proj_k8c249ze r16, eleven PNG checkpoints,
six composite frames inspected; animation retained in the standalone MP4.

A render is not done when the file exists. Register the output in pipeline-state assets, then run the render-qa skill checks (duration vs Timing Map, black/frozen frames, loudness) before any gate reports success.

## Planned graphic holds in freeze QA

**Model identity is a native-resolution QA gate (All Tron AL-0008, 2026-10-15):** Dense small contact sheets and source-clock uniqueness do not establish the right car in a comparison film. Native-resolution export frames exposed an F1 JOY plate and F1 wheel badge in purported T.50 shots. Check distinguishing badges, controls, plates and hardware at original resolution before picture lock; remove uncertain adjacent distant views from a mixed sequence instead of guessing. Preserve v1 findings, replace only affected picture shots, then run full export QA again with the unchanged accepted audio/frame clock. Evidence: `channel/channels/all-tron/production/AL-0008-t50-fan/qa/editorial-critique-v2.md` and the original-resolution identity JPGs.

When a footage edit includes static explanatory plates, run full-file freeze detection and retain its raw log. Match each event against the declared still-shot interval with only frame-rounding tolerance; write a separate interpretation containing the matched shot ID. Inspect every unmatched event. Never globally suppress freeze detection because stills are present. Check actual entry/exit frames too. Validated with Throughcut Greene cosmic-lifetime v1 (2026-10-12):14 planned holds, zero unexpected events,16737 decoded frames. A detector pass does not establish real-time listening or smoothness review.

### YUV-compatible footage finishing — Throughcut, 2026-10-14

For a modest interview contrast/saturation grade, `eq` plus `overlay=format=yuv420` can avoid the RGB round-trip of `colorbalance` and an auto-format overlay. Keep the PNG watermark RGBA through compositing; only the finished picture becomes YUV420. This changes an RGB balance treatment, so inspect skin tones and alpha over actual source footage instead of asserting equivalent output. A bounded2s benchmark took1.56s on the Zuckerberg run; concurrent CPU ASR confounded comparisons with earlier rendering, so no universal speedup ratio is claimed. Preserve trial outputs and reproduce from `channel/channels/throughcut/content/production/jre-2255-zuckerberg-ai-coworkers/tools/render_picture.py`; evidence in qa/render-performance-note.json and graded-opening.jpg.

- **Long render + big OffthreadVideo → font delayRender hang (Food Medicine, 2026-11-22):** stills and short ranges pass, but full renders fail with `delayRender "Loading font …"` timeouts and compositor "Request closed". Longer timeouts don't fix it. What works: fonts as base64 data URLs through `@remotion/fonts`; bundle once; each 300-frame chunk rendered in a **fresh node process** (`offthreadVideoCacheSizeInBytes` ≈512MB, retry ×4); audio mixed in FFmpeg from the composition's cue table instead of a full-length Remotion wav render. Reference scripts: `remotion-projects/food-medicine/{chunk.mjs,run_chunks.sh,mix.py}`.

## Three.js worlds with SVG puppets (HIW 3D test, 2026-11-29)

- `@remotion/three` 4.0.500 + `three` 0.187 + `@react-three/fiber` 9.8 installed in `remotion-projects/motion-lab` (React 19). Reference: `motion-lab/src/hiw3d/Hiw3dTest.tsx`.
- SVG puppet as a lit 3D card: `renderToStaticMarkup(<Puppet frame={f}/>)` -> add xmlns, pad the viewBox, set pixel width/height -> Blob URL `Image` -> 2D canvas -> `CanvasTexture`. Hold a `delayRender` per load and release it only from a component INSIDE the canvas that sets `needsUpdate` and calls `useThree().advance()`: ThreeCanvas's own per-frame render fires before the async image arrives, so releasing on image load captures the previous frame's puppet.
- Ink outline without postprocessing: back-face hull mesh, smooth normals via `mergeVertices` on a position-only clone, offset in clip space so the line is a constant ~4.5 px; include `<colorspace_fragment>` and fade the ink into fog yourself.
- 300 f 1080x1920 rendered in 41 s with `--concurrency=2 --gl=angle`. Pass `--pixel-format=yuv420p`; the default came out yuvj420p.
