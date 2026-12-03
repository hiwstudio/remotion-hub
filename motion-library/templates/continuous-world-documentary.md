---
name: Continuous-World Documentary (editing recipe)
type: editing-pattern
best_for: 30s-10min narrated stories with real artifacts (history, tech origins, investigations, engineering)
aspect: both (reference is 21:9)
tools: both
source: references/zanehoyer-ai-documentary
status: untested
---

## What it is
The whole style: narration drives one camera across one themed world filled with real artifacts, each
line getting one hero. Language: cinematic/documentary, with data beats. Built from
`continuous-world-camera` + `word-locked-annotation`.

## Why it works
One idea at a time, shown where it happened, marked as it is said. Continuity does the transitions.

## Pipeline (gate = stop and look)
1. **References first.** Collect 20+ for one world and mood (Pinterest queries used: 3D documentary,
   cinematic newspaper animations, documentary map animations). Write what is shared. Gate: pick one world.
2. **Script → VO → Timing Map.**
3. **Beat table:** time → narration → ONE hero → on-screen text → exact word of the hit. Gate: approve.
4. **Asset list:** ask what real photos/documents each beat needs; source them with rights recorded.
   Missing person → silhouette, never an invented likeness presented as real.
5. **World layout**, then style frames of 3 beats. Gate.
6. Animate; render stills per beat + 30fps strips of every travel; fix; repeat. Expect several versions
   (the reference file was v5).
7. Sound, master, QA.

## Readability rules (pass/fail)
- One hero per line; everything else dims.
- A phrase appears once: on the artifact or typed, never both.
- Filler body copy is grey bars.
- Hero text readable on a phone in 1s; labels that can't be read are deleted.
- No decoration that isn't story.
- Marks and hits take their frame from the spoken word.

## World devices (pick per story)
Skins: dark map · cork evidence board + string · cream editorial timeline · dossier/surveillance.
- Link: a thread or route drawn to the next station.
- Time: rolling year digits during travel; faint progress ruler.
- Mood as light: cold desaturated grade or lights-out for the setback, warm accent when it turns.
- Morph chain for abstract ideas: same particles → network → trend line → face.
- Typed contrast beat: struck-through old idea, large new one.
- Ending: call back the opening question.

## Sound
Music through the shared library (`assets/music/WORKFLOW.md`); SFX from `assets/sfx`.
- Narration first; balance it before adding layers.
- One sparse bed, no vocals or busy melody.
- Effects only where something visible causes them: paper (drop), pen (stroke), keys (typing),
  low whoosh (long travel), riser → impact (stamp/turn), data texture (counter).
- Open by subtraction: room tone, voice close, nothing on the key question, short pause, one swell.
- Keep transients off key syllables; remove a layer before ducking more.
- Library gap (2026-11-28): no paper, pen or room-tone folder in `assets/sfx`.

## Parameters
World skin, palette (ground, ink, one accent), two faces (display serif, mono label), camera defaults,
grade per act, SFX map.

## When to use it
When the beats have real artifacts or places. Not for talking-head, clip channels, character
animation, or topics with nothing real to show (it turns into decorated slides).

## Workflow integration
`video-director` plans it; this file is the shot grammar. Render per `knowledge/render-settings.md`.

## Improvements over the original
- Master to -14 LUFS / -1 dBTP (the reference's served audio peaks above 0 dBFS).
- Phone check at final export size; no tiny map labels. 9:16 gets its own station layout.
- Recreations are labelled; quotes and dates verified.
- Vary world, type and hit devices between videos so it doesn't become an interchangeable template.

## Learned in use (2026-11-28, `remotion-projects/neanderthal-world-test`, private, owner review pending)
- Plan something new at least every 3-4s inside a hold (mark, label, reframe station). A hold with one
  asset reads static: median camera speed measured 0.9 %W/s against 9-16 in the reference.
- A second station on the same artifact (close, then pull out on the narration's turn) works.
- Open on an event in the first second; a bare map is a dead start.
- `assets/sfx`: several files lead with 0.1-0.4s of silence and `tick/` holds 17-49s loops. Align by
  measured attack (`scripts/mix.py` in the test project).
- All shared music cues are still `needs_review`, so the test has no bed.
- Cost: 62s at 1080p30 took about 9 minutes per full render on this machine.

## Learned in a 9:16 Short (2026-11-29, `remotion-projects/sick-day-ostracon-short`, private)
- Vertical world = one tall column (map at the top, artifact, cards, data, coda); the next station
  peeks in at the bottom. Keep heroes in screen y 200-1150 and captions in 1228-1450 (Shorts UI below).
- A card must land on the FIRST word of its line, or the camera arrives at an empty desk.
- Captions only for words that are not already on screen (phrase-once). Cards and pins carry the rest.
- "Point at the evidence" upgrade: light the real ink on the real photo (`scripts/stone.py` in that project):
  Lab contrast against a local median background finds faded red ochre; thin straight components are scratches.
- Loop: last station = first framing, zoom corrected for the hold's push; lift every overlay added after frame 0.
- A mixed-styles table in the project brief keeps track of what came from which reference.
- Music: the owner chose the version with a bed over the same edit without one. Default to a bed:
  shared cue `human-oddity`, -13 dB / -20 dB under speech, measured about 16 LU below the voice.
  (-19/-26 measured 22 LU below and was inaudible.) The cue is still `needs_review` in the library.

## Combines with
`continuous-world-camera`, `word-locked-annotation`, `decelerating-count-up`, `connector-node-map`.
