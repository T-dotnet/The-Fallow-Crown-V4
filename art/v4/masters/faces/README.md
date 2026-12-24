# Character face paintings

See [Film residents](RESIDENTS.md) for Sera, Sima, the Councillor and the Surveyor.

Imagegen restored the five companion sheets and two film portraits from their compact counterparts in `dist/v4/art/faces/`. Mara's 1254 × 1254 painting comes directly from the original source and keeps its existing UV coordinates. The full-size PNGs here retain the uncropped output. The WebP exports in `dist/v4/art/detail/` use libwebp quality 95, effort 5 and smart chroma subsampling, without resizing.

## Softening

`soften.py` writes the shipped plates for the companions, the townspeople and Petar: it flattens the engraved hatching on skin, eases the orange wash without changing lightness, and sharpens eyes, brows and lips. It reads the PNG masters here and the unaltered compact paintings in `compact/`, so it is safe to run again. Mara is the reference and Dask carries animated overlays matched to his painting; neither is processed. Do not export these plates straight from the masters, or the hatching returns.

## Registration

The three diptychs are 1774 × 887 pixels. Read each square from its top left and follow the measured pupil gap, eye line, nose, lips and chin in `dist/shrine/companion-faces.mjs`. Lida, Marko, Dask and Petar have 1254 × 1254 plates. `dist/shrine/painted-head.mjs` maps their measured marks to the 887-unit facial grid. Dask retains the animated eyelid and mouth overlays used in the Daybreak film. The shader updates the landmarks with the image, so a compact fallback uses its original registration. The sculpt, head pivots and expression controls remain unchanged.

The desktop close-up renderer requests one sheet per character or pair. Battle views, touch devices, low-memory browsers and data saving retain the compact companion paintings. Run `node --test v4-material-detail.test.mjs` from the repository root to check registration and fallback.

## Prompts

### guard-healer.png

Edit target `dist/v4/art/faces/guard-healer.webp`

Use case: precise-object-edit. Image 1 is the edit target. Produce a higher-definition restoration of this exact pigment texture for the same 3D game mesh. Reproduce the supplied painting edge to edge with only finer painted detail. Wide landscape 2:1 atlas with EXACTLY TWO adjoining equally sized square panels, no gutter, seam at 50% of total width, each filling one half of the frame. Aim for 2048 by 1024. Left half exactly Tovin, the stern old man with broad white brows, white beard and upswept moustache. Right half exactly Ana, dark bangs, warm blush and slight closed smile. Keep pupils at height 29.2% on left, 38.1% on right. Each iris centre gap is just under a third of its own square.
Every feature must line up with the original when overlaid. Keep original proportions, head size, age, gaze, warm colour values, exactly frontal level pose, hairline and all existing crops. Do not add margins or zoom out. Match the original hand-painted Russian Orthodox icon-inspired egg tempera, fine brown ink, deliberate angular ochre highlights, warm mineral glazes, same dark brown ground. Resolve crisp fine strands, irises and lashes, clear edges, fine brushwork at print resolution while preserving the original broad shapes and colour. No new decoration, lettering, halos, borders, props, costumes, jewellery, noise, blur, photorealism, render shine or reinterpretation. Output just the flat texture.

### smith-scout.png

Edit target `dist/v4/art/faces/smith-scout.webp`

Use case: precise-object-edit. Image 1 is the edit target. Produce a higher-definition restoration of this exact pigment texture for the same 3D game mesh. Reproduce the supplied painting edge to edge with only finer painted detail. Wide landscape 2:1 atlas with EXACTLY TWO adjoining equally sized square panels, no gutter, seam at 50% of total width, each filling one half of the frame. Aim for 2048 by 1024. Left half exactly the smith, stern dark-brown skin, grey flecked tight hair and beard. Right half exactly the scout, sharp lowered dark brows, dark wavy braids, red-ochre painted slashes across cheeks. Keep pupils at height 35.3% on left, 40.9% on right. Each iris centre gap is just under a third of its own square.
Every feature must line up with the original when overlaid. Keep original proportions, head size, age, gaze, warm colour values, exactly frontal level pose, hairline and all existing crops. Do not add margins or zoom out. Match the original hand-painted Russian Orthodox icon-inspired egg tempera, fine brown ink, deliberate angular ochre highlights, warm mineral glazes, same dark brown ground. Resolve crisp fine strands, irises and lashes, clear edges, fine brushwork at print resolution while preserving the original broad shapes and colour. No new decoration, lettering, halos, borders, props, costumes, jewellery, noise, blur, photorealism, render shine or reinterpretation. Output just the flat texture.

### archer-mage.png

Edit target `dist/v4/art/faces/archer-mage.webp`

Use case: precise-object-edit. Image 1 is the edit target. Produce a higher-definition restoration of this exact pigment texture for the same 3D game mesh. Reproduce the supplied painting edge to edge with only finer painted detail. Wide landscape 2:1 atlas with EXACTLY TWO adjoining equally sized square panels, no gutter, seam at 50% of total width, each filling one half of the frame. Aim for 2048 by 1024. Left half exactly Ivo with copper curls, many freckles and a crooked cheeky toothy grin lifting on the image right. Right half exactly Sela, serious expression, warm umber skin and silvery white curls. Keep pupils at height 41.5% on left, 42.7% on right. Each iris centre gap is just under a third of its own square.
Every feature must line up with the original when overlaid. Keep original proportions, head size, age, gaze, warm colour values, exactly frontal level pose, hairline and all existing crops. Do not add margins or zoom out. Match the original hand-painted Russian Orthodox icon-inspired egg tempera, fine brown ink, deliberate angular ochre highlights, warm mineral glazes, same dark brown ground. Resolve crisp fine strands, irises and lashes, clear edges, fine brushwork at print resolution while preserving the original broad shapes and colour. No new decoration, lettering, halos, borders, props, costumes, jewellery, noise, blur, photorealism, render shine or reinterpretation. Output just the flat texture.

