# Film residents in V4

Sera, Sima, the Councillor and the Surveyor now use the same ink and watercolour treatment as Mara. The built-in Imagegen tool used each original `dist/shrine/art/portrait-<name>.webp` as image 1 and `dist/v4/art/faces/mara.webp` as image 2. The original portraits remain available to earlier editions.

Keep the 1254 × 1254 PNGs in this directory. Export them with Sharp as WebP at quality 95, effort 5 and smart chroma subsampling in `dist/v4/art/detail/`. For the compact version resize to 887 × 887 and export at quality 91 in `dist/v4/art/faces/`. Both sizes have the same crop.

Measure the pupil centreline, nose, lip seam, half pupil separation and the four vertical landmarks on the master. Update `closeStudies` in `dist/shrine/painted-head.mjs` when replacing a painting. The shader converts the coordinates to its 887-unit chart for both resolutions. The hair, headwear and earrings are geometry in `dist/varda/film-residents.mjs`. Check both sides of the moving jaw against the neck colours in `dist/shrine/speaker-carving.mjs`.

Each V4 head has its own profile. Keep the companion rig’s uniform head scale. The `residentMarks` table in `dist/shrine/painted-head.mjs` registers the painting and the fallback drawing to the relief. Vertical distances are millimetres above the chin. Half pupil separation is measured on the grid before applying the skull width from `cast-portrait.mjs`.

| Character | Eyes | Nose | Lip seam | Half pupil separation | Skull width factor |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sera | 116 | 78 | 45 | 39.5 | 0.916 |
| Sima | 114 | 78 | 44 | 38 | 1.018 |
| Councillor | 118 | 76 | 41 | 35.5 | 1.025 |
| Surveyor | 117 | 77 | 43 | 37.5 | 0.975 |

The Councillor’s beard wraps under the jaw. It samples the lower part of the same plate with separate UVs. Keep the lip seam visible between the moustache and beard. Check Sima’s flour mark and the Surveyor’s cheek scar as the temple curls turn past them.

Run `node --test v4-material-detail.test.mjs film-resident-detail.test.mjs speaker-carving.test.mjs cinema-aftermath.test.mjs varda-film-stage.test.mjs` from the project root. Watch Sera read the ledger in *Eighteen Houses* and compare the cut to Mara. In Act III check Sima in *The Price of a Portrait* at 6.9 s, the Councillor in *Eighteen Answers* at 13.6 s and *The Crown for an Hour* at 10.65 s, and the Surveyor in *The Second Survey* at 15.4 s.

## Shared prompt

Substitute the appropriate paragraph below for `SUBJECT`.

Style transfer. A single SQUARE hand-painted diffuse face texture for a 3D tactical RPG. Image 1 is the head to repaint. Match its exact identity, age, expression, feature positions, straight-on symmetrical orientation, scale and very tight crop. Image 2 is the style reference ONLY. Make it look drawn by the exact same artist as image 2. Render in expressive ink and luminous watercolour on warm textured cotton paper with the fine angular strokes and rich warm mineral colours of Novgorod icon tempera. Bold clean tapered dark contours, striking large clear almond eyes with bright sclera, tiny white catchlights, crisp edges on dark irises and brows. Light-catching honey ochre brow, nose and cheek planes, dry brush terracotta and rose washes, delicate pale hatching, broad graphic shadows. Strong design that reads when tiny. Use the luminous value range and ink contrast of image 2. The result must be unmistakably illustrated and stylized. Avoid photographs, pores, oily gradients, 3D rendering, airbrush, dull or shadowed skin.
SUBJECT
Face centreline vertical, both pupils level looking straight into the camera. No tilt. Even lighting. Fill the square edge to edge with ONE head like image 1, hair cropped off at the top, just a sliver of neck. Keep clear skin on the forehead and temples. Plain warm dark brown ground in the corners. No clothing, headwear, jewellery, text, border, halo or props. Do not transfer the redhead, scar or hair style from image 2.

### sera.png

Sera the scribe. A young adult woman with warm sun-kissed copper-ochre complexion, scattered freckles, cool grey-blue almond eyes framed by emphatic black upper lashes, sharply arched dark brows, fine nose and full terracotta lips held together in a quiet, intelligent half-smile. Her very dark wavy hair has a single unmistakable silver-white lock above the viewer's left temple. Preserve the small indigo ink stain on the cheek on the viewer’s left. No cuts or scars. Her irises centred around (36%,40%) and (66%,40%), nose tip at 57%, lip seam at 72%, chin at 92%.

### sima.png

Sima the baker. Warm friendly mature woman with plump rosy cheeks, soft laugh lines, light smudge of white flour on the cheek on viewer’s right, ginger curls, cinnamon freckles and an unmistakable soft closed-lip smile. Kind expressive amber-brown eyes. No scar. Irises around (36%,40%) and (66%,40%), nose tip 56%, lip seam 70%, chin 93%.

### councillor.png

Elderly male councillor. Stern, craggy, weathered with sweeping silver eyebrows, hooded grey-green eyes, full grey-white moustache and turned grey-white beard. A blunt strong nose and deep forehead furrows. Grave closed mouth. No scar. Irises around (37%,38%) and (66%,38%), nose tip 56%, lip seam 70%, chin 95%.

### surveyor.png

Adult male surveyor. Serious, strong and lean with an intent gaze, thick dark swept eyebrows, deep umber eyes, dark brown wavy hair, short dark moustache and close cropped beard with a small pointed soul patch. Small pale diagonal scar on viewer-right cheek only. Irises around (36%,39%) and (66%,39%), nose tip 56%, closed lip seam 71%, chin 94%.
