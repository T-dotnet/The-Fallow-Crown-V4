# V4 paintings

The [high-resolution prints](masters/README.md) supersede the compact chapter and portrait sheets for large displays. [Compare the editions](../../outputs/v4/Resolution-Upgrade/index.html) using the artwork in this checkout. The original commissions and their prompts follow.

The paintings live in `dist/v4/art/`. The following are the generation prompts for the exported WebP assets. The lists for the sheets run left to right, top to bottom. The face texture uses [Mara’s original UV layout](../../dist/shrine/art/mara-face.webp). The 3D models, diorama and turn indicator are built from geometry in [the V4 scene modules](../../dist/v4/scene/).

The first environment atlas supplies the underlying material grain. The grey plate controls the dry brush texture. The embroidered cloak follows a single UV chart across the moving folds.

## Battlefield watercolours

All [42 boards](../../outputs/v4/Boards.html) share Glassfen’s ink outlines, watercolour washes and worn gold, drawing on Russian Orthodox icon painting. Each act keeps its own colour on the table and rim. The four quadrants of [washes.webp](../../dist/v4/art/washes.webp) supply stone, ochre gilding, water and foliage in reading order. The [renderer](../../dist/shrine/lacquer.mjs) selects this sheet for V4 battle canvases and keeps the original opaque paint atlas for other V4 scenes.

The nine company portraits and [25 supporting portraits](../../dist/v4/art/diary/) use the same ink and pigment palette. [Portrait assignments](../../dist/shrine/portraits.mjs) follow names where different opponents share a unit ID. The [orders](../../dist/v4/ui/orders.webp) and [arts](../../dist/v4/ui/arts.webp) sheets each contain sixteen transparent miniatures. Keep the [cell assignments](../../v4-miniatures.test.mjs) in sync when replacing either sheet. Forced colours use the inline vector drawings.

## The company on the battlefield

The [painted face textures](../../dist/v4/art/faces/) follow the portraits of the nine heroes and four opponents. Keep each pair in its original order on the archer and mage, guard and healer, and smith and scout sheets. The [companion faces](../../dist/shrine/companion-faces.mjs) and [other painted heads](../../dist/shrine/painted-head.mjs) place eyes and lips using the texture coordinates of each sculpt.

[Mara’s braid and circlet](../../dist/v4/scene/vestments.mjs), the [companions’ clothing and headgear](../../dist/v4/scene/companions.mjs) and the [enemy fittings](../../dist/v4/scene/foes.mjs) move with the underlying joints. The [figure shader](../../dist/v4/scene/figures.mjs) gives the models ink contours and broad planes of tempera colour. Reserve the gold nimbus for the active unit.

