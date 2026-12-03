# Short commercial voice spacing

For a poster-style ad with brief narration, generate one natural short take first, preserving the original and provider character/word alignment. Do not slow a good performance merely to fill a target duration. Leave deliberate music and reading intervals between measured phrases.

When trimming each sentence, cap its handles at the midpoint between the adjacent aligned words. A fixed 55–60ms handle can capture the start of the following sentence if the model barely pauses, or duplicate the end of the preceding sentence. Keep speech speed and pitch unchanged; remap every word timestamp through the trims and gaps.

Scene length = measured speech span + entrance lead + an authored reading/music hold. A rhythmic short can round that span up to the intended musical bar length. Mark BPM as intended until the actual soundtrack is supplied, verify it, and conform accent timing before claiming a scored final. Do not invent word triggers from a UI duration token.

ElevenLabs v3 is expressive and supports bracketed performance directions. Read live model flags before reusing older voice settings: on 2026-10-06 v3 did not expose style or speaker-boost controls, while multilingual-v2 did. A Laura female v3 /with-timestamps call succeeded using stability0.5 and similarity0.75, and returned alignments. Preserve both normalized/original alignment, filter nonspoken tags, and compare the aligned end against ffprobe duration. This proves endpoint behavior, not commercial licensing or subjective performance approval.

Example: SeatPass production/acl-graphic-motion-2026-10-06. Four measured phrases occupy under9 seconds; unaltered sentence pieces, useful reading holds, and requested 120BPM bars form a 20-second draft. The original audio remains available. Music is supplied by the owner; the VO/SFX render is labelled a preview until the score is mixed and QC passes.

For a supplied short cue, compare measured onset candidates against the existing visual clock before re-rendering. The SeatPass Summer Spark cue estimated120.06BPM and onsets at4.0141/8.0151/14.0114s; each maps to the existing4/8/14s accents within half a30fps frame. Retaining the verified picture avoids needless source stretching. Mux the revised mix, then compare elementary video-stream hashes and remeasure AAC loudness/true peak. Candidate tempo/onsets are numerical analysis, not an auditory/content review.

## Opening exception: performance tags are not silent audio

On2026-10-06 the owner reported unclear opening words in both SeatPass ads. V3 character alignment had assigned [smiling] to0–0.448s while the actual original waveform already contained speech fromabout0.04s. Firstword-minus55ms trims removed0.409/0.449s of real audio. Local ASR read original Austin/G correctly but old mixed intros as and/E. Loudness and peak checks had passed, so those checks alone do not prove first-word intelligibility.

Preserve the first phrase from source sample0 and add the desired timeline pre-roll separately. Use local ASR plus waveform evidence to map its opening words; do not trust the initial tag-aligned lexical boundary as a silence detector. Later phrase cuts can retain their midpoint-limited handles. Keep the intact original; regeneration is unnecessary. The fix used450ms pre-roll, locally measured firstphrase word timing and an extra4dB music dip under the opening. Voice samples after4s remain byte-identical. See seatpass/production/audio-opening-fix-2026-10-06.

## Multi-role cue edits: correct ASR words can still have unsafe cut points

HIW Studio social-confidence pilot, 2026-10-10: all four original ElevenLabs v3 takes transcribed correctly, but base.en assigned a low-confidence “School” onset at0.70s, overlapping the preceding “Sam” tail. Cutting there duplicated “Sam” when the roles were interleaved. Provider lexical alignment placed School at1.703s. Preserve source sample0 for the first cue of every take, cross-check interior boundaries against provider alignment and adjacent waveform/words, then independently transcribe the complete encoded mix. Transcript equality alone does not approve word boundaries, and neither provider alignment nor ASR is ground truth.

The repaired r02 retained the original performances, matched all75 words after encoding, and preserved1,733,712 mono48kHz samples (36.119s) through level-matching. Its measured MP3 was−14.34LUFS/−1.18dBTP. Subjective voice/acting approval remained with the owner. Reproduce via HIWstudio/studio-projects/social-confidence-pilot-01/production/scripts/prepare_audio_review.py; failed r01 and successful r02 receipts are both preserved.

## Generated speaking footage: review under the approved performance

For still-plus-text I2V, correct generated dialogue does not establish sync with an external approved take. Make unchanged-picture A/B previews with generated audio muted and the same sample-exact approved scene excerpt beneath both; retain handles and pad only silence. Verify equal decoded A/B audio and document any picture offset or retiming (zero in the first social-confidence test). ASR is a diagnostic guide, not a phoneme or lip-sync approval. Inspect consecutive mouth frames, then obtain real-time audiovisual review before releasing more speaking shots.

Evidence: HIWstudio/studio-projects/social-confidence-pilot-01/production/speaking-review-r01/preview-receipt.json and findings.md, 2026-10-10. Both Alex clips said the correct line, but this alone did not pass their external-voice sync gate. Of five saved files, only two depicted the intended Alex; eligibility was checked before pairwise quality ranking. No extension fault was inferred from mixed contents alone.

Owner follow-up, 2026-10-10: Alex candidate 04's unchanged-picture/approved-voice preview was accepted as naturally synchronized ("yes it does"). Exact source/preview hashes are pinned in `production/alex-speaking-owner-approval-r01.json`. This is a bounded A02/S05 acceptance, not general audio-conditioning capability or approval of other dialogue; Leah retains a separate test and sequential exchange review.

Leah follow-up: use actual returned speech handles, not requested prompt times, when choosing a constant source trim. The 06/07 alternatives differed in their internal answer/question pause; one offset cannot remove that difference. A provisional nine-frame trim (0.375s at24fps) generated a 177-frame Alex→Leah exchange with unchanged voice timing and matching20-word encoded ASR. Receipt: `production/leah-speaking-review-r01/exchange-preview-receipt.json`. This is a technical review artifact, not a sync pass; owner playback approval remained pending.

Owner exchange follow-up, 2026-10-10: the owner accepted the Alex 04 → Leah 07 preview with “yes” when asked about Leah's reply and the pause before “How about you?”. Pin source ranges [0,115) and [9,71), speed1, and preview hash in `production/exchange-owner-approval-r01.json`. Reuse accepted shots instead of generating them again; other dialogue retains line-specific review. This proves a bounded successful selection/edit under the approved voice, not native audio conditioning or universally correct prompt timing.
