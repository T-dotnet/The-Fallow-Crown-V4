# The Fallow Crown · V5 playtest

The review branch is [codex/v5-improvements-review](https://github.com/T-dotnet/The-Fallow-Crown-V4/tree/codex/v5-improvements-review). Its campaign reference is [V5 at 46ec3e6](https://github.com/T-dotnet/The-Fallow-Crown-V4/commit/46ec3e63df4dd81dbb537fcc7e33ff33bde0c892). Keep this branch separate until the combined playtest is approved.

## What to look for

**The five Act maps stay painted.** Open the Act I map, select Overview, then Center. Try a different Act and check the covered roads and district close-ups. Both battlefield choices use the same five V5 paintings. The miniature map in the opening film belongs to the story.

**Change job is on every Act map.** Choose it to open Mara’s job sheet in one step. The party portraits or **Company** label in the header open the roster. Choose **Edit formation** to change the party. Use the back arrow to return to the same map location. Check both orientations on a phone.

**See all five villages.** From the main menu, choose Map gallery, then [Villages](http://127.0.0.1:8050/index.html#villages). Pick a model. Use the village name at the top to jump to another Act, or try the previous and next arrows. Gallery visits use a sample party and a separate save. The links below open the campaign.

**Each village has a moving landmark.** Look for the bell in [Reedmarket](http://127.0.0.1:8050/game/village.html?battle=glassfen&back=map), the mill wheel in Loafbridge, the floating lights in Candle Arcade, the waterfall in Chalk Hollow and the beacon at Ferry Steps. The villages keep their painted backgrounds and their own time of day.

**Explore the model.** Drag to turn it, or use Q and E. Pinch or use + and − to zoom. Drag to pan when close. On a tall phone, zoom out once to fit the whole model. Home restores the opening view. The eye button or H toggles the signs. On short landscape screens the signs start hidden. Select a building directly or use the row below it. The row also works when WebGL is unavailable.

**Villages share a row of destinations.** In [Loafbridge](http://127.0.0.1:8050/game/village.html?region=2&back=map), tap a sign or choose Tavern below the village. Select a companion, open Company and return to check the selection. Switch to Market, then Contracts. Village takes you back to the square in one step. Dragging from a sign should move the village without entering a shop.

In [Candle Arcade](http://127.0.0.1:8050/game/varda.html?v=3&screen=town&battle=feast), try the Workshop and check all eight tavern portraits. In [Chalk Hollow](http://127.0.0.1:8050/game/lantern.html?v=3&screen=village&battle=quarry) and [Ferry Steps](http://127.0.0.1:8050/game/lantern.html?v=3&screen=village&battle=mooring), pan until the market is out of sight and open it from the bottom row. Try Request, then use Back to close the panel. The separate battle button keeps the current chapter.

**Battle maps changes the scenery during combat.** From the title, open Settings and look below Resolution. In Glassfen use the gold cog, choose Settings and look between Background blur and Graphics style. The [direct settings link](http://127.0.0.1:8050/game/menu.html?settings=battle-maps) also opens the control. Select Original V5, then switch back to Improved. Compare the skiff, water and landing at Glassfen. Check that the active unit, turn, party and objective stay in place. The gallery shares this setting while keeping practice saves separate.

**Battle view** defaults to Auto and selects 3D on supported phones. **Graphics style** changes the paint. Both are independent of Battle maps. Check visibility of the gold halo, safe paths and occupied squares in both styles. See the [painting notes](../art/v4/PAINTINGS.md#battlefield-watercolours) and [Glassfen art direction](../DIORAMA.md) for the visual references.

| Review | Try this in the packaged game |
| --- | --- |
| Enemies | Use the title-screen cube. Choose [Thornback](http://127.0.0.1:8050/game/models.html?model=thorn), turn to the front and check the eyes, crown and muzzle. Try Head, Legs, Move and Attack. Compare the Briar Hound and Ferry Hound in profile. |
| Dungeon and siege | Check the [Candle Hound](http://127.0.0.1:8050/game/models.html?model=candle) on the crypt stairs and the [Kennel Hound](http://127.0.0.1:8050/game/models.html?model=kennel) at the keep. Watch contact with the ground, shoulders, armour and paw placement. Inspect the Drowned Bell and Anvil Beetle in motion. |
| First turn | Start [Glassfen](http://127.0.0.1:8050/game/first.html?journey=1). Preview F6, cancel and preview Guard. Cancel again and move to F6. Mara should have two action points. Reload and inspect the Warden from the turn order. |
| Later turns | Move in a late battle, then open Tiles. Check remaining orders and Undo. In Harrow Keep, test Ram gate from M19. |
| Film staging | Replay the prologue, Glassfen, Alder Ford, The Feast of Rain, The Salvage Bell, Sunstone Quarry and Lantern Gate. Check the first speaker, subtitle timing, Petar’s gesture and the Firebird’s flight. |

## Company and progression review

| Starting point | What to check |
| --- | --- |
| New company | The title has no Company or job buttons. Open **Change job** on the map. Only Crown Warden should appear. Its sheet shows the JP remaining to rank 2. |
| First promotion | At 24 JP, compare the unlocked outfits and stats. Use **Full view** on a WebGL device. Back out and check the current job. Equip a different job and reload. |
| Companions | Open **Company → Edit formation**. Swap sides and cancel. Choose a replacement and save, then check the roster on reload. |
| Skills | Check that Mara’s job signature is included. Select a learned trait and check which skill it replaces. Learn a bonus and verify the JP cost. Equip a final skill and reload. |
| First boss seal | Earn a summon and check the **Summons** tab on a party member. Check that the diary now offers the Summon Gallery. |
| Act III and later | Check **Gems** on party members. The gem workshop only appears with a spare stone or enough shards to make one. |
| Return path | Open Company from Chapters, a village or an Act map. Check that the back arrow returns to where you started. |

The [job preview](http://127.0.0.1:8050/game/company.html?study=1&tab=jobs#mara) uses the separate diorama save. The [formation editor](http://127.0.0.1:8050/game/company.html?study=1&edit=1) and [skill setup](http://127.0.0.1:8050/game/company.html?study=1&tab=skills#mara) use that same save.

## Integration notes

Work from five parallel studies was adapted and combined on this branch. The hashes identify the integration commits in this repository.

| Study | Relevant commits |
| --- | --- |
| Battlegrounds | `19fd976` added the scenery and map choice. `746b1ee` separated the map icon from Graphics style. `d88777f` carried the choice into the practice gallery. |
| Enemy models | `f688314`, `7c8fd53`, `ec4de79` and `0efd400` changed the beasts and mechanical enemies. `ce8d6cd` integrated the 29-model viewer, combat poses and stair contact. |
| Gameplay and controls | `d632d4e` added order previews, safe routes and remaining actions. |
| Character animation | `948052e` and `2017d9f` adjusted support feet, stride, shoulders and attacks. |
| Film animation | `123a218`, `7a2ab29` and `cf4be84` staged the prologue, opening shots and character performances. |

The experimental relief atlas was removed in `6b7fd3b`. The original Act renderer, atlas plates and five paintings match the V5 reference. To verify this, run the following from the repository root.

```sh
git diff --exit-code 46ec3e6 HEAD -- dist/shrine/painted-atlas.mjs dist/shrine/atlas-plates.mjs \
  dist/shrine/art/atlas.webp dist/shrine/art/winter-atlas.webp dist/varda/varda.webp \
  dist/lantern/art/ward.webp dist/lantern/art/dam.webp
```

## Reproduce the checks

Run `node --test` from the repository root. [Package and serve V5](../START-HERE.md#package-the-campaign) before running the browser checks. The commands assume Chromium and Playwright are available. Set `CHROMIUM` to the executable path when necessary. On Linux, set `QA_GL=mesa` to select the Mesa software renderer.

```sh
URL=http://127.0.0.1:8050/
node tools/qa/v5-company.cjs "$URL"
node tools/qa/v5-company-model.cjs "$URL"
node tools/qa/v5-art.cjs "$URL"
QA_SIZE=390x844 node tools/qa/v5-villages.cjs "$URL"
QA_SIZE=568x320 node tools/qa/v5-villages.cjs "$URL"
node tools/qa/v5-village-models.cjs "$URL"
QA_SIZE=390x844 node tools/qa/v5-village-models.cjs "$URL"
QA_SIZE=568x320 node tools/qa/v5-village-models.cjs "$URL"
node tools/qa/v5-enemy-study.cjs "$URL" --phone
node tools/qa/v5-enemy-study.cjs "$URL" --stills
QA_SIZE=390x844 node tools/qa/v5-battles.cjs "$URL" --orders
QA_SIZE=816x757 FILTER='^(glassfen|heroic-daybreak|siege-keep)$' node tools/qa/v5-battles.cjs "$URL" --maps
QA_SIZE=320x568 node tools/qa/v5-battles.cjs "$URL" --maps --canvas
FILTER='^(glassfen|ward-salvage|floor-4|siege-keep)$' node tools/qa/v5-battles.cjs "$URL" --canvas --auto
```

To compare scenery, capture both versions of each board with the same camera, time and battle state. Use an empty output directory. Set `FILTER='^glassfen$'` for a single board. On slow software renderers, `QA_TIMEOUT` controls the initial page timeout in milliseconds.

```sh
QA_TIMEOUT=420000 node tools/qa/v5-map-cards.cjs "$URL" /tmp/v5-map-comparison --compare
```

Improved frames are in the output directory and Original V5 frames are under `original/`. The capture checks for a working WebGL 2 context, finite transforms, two distinct frames and unchanged combat state.

Chromium touch emulation checks layout and renderer selection. Count a 3D pass only when the canvas has a live WebGL 2 context. Check frame rate, memory pressure and Safari on physical hardware separately.
