# Zane Hoyer — "Claude Edited This Netflix-Level Documentary (Copy Me)"

https://youtu.be/e2Fykz51Nxg · analysed 2026-11-28 · 5:42.6 · 1920×824 copy (source 3840×1646, 21:9) · 29.97fps

**Coverage.** All 10,263 frames were measured by script (`everyframe.csv`: frame difference, luma,
saturation, estimated camera motion). Visual review was by sampled sheets (3/s across the whole video
on `sheets/`, 1–2/s re-pass of 0:00–3:33 on `recap/`) plus every-frame strips of key moves (`dense/`).
Not every one of the 10,263 frames was looked at individually. Audio was transcribed and metered,
**not listened to**.

Templates that came out of this: `continuous-world-camera`, `word-locked-annotation`,
`continuous-world-documentary`, `creator-explainer-packaging`.

## 1. Structure

| Time | Block |
|---|---|
| 0:00–0:15 | Hook: talking head → finished-work teasers → talking head, alternating every 1–4s |
| 0:15–0:56 | The payoff first: full demo documentary, narration only, no presenter |
| 0:56–1:25 | Reaction + teasers of other skins; "it's prompting and references, references more" |
| 1:25–2:14 | References: Pinterest, 3 searches |
| 2:14–2:52 | Tool + sponsor (Abacus AI Agent), model pick, prompt |
| 2:52–3:53 | Iteration story, with the rejected versions on screen |
| 3:53–4:29 | Sound design |
| 4:29–4:44 | AI voiceover |
| 4:44–4:52 | CTA (comment for the SFX) |
| 4:54–5:36 | Second skin, same audio, as the ending reward |
| 5:36–5:42 | Fade to flat light grey, held about 6s (probably the end-screen plate) |

## 2. Everything the video explains

1. **References matter more than the prompt.** Search Pinterest for `3D documentary`,
   `cinematic newspaper animations`, `documentary map animations`, one tab each. Click through
   related pins and save to a folder. He spends 20–60 minutes, to fix a direction.
2. **Tool:** a Claude subscription works. He uses Abacus AI Agent (sponsor) with Claude Opus 5.5.
   He now gets 30–40s of continuous motion per run instead of many clips on a timeline.
3. **Rule one:** build everything in code, no AI video generator.
4. **Iteration:** v1 looked like PowerPoint. v2 was not much better, so he asked the agent to list
   every asset it needed and supplied them (real photos). v3 was better. Then he listed every fault:
   too fast to read, phrases such as "artificial intelligence" repeated; asked for slower pace, more
   design time, smooth camera, readability; told it to ask questions. The file on his timeline is
   named `…_v5_3840x1646_30fps.mp4`.
5. Once the style is locked, later clips come quickly.
6. **Sound:** in the DaVinci Resolve timeline with GPT-6 Astra, given his sound folders; then he
   moved several effects by hand. He says a Claude model suits motion graphics and Astra suits
   cutting and sound; the sponsor's "xHigh" mode pairs the two. (His claim, not tested here.)
7. **Voice:** the same tool can generate a voiceover from a script, and the agent builds motion on it.

### His published prompt (paraphrased; original linked in `description.txt`)

Inputs: voiceover + line timings, real photos, style references, exact format.
Style: one continuous camera move over one big world (map, desk, board); no cuts; every start and
stop eases; holds keep drifting toward the next move; handheld, motion blur on fast moves, grain,
glow, vignette; photos and documents drop in as physical objects.
Readability ("most important"): one hero per narration line, the rest dims; each phrase appears once
(on a document **or** typed, never both); body copy is grey placeholder bars; hero type very large,
readable on a phone within a second; remove decoration that isn't story; visual hits land on the
spoken word.
Process: beat table first (time → narration → hero → on-screen text) and ask questions; quality over
speed; before final render inspect stills of every beat and frame sequences of every move.

### Rejected versions on screen (3:04–3:32) → the rule that fixes each

