# Prompts: scene revision

Fill the [bracketed] parts. All revisions follow the versioning rule: never edit the original scene — duplicate it as _v2 and change the copy.

## Layout-aware regeneration (share frame with facecam/footage)

> Revise scene [N]. Create it as a new version (_v2), do not modify the original. The graphic must occupy only the [left 35% / right 40% / top 50% / bottom 50%] of the frame, and the elements must reorient and recompose themselves to fit that region logically — not just be cropped or scaled down. The remaining space will hold my facecam/footage, so nothing may overlap it.

## Transparent overlay render

> Render scene [N] as a transparent overlay: WebM with alpha (or ProRes 4444) so it can be composited over footage in FFmpeg. Background fully transparent, no green screen.

## Image swap into a device/frame element

> In scene [N] (as a new version), remove the placeholder text on the [phone/screen/frame] and place one image from this folder on it per slide: [folder path]. Choose images that fit each slide's context.

## Creative direction rotation (batch generation)

> For the next [5] scenes, change your creative direction lock. State your new creative direction as a named concept with references (e.g. "mission control — NASA flight ops meets ESPN broadcast bug"), then generate the scenes in that locked style.