Compare the [company lineup](../../outputs/v4/Nine-Heroes.jpg) with the [close view on Glassfen](../../outputs/v4/Glassfen-Company.jpg). Check faces in profile as well as head-on in the [3D viewer](http://127.0.0.1:8004/v4/show/?hero=all).

## The title and the chapter prints

Keep Russian Orthodox icon painting at the centre of the title, the prologue and the loading screens. The new prints combine the gold halos, elongated faces and angular folds of Novgorod icons with the cut lines of a woodblock. A red thread leads from Mara’s braid to a boat in the flooded city. The same boat marks each completed loading step.

The [title lettering](../../dist/v4/ui/wordmark.svg), [menu sash](../../dist/v4/ui/sash.svg) and [boat](../../dist/v4/ui/skiff.svg) are separate SVG drawings. Both menu routes share [the title template](../../dist/v4/index.html). After changes, run `node tools/stage-v4.mjs` and `node tools/stage-v4.mjs --check`.

[Chapter art and framing](../../dist/shrine/campaign-art.mjs) cover 37 campaign locations and the standalone Choir. Heroic battles share their locations’ prints. The Act IV contract uses `broken-kiln.webp` to distinguish it from The Kiln Steps. [The journey tests](../../v4-journey.test.mjs) check the game’s locations against the exported files.

### Title panel

[cover.webp](../../dist/v4/art/cover.webp)

The illustrations were generated with built-in Imagegen. The first title study used this prompt.

```text
Create ONE panoramic 16:9 landscape, a complete wordless poster, cover art for a tactical RPG about a drowned kingdom. An original physical reduction linocut, as if a fearless 1960s Polish poster designer had carved a lost Slavic folktale out of a block of wood. Very graphic, modernist shapes and emphatic negative space, with intricately cut small details. Exactly five flat spot inks: deep blue-black petrol (#081e29), oxidised turquoise, pale sea-glass, blazing vermilion orange red, and warm straw ivory paper. Extremely tactile and beautifully imperfect. Visible gouge marks following the form, dry ink stipple, tiny flecks of uninked fibre, uneven hand-pressed pigment and a hint of offset printing, crisp graphic contours. NOT generic digital concept art. No metallic gold, no gold leaf, no gradient shading, no photorealism, no 3D, no vector clip art, no bevels. Bold sophisticated arthouse illustration. Full bleed to all edges. Absolutely no typography, lettering, logos, signature, borders, frames or UI.

A VERY ASYMMETRIC composition. The LEFT 41 percent is empty, uninterrupted, very dark petrol ink, a few print flecks only, reserved for type to be added separately. The entire picture is on the RIGHT. A monumental, strikingly beautiful adult young woman seen from the shoulders up in sharp left-facing profile, her forehead, nose and chin cut out of warm bone-white paper against deep ink. Auburn-black hair with vermilion incisions, one very long thick windblown plait unravelling towards the RIGHT edge, a slender carved diadem of three wheat ears. A single decisive expressive downcast eye, angle of a proud cheekbone, a tiny red painted line across one eyebrow. Her profile centred x=68%, her eye at y=32%. Hair sweeps right like a storm. Around her shoulders a great scarlet mantle of folk-embroidered triangles, cut like the wings of a bird. The fabric of her mantle BECOMES the landscape of her drowned kingdom, an ivory island of slender red pitched roofs, onion domes like seeds, spires and broken bell tower, flooded by unbelievably beautiful sweeping turquoise and dark blue woodcut waves, their foaming crests made from cut ivory slivers. A fine bright vermilion THREAD unspools from her braid, through the spires, down to a single tiny boat on the water. A large ivory crane with outstretched wings swooping upwards to meet her gaze in the space just left of her neck, other small cranes. Pale sea-glass sky fragment, a few graphic vermilion stars. Magical, dramatic, heart-aching. Unify into one arresting monumental silhouette with a striking face. No round halo. NO objects or bright marks on the left 41 percent, keep deep dark ink there. No letters.
```

The second pass brought the first study into the Russian Orthodox style.

```text
Edit this original wordless 16:9 landscape game illustration, preserving its very strong graphic composition, colors and the position of the pale crane, red floating thread, tiny boat, towers, waves, star and cloak. Preserve an uninterrupted DARK blue-black ink field across the LEFT 39 percent from top to bottom, for a menu that will be added later. Do not put anything here. Shift the bird slightly right to meet her gaze if needed.

The key change: make the right-hand portrait and background unmistakably a Russian Orthodox ICON, combined with this exact graphic woodcut style. The guiding art direction is Russian Orthodox icon painting of medieval Novgorod, reimagined in bold hand-carved coloured woodblock prints. Sacred visual rhythm of a 15th-century Russian icon, reverse perspective and angular stepped rocks, dark calligraphic outlines, elongated forms, gilded chrysography (thin sharp parallel gold strokes on folds), gilded architectural edges, punched gold leaf catching the light in real tactile flecks, tiny stars incised into gesso. Keep the powerful, spare linocut shapes and print gouges, flat intense fields of DEEP midnight petrol blue-black, oxidised turquoise, brilliant cinnabar red and warm ivory, enriched by real worn luminous metallic gold. This combination is utterly distinctive. A medieval world on a printed wood panel, not a naturalistic painting, no 3D, no digital gradients, NO TEXT, no inscription, letters, UI, borders or frames.

Behind the young adult woman's head add a magnificent LARGE ROUND DISC OF GOLD LEAF as her halo, concentric engraved circle lines, hand-punched rosettes and tiny stars in the gold, with a fine red bole rim. Let its top go off canvas. Do not let halo extend into dark left 39%. Refine her calm face in three-quarter profile into an exquisite Novgorod icon, distinctive long nose, ochre and pale olive underpainting with bright slivers of ivory highlight on the slender cheeks, great mournful downcast almond eyes, delicate arched auburn brows, tiny dark red lips, remove the three heavy black lines across cheek. She is Mara, the young exiled princess with dark auburn braids wearing the wheat diadem from this reference, now gold. Her red mantle should have precise gold leaf highlights of Orthodox vestment embroidery, rich cinnabar and pointed folds. Preserve the beautiful illusion that her mantle BECOMES her drowned kingdom. Slavic onion domes with small Russian Orthodox crosses. Only her halo is an extensive field of gold. Keep enormous blocks of turquoise and red with flecked dry dark ink and hand-cut linework, and the dramatic large cream crane meeting her gaze. Elegant, minimal and arresting. Full-bleed panoramic art, no writing.
```

A final edit corrected the bird’s legs.

```text
Perform a PRECISION local repair on this image, no other changes. The large ivory crane under the face currently has four little parallel lines that look like four legs, dangling from its tail at x=36–39%, y=69–77%. Replace those hanging lines ONLY with exactly TWO elegant thin tapered legs swept closely together diagonally toward the lower left, with tiny pointed toes, in the same warm ivory ink. No more than two legs or feet. Preserve the long cut tail FEATHERS. Keep both wings and its head the same. Absolutely EVERYTHING ELSE must remain visually identical, all of the other pixels, especially the woman's beautiful Russian Orthodox icon face, her punched gold halo, wheat crown, gold and red mantle, turquoise waves, tiny boat and skyline, unpainted dark left negative space, print textures, palette, scale and composition. Do not redraw the face or shift anything. The identical full bleed 16:9 landscape art with the single small bird anatomy correction. No lettering.
```

### Glassfen

[glassfen.webp](../../dist/v4/art/glassfen.webp)

The first study used this prompt.

```text
Create one full-bleed panoramic 16:9 landscape illustration, wordless fantasy loading-screen art for an original tactical RPG about a drowned kingdom. An original physical reduction linocut, as if a fearless 1960s Polish poster designer had carved a lost Slavic folktale out of a block of wood. Very graphic, modernist shapes and emphatic negative space, with intricately cut small details. Exactly five flat spot inks: deep blue-black petrol (#081e29), oxidised turquoise, pale sea-glass, blazing vermilion orange red, and warm straw ivory paper. Extremely tactile and beautifully imperfect. Visible gouge marks following the form, dry ink stipple, tiny flecks of uninked fibre, uneven hand-pressed pigment and a hint of offset printing, crisp graphic contours. NOT generic digital concept art. No metallic gold, no gold leaf, no gradient shading, no photorealism, no 3D, no vector clip art, no bevels. Bold sophisticated arthouse illustration. Full bleed to all edges. Absolutely no typography, lettering, logos, signature, borders, frames or UI.
GLASSFEN. One enormous elegant ivory crane, its wings up like a flame and its vermilion crested head held high, takes off from the water on the left, wings sweeping into the sky. Its slender red legs trail into a single hairline vermilion cord which skips the water like stones. A bold, flat, enormous vermilion sun rising in the centre behind a precarious and very tall ivory bell tower, just right of centre x=55%, red light blazing in its belfry. One onion-dome like a drop of ink. A drowned medieval Slavic sanctuary, roofs, dark cypresses and broken arches sticking out of a wind-tossed turquoise lake. The sweeping curvilinear woodcut waves are speckled with tiny flecks of foam and strips of bright reflection. Low dark blade-shaped reeds and red cattails from the sides. A SINGLE TINY young female traveller seen from behind in a BRIGHT VERMILION windblown cape, small braid, staff in her right hand, standing partway along a broken timber causeway at x=55%, y=59%, looking up to the tower. Winding diagonal planks and poles go from lower right to centre. An emotionally resonant and surprising juxtaposition of scale, elegance and motion. Carefully composed, each shape carved with intention. Keep the lowest 30% especially the lower LEFT dark, quiet and nearly empty with a few thin scratched water ripples in blue black for a title to be added later. The top 2/3 has all the detail. No text anywhere.
```

The final edit used the first study as its reference.

```text
Edit this 16:9 landscape panoramic illustration to be unmistakably Russian Orthodox icon painting with gold leaf and the beautiful, unconventional bold printmaking of the reference. Preserve precise composition, layout, all contrasting dark shapes and the huge expressive carved white crane, tiny red-cloaked braided female traveller on broken boardwalk, and the dark quiet water at bottom left. Aim for 15th century Novgorod icon painters' rhythms, reverse perspective, gilded chrysography on red folds, warm burnished gold on boldly printed forms.
Turn the orange sun behind the tall bell tower into an enormous PERFECT CIRCLE OF REAL BURNISHED GOLD LEAF with engraved concentric lines of ornate hand-punched rosettes like an Orthodox icon halo and a fine vermilion red edge. Let it reflect as gold strokes on the water. Slender white churches have gold onion domes surmounted by little three-bar Orthodox crosses, narrow arches and red and gold accents. The large bell tower has a tiny saint in a gold-ground mosaic on its facade. Icon painters' stepped cliffs and curling clouds. A small delicate gold nimbus for the crane too. Leave the rest very graphic and confident, great areas of petrol darkness and turquoise broken by ivory and red woodcut edges, fine curling gold calligraphy in feathers and waves. Small red thread skipping over the lake. Preserve the small SIZE of the lone woman, the sense of scale. Leave the bottom left corner very dark, nearly plain blue black pigment with a few fine incised lines. No inscriptions or typography anywhere. Full bleed.
```

### Chapter sheets

Each of the ten sheets used the finished Glassfen image as its style reference. The production export takes 832 × 468 pixels at x = 0 or 840 and y = 0 or 473 from each 1672 × 941 sheet. The WebP export uses quality 94 and smart chroma subsampling. The two full-size prints above use quality 92.

For each sheet, combine the shared direction below with the corresponding four scenes and the closing line.

```text
A production ASSET SHEET, widescreen 16:9. Replace the scene in the supplied style reference with FOUR completely new and different panoramic works of art in the exact same style. A strict TWO BY TWO GRID of FOUR separate 16:9 rectangular illustrations, all EQUAL SIZE. Place the vertical join at exactly 50% x and horizontal join at exactly 50% y. Panels touch, edge to edge, NO gutters, margin, written labels, seams, or dividing lines. Each scene must read instantly at small scale. Each one a bold surprising composition with a graphic silhouette, one focal point centered or just right of center at x=55%, y=38% WITHIN EACH CELL. Reserve a natural quiet DARK blue-black foreground in the bottom LEFT of EACH picture where text will be added later. Dramatic changes of scale. No text on sheet. The supplied reference is a palette and style guide only. Vary the subjects. The guiding art direction is Russian Orthodox icon painting of medieval Novgorod, reimagined in bold hand-carved coloured woodblock prints. Sacred visual rhythm of a 15th-century Russian icon, reverse perspective and angular stepped rocks, dark calligraphic outlines, elongated forms, gilded chrysography (thin sharp parallel gold strokes on folds), gilded architectural edges, punched gold leaf catching the light in real tactile flecks, tiny stars incised into gesso. Keep the powerful, spare linocut shapes and print gouges, flat intense fields of DEEP midnight petrol blue-black, oxidised turquoise, brilliant cinnabar red and warm ivory, enriched by real worn luminous metallic gold. This combination is utterly distinctive. A medieval world on a printed wood panel, not a naturalistic painting, no 3D, no digital gradients, NO TEXT, no inscription, letters, UI, borders or frames.
```

#### The river settlements

[ford.webp](../../dist/v4/art/ford.webp) · [ferry.webp](../../dist/v4/art/ferry.webp) · [archive.webp](../../dist/v4/art/archive.webp) · [kiln.webp](../../dist/v4/art/kiln.webp)

```text
TOP LEFT — ALDER FORD. Two mounted royal guards wearing pointed steel helms and long flying red capes crossing a churning shallow river on ivory horses, framed by dark alder trees, a tiny white walled monastery with gold onion domes and three bar crosses beyond.
TOP RIGHT — THREE LANTERNS. A lone ferryman punting a black boat beneath three extremely large square vermilion lanterns with gold light hanging at different heights on the river, white cranes, starry night blue sky, cathedral on distant shore.
BOTTOM LEFT — THE SALT ARCHIVE. An enormous open gold-leaf gospel book, red binding with ornate clasps, upon a dark lectern in a deep Byzantine vaulted flooded archive, a shaft of light from a small arched window with floating salt crystals, small candles, saint mosaics.
BOTTOM RIGHT — THE KILN STEPS. Stark white stair flights climbing a series of terraces between blazing vermilion brick pottery kilns, sparks, black smoke, piles of decorated ceramic tiles, red sky and distant gilt onion domes.
```

#### The sluice and the north road

[gate.webp](../../dist/v4/art/gate.webp) · [bell.webp](../../dist/v4/art/bell.webp) · [scales.webp](../../dist/v4/art/scales.webp) · [furrow.webp](../../dist/v4/art/furrow.webp)

```text
TOP LEFT — LANTERN GATE. A colossal wooden sluice wheel like a golden halo between two red fortified towers with onion domes and lanterns, collecting cascades of curling jade-blue waves.
TOP RIGHT — THE DROWNED BELL. Close portrait of an enormous cracked dark bronze Russian church bell with an embossed gold icon and a glowing red fissure, half submerged in turbulent turquoise floods under the arch of the basilica, looming on the right.
BOTTOM LEFT — THE WINTER SCALES. An immense pair of suspended gilded balance scales weighing grain in front of a Russian Orthodox gold-domed church with three bar crosses, snowy morning, tiny red-cloaked townsfolk and sleighs below.
BOTTOM RIGHT — THE SIXTH HARVEST. A small red-headed winter farmwoman reaping the last vivid golden wheat in snow-striped ploughed fields, a wooden irrigation wheel and icy channels under an intense blue sky. Distant gilded village.
```

#### The northern valley

[orchard.webp](../../dist/v4/art/orchard.webp) · [weir.webp](../../dist/v4/art/weir.webp) · [mill.webp](../../dist/v4/art/mill.webp) · [letter.webp](../../dist/v4/art/letter.webp)

```text
TOP LEFT — BLACK ORCHARD. Gnarled black persimmon trees, their bare branches heavy with round scarlet fruits and a flock of ivory finches, icy morning. A tiny walled monastery with gold onion domes and three-bar crosses beyond.
TOP RIGHT — GLASS WEIR. A blue ice weir broken into shining angular crystalline sheets, a spillway between snow-crusted stone sluice towers, white tumbling water, a single tiny red-caped traveller crossing.
BOTTOM LEFT — RED MILL. A giant vermilion watermill with a wheel in frozen rapids. Red pitched roof like a giant wing over snowy firs, a gold disk in a dark teal sky, distant chapel.
BOTTOM RIGHT — PAYMASTER'S COURT. An enormous hand presenting an ivory scroll wound with an embossed red wax seal and red ribbon in front of a snowy cloistered garden with red pillars and gilded trefoil arches and a distant onion dome.
```

#### Farms and granaries

[rope.webp](../../dist/v4/art/rope.webp) · [thresh.webp](../../dist/v4/art/thresh.webp) · [honey.webp](../../dist/v4/art/honey.webp) · [saltroad.webp](../../dist/v4/art/saltroad.webp)

```text
TOP LEFT — THE WARNING ROPE. Slavic bell posts strung across a snow-blown steep chasm with a flowing red rope, a cluster of shining small bells suspended on the rope, great white cranes, a high monastery with gold onion domes and three bar crosses.
TOP RIGHT — THE GILDED THRESHER. An enormous threatening mechanical threshing machine of gleaming golden gear wheels, flails, black metal hooked mandibles and glowing red eyes, towering over wheat sheaves before a snowy imperial granary.
BOTTOM LEFT — THE APIARY. Several traditional straw skep beehives under pale flowering almond trees with snow on the ground, big decorative bees picked out in gold, a tiny crimson beekeeper.
BOTTOM RIGHT — THE WHITE CARAVAN. A caravan of ivory horses pulling sledges with grain sacks and red pennants across a snowy steppe in a blizzard. One brilliantly gilded break in the clouds.
```

#### The night watch and the capital

[gorge.webp](../../dist/v4/art/gorge.webp) · [feast.webp](../../dist/v4/art/feast.webp) · [witness.webp](../../dist/v4/art/witness.webp) · [dye.webp](../../dist/v4/art/dye.webp)

```text
TOP LEFT — THE NIGHT WATCH. Two signal fires like blazing vermilion trees on the peaks of a deep snowy cypress ravine, pale snowy peaks, night. Thin gilded crescent moon.
TOP RIGHT — THE FEAST OF RAIN. A royal table laden with enormous gilt goblets and red pomegranates in a flooded capital square under pouring slanting rain. A crowd of tiny noblemen, red arches and gilded onion domes and orthodox crosses towering overhead.
BOTTOM LEFT — EIGHTEEN ANSWERS. A tiny woman with a flowing red cloak and long dark braid standing at a lone golden lectern on sweeping stone council steps. A high colonnade of ivory arches, fifty onlookers like saints in a fresco.
BOTTOM RIGHT — INDIGO TIDE. LONG ropes of glorious deep indigo and teal dyed cloth flapping like flags above great round dye vats on a flooded street with an arched bridge. One crimson pennant. Golden rooftops.
```

#### The royal precinct

[cistern.webp](../../dist/v4/art/cistern.webp) · [glass.webp](../../dist/v4/art/glass.webp) · [hospice.webp](../../dist/v4/art/hospice.webp) · [lastkey.webp](../../dist/v4/art/lastkey.webp)

```text
TOP LEFT — THE COVERED WELLS. A colossal red valve wheel and pipes, glowing turquoise well under a deep underground vaulted Byzantine cistern, golden mosaics and reflections, a shaft of light.
TOP RIGHT — THE WINTER GARDEN. Tall gilded glasshouse arches with crystalline panes like an onion dome. Glorious vermilion oranges and pomegranate trees flourishing amid the icy palace, snow and golden flowers.
BOTTOM LEFT — THE WHITE SHEET. Monumental white rescue sheets suspended like sails from the columns of a terracotta river hospital, patients carried on stretcher, small lifesaving boats below. Gilded cross and saint mural.
BOTTOM RIGHT — THE LAST KEY. One enormous ornate ancient gold key tied with a red cord suspended against the sky above the flooded Granary Bridge leading to a fortified ivory city with golden onion domes and Orthodox crosses.
```

#### The western wards and the quarry

[courier.webp](../../dist/v4/art/courier.webp) · [salvage.webp](../../dist/v4/art/salvage.webp) · [toll.webp](../../dist/v4/art/toll.webp) · [quarry.webp](../../dist/v4/art/quarry.webp)

```text
TOP LEFT — THE LAST DELIVERY. A very large pale carrier pigeon flying with an ivory letter tied to its leg by red thread, above dovecotes on a skyline of red roofs, gold domes and Orthodox crosses.
TOP RIGHT — THE SALVAGE BELL. A broken red merchant ship lying on its side at the flooded shipyard, a crane post hoisting a shining gold ship's bell on a rope above wreckage. Turquoise water.
BOTTOM LEFT — THE PENNY GATE. A giant portcullis and dark heavy chains closing across the customs house canal between twin vermilion guardhouses. A single gold coin emblem on the archway, rowboats below.
BOTTOM RIGHT — SUNSTONE QUARRY. Monumental great ivory icon-like terraces of stepped rock streaked by veins of pure gold leaf, a cluster of tiny quarry workers and angular wooden scaffolds, enormous red sun, cypresses.
```

#### The Uncounted Ward

[rimeway.webp](../../dist/v4/art/rimeway.webp) · [stormlift.webp](../../dist/v4/art/stormlift.webp) · [firebird.webp](../../dist/v4/art/firebird.webp) · [broken-kiln.webp](../../dist/v4/art/broken-kiln.webp)

```text
TOP LEFT — THE RIMEWAY. A dramatic fissure through glowing turquoise ice, a tiny red cloaked traveller kneeling on the shelf reaching down to help a worker trapped under the ice. Snowcrusted mountainous peaks like icon faceted rocks.
TOP RIGHT — STORMLIFT. A wooden cage lift hangs by a heavy cable and pulley across a chasm between two great ivory crags, copper wires picked out by a jagged bolt of gilded lightning, midnight storm clouds.
BOTTOM LEFT — THE FIREBIRD. One huge, spectacular Slavic vermilion firebird rising from its nests like a phoenix, gilded halo and streaming peacock-like iridescent flame feathers spreading over a Russian city gate with onion domes.
BOTTOM RIGHT — THE BROKEN KILN. Deep in chalk-white quarry terraces a small dome-shaped brick kiln cracked and broken apart, a red furnace venting coils of sparks and smoke, three tiny apprentices running from falling rocks.
```

#### The last pursuit

[rampart.webp](../../dist/v4/art/rampart.webp) · [seedvault.webp](../../dist/v4/art/seedvault.webp) · [daybreak.webp](../../dist/v4/art/daybreak.webp) · [mooring.webp](../../dist/v4/art/mooring.webp)

```text
TOP LEFT — GRANARY BRIDGE. A stormy fortified granary bridge leading to spectacular gleaming red and white onion-domed fortified towers flying red pennants, burning arrows sailing down over great curling waves. Small heroic woman with billowing red cloak and long dark braid faces away on the bridge.
TOP RIGHT — THE SEED VAULT. A vast subterranean vaulted Byzantine hall submerged in a rush of dark turquoise floodwater. Many bulging wheat sacks spilling glowing streams of gold kernels into the current like stars. Carved red arches.
BOTTOM LEFT — THE CROWN DAM. An enormous crown-shaped dam between steep icon mountains opens to unleash a powerful torrent of ivory water and turquoise waves. Immense disc of luminous punched gold leaf behind the dam heralds dawn. A flock of cranes takes flight.
BOTTOM RIGHT — THE LAST FERRY. A wooden ferry with a red sail fighting the wind, packed with tiny refugees and a cart bearing one small apple tree in bloom, sweeping toward a dark jetty. White spires with three-bar Orthodox crosses in the distance.
```

#### The Sunken Choir and the prologue

[choir.webp](../../dist/v4/art/choir.webp) · [valley.webp](../../dist/v4/art/valley.webp) · [promise.webp](../../dist/v4/art/promise.webp) · [frontispiece.webp](../../dist/v4/art/frontispiece.webp)

```text
TOP LEFT — THE SUNKEN CHOIR. A monumental serene sleeping queen's face with closed eyes and punched gold leaf halo fills the apse mosaic of a flooded Russian Orthodox basilica. Three pale robed cantors, turquoise waves and red candles.
TOP RIGHT — THE VALLEY. Bird's eye panorama of the medieval capital, shining ivory monastery and red city with golden onion domes and Orthodox crosses atop a hill in a circular band of fallow earth, a looping turquoise river, golden fields, pale mountains.
BOTTOM LEFT — THE PROMISE. On a riverbank a slender crowned Slavic queen in a navy robe with gilded embroidery and her young daughter with a long brown braid and a scarlet cloak, both in profile. The queen points to a distant gold-domed city over the water.
BOTTOM RIGHT — A HOUSE IN THE RING. On the RIGHT and LEFT edges, dark silhouettes of two arched Orthodox temple doorways with gold angels and red inset panels facing inward, above mystical golden starry sky, below a winding river towards a solitary tiny red roof house, white wheat at the corners. Centre is quiet, dark blue negative space for a title to be added later.
```

#### Closing line for each sheet

```text
The capitalized scene names are for context only. NO TEXT AT ALL. Full bleed 2 by 2 grid, 4 pictures.
```

## Dungeon and siege prints

Dungeon Mode and Castle Siege open on their own prints, in [dist/dungeon/prints/](../../dist/dungeon/prints/) and [dist/siege/prints/](../../dist/siege/prints/). There are 28: seven rooms for each of the three regions, the three bosses and the four sieges. A run draws its halls from a seed, so [the picture follows the room in the title](../../dist/dungeon/prints.mjs), not the floor number.

These prints are drawn by code, not generated from a prompt. They follow the chapter prints: one gold halo, ink contours with cut hatching, petrol, cinnabar and ivory, and a small company for scale. The Drowned Crypt is teal, the Ember Foundry is soot and fire, and the Hollow Court is night blue. Keep the lower left dark and quiet, because the title sits there.

`kit.mjs` in [tools/prints/](../../tools/prints/) holds the shared ornament. `crypt.mjs`, `foundry.mjs`, `court.mjs` and `castle.mjs` hold the scenes. `press.py` adds the uneven cut, the grain and the worn gold. To redraw one print or all of them:

```sh
NODE_PATH=$(npm root -g) node tools/prints/render.cjs othrak
NODE_PATH=$(npm root -g) node tools/prints/render.cjs
```

There are no separate masters, because the scripts can draw every print again. [The print tests](../../dungeon-prints.test.mjs) check that each room, boss and siege has its own picture.

## Company portraits

The links below show the current watercolours. The prompt records the original tempera portraits.

[mara.webp](../../dist/v4/art/mara.webp) · [archer.webp](../../dist/v4/art/archer.webp) · [mage.webp](../../dist/v4/art/mage.webp) · [guard.webp](../../dist/v4/art/guard.webp) · [healer.webp](../../dist/v4/art/healer.webp) · [smith.webp](../../dist/v4/art/smith.webp) · [scout.webp](../../dist/v4/art/scout.webp) · [torch.webp](../../dist/v4/art/torch.webp) · [marshal.webp](../../dist/v4/art/marshal.webp)

```text
A SQUARE full-bleed sprite sheet of exactly NINE magical fantasy characters, precisely a THREE BY THREE regular grid with NO GAPS OR MARGINS, each panel exactly one third of the width and height, nine separate square portraits. No text, no borders or framing, edge-to-edge. Stylized like authentic 15th century Novgorod Russian Orthodox icons painted on wood with tempera. Each head has an intricately incised radiant circular GOLD LEAF nimbus just behind the hair, dark midnight lapis sky around that with few tiny gilt stars. Solemn luminous long faces, stylised dark almond eyes, masterly fine strokes of ivory on ochre faces, angular drapery, deeply saturated jewel tones, some worn gold, black ink contours and delicate chrysography, warm and magical. Each portrait of a different adult fantasy hero, close head-and-shoulders, centered, face large, eyes at center. No hands, no bodies below the shoulders. First row left: Mara, a solemn young woman with auburn braided hair swept back, scar through one brow and a jeweled circlet, bright red cloak and pearl collar. First row middle: Ivo, handsome young male ranger with loose copper hair, forest green feathered cap and cloak, quiver. First row right: Sela, young dark brown skinned ice sorceress with flowing white hair and silver diadem, sapphire and teal mantle. Second row left: Tovin, an old broad male soldier, flowing gray beard, low red and gold hat, blue and gold armor. Second row middle: Ana, female healer, warm tan complexion and dark hair, white veil with red embroidered hem. Second row right: a dark brown skinned male blacksmith with gray curly beard, blood orange cap, fur collar, red tunic. Third row left: a young adult olive-skinned female scout with dark braids beneath a golden yellow hood, fur collar and turquoise cloak. Third row middle: a lamplighter, a young adult woman with medium brown skin, a thick black braid, red headscarf and mantle with gold flame motif. Third row right: a city watchman with short dark brown hair and brown moustache, medium warm tan skin, gold-trimmed blue kettle helmet and dark blue collar. Every character is unique. Exactly nine square panels. No photographs, no 3D, no typography, no captions or symbols.
```

## Vesna’s mosaic

[vesna.webp](../../dist/v4/art/vesna.webp)

```text
SQUARE flat head-on game texture for an ancient icon fragment. Fill exactly the entire canvas with a beautiful handpainted, truly historic medieval Russian Orthodox Novgorod icon on wood. Original fantasy depiction of the deceased Queen Vesna, regal sorrowful adult woman FRONT FACING, head dead center, large closed eyes with indigo tears, tranquil, elongated thin straight nose, closed mouth, deep copper shadows and prominent fine pale ochre tempera highlight strokes. The eyes are at y=40 percent. Her face is large centered occupying 49 percent of image width with tip of chin at y=73 percent. She wears a dramatically tall red and pearl jeweled ornate high Slavic kokoshnik crown and a black lapis-indigo head veil embroidered with fine gold vines, dark braids, jeweled collar, shoulder cloak red cinnabar. A beautiful huge perfectly circular richly intricate engraved GOLD LEAF nimbus behind her head on a deep golden background inlaid with tiny eight-pointed stars, fine aged crackling. Authentic hand-painted Russian medieval icon is an ancient powerful magical mosaic, thousands of tiny gilded square tesserae, present but subtle texture. Gold black and red. Stylized graphic dark ink contours. NO TEXT OR LETTERS, no real religion text marks or crosses, no frame, no surroundings, absolutely symmetrical, no 3D, no photo-realism. Cut off at shoulders.
```

## Mara’s face

The prompt below produced the earlier [likeness.webp](../../dist/v4/art/likeness.webp). The V4 model now wears [faces/mara.webp](../../dist/v4/art/faces/mara.webp).

```text
Edit the supplied face UV texture of an original female hero for a Slavic mythic video game, as a square, hand-painted medieval Russian Novgorod icon in the egg tempera tradition. STRICT exact positional registration is crucial to this asset. Redraw the exact same woman's face in exactly the same location and scale, down to the pixel. Preserve same forward direction and eye contact, auburn swept-back hair, closed lips, solemn expression, brown eyes, same scar across eyebrow on viewer left, neckline and dark chocolate backdrop. Keep precisely the same contour and UV landmarks (centers of pupils at 37% and 63% horizontally, both at y=47%, bottom of nose at y=61%, lips at y=71%, chin at y=89%), no changes to framing. New style: emphatically flat authentic icon brushwork, like an ancient royal fresco from a Russian Orthodox church. Strong warm ochre, sienna, olive brown flesh shadows, stylised dark almond eyes outlined with dark curved ink lines, dark brown eyebrows, luminous golden irises, long thin straight nose with tiny bone coloured highlight lines, muted cinnabar lips, graphic fine hatching with fine individual pale ivory tempera highlight strokes on cheeks and around eyes. Ascetic, regal, dignified beauty. Stylised and expressive, visibly hand-painted wood gesso, no photorealism. No new shadows across face or giant cracks, no additions, no halo, no ornaments, no new accessories, no text, no frames, no religious symbols. This needs to function as a diffuse flat face map on a 3D mesh.
```

## Brocade and gold thread

[brocade.webp](../../dist/v4/art/brocade.webp)

```text
Create a single SQUARE SEAMLESS tiling texture, flat front orthographic view, of medieval Russian Orthodox gold-thread embroidery on rich dark ruby red velvet brocade, impeccably crisp, intended as a tiling texture for a Slavic fantasy princess's robe in an RPG. Perfectly repeating pattern of graceful scrolling, entwined gold filigree vines with small stylized pointed gold acanthus leaves winding around eight pointed golden star flowers with red centers. Medium scale, four elaborate gold star flowers across the width and four rows, tile every edge with no borders. Delicate filaments, embroidered gold lines and leaves in lyrical flowing intersecting curves. Deep cinnabar red ground covers at least 72% of the image, gold 28%. Exquisite gold highlights, visible tempera brushwork, flat, balanced uniform illumination. No perspective, no wrinkles or folds in the ground, full bleed, no frame, no text, no symbols, no real objects.
```

## Environment atlas

[ground.webp](../../dist/v4/art/ground.webp)

```text
A single professional 3D game texture atlas perfectly filling a horizontal 3:2 canvas. Strict regular GRID OF 3 COLUMNS AND 2 ROWS, each of the 6 SQUARE textures is a separate flat repeating pattern, touching other textures edge-to-edge without frames, gutters, borders or gaps. NO MARGINS. 6 rich handpainted materials for a magical ancient Eastern Slavic world, Russian Orthodox icon panel inspired, intricate egg tempera on wood, strong dark ink crevices, old gilt weathering. Each square is directly overhead, flat, orthographic, EVENLY LIT, no perspective, no cast shadows. TOP LEFT square: closeup scatter of overlapping fallen dark vermilion, amber, copper and brown oak leaves in autumn with fine gold veins, dark red base. TOP CENTER square: weathered very dark midnight lapis-blue slate paving with broken veins of gold leaf and subtle old incised small eight-point star and vine patterns, mood dark. TOP RIGHT: rich dark warm brown cedar wood grain, VERTICAL long fine timber grain and a few copper flecks, antique carved wood. BOTTOM LEFT: dark blue teal water with parallel rippling stylized fine golden wave highlights, tiny spirals of aquamarine. BOTTOM CENTER: bright scarlet and golden ochre autumn maple leaf canopy, graphic repeated star shaped maple leaf forms, very intricate. BOTTOM RIGHT: a field of muted grayish ochre limestone with fine chisel marks, tiny craquelure and worn traces of an old faded low contrast gold Slavic floral fresco. All SHOULD READ AS NATURAL SURFACES even when quite small. Flat hand drawn game tile materials, no surrounding context or environment, no typography, no type, no visible grid lines. Equal-sized swatches in these positions exactly.
```

## Dry brush mask

[brush.webp](../../dist/v4/art/brush.webp)

```text
Generate a seamless game texture: SQUARE flat orthographic close-up of an entire field of vigorously hand-painted MONOCHROME MID-GRAY dry brush gouache painting on an old gesso surface, to be used as a texture map in shaders on 3D models. A patchwork of individual highly visible overlapping chunky painter's brushstrokes, subtle broken bristles at the ends, deliberate, graphic blocks mixed with fine streaks. Each short stroke is a slightly different value of cool gray or warm gray, mostly diagonally angled from lower left to upper right with variation, crossing broad patches. Each stroke approximately 1/8 of the width of the square and 1/25th of height. High-quality, natural, tactile, traditional tempera, coarse scumbled colour values. Value distribution centered around 50 percent gray, dark graphite strokes mixed with light gray scuffing and some cream white marks, uniform average brightness throughout every part of image. Clearly defined PAINTED STROKES. Even ambient flat lighting. Absolutely no light source or shadows, no gradients, no objects, no subject, no scene, no text, no frames, no edges. Easy-to-tile repeating all over texture, fills frame edge to edge.
```

## Opaque paint atlas

[pigments.webp](../../dist/v4/art/pigments.webp)

```text
Make a single SQUARE GAME TEXTURE ATLAS that contains FOUR distinct equal sized square material paintings in a STRICT 2 COLUMN BY 2 ROW grid. Perfect square image. Each quadrant is edge to edge, no seams or whitespace, no borders, no margins. 100% PAINTING. Color, brush direction, and physical texture are the whole subject. Expressive carved, planar, chunky strokes like a magnificent old illustrated storybook, medieval Slavic icon wall painting, lapis lazuli and genuine gold leaf, exceptionally visible broad, energetic dabs of opaque tempera with DRY BRISTLE ends. Slightly angular, flat color facets. Strokes are BIG and readily visible when zoomed out. No 3D render, no grunge, no photographic textures or realism. Orthographic flat even diffuse lighting, no shadows or depth.
TOP LEFT square = abstract SLATE BLUE paint. Deep dark indigo, French ultramarine, dusty periwinkle and a bit of turquoise paint laid over each other in short broad expressive overlapping rough-edged flat chiseled strokes that suggest a painted slab of blue schist ROCK. Some subtle streaks of ochre pigment across. Stay medium dark, richly blue. No stones, no objects or cracks, only abstract painted texture.
TOP RIGHT square = abstract warm OCHRE paint. Buttery cream, pale Naples yellow and honey gold, sienna, buff and dusty rose, muted violet in the deepest shadows, broad cubist directional facets of paint suggesting a sunlit limestone wall. No mortar joints, no cracks, no stones, only paint strokes.
BOTTOM LEFT square = dark ultramarine, marine teal, Persian blue, jade, emerald green impressionistic LAPPING WATER. Broad long undulating bands of flat lyrical, curving, mostly HORIZONTAL calligraphic brushmarks of turquoise and pale blue, occasional subtle long thin gleam of gold. A hand-painted lake filling the square, stylized currents of water only. No horizon, no sky, no boats, no objects, only water.
BOTTOM RIGHT square = dark crimson, carmine, vermilion and russet foliage. Each thick tapered painterly dash is a single leaf of a trailing willow; clusters of loose, broad pointed downward marks, some touches of rich orange, slivers of burnished gold. An allover dense field of falling strokes evoking AUTUMN leaves. No trunk, branches, or background.
Every quadrant must be beautifully hand painted gouache, NOT realistic, completely filled edge to edge, repeating non directional allover texture with consistent tones. Entire image NO text, NO labels, NO symbols, NO surrounding decoration whatsoever.
```
