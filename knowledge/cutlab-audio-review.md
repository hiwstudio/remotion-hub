# CutLab editable audio and review masters

## Verify speech coverage, not only runtime and loudness

HIW Good Mug correction (2026-10-09): FFmpeg 4.2.3 apad=pad_dur=0 pads indefinitely. In a concat graph, an intended zero pause prevented the first segment from ending; a final 32-second trim yielded five seconds of narration and silence. Decode, runtime and LUFS checks alone all passed. Omit zero-duration apad, or assemble finite 48kHz PCM slices with explicit zero-sample gaps. Measure every speech segment and transcribe the actual encoded output against the locked script. The corrected review-r03 MP4 matches all 83 normalised tokens and measures -14.35 LUFS / -1.48 dBTP. ASR coverage does not replace listening/performance approval.

A source video can contribute embedded audio even with a separate dialogue stem. Leave video visible and non-solo; solo all intended audio tracks to exclude embedded AAC. Muting the video track can hide its picture too.

Retain editable dialogue/music originals below a separate solo Review master WAV; mute originals during review. To revise sound, mute the master, unmute originals, and regenerate it. Verify native preview has one active audio mix.

For caption-locked selected windows: resample to 48k, then apad whole_len and atrim end_sample to the exact duration in samples. Pad after resampling. Measure loudness and true peak on the final AAC file, not only the WAV.

Check actual source frames before speaker cropping: a question can be spoken off camera. Use a relevant object visual rather than inventing a speaking reaction. Keep diagram labels above the Short caption band and inspect final rendered frames after asset replacements.

On this CPU machine, native CutLab chunks can be rebuilt with the installed planner/compiler using filter_complex_threads 1 and encoder threads 4. Save commands and latest EDL; preserve mastered audio when only picture changes. Re-run full decode and sampled visual QA after patching.

## Continuous stem mix for chunked picture renders

What: Build the full review audio from original WAV dialogue windows and music cues, then master and AAC-encode once; retain editable originals under a separate solo review-master track.
Why: A master derived from concatenated AAC chunks can inherit their packet padding at every join. One full-duration sample-aligned PCM mix avoids that dependency.
Use when: CutLab renders a long podcast edit in 60-second picture chunks, especially when source fragments and captions lock the edit boundaries.
Method: Resample cues to 48k before sample trims. Trim dialogue at in_ms*48/out_ms*48; preserve each picture window length with exact-sample silence padding where a partial spoken response is removed. Apply clip fades, gains and cue delays, mix without normalization, then two-pass loudnorm and exact sample padding after its resampling.
Evidence: Throughcut JRE 2525 has six source windows, three music cues and 566463ms duration. The continuous PCM mix has exactly 27190224 samples. Full-file post-AAC loudness/duration/decode checks are recorded in the production QA folder.
Editability: Solo the review master and mute original audio tracks; keep video visible. To revise, mute the master and unmute the original solo audio tracks so embedded video audio does not double the dialogue.

## Native revision and chapter timing (2026-10-07)

Asset imports advance head_rev. Reconcile tracks/scenes after ingest, then fetch a fresh head for the operation plan. When shortening a whole edit, delete_range across all tracks on the obsolete trailing interval also trims/removes scene ranges; SetScene only changes title/approval. This avoids a stale chapter extending an otherwise finished Short. Throughcut Dark Earth r26: 39170ms, separate generated motion, solo continuous master, final AAC -14.98 LUFS / -1.24 dBTP.


## Frame clocks and caption holds (2026-10-10)

CutLab ingest can floor fractional milliseconds: 824 frames at30fps exposed27466ms, so clip out_ms27467 failed E_RANGE. Clamp native clip endpoints to the actual ingested duration, retain the frame/sample clock for export and verify final frame counts. A cumulative word-caption hold must also stop at or before the next word/group start; do not extend a final word65ms into the next caption. Throughcut Carroll independent Shorts r11 verified732/824 frames after these boundary corrections.

2026-10-17 / exact picture repair: -frames:v can truncate copied AAC despite -c:a copy. Finish by muxing the complete original AAC separately, without -shortest; hash copied packet payloads and compare duration_ts/start_time. Dawkins1366 retained the exact692.248s mix and20766frames, including the original video start0.021029s. Also inspect the final encoded frame of EVERY timed overlay: eof_action=pass:repeatlast=0 exposed one base-frame at cutaway endings. Hold the overlay last frame through its explicitly enabled interval (eof_action=repeat:repeatlast=1); sampled mid-shot frames and full decode/black scans will miss such flashes. Evidence: throughcut/jre-richard-dawkins-1366/repair-2026-10-17/.