| Seen | Fix |
|---|---|
| Thin line-art building, centred decode-text title: slide look | Physical world + real artifacts |
| Newspaper body of readable nonsense words | Grey bars |
| "CAN MACHINES THINK?" typed over the page that already says it | Phrase once |
| "ARTIFICIAL INTELLIGENCE" title over the circled same words, plus "THE NAME!" and date stamp | One hero, cut clutter |

## 3. Demo, version 1 (dark map), 0:15.6–0:56

One map world. The only whole-frame discontinuity the detector found (diff>25 and histogram
correlation<0.6) is at 38.24s, the stamp's glitch flash. 99% of frames are moving.
Word times are faster-whisper estimates (about ±0.1s).

| Time | Hero | What moves | Spoken word |
|---|---|---|---|
| 15.6 | "1950" on a dim UK map | From black in ~0.5s; digits fade in one by one; pin label | 1950 @15.40 |
| 17.1 | Turing print | Drops in blurred and tilted over the year, sharp in ~13f; then slow push; paperclip, corner brackets, red thread, typed name | Alan @17.38 |
| 18.7 | Journal page | ~1.3s travel, next page already visible at frame edge; strong blur mid-move | – |
| 19.85 | "Can machines think?" | Red hand-drawn ellipse, ~9–10f | Can @19.90 |
| 21.2 | Year 1950→1956 | Pull back; last digit rolls (~22f) with a warm light bloom | 1956 @22.06 |
| 23.4 | Dartmouth proposal | Page, then four portraits one by one, red threads to names | Dartmouth @23.54 |
| 25.2 | "on Artificial Intelligence" | Underline, then ellipse; phrase exists only on the page | Artificial @25.14 |
| 27.2 | 1958 | Pull back, roll, travel to Buffalo | 1958 @27.16 |
| 28.7 | Rosenblatt photo | Dressed as a camera feed (REC corners, timecode); push; two black label tags | Frank @28.88 |
| 31.2 | NYT clipping | Torn edge, slow push held ~6s | The New York Times @31.58 |
| 33.6 / 34.5 / 35.4 | walk / talk / "be conscious…" | Two ellipses, then an underline (~13f) | 33.54 / 34.38 / 35.32 |
| 38.20 | FAILED stamp | 1f ghost, white flash + sliced-row glitch ~7f, settle, then light flickers out | fails @38.20 |
| 39.2–41.2 | Years run to 1986 | Cold blue-grey grade, dust, wide view: the "AI winter" as colour | goes dark @39.4–39.8 |
| 41.5 | Red light, Toronto | Warm red returns; label ~0.3s after the name; dashed lines spread = "a few rebels" | Hinton @42.40 |
| 45.4 | DON'T ~~PROGRAM IT.~~ / TRAIN IT. | Background dims; mono typing, strike, large serif types in | Don't @45.44, train @46.56 |
| 47.5 | Data → network | Glitch dissolve; counter, thumbnails stream in, net lights | Billions @47.86 |
| 49.6 | Counter relabels | EXAMPLES → ADJUSTMENTS, turns red, trillions, red edges fire | trillions @49.34 |
| 51.5 | Net → points → trend line | Same particles; dotted forecast to a red point | patterns/predictions @51.6–53 |
| 54.0 | Points → halftone face | Burst and reassemble | thought @55.38 |

Persistent device: a faint year ruler along the bottom with a red marker that advances.

**Camera, measured.** Apparent speed (translation + zoom, % of frame width per second):
median 16, p10 1.6, p95 126, peak 263. Holds sit around 2–10. On the two strip-checked travels, speed
ramps up over ~0.8s, then brakes in ~0.4s. Optical flow loses track at peak blur, so peak numbers are rough.

## 4. Version 2 (cork evidence board), 4:54–5:36

Same narration, same grammar, different skin. Calmer: median 9, p95 70.
- Red string runs station to station, so travel follows a visible line.
- Props carry state: year luggage tags, push pins, evidence sleeve, handwritten index card ("it learns.").
- Same word hits: ellipse on the question, underline walk/talk, ellipse "conscious", CASE CLOSED on "fails".
- "Goes dark" is literal: lights flicker to black (hard luma jumps 318.8–319.1, 322.3–322.4), then a
  spotlight finds silhouettes, which stand in where there is no photo.
