# Reedmarket mobile walkthrough

These scripts require Node 24, Playwright, a Chromium binary with WebGL, @napi-rs/canvas, FFmpeg with libx264 and AAC, and ffprobe. The game itself has no dependency on these tools. Run the following in a terminal at the repository root to serve the game locally.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

In a second terminal at the same root, capture the screens, then encode the walkthrough.

```sh
export BASE=http://127.0.0.1:3000
export CHROMIUM=/usr/bin/chromium
export FILM_DIR="$PWD/films"
node tools/qa/village/capture.cjs
node tools/qa/village/film.cjs
```

The capture opens a fresh browser context with simulated touch, a 2× display scale and an 864×414 viewport. It also checks the tavern and exchange at 390×844. Set `HEADLESS=1` to ignore an attached display. The in-game `capture=1` option pauses rendering between screenshots. Touch input drives every hire, purchase and screen change. The script checks silver, inventory, deployment and the actual allies in the first battle. It visits the Sell menu without selling any supplies.

The capture writes `tavern-phone.jpg`, `market-phone.jpg` and a `village-takes` folder containing the landscape frames and touch positions. Keep the folder to re-encode without launching the browser again. The encoder assembles the stills with gold tap markers, a separate guide strip below the game and audio from the game. It writes `village.mp4`, `village.jpg` and `village.vtt`.

## Optional patrol gallery

With the same server and environment, run `node tools/qa/patrols.cjs`. This renders the 15 road enemies from their game models in one WebGL scene with gallery lighting, labels and plinths. The result is `patrols.jpg`.

## Small-screen regression checks

Serve the game from port 3000 or set QA_BASE. Use a disposable browser
profile. The checks create local saves in an isolated browser context.

* Run `node tools/qa/village/flows.cjs` for recruitment, purchases, deliberate storage failure, manual slots, loading and preferences.
* Run `node tools/qa/village/maps.cjs` for painted route labels in compact viewports.
* Run `node tools/qa/village/latest.cjs` for the focused UI regression matrix.
* Run `node tools/qa/village/real.cjs` with a graphical display for the live WebGL scenes and the 3D atlas.
