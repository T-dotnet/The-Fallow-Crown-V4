# The Fallow Crown

Play the [V3 campaign](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/), [The Flood Ledger](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/) or [open the gallery](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/screens/). The repository keeps the original game history. The static game runs in a mobile or desktop browser with WebGL 2.

## Run locally

On this Mac, open [V4](http://127.0.0.1:8004/v4/) in your usual browser, even with Wi-Fi off. The local server starts at login and macOS restarts it if it stops. Keep the same browser profile and address for your saved games. The native Mac app has separate saves.

To install or refresh the offline copy on macOS, run the following from the project root. Stop any temporary server on port 8004 before the first install.

```sh
node tools/stage-v4.mjs --check
python3 tools/offline/install-v4.py
```

The installer copies all of `dist`, including shared assets, into `~/Library/Application Support/The Fallow Crown V4/game`. It registers `~/Library/LaunchAgents/local.fallowcrown.v4.plist` for the current account. Check it with `launchctl print gui/$(id -u)/local.fallowcrown.v4`.

To preview edits directly from the checkout while the installed copy is running, use `python3 tools/serve-v4.py --port 8005` and open [the development preview](http://127.0.0.1:8005/v4/). It has separate browser saves. Rerun the installer to update port 8004.

The [mini site](http://127.0.0.1:8004/v4/visit/) saves wishlist emails through the local V4 server. Each address is stored once, with its first signup time in UTC. The SQLite database lives outside the served game folder and survives reinstalls. To view the list privately on this Mac after the first signup, run

```sh
sqlite3 -readonly -header -column "$HOME/Library/Application Support/The Fallow Crown V4/wishlist.sqlite3" "SELECT email, joined_at FROM wishlist ORDER BY joined_at"
```

Set `FALLOW_WISHLIST_DB` to a private scratch file outside `dist` when testing submissions. A static host needs a corresponding `POST /api/wishlist` endpoint. The site collects addresses only. Sending launch emails is a separate step.

| V4 route | Destination |
| --- | --- |
| [Mini site](http://127.0.0.1:8004/v4/visit/) | Join the wishlist, watch the trailer, meet Mara’s company and see the Ice Spirit appear in Glassfen. |
| [Glassfen](http://127.0.0.1:8004/v4/glassfen/) | Standalone encounter. Play without changing your campaign. |
| [Title screen](http://127.0.0.1:8004/v4/) | Start or continue a five-act campaign. V2, V3 and V4 share campaign saves within the same browser and origin. |
| [First battle](http://127.0.0.1:8004/v4/first/?journey=1) | Play Glassfen with campaign progress. |
| [Chapters](http://127.0.0.1:8004/v4/acts/) | Choose a chapter or watch an opening. |
| [The Company](http://127.0.0.1:8004/v4/show/?hero=mara) | Inspect the models, rotate the stage and replay actions. |
| [Royal Vestry company](http://127.0.0.1:8004/v4/company/stone.html) | Open the Act III diorama directly. Use **Company** on a campaign map to manage that act’s company. |

In the diorama, click Mara or her nameplate to open **Jobs**. Click a companion to inspect them, or use **Inspect** for a close-up of any selected figure. Hover over one figure to turn it or drag it to set its angle. Scroll or pinch to zoom. Drag the background to pan. The arrow keys select figures, Q and E turn the current figure, and Esc resets the view.

The battle party stands on the top shelf. **Add to party** is available for a selected reserve on the shelves and in the close-up view. Choosing a replacement saves that change immediately. Open **Formation**, select a reserve below and click a companion above to replace them. You can also swap places or send a companion to reserve. **Save formation** applies the lineup to new battles. **Reset** discards lineup edits. Recruiting spends silver when you confirm the purchase. In Acts IV and V, **Camp supports** assigns two additional specialists.

The header contains **Formation**, **Bag**, **Gem forge** and **Skin workshop**. The workshop previews and saves colours for each miniature on this device.

The lower menu follows the selected figure. Select Mara and open **Skills** to equip a signature, trait or final skill. Choose **Skill tree** to learn skills with JP across three paths per job. Companions have fixed skills and equipment. Use **Summons** to choose a caster from the active party. **Gems** fits stones to a party place.

**Gem forge** opens in Act III. Merging takes two matching spare stones, shattering gives two shards, and creating a spare costs four shards. The forge keeps socketed gems safe.

All 42 V4 encounters use painted miniature boards. Press **Q** or **E** to rotate the board and **Home** to reset the view. The halo follows the current actor, even while you inspect another unit.

Before the first turn, the battle map shows the act, battle number, name, victory condition and any round limit. The note below the objective explains a special rule or tactic. Choose **Begin battle** or press **Enter** when you’re ready. Restarting shows the briefing again. Resuming a battle in progress takes you straight to your orders.

In Glassfen, choose **Preview F6** to see what happens if Mara ends her turn on the causeway. Use the arrows beside the forecast or the **[** and **]** keys to compare other legal squares without spending AP. **Tiles** lists terrain, occupants and threats. Check the HP forecast before committing, especially when it depends on where you end the turn. Choose **Move** to commit or **Esc** to cancel.

When you aim an attack, the preview replaces the action bar. The attacker is on the left, the target is on the right, and the centre shows the attack, damage and cost. If an attack hits someone beside the square you chose, the preview shows who takes the hit. Use **Cancel** or **Esc** to return to your actions, or **Confirm** to attack.

The combat shortcuts are **M** for Move, **X** for Strike, **C** for Arts, **V** for Bag and **G** for Guard. On wider screens, the turn order also shows enemy plans. Open **Threats** for the full forecast.

Choose **Camera → Lens** in standalone Glassfen or **Lens** on the campaign toolbar. **Gentle** is the default. It softens the edges of the board and increases the blur by up to 20% during action close-ups. **Action** adds blur only during action shots above 1.6× zoom. **Sharp** keeps the whole field in focus. **Low** lowers the camera and keeps the field sharp. Reduced motion disables blur. V4 remembers its lens choice separately from V3.

Use **Background blur** in Settings or the battle menu to switch blur off. Switch it back on to restore Gentle or Action. The camera keeps its current zoom.

During linked orders the camera shifts focus between the two groups before the next hit. When you attack from a zoomed view, it returns to your chosen framing. Heroic victories keep the defeated lord in focus through the final close-up.

On the [Act I map](http://127.0.0.1:8004/v4/map/), press **End** to centre the selected location and **+** to zoom in. Six additional paintings cover the route from Alder Ford to the bell. **Home** restores the overview. The chapter selector keeps V4’s watercolours.

Inspect [Lida](http://127.0.0.1:8004/v4/show/?hero=torch) and [Marko](http://127.0.0.1:8004/v4/show/?hero=marshal) in The Company. Their 3D faces use V4’s watercolours on the updated Glassfen sculpts. The roster keeps V4’s painted portraits.

Run `node tools/stage-v4.mjs` after editing the page templates. It refreshes the V4 entry points, the menu copy of the title page and the compatibility files for older WebKit versions. See the [V4 artwork notes](art/v4/PAINTINGS.md) for texture locations and prompts.

### Other editions

From the repository root, use a current Node runtime for the tests and a web server for the modules.

```sh
node --test
python3 -m http.server 8000 --directory dist
```

Open [the title screen](http://127.0.0.1:8000/) or choose a route.

| Route | Destination |
| --- | --- |
| `/prologue/?v=2&replay=1` | Watch A House in the Ring without starting a campaign. Close returns to the Adventure Diary. |
| `/compare/` | Drag a divider across five matching 1920 × 1248 renders of the two Glassfen builds |
| `/v2/show/` | Review all nine heroes in motion, scrub a pose and share an angle |
| `/v2/scene/?battle=ford&when=in&back=chapters` | Preview the Alder Ford opening, then return to Chapters |
| `/lantern/?v=2&screen=scene&battle=firebird&replay=1&back=chapters` | Watch the Phoenix entrance without changing the campaign |
| `/lantern/?v=2&screen=prelude&battle=rampart&replay=1&back=chapters` | Watch the Act V introduction |
| `/v3/` | All five acts in V3, with shared campaign saves, animated villages and illustrated battle controls |
| `/v3/first/?journey=1` | Resume campaign Glassfen directly in V3 |
| `/v3/acts/` | Choose an act, read the story, watch an opening or visit a village |
| `/v3/acts/#quarry` | Inspect the first optional Act IV challenge and its prizes |
| `/v3/acts/#daybreak` | Inspect the optional Act V finale and its alternate ending |
| `/v3/summons/` | Preview every summon on the battle stage without changing a campaign or spending Focus |
| `/v3/varda/?v=3&screen=town` | Visit the Candle Arcade |
| `/v3/lantern/?v=3&screen=village&battle=rampart` | Visit Ferry Steps |
| `/v3/glassfen/` | Standalone Glassfen preview with a carved shrine, reactive tides and independent progress |
| `/v2/menu/` | V2 title screen, Continue, manual saves, Map, Chapters and Adventure Diary |
| `/v2/glassfen/?journey=1` | V2 Glassfen with campaign progress and the initiative timeline |
| `/v2/map/` | V2 painted atlas, revealed roads, villages, jobs and in-progress battles |
| `/varda/?v=2` | Act III in V2, with the initiative timeline |
| `/varda/?v=1` | Act III in V1, with free party order |
| `/varda/?v=2&screen=battle&battle=lastkey` | The Last Key, Veyra’s bridge and the two patients |
| `/varda/?v=2&screen=tavern` | Varda’s Rain Barrel, including recruits and contracts |
| `/lantern/?v=2&screen=map&battle=quarry` | Act IV, The Uncounted Ward |
| `/lantern/?v=2&screen=village&battle=quarry` | Chalk Hollow |
| `/lantern/?v=2&screen=map&battle=rampart` | Act V, The Fallow Crown |
| `/lantern/?v=2&screen=village&battle=rampart` | Ferry Steps |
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

V2 and V3 share the same company, chapter progress and saves in this browser. You can change editions between turns. The standalone Glassfen demo has its own progress.

### Heroic challenges

Only V3 offers Heroic. Finish the corresponding Standard battle once. Previous Standard victories count. Select **Heroic** on the victory screen, the map or in Chapter Select. A locked badge shows the requirement. The first challenge always plays its opening. Standard and Heroic keep separate battles and separate endings. If you interrupt the Standard ending or epilogue, you can finish it before starting the alternate story.

| Act | Chapter link | Heroic opponent | What to watch |
| --- | --- | --- | --- |
| IV | [Quarry](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/acts/#quarry) | Kamen, the Cairn King | Fracture the three faults and break both gauntlets. |
| IV | [Rimeway](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/acts/#rimeway) | Iney, the Winter Hart | Open both sluices and thaw the springs beneath the antlers. |
| IV | [Stormlift](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/acts/#stormlift) | Volnya, the Storm Coil | Ground or destroy both coils and use the hoist. |
| V | [Daybreak](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v3/acts/#daybreak) | The Gilded Hunger | Bring two companions. Turn the mill wheels, break both claws, open the spillway and dodge Devour. |

The first Heroic win in each chapter awards a weapon, armour, gem and summon. You can preview all 13 summons in the gallery before earning them. Replaying a gallery scene spends no Focus and changes no save.

In V3 use **Settings → Battle lens** or the lens control in battle. **Action** keeps the field sharp for planning and softens distant scenery in close shots. **Diorama** tilts the field and keeps the foreground and far shore soft. **Sharp** keeps every distance in focus. You can still rotate, pan and zoom with any lens.

All editions have **Auto** by the camera controls. Press **Shift+A** to toggle it or **Esc** to stop after the current order. Auto spends no supplies, pauses when the page is hidden and starts off after every load.

In V4, choose **Cinematic** beside Stop auto, or press **Shift+C**, to hide the controls and film the battle. The camera keeps one steady angle and moves only when the next action would leave the frame. The background stays softly out of focus throughout, at one strength, while the figures in frame stay sharp; switch **Background blur** off to keep the whole film sharp. A finishing blow plays in slow motion, and after victory it settles on the company. Tap or move the pointer for **Show controls** and **Stop auto**. **Esc** brings the controls back while Auto keeps playing. V4 remembers the choice for the next time you start Auto. Reduced motion keeps a still, wide view.

On the V2 and V3 campaign timeline, a hero has 3 action points (AP) per round. A move costs 1 AP, most attacks cost 2 and Guard spends the balance. The next enemy acts as soon as the hero runs out of AP or passes. Inspect other portraits without skipping the current turn. A saved battle keeps its deployed gear and party when you visit the village. Finish or restart that encounter to field the new team. Battles saved before initiative keep their original turn rules until then.

**Load game → Copy V1 company** on the V2 menu copies a chosen V1 save from this browser. This replaces the V2 autosave after confirmation. V1 remains independent, and battles in progress stay in their original edition.

In V1, tap an order and a tile, then tap the same tile or Confirm. The Targets list offers another way to reach any legal square. Each companion gets a move and an action. Tap a portrait or a figure to inspect them. Drag to rotate and pinch to zoom. End turn resolves enemy attacks and advances the weather. Use the settings panel to disable camera cuts or enable reduced motion. Sound starts after a user gesture.

The game stores one autosave and four manual slots in this browser on this device. The first launch migrates saves from the standalone battles. Use a manual slot before starting a new campaign. The public URL and localhost have separate storage.

### Castle Siege

Choose **Castle Siege** on the title screen for four strongholds and five field battles. Each battle has its own save. Use **Field battles** to jump to the second row, or **Strongholds** to return to the castles.

- **Harrow Keep** is the great castle described below.
- **The Red Gate** is a brick wall over a moat, at the size of a dungeon hall. Ram the gate at G9 or H9, or climb the ladder from the raft. The Oil Keeper and a stone thrower defend it.
- **Abbey of the Nine Bells** is a monastery. Its church stays barred until you climb the belfry and ring the great bell at K1. The stroke hurts every guard and cancels the attacks they were preparing.
- **Veil Falls** climbs twenty levels beside a waterfall. On even rounds the river sweeps both crossings, and the squares are marked a round ahead.

**Harrow Keep** is a 26×25 board, more than four times the area of a dungeon hall. It is a river kremlin: brick walls outside, a white cathedral with onion domes inside, and sixteen levels of height between the bank and the great tower. It is open from the start and uses your current company. Nothing you win or lose there changes the campaign.

- **Three ways in.** Ram the shut gate at M18 or N18 four times, climb the fallen wall to the west, or take the siege tower onto the wall. Anyone already inside can lift the bar in one go.
- **Three captives.** Companions who did not come with you wait in cages at W13, D7 and X2. Stand beside a cage and spend 1 AP. They join you at once with full AP.
- **Stone throwers.** Your trebuchet stands at D23 and throws once a round. The garrison's mangonel at T5 throws on odd rounds until someone seizes it. Then it is yours.
- **Boiling oil.** It falls on the gate on even rounds while the Oil Keeper lives. The squares are marked a round ahead.
- **High ground.** Three levels above your target add 3 damage. Three levels below take 2 away.
- Guards hold their posts until you come near or wound them.
- Defeat the Voivode, then open the barred door on the great tower. You have 40 rounds.
- The siege saves after every order and resumes where you left it.

#### Field battles

- **Grandmother’s Island** (`swamp`). Light the three icon lamps in order, then clear the marsh. Stay on the boardwalk or the banks when gas rises over the water.
- **The Stag Gate** (`forest`). Drive five guardians from the hill. Each defeat lights a votive at the deer altar. Step off the marked squares before the branches fall.
- **The Buried King** (`desert`). Dodge the diagonal sand squalls, take the key from the Tithe Taker on the eastern ridge and open the church at H2.
- **The Gullet Lily** (`bloom`). Your party enters from four corners, with Tovin joining the default trio. Kill the heart at G6. Cut the leaves at D6 and J6 to stop their sweeps. Dodge three spiked roots and two clouds of toxic pollen each round. C6 and K6 offer shelter. Guard within two squares of the heart to avoid being swallowed. The lily can hold one hero at a time. A swallowed hero misses two full turns, then returns with full AP on the same square or the nearest free one. The portrait counts down the turns.
- **The Pale Galleon** (`ship`). The octopus targets one column from round 2 and two from round 4. Strikes deal 10 damage, rising to 12 in round 4 and 14 in round 7. Move out of the marked columns or take shelter. Light all four lanterns to stop the attacks, then clear the deck.

`dist/siege/` holds the strongholds, rules and saves. `dist/siege/fields/` holds the five field battles. Open `/v4/diorama/dungeon/?sieges` during development or `/game/dungeon.html?sieges` in the packaged game. Use `?diorama=bloom` to go straight to the lily. Replace the query with `?capture&siege=falls` or `?capture&diorama=swamp` to preview a map without starting a save. The stronghold names are `keep`, `gate`, `abbey` and `falls`.

### Hard Mode and Dungeon Mode

Win **The Crown Dam**, the last battle of Act V, to unlock both modes on the title screen. An earlier win in any manual slot counts too. Starting a new game doesn’t lock them again.

**Hard Mode** gives every enemy 75% more HP and makes its attacks hit 50% harder. Turn it on from the title screen, then choose any battle in Chapters. Your company, gear and rewards stay the same. A battle in progress keeps the difficulty it started with. V2 and V3 don’t offer the mode, but they can finish a Hard battle that was saved here.

**Dungeon Mode** is a run of 15 battles in a row. Every run builds new halls from a seed.

| Floors | Halls | Boss |
| --- | --- | --- |
| 1–5 | The Drowned Crypt | Othrak, the Tomb Warden |
| 6–10 | The Ember Foundry | Cindermane, the Furnace Lion |
| 11–15 | The Hollow Court | The Hollow King, a mega boss with three forms |

Between bosses you face straight battles and four kinds of puzzle: wake the sigils in the order the wall describes, light braziers that also turn over their neighbours, hold every plate at once, or take the key to a locked vault. Creatures under the river appear nowhere else in the game, except for the few that garrison Harrow Keep.

**Begin the descent** opens **Choose your company**. Mara always leads, and up to two companions you have hired can join her. The screen starts with your campaign party. With two already chosen, tapping a third swaps out the one you chose first. Your choice lasts for the whole run and doesn’t change the campaign party. Gems and relics stay with their places, so a companion uses whatever is fitted to the place they take. A single floor from Chapters asks for a team too. Everyone can join there, hired or not, and it remembers your last team.

The company keeps its wounds between floors. It recovers 20% HP after each win and everything after a boss. Choose one of three gifts on every landing. A spare lamp lets you retry a lost floor, and each boss gives you another. The run saves after every order, so you can leave and resume. It copies your company when you begin and never changes your campaign.

The **Dungeon** tab in Chapters lists all 15 floors. Open any floor on its own there at any time, in halls that stay the same. Your company arrives unhurt, with a gift for each floor above. The list ticks off floors you have won, holds the floor you left and, once Dungeon Mode is unlocked, also opens the full run.

Chapters opens every battle from a new save, including the eight side contracts. The arrows beside the chapter title lead past the dungeon to the contracts for Acts II to V.

`dist/trials/` holds the unlock record and Hard Mode’s two numbers. `dist/dungeon/` holds the generator, rules, figures, pages and chapter shelf. To look at one floor without starting a run, open `/v4/dungeon/?capture&seed=7&floor=15`, or `/v4/diorama/dungeon/?capture&seed=7&floor=15` on Version 5’s stage.

## Version 5

### Company & Jobs

On the campaign map, choose **Change job** to open Mara’s jobs directly. **Company** opens the full roster. Chapters and villages also lead to the roster. Both shortcuts stay off the title screen.

Mara starts as a Crown Warden. Earn 24 job points (JP) in that job and finish the battle to reach rank 2. Only unlocked jobs appear. Select an emblem to preview Mara in the outfit and compare stats, the job perk and its signature skill. **Full view** lets you turn and zoom the 3D figure. **Equip** saves the change for the next battle. Leaving a preview keeps the current job.

Under **Skills**, **Skill setup** shows the current job’s signature and slots for learned skills. **Learn skills** spends the selected job’s JP. A signature is free in its own job. Learning it lets Mara use it with a different job. Traits and final skills need to be equipped. The other bonuses on each path apply automatically for that job.

Choose **Company → Edit formation** to change companions. Pick a side, choose a reserve and select **Save formation**, or use **Swap sides**. You can also move an individual companion to reserve or into the party from their sheet. Companions have fixed roles. A battle already in progress keeps its original party.

Party members can use **Summons** once the company has earned a summon. **Gems** opens in Act III. The gem workshop offers actions that the current supply of spare stones and shards can pay for.


### Compare destinations

Choose **Move**, then **Tiles** or press **L**. Filter for squares where the hero loses no HP, can attack, gains a ranged dodge, or can interact with a nearby objective. The list shows the actions available to that hero with the AP left after moving. A threatened tile can still show **No loss** if the hero will dodge the attack.

Choose a destination to preview it. Browse the matching squares with the arrows or **[** and **]**. Tap the filter name between the arrows to change it or choose **All**. Choosing the same destination again in the list keeps the preview open. Choose **Move** to commit, or **×** or **Esc** to cancel. On the board itself, tapping the same tile twice still confirms.

Try **Preview F6** on Mara’s first turn in a new Glassfen campaign. **Pass** and **Guard** show her HP at round end if her allies pass. To parry the Warden, confirm the move and then choose **Guard**. If Ivo interrupts the Sentry, Mara can finish the round with more HP than the forecast showed. A move that spends the last AP shows only what happens before you regain control.

After moving, look beside **Undo**. You can preview **Guard** if it would prevent damage, or preview an attack when only one enemy is in range and the square is clear. Cancelling the preview still lets you undo the move.

When you have already moved, open **Tiles** again to see your remaining orders. In Acts IV and V, dungeons and sieges, a nearby objective comes first. At Harrow Keep, try moving to M19 and opening **Tiles** to find **Ram gate**.

In dungeon and siege battles, **Guard** finishes one hero’s turn. **End round** gives up the remaining AP of the entire party. Check the unused AP, each hero’s projected HP and any falls before confirming.

### Battle maps

Open **Settings → Battle maps** from the title screen or during combat. **Improved** adds the new terrain and scenery. **Original V5** restores the former battlefield. You can switch in the middle of a turn. The choice is saved on this device and leaves the turn, objectives, units, and campaign progress intact. Both choices use the original illustrated maps for Acts I–V. On a small screen you can [open that setting directly](http://127.0.0.1:8050/game/menu.html?settings=battle-maps).

In Glassfen, open the gold cog and select **Settings**. Look for **Battle maps** between **Background blur** and **Graphics style**. The title screen puts it below **Resolution**. The gallery uses the same scenery choice and keeps its practice saves separate.

**Battle view** controls the renderer. **Auto** uses 3D on supported phones. The map setting also works on the 2D fallback. **Graphics style** changes the paint separately.

### Enemy model study

Choose **Enemy models** (the cube on the title screen) to open the [V5 enemy study](http://127.0.0.1:8050/game/models.html). Selecting an enemy updates the link so you can return directly to [Rime Wolf](http://127.0.0.1:8050/game/models.html?model=weir), [Briar Hound](http://127.0.0.1:8050/game/models.html?model=briar) or [Thornback](http://127.0.0.1:8050/game/models.html?model=thorn). Open **Dungeon and siege** in the model list to see the Kennel Hound, Drowned Bell, Anvil Beetle, and Winter Rook. The Candle Hound is in **Hounds**. Opening the study leaves campaign saves and graphics preferences alone.

Drag to rotate, scroll or pinch to zoom, and use **Head** and **Legs** to inspect the pose. **Move** and **Attack** play the battle animations. **Polygons** shows the live mesh. The two paint buttons change just this view. With the model focused, use the arrow keys, **+**, **−**, **Space** or **0** to move the camera, play and pause, or reset it. Browsers without WebGL 2 can still browse every model, with additional angles for Hoarfrost wolf, Rime Wolf, Briar Hound and Thornback.

### Dungeon Mode and Castle Siege

Use **Chapters → Dungeon** to play a single floor, or **Castle Siege** on the title screen to pick a stronghold or field battle. Each of the fifteen floors and nine siege maps has its own loading illustration. The stairs and siege selection screen have separate illustrations too.

The Drowned Crypt has a flooded chapel, the Ember Foundry has furnace grates and molten channels, and the Hollow Court has an orrery above its throne. In the foundry, blue-black water marks traversable squares. The orange channels are outside the movement grid. In sieges, damage to the gate shows on its leaves, and cage fittings disappear when the prisoner is freed.

Choose **Settings → Graphics style** on the title screen or in battle to switch between **V5** and **V4b** paint. The choice is stored separately from your campaign. Both styles use the new enemy models and the same battlefield.

### Battle dialogue and graphics support

Choose **Opening dialogue** above **Begin battle** to read the scene. During a battle, open the gear menu and choose **Opening dialogue**. The reader only shows the current encounter’s opening. Closing it returns you to the same turn. The Choir, dungeon floors and siege maps have no opening conversation.

On the title screen, **Settings → Battle view** starts on **Auto**. It uses the 3D diorama when WebGL 2 is available and a tactical board with portrait pieces otherwise. Choose **2D** to always use the lighter board. Both views use the same saves and controls.

If 3D starts and then fails, choose **Play in 2D** on the recovery screen. For one encounter you can also [open Alder Ford in 2D](http://127.0.0.1:8050/game/act.html?battle=ford&tabletop=1) on the local server described below. Use `tabletop=0` for one automatic selection. Neither link changes the saved preference.

### Parry, dodge and counterattack

In a fresh V5 battle, use **Guard** to parry the next melee attack or dodge the next ranged attack. Either reaction stops all damage from that attack. Guard still reduces later hits. **Move exactly one tile** to ready a ranged dodge and keep your remaining AP for an attack. Guard replaces that dodge. Reactions expire when the fighter readies again.

A hero who parries or dodges this way automatically counters if the attacker is within Strike range. A counter costs no AP or Focus. Fire on the ground, floods and other hazards still apply. In Glassfen, move Mara to F6 and Guard to see her parry the Warden and strike back. Battles already in progress keep their original rules until you restart or enter a new battle.

### Package the campaign

Version 5 is the diorama campaign packed into one folder. It needs `esbuild` installed somewhere and Python with Pillow.

```sh
ESBUILD=/path/with/node_modules node tools/stage-diorama.mjs crown-diorama
python3 -m http.server 8050 --bind 127.0.0.1 --directory crown-diorama
```

Open the [V5 title screen](http://127.0.0.1:8050/) or go straight to [Castle Siege](http://127.0.0.1:8050/game/dungeon.html?sieges). If you already have the packaged game, you can serve its extracted folder with the second command. Keep the same address and browser profile between sessions to resume your saves.

To launch **The Gullet Lily** directly and keep the full **Castle Siege** list available, build the V5 campaign as above and export the nine battles into an empty folder.

```sh
node tools/stage-lily.mjs crown-diorama outputs/lily
node tools/qa/lily.mjs outputs/lily
python3 -m http.server 8051 --bind 127.0.0.1 --directory outputs/lily
```

Open the [battle](http://127.0.0.1:8051/) and choose **Play in 3D** or **Play in 2D**. Mara starts on B10. Choose **Tiles**, select B9, then choose **Move**. Switch heroes by portrait or with keys 1–4. **End round** gives the plant its turn. Both views use the same save on this address. From the gear menu, choose **Leave and save** to return to **Castle Siege**, or **Restart battle** for a fresh attempt. On the siege list, switch views or select another battle. **Title** returns to the lily's quick start.

V5 keeps all 26 dungeon and siege loading illustrations at 1672 × 941. Chapter Select uses the same full-size painting as each battle or floor. The gallery loads its previews when opened.

With Playwright and Chromium installed, run `node tools/qa/v5-art.cjs http://127.0.0.1:8050/` against the packaged folder. It checks the gallery, all five maps and their detail paintings, chapter previews, and loading screens. The check pauses independent battle renderers to inspect the loading art.

Run `node tools/qa/v5-enemy-study.cjs http://127.0.0.1:8050/` for the 3D viewer and repeat with `--stills` for the mobile fallback. The checks cover the title link, all 29 models, camera controls, model links, unchanged save data and the return to the title screen. Set `QA_DIR` to save screenshots.

To check the nine siege images, run `node tools/qa/v5-pictures.cjs http://127.0.0.1:8050/` with Playwright and Chromium installed. The check covers four screen widths and retries after a partial download, an interrupted connection or a server error.

To check all 66 playable encounters, serve the packaged game and run the commands below with Playwright and Chromium. Set `CHROMIUM` to a local Chromium executable if needed. Each battle opens in a fresh browser context. The check verifies the title, opening dialogue where available, renderer, Guard preview and cancellation. Set `QA_DIR` to save a screenshot of each battle and a JSON report.

```sh
node tools/qa/v5-battles.cjs http://127.0.0.1:8050/
QA_SIZE=390x844 node tools/qa/v5-battles.cjs http://127.0.0.1:8050/ --canvas --orders
QA_SIZE=816x757 FILTER='^ward-toll$' node tools/qa/v5-battles.cjs http://127.0.0.1:8050/ --orders
QA_SIZE=390x844 FILTER='^(glassfen|heroic-daybreak|siege-keep)$' node tools/qa/v5-battles.cjs http://127.0.0.1:8050/ --maps
FILTER='^ward-salvage$' node tools/qa/v5-battles.cjs http://127.0.0.1:8050/ --canvas --auto
```

Use `--canvas` to disable WebGL. Add `--orders` to check filtered navigation, reselect a square without committing, cancel a preview, move and undo. The test verifies that cancelling a suggested follow-up costs nothing and Undo restores the hero’s square and resources. At phone widths it uses touch controls.

Use `--maps` to switch to **Original V5** and back in the pause menu. The check verifies the button label and fit, the active hero’s resources, the URL and every stored preference and save except the map choice. The art check visits all five Acts with each choice.

The Penny Gate test exercises the three-column **Dodge** filter with native scrollbars. Hold the pointer on C6, then release. The tile should stay in place and open the move preview without spending AP.

Add `--auto` to play through the result screen using the in-game Auto button. The check requires a win on the right map with no save warning. The last example tests The Salvage Bell, including the turn when the party hoists the ship’s papers. Omit `FILTER` to play all 66 battles. With `QA_DIR` set, the report includes the outcome and a second screenshot shows the result. Set `QA_TIMEOUT` in milliseconds to adjust the 20-minute limit per Auto battle.

For a single map, set `FILTER='^act-ford$'`. On Linux, set `QA_GL=mesa` to run WebGL 2 through Mesa's software renderer. The default WebGL check uses SwiftShader.

Run `node tools/qa/v5-forecasts.mjs` without a server to check movement forecasts. It compares every reachable opening move and a last-AP scenario with actual combat orders, including Guard, enemy replies, casualties and reactions. Add `--deep` for later turns and more party configurations. Set `FILTER='^siege-keep$'` to check just Harrow Keep.

### V5 cut scenes

The packaged campaign draws moving scenes on each display refresh. On the prologue desk the city rises in stages, then folds into Mara’s map. The story films keep their battle terrain, dialogue and shot timings.

The actors follow the film clock. The volume and brightness of each recording guide the speaker’s jaw, lip shape and emphasis even with the sound off. Listeners glance at the speaker before turning their heads. The camera arcs gradually around close dialogue. Walking uses the field’s planted footsteps. The original choreography controls prop work such as touching a scar or signing the ledger.

Petar has a separate V5 sculpt with articulated fingers, a layered work apron and a steel hammer. His free hand points out the Firebird, the camera follows her bank and the striking face of the hammer meets the shield on the bell cue. His schoolroom pose keeps the original height mark.

Reduced motion holds the shot and keeps the mouths closed. Illustrated playback can show drifting leaves, snow, sparks or rain without WebGL. Use `node --expose-gc tools/qa/v3-cinema.mjs --v5 --geometry` to exercise the campaign’s 3D stages and controls. Omit `--geometry` to check illustrated playback.

Rebuild the mouth table after adding or re-recording a voice line (this needs `ffmpeg`). To render a still from every shot for review, serve `dist` and run the second command.

```sh
node tools/films/mouths.mjs
node tools/qa/v5-films.cjs http://127.0.0.1:8000 /tmp/films
```

## Opening and Adventure Diary

Fresh campaign entries include an animated film for each of the 29 story battles and eight optional contracts. Give the 3D stage time to load. After 12 seconds you can choose illustrated playback or keep waiting for the animation. Skip and genuine battle resumes take you straight to the field. The direct battlefield links above are useful for testing combat.

The last two acts also have their own prologues and a short camera move across the live board. Tap the field to end this move without spending an order. The final victory leads to **One More Line**. Choose a film in the diary or chapter selector to replay it without replacing the active battle.

All three title screens start a new game with **A House in the Ring**. The seven chapters follow Mara from her childhood in Varda to her return at Glassfen. Use the book to choose a chapter, or use the timeline to rewind. Skip takes you to **No Farther**, the opening for Glassfen. If interrupted, Continue returns to the film you were watching.

The prologue uses a narrated English track, music and effects. It can be watched silently with captions. The player uses WebGL 2 for the moving sets and shows illustrated plates if a graphics context is unavailable. A replay from the Adventure Diary returns to the selected entry. To test this locally, run `BASE=http://127.0.0.1:8000 node tools/qa/prologue-controls.cjs` and `node tools/qa/prologue-diary.cjs http://127.0.0.1:8000` with Playwright and Chromium installed.

## Jobs, gear and trade

Mara has **14 regular jobs and two secret jobs**, with three skills per job. Open **Paths** to trace rank requirements, see remaining XP and preview the next outfit. The total counts shared prerequisites once. Hour Regent opens in Act III. A secret job first offers a clue, then reveals its rank requirements after the matching boss trophy. Use **Find job** to search by name, bonus or skill, and **Can train** to see where to spend JP. Previewing an outfit leaves the current loadout in place. [Open Job paths in V2](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v2/jobs/?battle=glassfen&back=town&tab=paths). [Browse the fourteen regular outfits](https://fallow-crown-cinema.lagpostadi.chatgpt.site/dressing/). Select **Compare**, then **Skills**, to compare the two jobs’ bonuses, unlock requirements, signature and traits. Use **Try on** to see that outfit in the 3D fitting room.

Open **Gear** to compare a replacement with the equipped piece. Search by name, effect or source. In a village shop, choose Buy or Sell and review the quantity, total and remaining silver before confirming.

The public Wardrobe shows only the regular jobs. A link such as [Quay Corsair](https://fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site/v2/jobs/?battle=glassfen&back=menu#job-corsair) selects the outfit for preview. Only **Equip job** changes the loadout. Later acts can credit missing training or gear when you return from an earlier chapter. An encounter already in progress keeps the outfit and formation it started with.

Run `node tools/qa/job-campaign.mjs` to take a fresh company through all five acts in both editions. The script changes jobs between encounters, trains skills with earned JP and checks that all 16 jobs can enter battle without a repeat win.

Generate the V3 campaign pages from their common source with `node tools/stage-journey.mjs`. Verify them with `node tools/stage-journey.mjs --check`. The standalone demo is built with `tools/stage-v3.cjs` and uses its own entry page.

Run `node tools/qa/v3-cinema.mjs --geometry` to check film controls and stages, `node tools/qa/diorama.mjs` to check camera framing and `node tools/qa/v3-navigation.cjs` with LinkeDOM installed to check title and chapter navigation.

Run `node tools/qa/v3-weather.mjs --heroic` to exercise the campaign, optional battles and Glassfen demo under the normal weather cycle and five forced skies. Repeat with `--starter` for starting gear. The final pass checks older Standard journal rules. These tests run entirely in memory.

### Native field captures

The optional `tools/qa/native-stage.cjs` probe draws the actual 3D scene without browser controls or any saved party. It uses Node 24, `node-gles-webgl2@0.5.2`, `@napi-rs/canvas` and `sharp`. Install these in a separate tools directory and point `NODE_PATH` at that directory’s `node_modules`. A working native OpenGL ES 3 driver is required. Each command prints a JSON report. Use a separate process per board.

```sh
node tools/qa/native-stage.cjs --battle=glassfen --size=1920x1080 --frames=4 --detail --image=fen.webp
node tools/qa/native-stage.cjs --battle=feast --phone --size=390x844 --dpr=2 --detail
node tools/qa/native-stage.cjs --battle=daybreak --heroic --film=in --shot=6 --progress=.72 --size=1536x960 --image=wolf.webp
```

Use `--edition=2` for a matched Standard comparison. Use `--action=3` for the third event in an Auto battle. High is the desktop default for this diagnostic. The phone preset uses Auto. Inspect the reported pixel size, driver, textures, triangles and draw calls. Frame times include forced GPU completion. Compare repeated runs on the same driver and resolution. A software renderer does not predict phone or laptop frame rates.

To check compatibility, pass a trusted previous checkout with all five acts and Heroic to `node tools/qa/v3-carryover.mjs /absolute/path/to/previous`. It runs that code and the current game in Node. It creates the old saves in memory, then replays their orders, manual slots, rewards and story checkpoints through both versions. It has no connection to browser storage.

To compare the same shots across two revisions, keep the same driver, quality and frame count. Use a fresh output directory for each run. Omit the case names for a full sweep including 4K, 5K, mobile and V2. Add `--images` to keep WebP frames alongside the JSON.

```sh
node tools/qa/render-survey.mjs --list
node tools/qa/render-survey.mjs --from=/absolute/path/to/previous --out=/tmp/old-field phone desktop
node tools/qa/render-survey.mjs --compare=/tmp/old-field --out=/tmp/new-field phone desktop
```

In the native probe, `--detail` records each render pass. `--steady` lets an idle board reuse shadows and water reflections after the first frame. `--insets=88,200,112,82` sets the top, bottom, left and right margins in CSS pixels. Captures contain the rendered field. Check the surrounding HTML controls separately.

Run `node tools/qa/campaign-media.mjs` to check the opening and ending timelines and their local media. Run `node tools/qa/varda-openings.mjs` and `node tools/qa/lantern-openings.mjs` to exercise the 3D stages, cast and camera paths for Acts III–V. The optional `tools/qa/compare.cjs` script renders matched Glassfen frames using a native OpenGL ES context. Its header lists the capture dependencies.

To check the fitting room, run the following from the repository root while the local server is running. The browser scripts use Playwright in a new Chromium profile. Set `BROWSER` if Chromium is installed outside `/usr/bin/chromium`.

```sh
BASE=http://127.0.0.1:8000 node tools/qa/job-paths.cjs
BASE=http://127.0.0.1:8000 node tools/qa/job-path-profiles.cjs
BASE=http://127.0.0.1:8000 node tools/qa/wardrobe-preview.cjs
```

## Act III · A Queen for an Hour

Choose Act III from either chapter selector. The first visit takes a copy of the company from the earlier acts in that edition. Each edition keeps a separate Varda autosave and four Varda slots on this browser. To bring a newer company over, use **Load → Start from Acts I & II** in Varda. This replaces only the Act III autosave.

Travel through seven districts or take one of three contracts at the Rain Barrel. **Show all** lets you try any district. Clearing a later chapter leaves the intervening roads hidden. The last battle asks you to turn both winches and escort two patients to the chapel.

Once per battle, choose **Arts → Turn the Hour** and select a fighter who left an empty, intact square. Confirm to send them back and cancel a pending enemy attack. Health and spent actions stay as they were. Auto leaves this choice to you.

Serve `dist` locally, install Playwright in the test environment and set `CHROME_BIN` to the Chromium executable. Run `node tools/qa/varda.cjs http://127.0.0.1:8000` for the input and save journey with a lightweight renderer, and `node tools/qa/varda-fog.cjs http://127.0.0.1:8000` for the painted reveal.

## Act IV · The Uncounted Ward

Travel through Sunstone Quarry, the Rimeway and Stormlift to face the Phoenix at Lantern Gate. Visit Chalk Hollow to recruit specialists, trade at Masons’ Market, set elemental gems or take on The Broken Kiln.

## Act V · The Fallow Crown

Pursue Dask across Granary Bridge, the Seed Vault and the Crown Dam. Each victory grants an item and a summon. At Ferry Steps the Harbour Watch offers The Last Ferry, a separate rescue on the river. Change `v=2` to `v=1` on either late-act route to play the other edition.

## Source

The game is served directly from `dist`. The current renderer, campaign, rules, interface, vendor libraries and licensed fonts are in `dist/shrine`. Start with `ledger.mjs` for the campaign, `main.mjs` for input and event playback, and `theatre.mjs` for the 3D stage. The complete five-act narrative in `STORY.md` includes spoilers. The browser chronicle summarizes the later acts.

The capture script in `tools/capture.cjs` uses Playwright and Chromium with the same deterministic event timelines as play. Music and effects are included for playback. See `tools/score/README.md` for generating them again.

For a distribution build, run `NODE_PATH=/path/to/node_modules node tools/stage-battle.cjs dist /path/to/distribution/dist` after exporting the normal site. The destination must be separate from the source. It supplies a shared, versioned battle module and the six matching HTML pages. Rebuild these together after changing the battle engine. Keep the original module directories in the distribution as a fallback. The standalone Glassfen page retains its own independent build.
