# Asset requests — the gap-filling workflow

When a scene needs a visual that does not exist, the library writes a request rather than
compromising the scene. The human generates the assets and hands them back; production resumes
using them.

**File:** `<project>/asset-requests/<clip-id>.json`
**Delivered assets land in:** `<project>/public/assets/` using the request's `filename` verbatim.

---

## Schema

```jsonc
{
  "clip": "SL-0002",
  "project": "systemlab-shorts",
  "brand": { /* palette + type tokens, so every prompt inherits one source of truth */ },
  "global_style": "One paragraph every prompt is understood to sit inside.",
  "negative": "What must never appear in any asset.",
  "assets": [
    {
      "id": "kebab-case-id",
      "name": "Human-readable name",
      "type": "illustration | icon | infographic | chart | product-render | diagram | ui-mockup | texture | decorative | photo",
      "filename": "exact-file-name.png",
      "purpose": "What this asset does for the argument — not what it depicts.",
      "appears_in": { "beat": "beat-id", "from_sec": 0.0, "to_sec": 0.0, "role": "hero | support | background | accent" },
      "placement": "Where in frame, and what it sits in front of or behind.",
      "prompt": "The full generation prompt. Detailed enough to produce a usable asset unattended.",
      "style_reference": "What it should look like, tied to the reference study or an existing asset.",
      "color_guidance": "Explicit hex values from the brand block.",
      "transparency": "opaque | alpha-required | alpha-preferred",
      "dimensions": "WxH px, and why.",
      "continuity": "How this relates to the other assets so the set reads as one system.",
      "priority": "blocking | high | nice-to-have"
    }
  ]
}
```

## Rules

- **`purpose` states the argument, not the picture.** "Shows the loop is what makes it an agent"
  beats "a circular arrow".
- **Every colour is a hex from the brand block.** Never "dark blue".
- **Alpha by default** for anything composited over the ground. Baked-in backgrounds cannot be
  undone and will show edges against a gradient.
- **Continuity is mandatory** on any asset in a set. A set of icons drawn in different weights
  reads as clip-art, which is worse than no icon.
- **Oversize by ~1.5x** the on-screen size so a camera push never resolves soft.
- **Priority is honest.** `blocking` means the beat cannot ship without it.
- Re-requesting a rejected asset: same `id`, sharpened prompt, note what was wrong under
  `continuity`. Never silently fork a second id.


---

## Generating: export to FLOWDECK

Assets are generated through Google Flow via the FLOWDECK extension
(`C:/Users/ALLTRON/FlowDeck/flowdeck`). The asset-request file stays the source of
truth; FLOWDECK job files are a generated export, never hand-edited.

```bash
py C:/Users/ALLTRON/remotion-hub/motion-library/scripts/flowdeck-export.py asset-requests/<CLIP>.json
```

Writes `asset-requests/flowdeck/<CLIP>-<ratio>.json`, one file per aspect ratio.

**Why several files.** FLOWDECK's `project.aspectRatio` is metadata only — its
orchestrator marks it "never applied (locked decision)", because the ratio is set by
hand in Flow's UI. A single job therefore cannot mix ratios. Each exported file also
gets its own `project.name` (`<CLIP>-<ratio>`), since FLOWDECK reconciles saved
progress by project name and two jobs sharing one would fight over the same records.

**Why the prompts say solid black, not transparent.** Flow does not emit alpha. Every
asset marked `alpha-required` is exported with its transparency wording stripped and a
flat `#0A0A0C` background instruction substituted — a contradictory prompt would let
the generator pick a side. Key or screen-blend at composition time; against our own
near-black ground the field disappears on its own.

**Running a job.** Set the ratio in Flow's UI to match the file, load the JSON in the
FLOWDECK panel, Resume. Output lands in `Downloads/<outputFolder>/<filename>.png`,
where `filename` is the asset id — the exact name the composition expects. Move the
files to the project's `public/assets/` and register the ids so the slots go live.

**Validate before running** (uses FLOWDECK's own validator, not a reimplementation):

```bash
node -e "globalThis.FD={};require('C:/Users/ALLTRON/FlowDeck/flowdeck/src/lib/schema.js');const j=require('./asset-requests/flowdeck/<CLIP>-1x1.json');console.log(FD.schema.validate(j))"
```