- "Don't program it" typed in typewriter face, "Train it." in red hand lettering with double underline.
- Photo grid → string neural net with counters → face strips slide into registration,
  COMPOSITE → MATCH → card "Can machines think?" → fade out.

Other skins shown briefly: cream editorial timeline (0:01–0:03, 0:09–0:13, 1:15–1:18), neon code/network
(1:20–1:22), surveillance dossier (1:26–1:29). Same method, new world.

## 5. How the YouTube video itself is edited

- **First second:** letterbox bars open while a punch-in runs (+7.9%/s), hard cut to a teaser at 1.00s.
- **0–15s:** 1.0–3.0 shapes → particle streaks → ground flips dark to cream → halftone face;
  3.0 a 3-frame dissolve into a 2×2 split of four demo moments; 6.4 A-roll; 9.4 another teaser; 13.1 A-roll.
- **Typed side note:** small thin white sans beside the head; letters fill in scattered order over ~0.5s.
  "- Hold attention" 6.4–7.0, "- Print views" ~8.0–8.5, "Learn -> Prompt" 13.2–14.6. A list that builds, not captions.
- **No running captions** anywhere.
- **Punch-ins:** hook lines push 2.6–8%/s; calm lines about ±1%/s or static. Framing also jumps wide/tight between lines.
- **Screen sections:** window on a dark desktop plate, zoomed to the control being discussed; presenter in a
  tall rounded card on the right (≈336×580 of 1920×824, ≈17.5% wide, ≈3% right margin, soft shadow).
  Full screen ↔ presenter is a straight cut.
- **Proof stays on screen:** while he talks about Pinterest or the style, demo clips appear as insets (1:38–1:41)
  or replace the screen (2:32–2:36, 3:48–3:54).
- **Comedy beat:** "AI can do that too" → colour drains, hands-on-hips pose, fade to black with
  "A Zane Hoyer Production" (1:08–1:14).

## 6. Sound

Read from his timeline (4:25–4:30), file names as shown: one continuous music bed
("ES_Rattlesnake Canyon Chase – Johan Landqvist"); separate effect tracks with a cinematic glitch
stinger, a cinematic riser/impact, a long low-end whoosh, a reversed ripple, short typewriter clips
under typed text, and a computer-data texture under the counter.

The agent's plan on screen (4:19–4:25): speech has priority; quiet makes the next hit bigger; three
layers (human: paper, keys, pencil, room tone; machine: equipment, switches; concept: a recurring tonal
motif, pulse, soft reverse swell); open by subtraction (faint room tone → voice close → nothing on the
key question → short pause → one swell at the next reveal → sparse bed); track groups narration /
archive speech / ambience / physical effects / designed transitions / music; balance narration first,
clip gain before processing, keep transients off key syllables, remove a layer before ducking.

Metered on YouTube's re-encoded AAC (not his master): demo -15.2 LUFS, **+0.8 dBFS peak** (v2 -15.3, +0.6); talking head -17.9 / -1.2.
Which transient belongs to which visual was not separated from the speech, so no SFX-sync claim.

## 7. Where it falls short

- Both demos peak over 0 dBFS in the served audio (re-encoding may add some of that). Ours: -14 LUFS, -1 dBTP.
- Breaks its own phone-readability rule: map pin labels and the year ruler are tiny; 21:9 shrinks further on a phone.
- Breaks "phrase once": v2 shows the question on the page and again on the closing card (a deliberate callback).
- Recreated newspaper and proposal pages look like genuine scans and are not marked as recreations.
  For factual work, use licensed originals or label reconstructions, and verify every quote and date.
- Sponsor video: tool and model recommendations are not neutral evidence.
- 352,622 views at download time shows reach for the tutorial, not that the documentary style retains viewers.

## 8. Re-running the measurements

`py -I ../../scripts/everyframe.py video.mp4 .` rebuilds the per-frame CSV and 3/s sheets. `video.mp4`,
`sheets/`, `dense/`, `recap/` are local working evidence (third-party footage: never reuse
it in a production).
