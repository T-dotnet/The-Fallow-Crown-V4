// These leaves open on arrival. Keep the outcome of each fight on its own
// scene page. The field notes stay independent of the combat and art modules.
export const places={
 glassfen:{
  biome:'Reed fen',
  lore:'At low water we used to pick the loose gold out of the mud below Mother’s mosaic. I bought my first plum with a piece of her sleeve.',
  tactic:'The causeway floods on turn 4. Freeze a path with Frost and keep an action to light the beacon at K6.'
 },
 reedmarket:{
  biome:'Floating harbour',
  lore:'The baker sold his old ferry to a fishwife. I found the oven door still in the bow. She opens it to take in the morning catch.',
  tactic:'Trade supplies at the Ferry Exchange. At The Dry Boot, hire companions and choose up to two for your next battle.'
 },
 ford:{
  biome:'Alder shallows',
  lore:'Alder roots grip the old toll stones. One has lifted a stone clean out of the bank. You can read the price of crossing with a goose.',
  tactic:'Defeat all three patrol members. Your first visit to the rune at D7 restores up to 6 HP and one Lightning charge.'
 },
 ferry:{
  biome:'Flooded landing',
  lore:'The masons left a gap in the river wall for the eels. Tonight we mean to put a boat through it. I wish I knew who cut those stones.',
  tactic:'Use the opening fog to cross the jetty. Reach B2 and light the third lantern by the end of turn 8.'
 },
 archive:{
  biome:'Tide vaults',
  lore:'The clerks hang a black thread under each shelf. When the salt reaches the knot, a boy comes round with a ladder to move the books up one shelf.',
  tactic:'Take the ledger at F2. Returning to F8 with it ends the fight immediately, even if you’ve spent your action.'
 },
 kiln:{
  biome:'Furnace terraces',
  lore:'Outside the works a woman sells blue saucers by the basket. I held one to my ear. She told me the apprentices learn to keep quiet very early.',
  tactic:'Break the seals at C2 and I2. Each shuts down the vents on its side. Frost quenches a burning vent.'
 },
 gate:{
  biome:'Sluice terraces',
  lore:'The wheelwrights set little brass fish in the steps, one at each flood mark. I can feel the tail of the highest one through my boot.',
  tactic:'End two consecutive turns on F3. Stepping off resets the wheel. Dodge lets you evade an attack in place there.'
 },
 bell:{
  biome:'Flooded nave',
  lore:'There are minnows in the nave. A whole shoal turns in the light from the rose window, red for an instant, then blue, then red again.',
  tactic:'Visit the font at F7 once for up to 8 HP and one Lightning charge. The nave pool conducts Lightning to both arms.'
 },
 loafbridge:{
  biome:'Winter river town',
  lore:'The bakers cut a different mark in every household’s loaves. Mine has a little ladder. That’s how they know to bring it to the room above the inn.',
  tactic:'Trade at the Flour Exchange. Visit The Crooked Loaf for tavern contracts and to hire Borin Flint or Zora Pike.'
 },
 scales:{
  biome:'Snowbound grain yards',
  lore:'I brushed snow off the public weights. Someone had pushed a thumb of dough into the hollow under each one. The smallest was still warm.',
  tactic:'Guard E7 and K7. Keep at least one sack through five rounds or defeat the entire patrol sooner.'
 },
 furrow:{
  biome:'Irrigated floodplain',
  lore:'The plough turned up a little clay whistle in the shape of a fish. I washed it in the ditch. It still makes a very good curlew.',
  tactic:'Turn either wheel at C5 or N5 to stop the spreading fires. Climb the stairs and inspect the crop at H2.'
 },
 orchard:{
  biome:'Persimmon marsh',
  lore:'A persimmon fell into the black pool beside me. The skin split, and for a moment every little mouth under the water came up to feed.',
  tactic:'Defeat the Seal Keeper, then take the palace seal at L2. You can leave the archer and boar alive.'
 },
 weir:{
  biome:'Frozen riverbed',
  lore:'I put my ear to the ice. All that water squeezing past the stones makes the same small noise as a kettle just coming to the boil.',
  tactic:'Use Frost to renew thinning ice before it breaks. Keep an action to close the north sluice at N2.'
 },
 mill:{
  biome:'Vermilion rapids',
  lore:'The millers hang white aprons from the bridge to judge the spray. The oldest is brick red from the waist down. That is where I marked the danger line.',
  tactic:'Ice blocks the marked jets. Pull the brake at D2 to stop the spray. You must also defeat all three guards.'
 },
 letter:{
  biome:'Laurel gardens',
  lore:'In each pool a little brass star shows where the water ought to stand. The gardener has unscrewed one and moved it up an inch.',
  tactic:'Collect both dispatches at C3 and M3 in either order. The lookouts beside them at B3 and N3 extend spell range.'
 },
 rope:{
  biome:'Pine ravine',
  lore:'The bell ropes run through copper sleeves wherever they touch stone. I designed those sleeves. I had forgotten how far apart the posts would look on foot.',
  tactic:'The hanging bridges stay dry in storms. Defeat the Toll Archer and spend an action at L2 to take the pay record.'
 },
 thresh:{
  biome:'Granary millrace',
  lore:'Grain has lodged in a crack between two flagstones. The shoots lie flat each time the great fan turns. Between strokes they stand up again.',
  tactic:'Cast Lightning into the channel to strike both outer tools. Your first visit to H9 restores up to 8 HP and one Lightning charge.'
 },
 honey:{
  biome:'Almond terraces',
  lore:'A few bees came out while we were talking. One settled in the fold of my glove. Borin showed me how to walk it back on a twig.',
  tactic:'Save any two hives at G2, C5 or M6 before turn 9. Each rescue takes an action.'
 },
 saltroad:{
  biome:'Salt steppe',
  lore:'In this light I took the salt for snow. The driver handed me a cup of tea and waited for me to put some in.',
  tactic:'Stay within three tiles of the cart. Clear its tile and the next two to advance two tiles per round towards O4.'
 },
 gorge:{
  biome:'Cypress gorge',
  lore:'The boat below has a blue lamp. Every time it disappears behind the cypresses I catch myself leaning out over the rail to see it again.',
  tactic:'Light D4 or L4, then reach and light the other within five turns. If the flame dies, relight either signal.'
 }
};

