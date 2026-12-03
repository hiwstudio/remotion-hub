"""
Normalise Google Flow output into composition-ready assets.

    py prepare-flow-assets.py <public/assets>

Flow returns opaque JPEGs at whatever aspect ratio the UI was set to, with the subject
letterboxed inside a flat near-black field. Three fixes, in order:

1. **Trim the field.** A 240px icon rendered from a 1376x768 frame is only ~135px of
   real pixels once it is fit into a square slot; the rest is background. Cropping to
   the content bounding box recovers the resolution that was actually generated.

2. **Convert to PNG.** Lossless from here on — these get scaled and composited, and
   JPEG ringing around high-contrast line art compounds badly.

3. **Bake real alpha.** Alpha comes from the max channel and RGB is un-premultiplied,
   so anti-aliased stroke edges survive and a saturated accent stays fully opaque. Doing
   this here rather than screen-blending in CSS is deliberate — see `to_alpha`.

Originals are left untouched in their ratio subfolders.
"""

import shutil
import subprocess
import sys
from pathlib import Path

MAGICK = r"C:\Program Files\ImageMagick-7.1.1-Q16-HDRI\magick.exe"

# JPEG noise means the "black" field is not one value; allow slack when finding edges.
TRIM_FUZZ = "12%"
# Put a little of the field back so trimmed edges do not sit hard against the artwork.
PAD = 24
# Luma below this is background or interior fill; both read as ground.
BLACK_THRESHOLD = "14%"


def to_alpha(path: Path) -> None:
    """
    Turn light-on-black artwork into a real alpha PNG.

    Screen blending would be mathematically right for additive-over-black art, but
    `mix-blend-mode` only blends within a stacking context — and any wrapper applying
    `opacity` or `transform` (which every animated element here does) creates one. The
    asset then screens against its own transparent parent and its black field renders
    as a solid rectangle. Baking alpha removes the dependency on blend mode entirely.

    Alpha is the max channel, so a fully-saturated accent stays fully opaque: for
    #2D78FF max is 255, alpha 1.0. RGB is then un-premultiplied (divide by alpha),
    without which an opaque mid-grey stroke would be reinterpreted as a translucent
    white and composite noticeably darker than drawn.
    """
    subprocess.run(
        [MAGICK, str(path),
         "(", "+clone", "-separate", "-evaluate-sequence", "max", ")",
         "-alpha", "off", "-compose", "CopyOpacity", "-composite",
         str(path)],
        check=True,
    )
    subprocess.run(
        [MAGICK, str(path),
         "-channel", "RGB", "-fx", "u.a > 0.004 ? u / u.a : 0", "+channel",
         str(path)],
        check=True,
    )


def prepare(src: Path, dest: Path) -> tuple[str, str]:
    before = subprocess.run(
        [MAGICK, "identify", "-format", "%wx%h", str(src)],
        capture_output=True, text=True,
    ).stdout.strip()

    subprocess.run(
        [MAGICK, str(src),
         "-fuzz", TRIM_FUZZ, "-trim", "+repage",
         # Crush the field to true black. Flow returns a background a few percent above
         # black, and screen blending lightens by exactly that amount — which showed up
         # as a visible lighter rectangle behind every asset. Below this threshold sits
         # only the background and the #121216 interior fills, both of which read as
         # ground anyway; strokes (#9498A2, ~60% luma) and the accent (#2D78FF, ~45%)
         # are well clear of it.
         "-black-threshold", BLACK_THRESHOLD,
         "-bordercolor", "black", "-border", str(PAD),
         "-strip", str(dest)],
        check=True,
    )
    to_alpha(dest)

    after = subprocess.run(
        [MAGICK, "identify", "-format", "%wx%h", str(dest)],
        capture_output=True, text=True,
    ).stdout.strip()
    return before, after


def main() -> None:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "public/assets")
    if not root.exists():
        sys.exit(f"no such directory: {root}")

    sources = sorted(
        p for sub in ("1x1", "4x3", "16x9")
        for p in (root / sub).glob("*.jpg")
    ) if any((root / s).exists() for s in ("1x1", "4x3", "16x9")) else sorted(root.glob("*.jpg"))

    if not sources:
        sys.exit(f"no .jpg files found under {root}")

    print(f"{len(sources)} assets\n")
    for src in sources:
        dest = root / f"{src.stem}.png"
        before, after = prepare(src, dest)
        bw = int(before.split("x")[0])
        aw = int(after.split("x")[0])
        note = "" if aw >= bw * 0.4 else "   <- heavy crop, check framing"
        print(f"  {src.stem:<24} {before:>9} -> {after:<9}{note}")

    print(f"\nWrote {len(sources)} PNGs to {root}/")
    print("Originals kept in their ratio subfolders.")


if __name__ == "__main__":
    main()
