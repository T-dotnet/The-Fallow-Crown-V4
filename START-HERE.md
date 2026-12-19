# The Fallow Crown

Play [The Flood Ledger](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/) or [open the gallery](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/screens/). The repository keeps the original game history. The static game runs in a mobile or desktop browser with WebGL 2.

## Run locally

From the repository root, use a current Node runtime for the tests and a web server for the modules.

```sh
node --test
python3 -m http.server 8000 --directory dist
```

Open [the title screen](http://127.0.0.1:8000/) or choose a route.

| Route | Destination |
| --- | --- |
| `/v2/menu/` | V2 title screen, Continue, manual saves, Map, Chapters and Adventure Diary |
| `/v2/glassfen/?journey=1` | V2 Glassfen with campaign progress and the initiative timeline |
| `/v2/map/` | V2 painted atlas, revealed roads, villages, jobs and in-progress battles |
| `/varda/?v=2` | Act III in V2, with the initiative timeline |
| `/varda/?v=1` | Act III in V1, with free party order |
| `/varda/?v=2&screen=battle&battle=lastkey` | The Last Key, Veyra’s bridge and the two patients |
| `/varda/?v=2&screen=tavern` | Varda’s Rain Barrel, including recruits and contracts |
| `/v2/acts/` | V2 chapter selection and tavern contracts |
| `/v2/jobs/` | V2 jobs, skills, equipment and supplies |
| `/v2/town/` | V2 Reedmarket, tavern and market |
| `/v2/town/?battle=scales` | V2 Loafbridge and the northern contracts |
| `/crown.html?screen=chapters` | V1 chapter selection, direct play, previews and replays |
| `/crown.html?screen=map` | Act I with gilded clouds and a zoomable painted map |
| `/crown.html?screen=town` | Reedmarket |
| `/crown.html?screen=tavern` | Hire companions at the Dry Boot |
| `/crown.html?screen=market` | Trade supplies at Ferry Exchange |
| `/glassfen-3d.html` | Glassfen |
| `/glassfen-3d.html?panel=jobs` | Jobs, skills and equipment |
| `/glassfen-3d.html?battle=ford` | Alder Ford · Recover the orders by defeating the patrol. |
| `/glassfen-3d.html?battle=ferry` | Three Lanterns · Light the last lantern before turn nine. |
| `/glassfen-3d.html?battle=archive` | The Salt Archive · Take the ledger and return to the entrance. |
| `/glassfen-3d.html?battle=kiln` | The Kiln Steps · Break two fire seals while avoiding the vents. |
| `/glassfen-3d.html?battle=gate` | Lantern Gate · Hold the high wheel for two turns in a row. |
| `/glassfen-3d.html?battle=bell` | The Drowned Bell, including practice before reaching the basilica |
| `/screens/` | Gameplay videos and stills |
| `/glassfen-classic.html?look=storybook&enemy=warden&compare=1&focus=mire` | Earlier Fen Warden study |
| `/alder-ford.html` | Earlier riverbank study |

Both editions have **Auto** by the camera controls. Press **Shift+A** to toggle it or **Esc** to stop after the current order. Auto spends no supplies, pauses when the page is hidden and starts off after every load.

On the V2 campaign timeline, a hero has 3 action points (AP) per round. A move costs 1 AP, most attacks cost 2 and Guard spends the balance. The next enemy acts as soon as the hero runs out of AP or passes. Inspect other portraits without skipping the current turn. A saved battle keeps its deployed gear and party when you visit the village. Finish or restart that encounter to field the new team. Battles saved before initiative keep their original turn rules until then.

**Load game → Copy V1 company** on the V2 menu copies a chosen V1 save from this browser. This replaces the V2 autosave after confirmation. V1 remains independent, and battles in progress stay in their original edition.

In V1, tap an order and a tile, then tap the same tile or Confirm. The Targets list offers another way to reach any legal square. Each companion gets a move and an action. Tap a portrait or a figure to inspect them. Drag to rotate and pinch to zoom. End turn resolves enemy attacks and advances the weather. Use the settings panel to disable camera cuts or enable reduced motion. Sound starts after a user gesture.

The game stores one autosave and four manual slots in this browser on this device. The first launch migrates saves from the standalone battles. Use a manual slot before starting a new campaign. The public URL and localhost have separate storage.

## Act III · A Queen for an Hour

Choose Act III from either chapter selector. The first visit takes a copy of the company from the earlier acts in that edition. Each edition keeps a separate Varda autosave and four Varda slots on this browser. To bring a newer company over, use **Load → Start from Acts I & II** in Varda. This replaces only the Act III autosave.

Travel through seven districts or take one of three contracts at the Rain Barrel. **Show all** lets you try any district. Clearing a later chapter leaves the intervening roads hidden. The last battle asks you to turn both winches and escort two patients to the chapel.

Once per battle, choose **Arts → Turn the Hour** and select a fighter who left an empty, intact square. Confirm to send them back and cancel a pending enemy attack. Health and spent actions stay as they were. Auto leaves this choice to you.

Serve `dist` locally, install Playwright in the test environment and set `CHROME_BIN` to the Chromium executable. Run `node tools/qa/varda.cjs http://127.0.0.1:8000` for the input and save journey with a lightweight renderer, and `node tools/qa/varda-fog.cjs http://127.0.0.1:8000` for the painted reveal.

## Source

The game is served directly from `dist`. The current renderer, campaign, rules, interface, vendor libraries and licensed fonts are in `dist/shrine`. Start with `ledger.mjs` for the campaign, `main.mjs` for input and event playback, and `theatre.mjs` for the 3D stage. The complete five-act narrative in `STORY.md` includes spoilers. The browser chronicle summarizes the later acts.

The capture script in `tools/capture.cjs` uses Playwright and Chromium with the same deterministic event timelines as play. Music and effects are included for playback. See `tools/score/README.md` for generating them again.
