# Candle Row

The story trailer for *The Fallow Crown* runs for 74 seconds at 24 fps. Each
line of dialogue appears in English on screen. The sound mix contains the
score, water, wood, weather and combat, with no spoken performance. A separate
WebVTT track describes the sound and includes every line and its speaker.

## Build the film

The renderer uses Node with `@napi-rs/canvas`, FFmpeg with libx264 and libsoxr,
ffprobe, Python 3, NumPy and SciPy. The optional capture steps also require
Playwright with Chromium. All assets, fonts, instruments and samples are
local. Run the commands from the repository root.

The main cut shares source material with the other films. Skip any completed
capture steps. With the contents of `dist` served on the loopback address at
port 3000, the following commands reproduce the native 3D footage.

```sh
nice -n 8 node tools/films/whisper/watchman.cjs /tmp/whisper-ts
nice -n 8 node tools/films/company/game.cjs
nice -n 8 node tools/films/company/crew.cjs advance
nice -n 8 node tools/films/candlerow/archive.cjs
```

The director's captures of the action in Glassfen and the Drowned Bell come
from `/tmp/glassfen-film` and `/tmp/fg-bell-film`. If those directories are
absent the renderer extracts the same frames from the committed movies.
The ferry insert can use the full-size `/tmp/real-ferry.png` or the committed
`dist/screens/ferry-battle.jpg`. To make new high-quality action captures,
run these optional steps before rendering.

```sh
nice -n 8 node tools/capture.cjs /tmp/glassfen-film http://127.0.0.1:3000 combat
nice -n 8 env WIDTH=1024 node tools/capture.cjs /tmp/fg-bell-film http://127.0.0.1:3000 bell
```

Generate proofs, mix the music, encode and check the release.

```sh
mkdir -p /tmp/row-look /tmp/films
nice -n 8 node --expose-gc tools/films/candlerow/render.cjs proof
nice -n 8 python3 -B tools/films/candlerow/river.py /tmp/row-look/river.wav
nice -n 8 node --expose-gc tools/films/candlerow/render.cjs
nice -n 8 python3 -B tools/films/candlerow/verify.py
```

The outputs are `/tmp/films/story-trailer.mp4`, `story-trailer.jpg` and
`story-trailer.vtt`. Verification decodes every frame, checks mobile playback
parameters, AAC loudness and true peak, compares the poster with the title
frame and saves an overview of all 25 shots in
`/tmp/row-look/master-contact.jpg`.

## Make changes

Each entry in `sequence.json` specifies the shot, exclusive end frame,
optional speaker and displayed text. A vertical bar breaks a line. Five
notes on the psaltery retrace Petar's height marks. Later, eighteen strokes
of the pen illuminate the houses in the book of rents. The title returns
to the boat, carrying the same eighteen houses in its seal. The timings
for these cues live in `river.py` and `render.cjs`. They share the cut list.

The renderer reuses an existing wave master. After editing the soundtrack,
rerun `river.py` and use `render.cjs mux` to replace the audio and captions
without a second video encode. For isolated builds set `CAPTURE_ROOT`,
`CANDLE_WORK` and `FILM_DEST` to the input root, work directory and output
directory. Point the capture scripts at the corresponding paths. The
`PROOF_POSITION` environment variable moves the proof frame from the
beginning (0) to the end (1) of each shot. The poster always uses frame 1724.
