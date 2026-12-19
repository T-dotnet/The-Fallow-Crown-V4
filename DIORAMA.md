# Glassfen: 3D production slice

Open /glassfen-3d.html on the private Riverbank Study site. The original /glassfen.html and Alder Ford entry remain unchanged. The diorama uses a separate browser save and reuses the established Glassfen mission rules.

Play with the highlighted rings, location buttons or keyboard. The camera stays wide for route planning; optional action framing brings spells and attacks closer. The storm changes physical water height, floods the boardwalk, and opens up Lightning and Frost tactics. The WebGL and Canvas renderers share actual three-dimensional meshes, coordinates, and camera projection. Canvas covers devices that refuse WebGL.

Run: node --test camera.test.mjs study.test.mjs glassfen.test.mjs glassfen-3d.test.mjs

Art direction: the existing Glassfen artwork is the composition and palette reference, not the playable map. Match the moss-covered slate, dark water, painted dusk, timber crossing and amber beacon. Treat the current faceted miniatures as a prototype. Next pass: authored character silhouettes, cleaner walk/strike/defeat motion, material and lighting polish, actual-device performance, and outcome presentation. Expand to additional biomes only once that pass holds up.

## Art and UI pass
The art pass adds slate bands, a warmer broken-sunlight side, small painted moss marks, modeled willow fronds, boardwalk rope and timber detail, quieter water highlights, and amber light at the objective. The ink-and-bronze HUD separates Move from Act, previews a route on hover or keyboard focus before committing, and keeps player/round/mission feedback readable.

## Close-up combat and integrated HUD
Battlefield, Mara, Mireling and Thornback are selectable camera views. The action camera establishes the exchange, cuts tight on impact, then returns to planning. Reduced motion keeps planning framing. The gallery can hold a real rendered impact without changing the saved mission. The bottom HUD shows one command family at a time; the figures use narrower proportions, and smooth normals and tilt focus reduce the blocky look. Parry, Dodge and Counter consume an action and resolve through the enemy turn; the original mission route passes no reaction handler and keeps its existing behavior.

### Expedition folio pass
Treat the UI as an expedition folio: objective and turn at the edge,
readable wide planning view, compact command categories and a separate
accessible destination/target list. In cinematic shots, let the board take
precedence. Mara is an understated etched miniature, with elongated garment
seams, a split coat and a tapered face. No oversized toy anatomy. The mire
palette mixes moss, sandstone and violet undertones across the geometry.

### Marsh material pass
Hand-cut fieldstone treads replace standard boxes. Longer curved reeds gather
around slow shallows, where fractured reflections and small lily pads break up
the water. Bark lines, willow sprays, and vertex pigment keep detail visible
during the close camera without baking a flat image over the game board.

### War table interface
A lapis-and-copper UI uses one board action, one review, and explicit
confirmation. Selecting a location never spends a turn or a charge. The
review runs the rules on a copy to report reachable destinations, enemy
damage, spell coverage, and the risk of shocking Mara. Cancel returns to
planning without altering the saved encounter. The renderer shows the
affected tiles on the diorama rather than relying on a text label alone.

### Painted model finish
Fine dabs follow world coordinates on the grass, weathered stone and
boardwalk, so they hold their position as the camera moves. The same
brush tiles feed WebGL mipmaps and the projected canvas terrain cache.
Mara's cloth has a separate weave and sewn gold hem, rather than a
flat paint fill. A warm grazing key against cool shadows gives the
miniature an outdoor light source instead of evenly lit faces.

### Action-first glass and miniature sculpt
The floating glass shows available direct actions. One Techniques disclosure
contains usable spells, reactions, and situational movement, while Options
contains the gallery, replay, and settings. Unavailable skills are not
rendered. Close-up geometry is concentrated on Mara: a higher-density face,
shaped brows and hair strands, and continuous individually shaded cloak folds.

The project-bound `dist/art/glassfen-gouache-atlas.webp` was produced with the
built-in image generator and converted lossily to WebP for browser delivery.
Generation brief: a square 2×2 hand-painted game-material atlas. Upper left
olive, ochre, sage and rust-green mossy heath with dry-gouache strokes from
directly overhead; upper right cool greige ancient shale with mineral purple
streaks and worn dry limestone edges; lower left warm umber and ochre
weathered wood with vertical grain; lower right muted oxblood linen with
pigment in its weave. Even lighting, flat materials, no objects, borders,
text, vignette or painted scene. Keep handcrafted variations in pigment.

### Production finish and icon rail
A compact labelled icon rail groups movement, strikes, Techniques, and End
turn on one line; Options moved into the panel heading. The face is a single
sculpted surface, with cheek, socket and nose contours and small hand-painted
details. The skin is not covered with the stone texture.

`dist/art/glassfen-finishes.webp` is a built-in-image-generator material atlas:
a square 2×2 in flat, evenly lit matte gouache. Upper left has muted horizontal
teal ripples, upper right mottled blue-grey forged iron, lower left sage and
yellow-green willow foliage dabs, and lower right subtly speckled charcoal
leather. It has no objects, horizon, text, borders, or baked directional
shadows. The live renderers map these materials to the meshes rather than
displaying the image as a scene.

### Face paint and portrait inspection
At portrait scale the face uses softer lighting, finer surface normals,
and local hand-placed features: warm cheek and lip glazes, cool eye sockets,
asymmetric brows, eye catchlights and tiny freckles. In the character
selector, choose Mara and press + for the portrait, or − to step back.