// The first three parts take turns, skipping any already broken. The last
// opens only when the others fall. Give its name at the start of the fight.
export const giants={
 bell:{
  lore:'Mother always waited for the last echo before she spoke in church. I find myself listening for that little pocket of quiet. I want to ask her a hundred things.',
  tactic:'Break all three seals to expose the Heart. A Shield bash against the seal about to strike cancels its attack.',
  parts:[
   {name:'Stone Fist',hp:16,tactic:'Step clear of the marked cross. Parry blocks Stonefall. With Counter you take half damage and hit the fist back.'},
   {name:'Censer',hp:14,tactic:'Stand on ice to absorb Burning Incense. The sweep melts that ice into steam.'},
   {name:'Bell Halo',hp:12,tactic:'Both bell towers at E2 and G2 escape the ring of Drowned Toll. Strike the Halo from either tower.'},
   {name:'Sealed Heart',hp:20,tactic:'Leave the beam of Last Judgment or hide in steam with your Lantern out. Strike the Exposed Heart from E3 or G3.'}
  ]
 },
 thresh:{
  lore:'I know the sound of a worn bearing. Someone has been nursing this one along with lamp oil and strips of felt. You can smell the wool beginning to burn.',
  tactic:'Break the three tools to expose the Drive. Destroying the tool with the lit badge stops its attack for this turn.',
  parts:[
   {name:'Sickle',hp:25,tactic:'Reaping Hook cuts the entire marked row. Move to another row, Parry the hook or use Counter.'},
   {name:'Furnace',hp:23,tactic:'Chaff Fire sweeps every third column. Step between the marked lanes or cast Frost under your feet.'},
   {name:'Fan',hp:21,tactic:'Watch stairs shelter you from the diagonal blasts of Winnowing Wind. Freeze the intake at H5 to stop the Fan for everyone.'},
   {name:'Sealed Drive',hp:34,tactic:'At 17 HP or less the next Last Measure adds diagonals to the cross. Hide in steam with your Lantern out.'}
  ]
 }
};

