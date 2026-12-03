# Reference analysis protocol

Run this whenever the user sends a reference video ("analyse this", a bare link, "add this to the library"). The output is always at least one template in `templates/` plus an `INDEX.md` row.

## 0. Get evidence before opinions

Never analyse motion from memory, a title, or a transcript alone — look at frames.

```bash
bash motion-library/scripts/reference-kit.sh "<url-or-file>" <slug>
```

That produces `references/<slug>/` with the video, transcript, a **measured** cut list, pacing stats, one frame per cut, a 2-second uniform sample, and contact sheets. Read the contact sheets first for the whole-video read, then the cut frames for transitions, then dense samples around any moment worth understanding.

If a technique is still unclear, extract more frames around that timestamp:
`ffmpeg -ss 12.4 -i video.mp4 -vf "fps=15,scale=720:-1" -t 1 frames/zoom_%02d.jpg` — 15fps sampling shows the easing curve of a move.

## 1. Watch it whole, then in parts

Contact sheets → full arc and structure. Cut frames → every transition. Transcript → what the motion is serving. Note the shape of the piece before judging any single effect.

## 2. Analyse the complete production language

Cover all of these; write down only what the video actually does (no filler):

motion design · camera movement · scene transitions · text animation · typography · timing & pacing · zooms/pans · object animation · layering & compositing · visual hierarchy · colour · lighting · editing rhythm · cinematic technique · scene composition · sound sync · storytelling through motion

Anchor claims in evidence: cite timestamps, the measured `cuts_per_min`, hex colours sampled from frames, frame counts for a move's duration. "Snappy pacing" is worthless; "avg shot 1.4s, cuts land on the downbeat every 2 bars" is a technique.

## 3. Explain WHY each choice works

For every technique, state the function it serves — what it does to attention, comprehension, or emotion. A technique whose purpose you cannot name does not become a template.

## 4. Find the ceiling

Where is the original limited by its tools, era, or budget? Look for: linear easing that could be spring, cuts that fight the audio, text that fails at mobile size, effects that read as noise, motion that repeats identically instead of varying, performance costs, anything that only works for one aspect ratio.

## 5. Convert to template(s)

One reference can yield several templates (a transition, a text treatment, a pacing pattern). Follow `TEMPLATE-SCHEMA.md`. Templates must be **modular and parameterised** — describe the mechanism and its knobs, never a copy of the specific video's content.

**Not copying:** extract technique (how motion behaves), never the reference's assets, exact copy, brand look, or a shot-for-shot recreation. If a template can only be used to remake that one video, it isn't a template.

## 6. Improve it

Every template records at least one concrete improvement over the original — smoother easing, better readability, cheaper render, works in 9:16 as well as 16:9. State the improvement as an implementation detail, not an aspiration.

## 7. Register it

Add a row to `INDEX.md`, link the reference folder, and note in the reference folder which templates came out of it. If a new template supersedes an existing one, say so in both files.
