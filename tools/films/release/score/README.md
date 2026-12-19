# The Fallow Crown · The Answering Bell

The release score runs for 180 seconds. Picture starts at sample zero. Each of the 4,320 frames at 24 fps occupies exactly 2,000 stereo sample frames at 48 kHz. The master contains music and location sound with no spoken dialogue.

## Recreate the mix

From the repository root on Linux, use a C++17 compiler, Python 3 and FFmpeg with MP3 decoding, AAC encoding and the EBU R128 filter. All game sounds are read from `dist/shrine/sound`. No soundfonts, online services or downloaded recordings are needed.

```sh
python3 -B tools/films/release/score/render.py
python3 -B tools/films/release/score/render.py --verify /tmp/films/release-score.wav
```

The first command builds the renderer in a temporary directory, renders the score, verifies PCM and a 160 kbit/s AAC audition, then places the 24-bit stereo WAV at `/tmp/films/release-score.wav`. Give the script a different output path as its positional argument to keep more than one master. A shorter audition can use `--seconds 48 /tmp/films/release-score-demo.wav`. A short audition has its own normalization and tail.

Add `--levels /tmp/films/release-score.csv` to a render to retain the per-second RMS, sample peak and stereo correlation report. The verification step measures true peak separately with FFmpeg.

Use the WAV from the start of picture at unity gain. The master is already normalized. Check the delivered film after encoding since different AAC bitrates can alter intersample peaks. The acceptance range for the WAV and the audition is −16 to −14 LUFS integrated with true peak below −1.5 dBTP.

## Check the edit

The reference WAV measures −15.2 LUFS integrated, 9.7 LU of loudness range and −3.6 dBTP. FFmpeg AAC auditions at 128, 160 and 192 kbit/s measured −15.3 LUFS. The highest true peak across those encodes was −2.9 dBTP.

An optional NumPy check matches each game impact against the soundtrack. Pass the finished film in place of the WAV to check its first audio stream after muxing.

```sh
python3 -B tools/films/release/score/alignment.py /tmp/films/release-score.wav
```

The checker searches three frames either side of each expected contact, measures the sample offset and flags weak matches or offsets larger than half a frame. It verifies the 21 native contact cues against the audio clock. Use the picture table below to check their correspondence with the action on screen.

## Musical design

The first distant strike is D3. The chanters enter with the shrine’s D–A–F–E♭–D over a held note, or *ison*. A close, felted psaltery remembers Vesna’s D–E♭–D–B♭. The D–G–A–B♭ boat call from *Homecoming* crosses the first map sequence in unequal bars. At Loafbridge a flute brings back the descending refrain from *The Company*. The northern melody turns the shrine phrase around to climb D–E♭–F–A–D. Ivo’s bowed solo breaks off one note early.

The answer after the final battle is one casting, D4, an octave above the opening bell. The title revisits the ferry call in G minor. The choir holds G against D, then settles on F♯ as the river returns.

All instruments are generated at the game’s A = 436 Hz tuning. Each player keeps a continuous pitch through a slur. Register changes, bow pressure, vowel opening, breath, seat and vibrato are independent. Hammered pairs and split bronze modes decay at different rates. The singers, players, drums, high gallery, outdoor sound and answering note have separate acoustic returns. The short quill and weapon contacts stay close.

## Picture and sound

Times are seconds from the first frame. The right edge of each interval is the start of the next shot. The listed frame is the first frame of the interval, counting from zero.

| Time | Frame | Cue |
| --- | ---: | --- |
| 0–12 | 0 | River at night, one distant bell at 0.723, wordless voices, pulse beneath Mara’s cheek |
| 12–23 | 288 | Royal order, flood and quest in four 11/8 bars |
| 23–31 | 552 | Gilded chart in 7 + 7 + 7 + 5 + 6 eighths, grid strike at 29.5 |
| 31–48 | 744 | Five 7/8 and 9/8 pairs over Glassfen, Alder Ford, Three Lanterns, the Salt Archive, the Kiln Steps and Lantern Gate |
| 48–56 | 1152 | Tovin’s staff, nine lanterns, oar at 52 and ward at 54.2 |
| 56–67 | 1344 | Drowned Bell, stone fist at 61, censer fire at 63, seal at 66 |
| 67–76 | 1608 | Vesna’s confession, close reed, glass tear at 70.453, first snow |
| 76–89 | 1824 | The Crooked Loaf, two advances, hammer and hook, four bars of 6/8 into four of 7/8 |
| 89–110 | 2136 | Seven 12/8 bars, one each for the scales, furrow, orchard, weir, mill, court and warning rope |
| 110–120 | 2640 | Pass bells and kettles in 10/8 over the Apiary, White Caravan and Night Watch |
| 120–128 | 2880 | Ivo’s ledger, solo viol, an arrow cuts the rope at 126 |
| 128–138 | 3072 | Bellfounder summons Vesna, help arrives on the strike at 134 |
| 138–149 | 3312 | Gilded Thresher, broken wheel rhythm in 5/8 and 7/8, blows at 144 and 147 |
| 149–164 | 3576 | The two marches collide, then a short D-major chord at 163.5 |
| 164–170 | 3936 | The orchestra and its room fall silent. A quill scratches the page. A bell answers at 167.136 |
| 170–180 | 4080 | Full title chord, ferry call, held voices, hammer strings and water |

### Montage contacts

The first nine shots occupy one 9/8 bar apiece. The last shot lands on the downbeat after six eighths. Sound starts before each impact. Native game cues are advanced by 46% of their nominal action length when a wind-up is present.

| Shot begins | Action | Contact | Nearest frame |
| ---: | --- | ---: | ---: |
| 149 | Lightning | 149.750 | 3594 |
| 150.5 | Charge | 151.250 | 3630 |
| 152 | Drowned Bell | 152.750 | 3666 |
| 153.5 | Spear | 154.250 | 3702 |
| 155 | Thresher | 155.750 | 3738 |
| 156.5 | Frost | 157.250 | 3774 |
| 158 | Duel | 158.750 | 3810 |
| 159.5 | Dodge | 160.250 | 3846 |
| 161 | Counter, then return | 161.700 / 161.982 | 3881 / 3888 |
| 162.5 | Final beam | 163.500 | 3924 |

## Source guide

- `act1.hpp` and `act2.hpp` contain the written parts. In a line, each entry gives the MIDI key, duration in local beats and optional emphasis. A key of zero takes a breath.
- `march.hpp` contains the first call and the bowing and drum patterns. `players.hpp` and `percussion.hpp` model the instruments.
- `locations.hpp` places the environment, custom Foley and native game sounds on the picture clock. `audio.hpp` supplies the clock, sound stages and decoder.
- `master.hpp` contains the room returns, stereo balance, gated loudness measurement, linked look-ahead limiter and triangular dither. `answering.cpp` ties the reels together.
