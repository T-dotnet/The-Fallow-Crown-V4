# Three Last Gates

A 72-second music and effects bed for the three playable boss previews of *The Fallow Crown*. The picture clock is 24 fps. One frame contains exactly 2,000 stereo sample frames. Start the WAV at the first picture frame with no offset. Each 24-second movement includes its own approach, contact, answer and transition.

## Mix and checks

Use a C++17 compiler, Python 3 and FFmpeg with AAC and the EBU R128 meter. The renderer is single threaded. It uses no recordings, soundfonts or network services. Run these commands from the repository root on Linux.

```sh
python3 -B tools/films/foreshore/score/render.py --levels /tmp/fg-gates-score/mix.csv
python3 -B tools/films/foreshore/score/render.py --verify /tmp/films/foreshore-score.wav
```

The first command compiles in a temporary directory, renders the parts, checks contact alignment, measures the finished 24-bit PCM and a 160 kbit/s AAC encode, and moves the WAV into place. A positional argument selects a different output path on the same filesystem. The CSV contains per-second RMS, sample peak and stereo correlation. The second command rechecks the delivered WAV without rebuilding.

Start the stereo bed at unity gain. The mix leaves the center open for separately recorded dialogue during the first 5.5 seconds of every movement. A broad dip under the speech register and quieter orchestration let the rain, drafts and barge remain audible. Dialogue belongs in the picture mix. Check the final true peak again after adding voices.

The reference WAV measures −16.0 LUFS integrated, 12.0 LU of range and −4.5 dBTP. The AAC audition measures −16.1 LUFS and −4.1 dBTP. Median momentary levels under the dialogue are −26.8, −27.2 and −26.5 LUFS respectively.

All nine isolated contacts match the stereo program at zero sample offset. As a second check, the verifier compares the 40 ms on either side of every impact in the delivered WAV. In mono, the weakest rise measures 5.1 dB and the largest loss at contact measures 0.1 dB.

## Cue sheet

Times below are absolute seconds from the first frame. Each frame number is zero based. A contact marks the physical hit, so a charge, backswing or flying arrow starts earlier.

| Bridge · Act III | Quarry · Act IV | Granary · Act V | Action |
| --- | --- | --- | --- |
| 0 s · 0 | 24 s · 576 | 48 s · 1152 | Dialogue over rain and harness, chasm air, then a moored barge and loose seed |
| 5.5 s · 132 | 29.5 s · 708 | 53.5 s · 1284 | Map sweep into the six-note call |
| 8.25 s · 198 | 32.25 s · 774 | 56.25 s · 1350 | Enemy reveal with horse breath, grinding bronze wings or Dask's chains |
| 11 s · 264 | 35 s · 840 | 59 s · 1416 | Company approaches over wet stone, brittle ice or the timber deck |
| **14.25 s · 342** | **38.25 s · 918** | **62.25 s · 1494** | Mara's lightning hits Veyra, Sela freezes the bridge, Ivo's arrow pins Dask |
| 15.5 s · 372 | 39.5 s · 948 | 63.5 s · 1524 | Canter accelerates, angel lifts the hammer, granary teeth slip |
| **17.75 s · 426** | **41.75 s · 1002** | **65.75 s · 1578** | Armour and hoof strike water, stone splits into a rockfall, grain pours through the gate |
| 19.5 s · 468 | 43.5 s · 1044 | 67.5 s · 1620 | Approach to the key, speaking tube or sluice |
| **21.75 s · 522** | **45.75 s · 1098** | **69.75 s · 1674** | Ivo seats the heavy key, Ivo sounds Little Hen, Sela opens the dam lock |
| 22.5 s · 540 | 46.5 s · 1116 | 70.5 s · 1692 | A suspended note, an answered bell, then the title in D major |

## The three movements

**A Queen for an Hour.** A lone reed adds a sixth pitch to the old shrine call. D–A–B♭–F–E♭–D passes into the horn desks. The horses gather speed underneath two eleven-eighth bars grouped 3 + 3 + 2 + 3. The last foot leaves the ground before the charge lands. A brass key turns against a suspended B♭.

**The Uncounted Ward.** The choir stretches G–D–E♭–B♭–A♭–G to twice its former length. The wheel strikes six times, at 26.75, 29.5, 32.25, 35, 38.25 and 41.75 seconds. The mallets and strings run in opposite directions over Sela's ice. The orchestra pulls back for the shield. The second and third returns of the same impact travel through the bronze tube with progressively fewer high partials. There is no seventh strike.

**The Fallow Crown.** The same contour opens out into F–C–D–A–G–F over rolling threes. Dask's low A cuts across it. Wide strings carry the party back, and the dam gives way to three separate waves of falling grain. The old ferry call reappears as the lock releases. A D-major chord carries into the title.

## Source and signal path

- `wards.hpp` contains the score, bowed and struck rhythms, and a stopped gut string. The A = 436 Hz orchestra and acoustic primitives come from the release score headers at `../../release/score/`.
- `foley.hpp` models the individual impacts, bridle, bubbles, bowstring, bronze locks, chips, grain and atmosphere from damped resonances and shaped noise. Each movement has its own reproducible seed.
- `gates.cpp` mixes seven stereo groups, applies the dialogue dip, checks a reconstructed intersample peak and trims to −16 LUFS integrated. Before writing the WAV it matches the first 80 ms of each close contact against the final stereo program within half a frame either side. A weak match or a shift greater than 48 samples aborts the render.
- `render.py` verifies the PCM format and duration, loudness, peak margin and dialogue space. Its AAC audition is held in memory.
