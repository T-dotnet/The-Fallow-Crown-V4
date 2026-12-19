# English dialogue for Acts IV and V

Lantern reads the opening and ending lines in `dist/lantern/story.mjs`. Each speaker has a synthetic English voice. Petar and Dask keep the blends from Three Last Gates. Mara, Sela, Ivo, Sera and Tovin keep their campaign voices.

Use the local setup in [the voice build guide](README.md#build). Set `KOKORO_DIR` to the model directory. Run these commands from the repository root.

```sh
LANTERN_VOICE=record python3 -B tools/voices/record.py
LANTERN_VOICE=mix python3 -B tools/voices/mix.py
node tools/voices/lantern.mjs --check
```

The recorder caches 28 full takes under `$KOKORO_DIR/takes`. Their keys start with `lantern-` so earlier films keep their own recordings. A prefix such as `lantern-firebird-out` after `record.py` selects just that exchange. Run a full recording pass first.

The mixer keeps the original speech rate and leaves room for the first breath and the final reflection. It writes individual 64 kbps mono MP3s at 24 kHz and an index in `dist/lantern/voices/`. Ship that directory with the game. Model files and cached takes stay local.

The last command needs only Node and FFmpeg. It checks the dialogue revision, looks up each clip as the game does, decodes the MP3 and verifies its duration, lead-in, peak and average level. Rerun all three commands whenever dialogue or casting changes.

## Playback

Import from a module in `dist/lantern/`.

```js
import {voiceClip} from './voices/index.mjs'

const opening = voiceClip('quarry', false, 0)
const lastReply = voiceClip('daybreak', true, 1)
```

The second argument chooses the ending. Each exchange starts at index zero. The result contains `url` and `duration` in seconds, including the lead-in and tail. Unknown chapter or line indices return `null`. The index has no dependency on the model or build tools.
