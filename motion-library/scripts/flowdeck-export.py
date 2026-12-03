"""
Export a Motion Library asset-request file into FLOWDECK job JSON.

    py flowdeck-export.py <asset-requests/CLIP.json> [--outdir DIR]

Source of truth stays the rich asset-request file (purpose, placement, continuity,
priority). This flattens it into what FLOWDECK's schema actually consumes — id,
filename, prompt — and writes one job file per aspect ratio.

Two facts about FLOWDECK drive the design, both verified in its source:

1. `project.aspectRatio` is METADATA ONLY. `src/content/orchestrator.js` marks it
   "never applied (locked decision)" — the ratio is set by hand in Flow's UI before a
   run. So a job file cannot mix ratios; assets are grouped by ratio into separate
   files and you set the matching ratio in Flow for each.

2. Google Flow does not emit alpha. Any asset that needs to composite over the brand
   ground is therefore prompted onto a solid ground-coloured background instead of
   transparency, and keyed or screen-blended at composition time. Asking for
   transparency would return a white box.

Schema rules enforced (from flowdeck/src/lib/schema.js):
  schemaVersion === 2 · project.name non-empty · outputFolder a safe relative path
  · prompts non-empty · id unique · filename unique and [A-Za-z0-9._-] · prompt non-empty
"""

import argparse
import json
import re
from math import gcd
from pathlib import Path

# Ratio buckets Flow offers. Anything else snaps to the nearest of these.
BUCKETS = {
    "1:1": 1.0,
    "16:9": 16 / 9,
    "9:16": 9 / 16,
    "4:3": 4 / 3,
    "3:4": 3 / 4,
}

SAFE_FILENAME = re.compile(r"^[A-Za-z0-9._-]+$")


def parse_dimensions(text: str) -> tuple[int, int] | None:
    m = re.search(r"(\d{2,5})\s*[x×]\s*(\d{2,5})", text or "")
    return (int(m.group(1)), int(m.group(2))) if m else None


def bucket_for(w: int, h: int) -> str:
    ratio = w / h
    return min(BUCKETS, key=lambda b: abs(BUCKETS[b] - ratio))


# The source spec asks for transparency because that is what the composition wants.
# Flow cannot deliver it, so the exporter substitutes a flat ground-coloured field —
# and must first strip the transparency wording, or the prompt contradicts itself and
# the generator is left to pick a side.
TRANSPARENCY_PHRASES = [
    r"\s*Isolated on (?:a )?(?:full |complete )?transparen\w*[^.]*\.",
    r",?\s*isolated on (?:a )?(?:full |complete )?transparen\w*[^.,]*",
    r"\s*on (?:a )?(?:full |complete )?transparent background",
    r"\s*on full transparency",
]


def strip_transparency(text: str) -> str:
    for pattern in TRANSPARENCY_PHRASES:
        text = re.sub(pattern, "", text, flags=re.IGNORECASE)
    return re.sub(r"\s{2,}", " ", text).strip()


def build_prompt(asset: dict, spec: dict) -> str:
    """Fold the structured spec into one self-contained Flow prompt."""
    base = asset["prompt"].strip()
    if asset.get("transparency", "").startswith("alpha"):
        base = strip_transparency(base)
    parts = [base]

    style = (asset.get("style_reference") or "").strip()
    if style:
        parts.append(f"Style reference: {style}")

    colour = (asset.get("color_guidance") or "").strip()
    if colour:
        parts.append(f"Colour: {colour}")

    ground = spec.get("brand", {}).get("ground", "#000000")
    if asset.get("transparency", "").startswith("alpha"):
        # Flow cannot return alpha. A solid ground-coloured field composites cleanly
        # against our own ground and keys out with a screen blend where needed.
        parts.append(
            f"Place the subject on a completely flat, solid {ground} near-black background "
            f"filling the entire frame edge to edge. The subject must be fully isolated and "
            f"centred with generous even margin on all sides. No shadow cast onto the "
            f"background, no vignette, no gradient in the background, no floor plane, no "
            f"backdrop scenery — a single flat colour behind the subject only."
        )

    dims = parse_dimensions(asset.get("dimensions", ""))
    if dims:
        parts.append(f"Composition sized for {dims[0]}x{dims[1]}.")

    negative = (spec.get("negative") or "").strip()
    if negative:
        parts.append(negative)

    parts.append((spec.get("global_style") or "").strip())
    return " ".join(p for p in parts if p)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("source", type=Path)
    ap.add_argument("--outdir", type=Path, default=None)
    args = ap.parse_args()

    spec = json.loads(args.source.read_text(encoding="utf-8"))
    clip = spec.get("clip", args.source.stem)
    project = spec.get("project", "motion")
    outdir = args.outdir or args.source.parent / "flowdeck"
    outdir.mkdir(parents=True, exist_ok=True)

    groups: dict[str, list[dict]] = {}
    for asset in spec.get("assets", []):
        dims = parse_dimensions(asset.get("dimensions", "")) or (1024, 1024)
        ratio = bucket_for(*dims)

        filename = Path(asset["filename"]).stem
        if not SAFE_FILENAME.match(filename):
            raise SystemExit(f"unsafe filename for FLOWDECK: {filename}")

        groups.setdefault(ratio, []).append(
            {
                "id": asset["id"],
                "filename": filename,
                "prompt": build_prompt(asset, spec),
            }
        )

    written = []
    for ratio, prompts in sorted(groups.items()):
        tag = ratio.replace(":", "x")
        job = {
            "schemaVersion": 2,
            "project": {
                # Distinct per ratio: FLOWDECK reconciles saved state by project.name,
                # so two jobs sharing a name would fight over the same record set.
                "name": f"{clip}-{tag}",
                "outputFolder": f"{project}/{clip}/{tag}",
                "aspectRatio": ratio,
                "defaults": {"interPromptDelayMs": 6000, "retries": 1, "timeoutMs": 120000},
            },
            "prompts": prompts,
        }
        path = outdir / f"{clip}-{tag}.json"
        path.write_text(json.dumps(job, indent=2), encoding="utf-8")
        written.append((path, ratio, len(prompts)))

    print(f"{clip}: {sum(n for _, _, n in written)} assets -> {len(written)} job file(s)\n")
    for path, ratio, n in written:
        print(f"  {ratio:<6} {n:>2} prompts   {path}")
    print("\nSet the aspect ratio manually in Flow's UI to match each file before running it.")


if __name__ == "__main__":
    main()
