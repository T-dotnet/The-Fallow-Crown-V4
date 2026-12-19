# Glassfen and The Drowned Bell audio

*The Drowned Bell* is an original 48-bar score in 6/8. A five-note phrase
(D, A, F, E♭, D) passes from hammered strings to a wordless choir. The shrine
bell, bowed strings and frame drums share the same synthesized stone hall.
The 90-second score and 30-second water ambience loop independently. The
instruments, foley and acoustic responses are synthesized from code here.

## Live playback

Import `createAudio` from `dist/shrine/audio.mjs` and create one player for
the encounter. Sound starts disabled. Call `setEnabled(true)` from the
player’s sound button and `unlock()` on pointer down for browser audio
permission. Call `setEnabled(false)` to mute and `stop()` on teardown.

- Use `playEvent(event, durationSeconds)` once when a resolver event starts.
  Keep the event’s `actor`, `path`, `frame`, `attacker` and `defeated` fields.
  Pass the animation duration after applying speed and reduced motion.
  The player follows the actual footsteps, the second blow in a counter
  and the impact of a falling character.
- Use `play('select')`, `play('confirm')`, `play('cancel')`, `play('win')`
  or `play('loss')` for cues outside the combat timeline.
- For animation timings pass seconds from the actual capture or animation.
  Cue files include their reverberation tails and often run past the animation.

The movement rig and sound scheduler share the same tread positions.
The first 117 ms of each recording lead into the heel strike. In a fast
turn the player trims this lead-in to keep each contact on its frame.
An interrupted order drops pending steps while already sounded notes
decay. Reduced motion plays one short landing. Thorn’s hooves strike in
diagonal pairs. Armour, stones, soil, snow, ice, water and boards have
separate recordings. Arrow release and impact occur at 34.5% and 46%
of the action. The return blow of a counter occurs at 61%. Separate fast
performances keep both accents in time.

The Drowned Bell uses the same music and ambience. Only the boss map
preloads its six additional effects. Pass the original resolver event to
`playEvent`, including `attack` and `attacker` on a defensive reaction.
The attack and the defence meet at 46% of the action. A counter breaks
its target at 61%. Multiple broken seals have separate pitches and slightly
staggered debris. The heart breaks on contact and the subsequent `ruin`
event plays the longer collapse.

| Resolver cue | Sound | Nominal animation |
| --- | --- | --- |
| `slam` | Marble scraping, displaced air and a heavy fracture | 1.86 s |
| `incense` | A tightening chain sweeps through a rising flame | 2.12 s |
| `toll` | The great bell and its echoes across the nave | 2.24 s |
| `judgment` | Rising voices opening into a bright fifth | 2.36 s |
| `ruin` | Falling stones and the descending five-note theme | 3.40 s |
| `break` | The isolated sound of a seal cracking | Triggered by `defeated` |

## Rebuild and verify

Run from the repository root with Python 3, NumPy, SciPy and FFmpeg
with libmp3lame. The game serves the committed MP3s directly. The commands
below regenerate and check those files.

```sh
python3 -B tools/score/score.py
python3 -B tools/score/effects.py
python3 -B tools/score/bell.py
python3 -B tools/score/vesna.py
python3 -B tools/score/verify.py
```

For a single effect, use `python3 -B tools/score/effects.py parry`. Random
seeds are fixed per asset. With Playwright installed, Chromium on the system
and `dist` served at the supplied URL, run the browser checks. Set
`CHROMIUM` if the executable is outside `/usr/bin/chromium`.

```sh
node tools/score/check-browser.cjs http://localhost:3000/
```

## Mix a gameplay recording

Save an array of timed events as JSON. Times and durations are in seconds
relative to the start of the video. An event with a `defeated` array
automatically cues the fall. For a manually timed fall, `"key":"defeat"`
starts the raw sound immediately. For game events the mixer calls the
game's event scheduler using Node. Preserve `actor`, `frame.road`,
`frame.boss` and `frame.thresher` when combining footage from multiple
encounters. Older lists that omit the actor retain their original
one-step-per-tile rhythm.

```json
[
  {"time":0.1,"key":"select"},
  {"time":0.5,"kind":"move","actor":"mara","duration":1.1,"path":["C6","D6","E6"],"frame":{"turn":2,"ice":{"E6":4}}},
  {"time":1.8,"kind":"counter","duration":1.88,"attacker":"thorn","defeated":["thorn"]}
]
```

With FFmpeg’s libsoxr enabled, mix five seconds of stereo audio starting
29 seconds into the score. The result is a 48 kHz, 16-bit WAV.

```sh
python3 -B tools/score/mix.py events.json 5 audio.wav --offset 29
```

For example, the following counter automatically layers the hammer strike,
the counter and the broken stone. No additional defeat event is needed.

```json
[{"time":0.5,"kind":"counter","attack":"slam","attacker":"hammer","defeated":["hammer"],"duration":2.30,"frame":{"boss":true}}]
```
