# Three Last Gates · English dialogue

Six synthetic English lines open the three boss encounters. Each in-game track is 5.500 seconds of dialogue and short location reflections. The film uses the same takes over the score, with a centered mix and separate loudness matching. Mara retains her established voice blend from `tools/voices/record.py`. Veyra, Petar and Dask use new blends for these fictional roles.

## Cue sheet

Times are seconds from the beginning of each 5.5-second scene. The caption holds are 0.340–2.600 and 2.850–5.350. The measured speech excludes the tail of the location echo, leaving time to hold the last expression before the map sweep.

| Scene | Film offset | Speech | Speaker | Line |
| --- | ---: | ---: | --- | --- |
| Bridge | 0 | 0.365–2.530 | Veyra | No one crosses the bridge. |
| Bridge | 0 | 2.875–4.690 | Mara | The water’s reached the beds. |
| Quarry | 24 | 0.370–2.360 | Petar | We lit every lamp we had. |
| Quarry | 24 | 2.875–4.775 | Petar | Can you see us from up there? |
| Granary | 48 | 0.370–2.385 | Dask | That grain will feed the city. |
| Granary | 48 | 2.880–4.390 | Mara | Who counted the quarry? |

## Reproduce the mix

Use the local Kokoro-ONNX 1.0 model and voice packs, NumPy, SciPy, kokoro-onnx 0.6.1 and onnxruntime 1.32.0 as described in [the English voice build](../../../voices/README.md). FFmpeg needs libmp3lame, AAC and the EBU R128 meter. First build [the score](../score/README.md) at its default output path. From the repository root, point `KOKORO_DIR` at the two model files and run the following.

```sh
export KOKORO_DIR=/tmp/fg-voices
export PYTHONPATH="$KOKORO_DIR/lib${PYTHONPATH:+:$PYTHONPATH}"
python3 -B tools/films/foreshore/voices/takes.py
python3 -B tools/films/foreshore/voices/mix.py
```

`takes.py` caches its takes under `/tmp/fg-gates-score/`. Changes to a line or casting regenerate only the affected takes. `mix.py` checks the cached settings, controls consonants and dynamics, colors each location and allows the full last syllable and reflection to fall away. It verifies all three decoded mono MP3s against the 132,000-sample clock at 24 kHz. The MP3s share the game's other dialogue levels.

The outputs in `/tmp/fg-gates-score/` are `bridge.mp3`, `quarry.mp3`, `granary.mp3`, a matching VTT for each, the film captions in `foreshore.vtt`, and the film cue sheet with caption, speech and room times in `foreshore-cues.json`.

The final film master is `/tmp/films/foreshore-mix.wav`. Start at picture frame zero, at unity gain. The stereo 48 kHz, 24-bit WAV runs exactly 72 seconds. PCM after the opening 5.5 seconds of every movement is checked byte for byte against the music and effects bed. The reference mix measures −15.8 LUFS and −4.5 dBTP. Its 160 kbit/s AAC audition measures −15.9 LUFS and −4.2 dBTP.
