# The Descent

The Dungeon Mode trailer for *The Fallow Crown* runs for 80 seconds at 24 fps.
Every battle shot is the game itself: `/v4/dungeon/` draws each frame through
its own renderer, and the moves come from Auto playing out a hall under the
mode's rules. The shots come from separate halls. Each starts with a rested
company and a fixed list of gifts for its floor. The cameras are chosen for the
film and the interface is hidden. The gift page is a photograph of the real
page after floor 9.
The score and mix are synthesized, with the game's own strike, spell and
machinery sounds on their contact frames. There is no spoken performance.

| Time | Bars | Picture |
| ---- | ---- | ------- |
| 0:00 | 0–6 | The stairs open. The Drowned Crypt, floors 1–5 |
| 0:15 | 6–8 | Twelve halls in five seconds: the plan changes on every cut |
| 0:20 | 8–11 | Othrak, the Tomb Warden, on floor 5 |
| 0:27 | 11–15 | The Ember Foundry, floors 6–10, and the four machines |
| 0:37 | 15–17 | Three gifts, one choice |
| 0:42 | 17–20 | Cindermane, the Furnace Lion, on floor 10 |
| 0:50 | 20–22 | The Hollow Court, floors 11–15 |
| 0:55 | 22–29 | The last floor. The Hollow King in three forms |
| 1:12 | 29–32 | Title |

The cut sits on a 96 BPM grid: 15 frames a beat and 60 a bar. `cut.json` holds
the shots and `words.json` the cards. A thin track of fifteen steps on the
right edge follows the company down.

## Build the film

You need Node with Playwright and Chromium, FFmpeg with libx264, and Python 3
with NumPy, SciPy and OpenCV. The checkout must contain Dungeon Mode. Run the
commands from the repository root, with `dist` served at port 3310.

```sh
python3 -m http.server 3310 --bind 127.0.0.1 --directory dist &
export DESCENT=/tmp/films/descent
node tools/films/descent/run.mjs
node tools/films/descent/cards.cjs
node tools/films/descent/capture.cjs --proof
node tools/films/descent/capture.cjs
python3 tools/films/descent/score.py
python3 tools/films/descent/compose.py --proof
python3 tools/films/descent/compose.py
python3 tools/films/descent/verify.py
```

`capture.cjs` films 1,530 frames and takes most of the time: about half an
hour on four cores without a graphics card. It resumes from the first missing
frame. Name shots to film only those. Delete a shot's folder in
`$DESCENT/frames` after changing its camera.

The released cut films the halls at 1280×720 and enlarges them under cards
drawn at 1920×1080. `HEIGHT=1080` films the halls at full size and takes about
twice as long.

`compose.py` writes a large working master, then `descent-1080.mp4` and the
720p `descent.mp4` from it. `--release` repeats only those two. They are
published as `art/films/dungeon-trailer.mp4` and
`dist/screens/dungeon-trailer.mp4`, with a poster and an English caption track
beside the web copy. The poster is the frame at 70.2 seconds. `verify.py` checks
both encodes.
