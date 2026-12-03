# CutLab portrait preview parity and caption retention

Verified on Throughcut Cox horizon Short, 2026-10-10. These are project-level workarounds, not a shared editor code change. Recheck after editor upgrades.

## Manual crop and live preview

A manual source rectangle can render correctly through FFmpeg while the live HTML preview contains the whole wide source. Before delivery, inspect the same source shot in both routes. Where the live player supports canvas transforms but ignores manual rectangles, use an equivalent sustained transform on the original full source and retain the intended source rectangle in production records.

For a full-height crop: `fit=min(canvas_w/source_w,canvas_h/source_h)`, `desired_fit=canvas_h/crop_h`, `scale=desired_fit/fit`. Translate the selected source-region center to the canvas center using desired_fit. In the verified 1920×1080→1080×1920 case, source rectangle x840,y0,w608,h1080 maps to scale3.1578947368,x−327,y0. Inspect actual preview and exported frames; do not assume equal parameters guarantee parity in a different engine.

## Zero-duration word captions

ASR may give a real transcript word start=end, sometimes at its next neighbour’s start. A positive-duration filter after next-start clamping can silently delete its text. Preserve intended tokens; explicitly repair duplicate or zero display slots to monotonic positive intervals, keep raw ASR timestamps separately, and label display interpolation. Audit text against source evidence and final encoded dialogue. In the verified Cox passage, 30ms minimum display slots retained finish, can and crossed. Do not call these repairs new acoustic measurements.

## Delivery gate

Check portrait composition and captions at the opening, every source/cutaway join and complete ending; run full decode, single-frame black checks, freeze checks and audio coverage against a continuous PCM reference. These checks do not replace owner listening and audiovisual approval. Keep full editable stems/tracks and review drafts distinct from approved completed masters.

Evidence: Throughcut `content/production/jre-brian-cox-2217/shorts/black-hole-horizon/production-2026-10-10/qa/preview-crop-alignment.json`, `caption-timing-repair.json`, `review-report.json`.

## Camera switches after source conformance

Detect the first frame of each original camera again on the final conformed media. Earlier HLS/source timestamps and rounded trim estimates can differ by frames; using those estimates for sustained speaker crops briefly applies the old framing to the new speaker. Align clip/crop changes to the conformed frame, inspect the frame before and the first two frames after it in export and preview, and keep the original audio unchanged. Chapter markers are semantic sections, not picture-edit clocks.

Verified on Throughcut Tyson discipline Short, 2026-10-10: picture-02 changes to Joe at 6.200s rather than the earlier 6.267s crop estimate; timeline boundary corrected from 20.367s to 20.300s. Evidence: project qa/camera-cut-fix.json and review-frame-11/12.jpg.
