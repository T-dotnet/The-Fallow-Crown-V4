# The Fallow Crown

An original, painterly tactical RPG about Mara Venn and a drowned kingdom.

## Version 5

[Run the V5 campaign](START-HERE.md#package-the-campaign) · [Dungeon Mode and graphics settings](START-HERE.md#version-5) · [Siege objectives and hazards](START-HERE.md#castle-siege)

Choose **Move → Tiles** to [compare destinations](START-HERE.md#compare-destinations) before spending an action point. Try **Preview F6** in Glassfen to compare passing with guarding. For a lighter view, choose **Settings → Battle view → 2D** on the title screen.

Choose **Castle Siege** on the title screen to play any of nine battles. Each has its own save. Use **Field battles** to jump to the swamp, forest, desert, sunken orchard and ghost ship. Select a picture below to see the full battlefield.

### Strongholds

| Harrow Keep | The Red Gate | Abbey of the Nine Bells | Veil Falls |
| :---: | :---: | :---: | :---: |
| [![Harrow Keep](dist/siege/art/keep.webp)](dist/siege/art/keep.webp) | [![The Red Gate](dist/siege/art/gate.webp)](dist/siege/art/gate.webp) | [![Abbey of the Nine Bells](dist/siege/art/abbey.webp)](dist/siege/art/abbey.webp) | [![Veil Falls](dist/siege/art/falls.webp)](dist/siege/art/falls.webp) |

### Field battles

| Grandmother’s Island | The Stag Gate | The Buried King | The Gullet Lily | The Pale Galleon |
| :---: | :---: | :---: | :---: | :---: |
| [![Grandmother’s Island](dist/siege/art/swamp.webp)](dist/siege/art/swamp.webp) | [![The Stag Gate](dist/siege/art/forest.webp)](dist/siege/art/forest.webp) | [![The Buried King](dist/siege/art/desert.webp)](dist/siege/art/desert.webp) | [![The Gullet Lily](dist/siege/art/bloom.webp)](dist/siege/art/bloom.webp) | [![The Pale Galleon](dist/siege/art/ship.webp)](dist/siege/art/ship.webp) |

[The Gullet Lily](dist/siege/arrivals/bloom.webp) waits in the Sunken Orchard. Guard against its bite, dodge erupting roots and cut off its leaves. A swallowed hero misses two turns, then returns with full AP.

### Dungeon Mode

Open **Chapters → Dungeon** to try any of the 15 floors. Win the last battle of Act V to unlock [Hard Mode and the full dungeon run](START-HERE.md#hard-mode-and-dungeon-mode). In **Settings → Graphics style**, switch between V5 and V4b paint while keeping the new models and your progress.

## Earlier editions

**V4 on this Mac** · [Visit the mini site](http://127.0.0.1:8004/v4/visit/) · [Enter the campaign](http://127.0.0.1:8004/v4/) · [Play the Glassfen diorama](http://127.0.0.1:8004/v4/glassfen/) · [Examine the figures](http://127.0.0.1:8004/v4/show/?hero=mara)

[Browse all 42 V4 battle boards](http://127.0.0.1:8004/v4/gallery/#Battlefields). Each act has its own tabletop and rim colour, from teal through glacial blue, crimson and violet to gold. The small islands beyond the rim are scenery. Select a board in the gallery to inspect it without changing your save.

The default Gentle lens softens figures and scenery according to their depth. It stays on as the camera follows an attack and returns to the board. Standalone Glassfen keeps its progress separate from the campaign. The [offline installation](START-HERE.md#run-locally) starts automatically at login.

**[Play the V3 campaign](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/)** · [Chapter Select](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/acts/) · [Summon gallery](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/summons/) · [Current routes and development guide](START-HERE.md)

Travel through five acts, train companions and use the weather to turn a fight. Try Frost on a wet enemy or send lightning along a flooded channel. In V3, winning the first three battles of Act IV and the final battle of Act V on Standard unlocks a separate **Heroic** challenge for each victory. Each has a new opponent, voiced scenes and a summon to earn. Return to that chapter to choose your challenge. The Standard ending stays available.

## Original edition

[Play on mobile or desktop](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/) · [Open the campaign map](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/crown?screen=map) · [Watch gameplay](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/screens/)

## Play an encounter

You can play through the campaign in order or test a battle directly. Opening a battle changes the Continue destination. Make a manual save first to keep your place.

| Act I | Goal |
| --- | --- |
| [Glassfen](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/glassfen-3d) | Cross the flooded shrine and light the beacon. |
| [Alder Ford](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/glassfen-3d?battle=ford) | Recover the orders by defeating the patrol. |
| [Three Lanterns](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/glassfen-3d?battle=ferry) | Light the last lantern before turn nine. |
| [The Salt Archive](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/glassfen-3d?battle=archive) | Take the ledger and return to the entrance. |
| [The Kiln Steps](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/glassfen-3d?battle=kiln) | Break two fire seals while avoiding the vents. |
| [Lantern Gate](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/glassfen-3d?battle=gate) | Hold the high wheel for two turns in a row. |
| [The Drowned Bell](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/glassfen-3d?battle=bell) | Break the three moving seals and destroy the heart. |

[Story teaser](dist/screens/story-teaser.mp4) · [Gameplay teaser](dist/screens/gameplay-teaser.mp4) · [Map reveal](dist/screens/map-motion.mp4)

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

The full campaign check in [tools/qa/roads.cjs](tools/qa/roads.cjs) uses Playwright and Chromium. Run `node tools/qa/roads.cjs http://127.0.0.1:8000 both` while the local server is running.
