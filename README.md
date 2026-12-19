# The Fallow Crown

An original, painterly tactical RPG about Mara Venn and a drowned kingdom.

[Play on mobile or desktop](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/) · [Open the campaign map](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/crown?screen=map) · [Watch gameplay](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/screens/)

## Run the game

Use any local HTTP server to serve the static `dist` directory. No build step is needed.

```sh
python3 -m http.server 8000 --directory dist
```

Open [the title screen](http://127.0.0.1:8000/) in a browser with WebGL 2. Visit Reedmarket to recruit up to two companions and buy supplies. Open the Jobs screen to learn skills or change equipment. Tap an order, choose a tile, then tap it again or press Confirm. Drag to rotate and pinch to zoom. You can also use the target list.

Progress stays in the browser on the current device. Four manual save slots are separate from the autosave. Audio starts after a user gesture. Both camera cuts and motion can be reduced from Settings.

The campaign and its combat renderer live in `dist/shrine`. The library and font licenses are in `dist/shrine/vendor`.

## Development

See [START-HERE.md](START-HERE.md) for routes and controls, [STORY.md](STORY.md) for the five acts including spoilers, and [the sound notes](tools/score/README.md) for the original score. Run the tests from the project root with `node --test`.
