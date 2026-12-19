# Homecoming

A 108-second Act I story and gameplay film for **The Fallow Crown**. The first shot follows the river to the queen’s mosaic. Mara hears a royal order issued six years after her mother died.

The edit shows seven battlefields in story order, with visits to Reedmarket and the job screen. The portraits use the game's animated 3D rigs. The flood, rescue, ledger and final mosaic are illustrated interludes with rain, light, water and glass effects. The game supplies the movement grid, button labels and combat animations. These are selected plays, including different jobs and companies. They do not form one uninterrupted turn sequence.

The score and stereo effects were composed for this cut. Dialogue appears on screen. English WebVTT subtitles include the written lines and sound cues.

## Watch and check

- [Web edition](../../../dist/screens/homecoming.mp4)
- [Cover](../../../dist/screens/homecoming.jpg)
- [English captions](english.vtt)
- [Higher bitrate master](../../../art/films/homecoming.mp4)

Both copies are 1280 × 720, 24 fps H.264 in BT.709 with 48 kHz stereo AAC and the index before the media. The editor sends the same uncompressed images to both encoders.

Run the commands below from the repository root with Node.js, `@napi-rs/canvas`, FFmpeg including libx264 and ffprobe. The first check needs no video files. The second decodes the two published copies.

```sh
node tools/films/homecoming/inspect.cjs --plan
node tools/films/homecoming/inspect.cjs --repo
```

For a browser check, install Playwright and run the following command with a local Chromium executable. It serves only the film, cover, captions and a small test player on loopback. A disposable mobile browser checks inline playback, five positions and caption changes at 390 × 844, 844 × 390 and 1280 × 720. These viewport tests do not measure performance on physical phones.

```sh
CHROMIUM=/usr/bin/chromium node tools/films/homecoming/readback.cjs --repo
```

## Edit points

| Time in seconds | Picture | Music or contact |
| --- | --- | --- |
| 0–10 | The shrine and the night of the flood | A split bell sounds over the water. Three warnings answer. |
| 10–25 | Mara, the landing and the Fen Warden | Heartbeats, a creaking plank and armour settling |
| 25–38 | A move across Glassfen, a parry and a spell | The spear meets the shield at 33.4. Lightning lands at 36.3. |
| 38–50 | The valley map, Ivo’s contract and the Ash Duelist | Coins, buckles and a drawn blade |
| 50–61 | Alder Ford and Three Lanterns | Ember lands at 55.8. The drums give way to three chimes. |
| 61–66.125 | The Ferryman’s Oath | All 123 frames of the shield, summons and ward |
| 66.125–78.5 | Sima’s door and the Salt Archive | Oars, a turning page, four strokes of a pen and the seal |
| 78.5–90 | The Kiln Steps, Lantern Gate and the basilica | A seal breaks at 81. Timber creaks. A low bell sounds. |
| 90–96.5 | The Drowned Bell | Fist at 90.9, censer at 92.7, lightning at 94.4 and a high ring at 96.35 |
| 96.5–108 | Vesna and the title | A breath, distant water and a final chord |

## Rebuild

The complete capture library is a local working set. Its temporary JPEG sequences are much larger than the finished film. The following instructions produce a fresh cut using the current game. Its art and camera may differ from the original capture.

Use Chromium, Playwright, a WebGL-capable display, a C++17 compiler and the dependencies of [The Company](../company/README.md) and [The East Light](../whisper/teaser.py). Serve `dist` on port 3000 in a separate terminal. Use a clean capture directory if replacing old footage.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

The working roots default to `RUSHES=/tmp` and `FILM_DIR=/tmp/films`. These commands show the default paths.

```sh
mkdir -p /tmp/films/homecoming
c++ -O3 -std=c++17 tools/films/homecoming/score/homecoming.cpp -o /tmp/films/homecoming/score
/tmp/films/homecoming/score /tmp/films/homecoming-score.wav > /tmp/films/homecoming/levels.csv
node tools/films/homecoming/field.cjs
```

The remaining plates can be reused from the other films. Keep the two talkers’ original unlettered frames from `watchman.cjs`. The two Glassfen cuts and the final fight also use the original frames. The release includes the grade and touch indicators from [The Crossing](../crossing/README.md) in the movement and job selections.

```sh
node tools/films/whisper/watchman.cjs /tmp/whisper-ts
(cd tools/films/whisper && python3 -B teaser.py)
node tools/capture.cjs /tmp/glassfen-film http://127.0.0.1:3000 combat
WIDTH=1024 node tools/capture.cjs /tmp/fg-bell-film http://127.0.0.1:3000 bell
node tools/films/company/game.cjs
node tools/films/company/crew.cjs
node tools/films/company/market.cjs
QA_SHOTS=all QA_OUT=/tmp/fg-189-qa CHROMIUM=/usr/bin/chromium node tools/qa/roads.cjs http://127.0.0.1:3000 desktop ford
```

The atlas uses 240 frames from the 20 fps map passage. If the original 1440 × 976 frames are unavailable, the published map film can supply a replacement at a lower source resolution.

```sh
mkdir -p /tmp/fg-atlas-final-frames
ffmpeg -n -i dist/screens/map-motion.mp4 -an -vf scale=1440:976 -q:v 2 -start_number 0 /tmp/fg-atlas-final-frames/%03d.jpg
```

Finally, check the footage, render a contact sheet, assemble the web and master editions and check the exports. A list of times in seconds can follow `--proof` to inspect particular frames.

```sh
node tools/films/homecoming/timeline.cjs
node tools/films/homecoming/assemble.cjs --proof
node tools/films/homecoming/assemble.cjs
node tools/films/homecoming/inspect.cjs
```

Outputs are `/tmp/films/homecoming.mp4`, `/tmp/films/homecoming.jpg`, `/tmp/films/homecoming.vtt` and `/tmp/films/homecoming/master.mp4`. Checks cover the cuts, caption timing, game dialogue, chapter order, audio levels, image continuity and the web size limit.