// A badge identifies a fighter only within a particular patrol. Even the
// archers have different ranges and ammunition on the winter road.
export const enemies={
 'glassfen-mire':{
  name:'Fen Warden',hp:14,
  lore:'He carries my mother’s face under a little arch on his shield. When he lifts it against me I can see where a thumb has worn the gold away.',
  tactic:'Parry his spear at close quarters. When he wades along the flooded causeway, cast Lightning into the water from dry stone.'
 },
 'glassfen-extra':{
  name:'Ridge Sentry',hp:8,
  lore:'The ibis feathers on her hood stirred before I felt the wind. She had time to shift her aim the width of a finger.',
  tactic:'Her venom arrows gain a tile of range downhill. Dodge a shot and close in. One Strike will defeat her.'
 },
 'glassfen-thorn':{
  name:'Thornback',hp:18,
  lore:'As children we made little thornbacks from pine cones and four bent nails. We left out the soft bit under the chin. I can see it breathing.',
  tactic:'Keep open water between you. It can charge three tiles on dry ground and takes 5 HP damage from each burn.'
 },
 'ford-mire':{
  name:'Toll Captain',hp:15,
  lore:'He folded the oilcloth twice over the packet and tucked it under his arm. I know that fold. It keeps a paper dry even if you have to swim for it.',
  tactic:'Only the captain can wade through the open shallows. Lure him across alone and use Lightning from the bank.'
 },
 'ford-extra':{
  name:'Alder Scout',hp:9,
  lore:'She wears alder leaves of red enamel. I picked her out among the trees when the wind blew hard enough to turn all the other leaves over.',
  tactic:'Take shelter at I7 with your Lantern out to break distant sight. Close in under fog while her range drops to two.'
 },
 'ford-thorn':{
  name:'Briar Hound',hp:14,
  lore:'There is wool caught in the fork of one antler. A shepherd on the road offered me a silver piece for news of a brown ewe.',
  tactic:'Floodwater cuts off the hound’s route over E5 to G5. Let the storm separate it from the captain.'
 },
 'ferry-mire':{
  name:'Jetty Guard',hp:12,
  lore:'The little boat on his helmet has a high prow at either end. My first drawing for the ferry yard was just such a boat. I put the oars on backwards.',
  tactic:'He starts on the lower crossing at F6. Try the upper crossing at G4 instead, or Parry his spear.'
 },
 'ferry-extra':{
  name:'Signal Archer',hp:8,
  lore:'She shaded her lamp twice with her hand. Out in the fog a sailor started to answer. Tovin caught him by the wrist.',
  tactic:'Keep the Lantern unlit through the first two turns. Fog limits her shots to two tiles, even from the ridge.'
 },
 'ferry-thorn':{
  name:'Ferry Hound',hp:13,
  lore:'Two lights bobbed along the bank at a good running pace. I spent a precious minute trying to work out how two men could run so neatly together.',
  tactic:'It waits near the last lantern. Dodge can carry you past its charge. Keep moving towards B2 as the bell approaches.'
 },
 'archive-mire':{
  name:'Salt Bailiff',hp:13,
  lore:'He took off one glove to test the air. My old drawing master did that before he let us unroll the good vellum.',
  tactic:'He starts by the eastern stairs at H3. Climb the west side through C4 to put the pool between you.'
 },
 'archive-extra':{
  name:'Vault Keeper',hp:9,
  lore:'Above the plinth she has set out a row of arrows on a folded cloth, each point hanging clear of the edge. I lay my pens out the same way.',
  tactic:'Her perch at E2 overlooks the ledger. Hide at C3 or I3 with the Lantern out while she’s more than one tile away.'
 },
 'archive-thorn':{
  name:'Ivory Boar',hp:14,
  lore:'At first I took the snuffling under the shelves for rats. Then a whole shelf rose an inch and settled again with a sigh.',
  tactic:'The boar guards the western stairs at C5. Strike downhill from C4 for 2 extra damage or use the eastern stairs.'
 },
 'kiln-mire':{
  name:'Kiln Marshal',hp:15,
  lore:'He rapped the butt of his spear against a stair. A potter passing behind him stopped, listened, and drew a chalk circle round the cracked tile.',
  tactic:'The marshal starts on C4. Quench the vent at C5 with Frost to make steam below his lookout.'
 },
 'kiln-extra':{
  name:'Glaze Archer',hp:9,
  lore:'She has five tongues of fire on her brow, from red to palest gold. The youngest potters have to name all five colours before they can tend a furnace.',
  tactic:'Her arrows still carry venom in the heat. Quench a burning vent between you and her bow to block the shot with steam.'
 },
 'kiln-thorn':{
  name:'Cinderback',hp:16,
  lore:'The six flues on its back draw beautifully. I spent a winter trying to get two in the same kitchen to agree.',
  tactic:'It avoids lit vents. Use Shield bash to force it onto a burning one for 5 HP damage before it moves.'
 },
 'gate-mire':{
  name:'Sluice Captain',hp:16,
  lore:'Two hooks grow out of the head of his spear. Every gate crew keeps one like it to fish lost tools from the race. My hammer is still down there.',
  tactic:'He begins beside the wheel at E3. Counter his thrust to damage him while you hold F3.'
 },
 'gate-extra':{
  name:'Wall Archer',hp:10,
  lore:'Rain comes off her helmet in two neat streams, one past each shoulder. The string of her bow stays quite dry.',
  tactic:'One step from D1 lets her shoot at F3 in clear weather. Dodge her shot or equip the Moon mirror.'
 },
 'gate-thorn':{
  name:'Iron Tusk',hp:18,
  lore:'They have put little sluice wheels on its flanks. I recognised the pattern of the spokes. The gatehouse cook cuts it into the crust of every pie.',
  tactic:'Use the flooded crossing to keep it at bay. Parry if it gets a clear run of two or three tiles.'
 },

 'scales-mire':{
  name:'Levy Pike',hp:17,
  lore:'A woman in the crowd reached up and straightened the fur on his cap. For a moment he bent his head to let her.',
  tactic:'Intercept him on the way to E7. If he reaches the store, use Shield bash to dislodge him before the round ends.'
 },
 'scales-extra':{
  name:'Rime Bowman',hp:12,
  lore:'The first arrow hit a puddle of spilt milk. A child in a red coat went down on hands and knees to lift the white disc out whole.',
  tactic:'Frost arrows freeze water beside their target. Move onto dry ground before the next shot, which hits harder on ice.'
 },
 'scales-thorn':{
  name:'Granary Ram',hp:16,
  lore:'The drover shakes a tin of barley by the storehouse door. I know what will happen when he slips it into his pocket. The ram has already lowered its head.',
  tactic:'Block the route to K7. It moves three tiles and can push you back. Parry to hold your ground.'
 },
 'furrow-mire':{
  name:'Reaping Guard',hp:17,
  lore:'He handles that hook like a man paid by the acre. At every turn he leaves a little patch of wheat round the nest of a lark.',
  tactic:'Keep one fighter beside him at most. A clean hit sweeps the others next to him for 3 HP each.'
 },
 'furrow-extra':{
  name:'Wick Archer',hp:11,
  lore:'There is an oil stain on each of her cuffs. The women who tended the lamps at school used to turn their sleeves up twice to hide it.',
  tactic:'On dry ground a fire arrow can set your tile alight. Take shelter in steam or make your crossing in the storm.'
 },
 'furrow-thorn':{
  name:'Stubble Hart',hp:15,
  lore:'In one long bound the hart cleared a ditch I had reckoned at ten feet. I took my measuring cord out again.',
  tactic:'Expect a four-tile run. Cast Ember on the wheat between you to stop the hart taking the shortest path.'
 },
 'orchard-mire':{
  name:'Seal Keeper',hp:19,
  lore:'The keeper has tied the key to the foot of his spear. Every time he plants it in the mud I get another impression of the teeth.',
  tactic:'He follows you into the marsh and heals up to 2 HP on a clean hit. Counter to deny him the recovery.'
 },
 'orchard-extra':{
  name:'Gall Archer',hp:12,
  lore:'I picked up a fallen shaft by the feathers. A drop of black gall ran down the wood and wrote a perfect question mark in the snow.',
  tactic:'She favours wounded targets. Protect them in shelter with your Lantern out. Willow Balm cures her venom on Mara.'
 },
 'orchard-thorn':{
  name:'Fen Boar',hp:17,
  lore:'A line of ripe fruit drifted upstream against the current. Then a pair of ears broke the surface and I could see what was pushing it.',
  tactic:'The boar can charge through black water. Catch it and the keeper in one connected pool with Lightning from dry ground.'
 },
 'weir-mire':{
  name:'Lock Spear',hp:16,
  lore:'The lock men knock before they cross a frozen race. Two taps with the butt of a spear. Today I heard a hollow answer under my own feet.',
  tactic:'He wades across the millrace. Use Parry on the ice to prevent his thrust from pushing you into open water.'
 },
 'weir-extra':{
  name:'Glass Bowman',hp:13,
  lore:'A row of small holes in the ice led me straight to the bowman. Each held a little blue feather, standing upright as a reed.',
  tactic:'Cross to the bank before the bowman fires. A frost arrow has 7 base damage on ice and 4 elsewhere.'
 },
 'weir-thorn':{
  name:'Rime Wolf',hp:18,
  lore:'The wolf crossed the race dry. A moment later a wagtail walked out on its tracks and pecked at a bubble trapped under the ice.',
  tactic:'Follow the ice the wolf leaves on water. Watch the thaw marks and renew the path with Frost if needed.'
 },
 'mill-mire':{
  name:'Millwright',hp:19,
  lore:'I called up to him that a pin was working loose. He glanced over his shoulder. For that instant we were two people trying to keep a mill in repair.',
  tactic:'Draw him into the marked spray. He can wade, and the jets hit after he moves. Stay clear of his sweep.'
 },
 'mill-extra':{
  name:'Cinder Archer',hp:12,
  lore:'She lit her arrow from a coal in a broken cup. It still had a little blue flower on the handle and a chip where a lip would rest.',
  tactic:'Outside a storm, a fire arrow can melt your ice into steam before the spray hits. Move out of the marked jets.'
 },
 'mill-thorn':{
  name:'Mill Ox',hp:19,
  lore:'There is flour on the ox’s brow where a miller laid a hand. When the beast shakes its head a fine dust rises from each fingertip.',
  tactic:'Check the tile behind you before the ox charges. Parry to keep its horns from pushing you into boiling spray.'
 },
 'letter-mire':{
  name:'Palace Guard',hp:20,
  lore:'The sentries here used to drill on the black squares of the pavement. The stones have all been changed. His boots still land in the right places.',
  tactic:'He can advance three tiles. Stay close or Parry. A run of two or more tiles adds 3 damage to his thrust.'
 },
 'letter-extra':{
  name:'Quill Archer',hp:13,
  lore:'White plumes are a privilege of the household. Once a year Mother had to sit through a petition from the clerks, who wanted their best geese back.',
  tactic:'She stays at H2. Spread out across her line of fire. A barbed arrow can hit the fighter behind its target.'
 },
 'letter-thorn':{
  name:'Gilt Hound',hp:18,
  lore:'I remember a litter of these pups sleeping under the paymaster’s desk. Our wages came out of that room smelling faintly of warm dog.',
  tactic:'It hunts wounded fighters and recovers up to 2 HP on a bite. Heal early and keep the injured behind cover.'
 },
 'rope-mire':{
  name:'Bell Guard',hp:19,
  lore:'The bells on his helmet ring in different notes. I could tell which way he turned his head long before I saw him through the mist.',
  tactic:'He starts at C4. Take the lower hanging bridge along row 6 and Parry if he closes for a shove.'
 },
 'rope-extra':{
  name:'Toll Archer',hp:16,
  lore:'There are little brass studs in the planks of the bridge. From the archer’s perch every one must be visible. I kept my feet well between them.',
  tactic:'From L3 the archer can shoot seven tiles downhill. Approach under fog with your Lantern out or screen the crossing with steam.'
 },
 'rope-thorn':{
  name:'Ridge Ibex',hp:18,
  lore:'The ibex put all four feet on a ledge the size of my open hand. Then it turned round on the ledge to have a better look at me.',
  tactic:'It can move four tiles. Get level with it or Parry the downhill charge, which deals 11 damage before armour.'
 },

 'honey-mire':{
  name:'Hive Keeper',hp:15,
  lore:'One bee got inside his veil. He stood quite still and let her find her way down to the opening at his throat. I tried to stand still too.',
  tactic:'Parry his stinging thrust to prevent two turns of venom. Use Willow Balm if the point gets through.'
 },
 'honey-extra':{
  name:'Smoke Archer',hp:11,
  lore:'The smoke smells of dried almond hulls. I have eaten honey with that very taste in it, out of a comb as long as my arm.',
  tactic:'A hit leaves smoke on an unfrozen tile. Keep the Lantern out and use that cover to hide from distant foes.'
 },
 'honey-thorn':{
  name:'Honey Bear',hp:20,
  lore:'The bear has worked the lid off an empty hive and laid it carefully against the wall. Whoever taught it that forgot to show it how to put the lid back.',
  tactic:'It moves just two tiles. Set the dry clover alight with Ember and keep moving to deny it a healing bite.'
 },
 'saltroad-mire':{
  name:'Chalk Lancer',hp:17,
  lore:'He has wound indigo cloth round his face against the grit. When he called to the driver, a little white cloud came off the folds.',
  tactic:'His running thrust needs a lead of at least two tiles. Meet him beside the road and Parry to protect Mara.'
 },
 'saltroad-extra':{
  name:'Brine Scout',hp:13,
  lore:'The scout has chosen the only patch of shade for half a mile. I had my eye on it myself until an arrow split the driver’s water skin.',
  tactic:'Stagger your escort along the road. A piercing arrow can hit a second fighter directly behind the first for 3 HP.'
 },
 'saltroad-thorn':{
  name:'Caravan Ram',hp:17,
  lore:'Two salt panniers, each with a perfect seal in red wax. The ram has been licking the stitching out of the one on the left.',
  tactic:'Stand close to the cart. A shove can put Mara beyond the three-tile escort limit and leave the wagon waiting.'
 },
 'gorge-mire':{
  name:'Watch Captain',hp:20,
  lore:'I heard him wind the moon clock. He stopped with two teeth to go. In the silence I could hear a buckle on my own boot tapping against the rail.',
  tactic:'Fog won’t slow his pursuit. Keep companions away from his sides and Parry his sweep when he attacks Mara.'
 },
 'gorge-extra':{
  name:'Dusk Archer',hp:13,
  lore:'Across the gorge a tiny star kept moving in and out of the trees. I had it in my sketch of the sky before I heard the bowstring.',
  tactic:'Fog leaves her sight intact. Use shelter at D6 or L6 with your Lantern out to avoid distant venom shots.'
 },
 'gorge-thorn':{
  name:'Night Hound',hp:18,
  lore:'I stopped on the bridge to listen. The footsteps behind me stopped too. Then I heard the soft tap of a tail against the boards.',
  tactic:'With the Lantern out it gains a fourth step in fog. It favours wounded fighters, so shelter them before ending the turn.'
 }
};