### lida.png

Edit target `dist/v4/art/faces/lida.webp`

Use case: precise-object-edit. Image 1 is the edit target. Produce a higher-definition restoration of this exact pigment texture for the same 3D game mesh. Reproduce the supplied painting edge to edge with only finer painted detail. One square 1:1 image. Aim for 1536 by 1536. Lida exactly as shown, dark wavy hair, green eyes, raised rosy cheeks and open laughing mouth with the same visible upper teeth and tongue. Keep pupils at height 38.7%, at x=37.8% and x=69.1%.
Every feature must line up with the original when overlaid. Keep original proportions, head size, age, gaze, warm colour values, exactly frontal level pose, hairline and all existing crops. Do not add margins or zoom out. Match the original hand-painted Russian Orthodox icon-inspired egg tempera, fine brown ink, deliberate angular ochre highlights, warm mineral glazes, same dark brown ground. Resolve crisp fine strands, irises and lashes, clear edges, fine brushwork at print resolution while preserving the original broad shapes and colour. No new decoration, lettering, halos, borders, props, costumes, jewellery, noise, blur, photorealism, render shine or reinterpretation. Output just the flat texture.

### marko.png

Edit target `dist/v4/art/faces/marko.webp`

Use case: precise-object-edit. Image 1 is the edit target. Produce a higher-definition restoration of this exact pigment texture for the same 3D game mesh. Reproduce the supplied painting edge to edge with only finer painted detail. One square 1:1 image. Aim for 1536 by 1536. Marko exactly as shown, his stern scowl, dark brown eyes, precise cheek scars, hint of stubble and sweeping dark moustache. Keep pupils at height 38%, at x=35.9% and x=67.4%.
Every feature must line up with the original when overlaid. Keep original proportions, head size, age, gaze, warm colour values, exactly frontal level pose, hairline and all existing crops. Do not add margins or zoom out. Match the original hand-painted Russian Orthodox icon-inspired egg tempera, fine brown ink, deliberate angular ochre highlights, warm mineral glazes, same dark brown ground. Resolve crisp fine strands, irises and lashes, clear edges, fine brushwork at print resolution while preserving the original broad shapes and colour. No new decoration, lettering, halos, borders, props, costumes, jewellery, noise, blur, photorealism, render shine or reinterpretation. Output just the flat texture.

### dask.png

Edit target `dist/v4/art/faces/dask.webp`

Use case: precise-object-edit. Image 1 is the edit target. Produce a higher-definition restoration of this exact pigment texture for the same 3D game mesh. Reproduce the supplied painting edge to edge with only finer painted detail. One square 1:1 image. Aim for 1254 by 1254. Oran Dask exactly as shown, his stern scowl, greying brows, long healed scar crossing the eyebrow and cheek on the image left, upward curled white moustache, swept silver hair and close white beard. Keep pupils level at height 34.4%, at x=35.7% and x=67.1%. Keep mouth seam at 69.8% height.
Every feature must line up with the original when overlaid. Keep original proportions, head size, age, gaze, warm colour values, exactly frontal level pose, hairline and all existing crops. Do not add margins or zoom out. Match the original hand-painted Russian Orthodox icon-inspired egg tempera, fine brown ink, deliberate angular ochre highlights, warm mineral glazes, same dark brown ground. Resolve crisp fine strands, irises and lashes, clear edges, fine brushwork at print resolution while preserving the original broad shapes and colour. No new decoration, lettering, halos, borders, props, costumes, jewellery, noise, blur, photorealism, render shine or reinterpretation. Output just the flat texture.

### petar.png

Edit target `dist/v4/art/faces/petar.webp`

Use case: precise-object-edit. Image 1 is the edit target. Produce a higher-definition restoration of this exact pigment texture for the same 3D game mesh. Reproduce the supplied painting edge to edge with only finer painted detail. One square 1:1 image. Aim for 1254 by 1254. Petar exactly as shown, his square rugged face, stern gaze, dark brown curls, dark bushy beard, strong brows with narrow scar across the image left eyebrow and pale texture on the image right cheek. Keep pupils level at height 34.5%, at x=36.5% and x=67%. Keep his quiet closed mouth and lip seam at 68% height.
Every feature must line up with the original when overlaid. Keep original proportions, head size, age, gaze, warm colour values, exactly frontal level pose, hairline and all existing crops. Do not add margins or zoom out. Match the original hand-painted Russian Orthodox icon-inspired egg tempera, fine brown ink, deliberate angular ochre highlights, warm mineral glazes, same dark brown ground. Resolve crisp fine strands, irises and lashes, clear edges, fine brushwork at print resolution while preserving the original broad shapes and colour. No new decoration, lettering, halos, borders, props, costumes, jewellery, noise, blur, photorealism, render shine or reinterpretation. Output just the flat texture.
