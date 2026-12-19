# Rebuild The Crossing

The first gameplay film runs for 1,500 frames at 24 fps. Six Glassfen routes supply the combat, hero close-up, map sweep, weather, job previews and the final ascent to the beacon. Each route uses the game's own order resolver. Only the unlocked job scenes start with an advanced profile, earned by completing the recorded Crown Warden route.

## Requirements

Run from the repository root with Node.js, Playwright, Chromium, @napi-rs/canvas, Python 3, NumPy, SciPy, ffmpeg with libx264 and libsoxr, and ffprobe. The recorder works with a private X display using Mesa or with headless Chromium and SwiftShader. The local web server must serve the complete dist directory, including both art directories.

In the first terminal, serve the unmodified game locally.

```sh
python3 -m http.server 3126 --directory dist --bind 127.0.0.1
```

In a second terminal, check the routes, record the game, mix the audio, edit the film and validate the exported files.

```sh
export SERVER=http://127.0.0.1:3126
export CROSSING=/tmp/films/crossing
export MOVIE=/tmp/films/gameplay-1
node tools/films/crossing/check.cjs --plan
PASS=layers nice -n 8 node tools/films/crossing/capture.cjs
nice -n 8 python3 -B tools/films/crossing/music.py
nice -n 8 node --expose-gc tools/films/crossing/edit.cjs
nice -n 8 node tools/films/crossing/check.cjs
```

The output shares the MOVIE stem. The folder contains a web MP4 below 24 MB, a JPEG poster, English WebVTT captions and the cue sheet. The encoder writes a second higher bitrate copy directly from the same raw frames under CROSSING/master.mp4. Intermediate images and the uncompressed score stay under CROSSING. The movie uses the Cinzel and Source fonts, emblems, textures, game sound effects and procedural instruments already in this repository. No third-party footage or music is used.

## Revisions

- On this Linux workspace, `bash tools/films/crossing/finish.sh` follows a running camera session or resumes any missing shots. It uses the preserved game in CROSSING/game when present. It locks the session against duplicate invocations, writes progress to CROSSING/run.log and verifies both exports. The last line starts with a UTC timestamp and COMPLETE or FAILED. Run it again after an interrupted session. Use a fresh CROSSING directory for a changed edit.
- To reproduce the original combat close-ups from tools/capture.cjs, set ORIGINAL to the directory of its 24 fps combat JPEG sequence. It defaults to /tmp/glassfen-film. If the sequence is absent, capture.cjs draws those moments again from the game. Set FRESH=1 to force new game frames instead of the archive.
- A capture resumes from the first missing file in each shot. Use a fresh CROSSING directory for a new build, or pass OVERWRITE=1 with specific shot names to replace an existing take. The shot list in cut.cjs accepts frame numbers and route keys.
- PASS=proof records only representative frames. PASS=layers renders even frames and then fills the gaps. A full single pass is the default. Battle decisions are held on the native HUD with an editorial tap indicator. LIVE_UI=1 records every decision frame too.
- To inspect individual finished frames, pass their numbers to edit.cjs. For instance, `node tools/films/crossing/edit.cjs 76 147 671 1077 1173 1440` writes proof images in CROSSING. The --rough switch creates a workprint from the already captured frames. The release encoder rejects incomplete motion shots.
- For an isolated copy of the game, serve its directory instead and set GAME to the absolute path of that same directory for the proof, edit and checks. The score uses the native sounds in this checkout. Setting CHROMIUM overrides /usr/bin/chromium.
- To remix the effects without resynthesizing the orchestration, run music.py --reuse. The score cache and expanded native sound schedule are stored as orchestra.npy and cues.json. Recheck audio gain after a mix change.

