# Vesna’s Reprieve

The Winter Scales in Act II. Mara takes one step to H9 with Borin and Zora
behind her, calls the Drowned Queen, strikes the three exposed foes and
receives a ward. The game’s own resolver, command queue, character rigs,
camera and WebGL shaders supply the 139 frames.

From the repository root, render a fresh take and encode the clip with

```sh
FILM_DIR=/tmp/films python3 -B tools/films/release/vesna/render.py
```

This starts a temporary local game server, opens an isolated Chromium page,
presses the game commands in capture mode and checks that play resumes with
the ward active. It uses the project’s Node and Playwright environment,
Chromium, Python with Pillow, NumPy and SciPy, plus FFmpeg with libx264,
AAC and ffprobe. A working WebGL 2 context is required. Set `CHROMIUM`
to the browser executable if needed. The default is `/usr/bin/chromium`.

The default capture is 1152×648 at 24 fps. For 1280×720, set
`CAPTURE_WIDTH=1280` and use an empty output directory. Set `BASE`
to use an already running game server. Capture resumes inside the existing
frame directory, so choose a new `FILM_DIR` after changing the game.

To encode an existing complete take without opening a browser, add
`--existing`. Output in `FILM_DIR` includes the following files.

- `release/live/vesna/0000.jpg` through `0138.jpg` are the original frames.
  Keep them together for the release trailer.
- `vesna.mp4` contains 139 frames of BT.709 H.264 and stereo AAC at 48 kHz.
  The live cue, river and score use the same event mix as the battle.
- `vesna.jpg` is frame 0049. The checked-in copy is the native poster.
- `vesna.vtt` supplies the three sound captions.

The blade rises at 0014, the gold mosaic fills the frame at 0031 and the
halo opens fully at 0049. The scattered enamel crosses the battlefield at
0061, the bell hits at 0064 and the ward closes at 0115. When cutting the
release trailer, align 0064 with the answering strike at 134 seconds.
