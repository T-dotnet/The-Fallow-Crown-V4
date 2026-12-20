# English dialogue

The cast of The Fallow Crown has 168 spoken lines in 50 in-engine films. The voices are synthetic performances generated locally with Kokoro-82M. Speaker blends in `record.py` give each fictional character a distinct voice. No microphone or online speech service is used during playback.

The EN button or V controls voices. The speaker button or M controls music and effects. Captions stay on. The EN preference is kept on the device independently of save slots, including in the complete diary preview. If the browser requires a gesture, tap **Tap for voices**. Replay a line with Previous or use the timeline.

## Build

Run from the repository root with Node, Python, FFmpeg (including libmp3lame), NumPy, SciPy, kokoro-onnx 0.6.1 and onnxruntime 1.32.0. Use the Kokoro-ONNX 1.0 model and voice packs from the [upstream release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0). Set KOKORO_DIR to the directory containing `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin`. Neither the model nor the build dependencies ship with the game.

```sh
python3 tools/voices/record.py
python3 tools/voices/mix.py
node tools/qa/dialogue.cjs http://127.0.0.1:3000
```

The first command reads the actual spoken text and the shot lengths from the game. It caches the full-resolution takes outside the release. The second mixes an MP3 per film in `dist/shrine/sound/dialogue`, with the queen's echo and reflections baked in. It decodes the final files to check duration, levels, silence and line boundaries. Re-run both steps after any script or timing change.

The last command needs Playwright and a static server serving dist. It plays and seeks in Chromium at phone and desktop sizes and independently decodes every shipped MP3 with Web Audio. It uses the illustrated fallback to isolate the sound controls from the GPU.


## Act II endings and tavern contracts

The seven new endings before the Thresher and the three contracts use 32 takes across 13 short films. The performances set the pace of each shot. With the model directory exported, run the following commands in order.

```sh
WINTER_VOICE=record python3 tools/voices/record.py
WINTER_VOICE=record python3 tools/voices/timing.py
WINTER_VOICE=mix python3 tools/voices/mix.py
node --test winter-film-routes.test.mjs cinema-dialogue.test.mjs
```

To refresh the stills, serve the game on port 9044 and run `QA_SHOTS=/tmp/winter-stills node tools/qa/winter-portraits.cjs` with a WebGL-capable Chromium. Check each shot before copying the WebP files to `dist/shrine/art`.

## Act III

Varda adds an opening and an ending for each of its seven encounters and three contracts. Record the 78 lines before setting the shot lengths. The timing pass uses each complete take, leaves a beat at the cut and gives the last view of the quarry room to play.

```sh
VARDA_VOICE=record python3 tools/voices/record.py
python3 tools/voices/timing.py
VARDA_VOICE=mix python3 tools/voices/mix.py
node --test varda-films.test.mjs varda-film-stage.test.mjs
```

The recordings use the same English dialogue controls as the earlier chapters. The establishing shot is silent. The MP3 starts at the beginning of the film so seeking and skipping preserve the timing of each caption.

## V3 Heroic scenes

The dialogue and shot marks live in `dist/v3/heroic/dialogue.mjs`. With the English voice models in `KOKORO_DIR`, record and mix these performances separately. The recorder reuses unchanged takes. The mixer exports one MP3 per exchange and measures playback lengths for the cutscene player.

```sh
HEROIC_VOICE=1 python3 tools/voices/record.py
HEROIC_VOICE=1 python3 tools/voices/mix.py
node --test v3-heroic-film.test.mjs
```

The tests compare every line with the generated manifest, verify the sound files and check both camera orientations. Watch the last shot of each ending with voices enabled before publishing.