### Painted face projection and scenery glaze
The generated asset `dist/art/mara-illustrated-albedo.webp` is a front-facing
orthographic illustrated gouache albedo for a lean adult fantasy miniature,
painted in a handful of broad shapes with muted earth pigments, small hazel
eyes and swept-back chestnut hair. It is not a portrait
overlay: painted landmarks are calibrated to the real head mesh, the sides
blend to skin and the surface is relit in game. Canvas and WebGL both project
the same material, with a fallback if the texture fails. The scenic pass adds
bark accents, scattered painted leaf litter, and a shallow reflecting edge
that follows the water level.

### Unified illustrated palette
`dist/art/glassfen-illustrated-materials.webp` is a built-in-image-generator
material atlas. The requested 3×2 gouache study uses sage and ochre ground,
muted lavender slate, warm bark/wood, petrol-blue water, sage foliage and
grey-sage painted armour in broad shapes, with matte flat light and no props,
text or texture dividers. These swatches replace the fine-grained terrain
and metal samples in both live renderers. They complement the approved
illustrated face and retain the prior cloth weave.

### Canopy routes
The 3D encounter opts into the expanded route and upgrades existing 3D saves
without replacing their turn or inventory. Classic 2D Glassfen retains its
original graph and rules. Cairn Terrace and Crown Lookout sit above the old
ridge; the lookout extends Lightning by a tile. Willow Hollow and Stone
Alcove are actual cover positions: a nearby enemy (one tile away) still sees
Mara, but more distant enemies cannot spot her while the lantern is off.

**Landscape glaze:** Connected sage, ochre, spruce and violet vertex washes
carry pigment across triangulated soil and stone. Water shifts from silt-green
shallows to blue depth; sparse tapered dabs follow the actual terrain or water
surface. The same marks render in WebGL and Canvas. The face projection and
the playable map topology are unchanged.

**Landscape surface atlas:** `dist/art/glassfen-landscape-brushwork.webp` is a
new generated gouache material sheet. Prompt: flat 3×2 albedo sheet with olive
grass, lavender slate, umber willow bark, petrol-blue water, painted willow
leaves and slate steel, all edge-to-edge without perspective or baked lighting.
Only the five environment cells are used. They are isolated, mirrored and
sampled at twice the former working resolution. Character paint and the old
atlas remain available; the old atlas is the environment fallback.

**World-space groundwork:** The terrain mixes overlapping, feathered brush
impressions into one battlefield-sized sheet. A sparse dry-brush coat restores
small marks near the camera without repeating a grid. Willow crowns use
layered drooping mesh sprays rather than round blobs. Nothing changes the
traversable geometry, unit placement or cover computation.

**Slate and willow study:** Slate outcrops have offset bedding profiles,
sheltered dark seams, lit cleavage edges and vertex-painted moss. Willow
trunks and forks are continuous tapering meshes with varied lean, smaller
offshoots and roots embedded against the existing height field. Ground
paint, route locations and the cover rules are unchanged.

**Restored direction:** The River Shrine layout was a local-only study and is
not carried forward. The original battlefield remains intact. Rock lichen is
painted on the actual stone faces including on slopes, with sparse broken
pigment clusters. Willow sprays have rounded leaf edges and separate glazed
undersides, tips and centres rather than flat angular sheets.

**Storybook look** (`glassfen-3d.html?look=storybook`) takes broad cues from
the supplied puppet-film poster: hammered pewter, woven cobalt, golden woods
and textured blue light. It uses original 3D geometry, the existing portrait
and the exact same playable locations. No poster art, lettering, or characters
are included. The generated material sheet
`dist/art/glassfen-storybook-materials.webp` is a six-cell orthographic atlas:
ochre ground, slate, carved bark, blue river, autumn canopy and hammered metal.
The plain URL preserves the previous look. The optional treatment shares saves
since it does not change the campaign or any action.

**Storybook polish:** subdued the strongest material speckles without removing
the weave or hammer marks, added cool fill and soft pewter highlights, and
painted rock contact shade into the ground normals’ existing colour field.
Storybook-only blended rock normals preserve the stone silhouettes but soften
their facets. No map anchors, rules, saves, portrait texture, or default look
were changed.

**Raised armour:** Storybook metal panels now have an off-centre convex face,
rolled rim and smooth normals. The chest has one continuous polished surface;
overlapping shoulder plates and shield edges carry a few irregular chips and
scratches instead of a uniform bright border. Reduced the steel atlas opacity
and raised the leather belt and strap over the new metal. Original Mara,
cloth, face and battle mechanics are unchanged.

**Mireling study:** In Storybook only, `enemy=study` opts into the carved
marsh scavenger instead of the prototype. `focus=mire` frames it on load.
The nose and cheek relief are real mesh. The frontal carved-alder albedo
(`dist/art/mireling-carved-albedo.webp`, generated from a front-on material
prompt for a narrow-eyed, repaired wooden mask) follows the head pose and
blends to the wrapped edge. It is not a flat character card. The layered
waxed cloth, harness, long stride and spit wind-up use the normal combat
render loop and change no damage, collision, saves or routes. Thornback and
the default enemy models remain unchanged.

**Fen Warden:** `?look=storybook&enemy=warden` replaces the prototype
Mireling art with an original humanoid antagonist built on Mara’s
pose, continuous face and forged-plate system. His bronze brigandine,
irregular olive half-cloak, circular buckler, reed badge and polearm are
separate pieces, not a reskin of Mara’s shield-and-sword silhouette.
`&compare=1&focus=mara` and `&compare=1&focus=mire` put the chosen model
in the identical Willow Hollow studio frame without modifying the save.
Switch to Battlefield to play against the new model using the existing
Mireling’s rules. The separately generated `dist/art/fen-warden-albedo.webp`
is an orthographic gouache face study of a weathered adult ferryman; it
moves with the sculpt. Both earlier looks are preserved.
