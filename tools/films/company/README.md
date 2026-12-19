# The Company

This is Gameplay II for *The Fallow Crown*. The edit runs for 72 seconds at 24 fps. Each battle clip comes from legal orders on the game's own resolver and renderer. The four portraits, valley, queen and crown belong to the game. The score *Both Banks* and its stereo effects are synthesized locally with the game's instruments.

## Reproduce the film

Run from the repository root with Node and Playwright, Chromium, FFmpeg and ffprobe, Python 3, Pillow with WOFF2 support, NumPy and SciPy. A desktop Chromium display with hardware or Mesa GL is preferable for the 3D captures. Serve the contents of `dist` on port 3000 or set `BASE` to an equivalent local origin. Each browser uses an isolated profile.

The default output location is `/tmp/films`. Use `FILM_DIR` to change it. `BELL_CAPTURE` points to the 24 fps Drowned Bell master frames from `tools/capture.cjs`. Its default location is `/tmp/fg-bell-film`.

```sh
node tools/capture.cjs /tmp/fg-bell-film http://127.0.0.1:3000 bell
node tools/films/company/game.cjs
node tools/films/company/crew.cjs
node tools/films/company/market.cjs
python3 -B tools/films/company/score_company.py
python3 -B tools/films/company/film.py artwork
python3 -B tools/films/company/verify.py footage
python3 -B tools/films/company/film.py encode
python3 -B tools/films/company/verify.py
```

The captures and title renderers reuse completed frames in the `company` working folder. Choose a fresh `FILM_DIR` for a new build when the art or camera has changed. `film.py overview` compiles a contact sheet of the native plates. The final deliverables are `gameplay-2.mp4`, `gameplay-2.jpg`, `gameplay-2.vtt` and the separate silent `oath-raw.mp4` master.

## Timing

Mara hires Ivo and Ana in sequence at the Dry Boot. The two contracts take the purse from 100 silver to 62 and then 20. Ivo wounds the sentry. A return arrow and Venom cost Ivo five HP, which Ana restores. Sela and Tovin demonstrate their arts on separate passes. The native recruit controls, combat forecasts and character portraits come from the same project. The edit stops before the strike on the exposed heart.

The score is in 6/8 with a 1.5-second bar. The oar strike, nine lantern chimes, wake and ward map to their animation times. The three seal breaks use the corresponding Drowned Bell combat events and their original sound layering.

The final encode uses two H.264 passes, BT.709 video and a 48 kHz stereo AAC track. The first pass measures motion across the edit to reserve more detail for particle effects and the fight. The film verifier decodes every frame, measures the AAC loudness and true peak, and writes a contact sheet of all 36 cuts to `company/exported-scenes.jpg`.

For hosts with a 25 MiB upload cap, run `python3 -B tools/films/company/film.py web` after the master. If the original exceeds the limit, this creates `gameplay-2-web.mp4` from the source frames and existing first-pass data. Verify that file with `python3 -B tools/films/company/verify.py web`.

On Linux, `python3 -u -B tools/films/company/finish.py` resumes an interrupted build from the existing motion analysis and source frames, then builds and verifies the web edition if needed. Optional PID arguments make it wait for an encoder already running. The check logs are `company/verified.log` and `company/web-verified.log`.
