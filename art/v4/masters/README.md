# High-resolution paintings for V4

The [comparison viewer](../../../outputs/v4/Resolution-Upgrade/index.html) reads the old and new images from the project. The PNG masters stay here. The game loads WebP copies from `dist/v4/art/`. The original scene prints remain in `thumbs/` for the chapter list and Gallery. The original cast miniatures remain in use in combat.

## Exports

Run `node tools/export-v4-paintings.cjs` from the project root with sharp available in Node. Individual names work too, for example `node tools/export-v4-paintings.cjs ford mara diary/hound`. The exporter preserves native dimensions for the main plates. The 768 px cards are reduced from their larger masters. Check coverage with `node --test v4-painting-resolution.test.mjs`.

There are 40 wide paintings at 1672 × 941, 42 individual portraits at 1254 × 1254 and two separately composed variants. The square title puts more pixels on Mara and the crane. The portrait Glassfen loading image is 910 × 1729. The original panoramic versions remain available in the Gallery. A high-density display can still enlarge the wide paintings. None of these prints has been enlarged to claim a 4K master.

The [face sheets](faces/README.md) and [material sources](materials/README.md) are exported separately for the renderer. The 104 Diary and illustrated film plates use original game renders, documented in [the capture tool](../../../tools/diary/high-res.cjs).

## Built-in Imagegen edits

Each painting used its original compact print as a reference. Details in the re-inked versions can differ, particularly in faces, foliage and ornaments. All outputs were opaque.

### Valley, Promise, Frontispiece and Ford

The subject in the last sentence changes with the source filename.

> Edit target is the one attached original painting for The Fallow Crown. Restore it as one standalone high definition 16:9 landscape game illustration, 3840 x 2160 output if possible, highest resolution available. This is a meticulous high-resolution re-inking of the very same scene. Match every form, face, pose, proportional placement, horizon, frame crop and all colours of the source. Keep all objects and the naturally dark negative space along the bottom for UI. Reconstruct finer, precise cut details that were lost in the low-resolution print. Clean silhouettes and luminous, very sharp fine gold linework with fine, physically plausible tempera and gesso textures. Preserve this exact Russian Orthodox Novgorod icon painting style combined with hand-printed woodcut engravings. Rich patinated gold leaf with fine punched gold ornament, midnight petrol blue-black, teal, cinnabar and ivory inks. Calm, flat rhythmic composition. No text, no letters, no frame, no overlays. Avoid photorealism, gradients, digital glow or a new interpretation. Fill the entire canvas edge to edge. Preserve the subject, valley, exactly as painted in this reference.

### Remaining 36 location prints

> Edit target is the attached original game painting. Restore the EXACT picture as a standalone high-definition landscape 16:9 painting, highest available native resolution. Carefully re-ink the exact same composition. Preserve every face, costume, silhouette, line of action, count and placement of objects, shapes and framing, colors and lighting. Keep naturally quiet dark space at bottom left for UI. Keep the original Russian Orthodox Novgorod icon painting style combined with a distinctive woodcut print, flat petrol-blue-black, teal, cinnabar, ivory and rich burnished leaf gold. Add the fine hand-cut details lost at the low resolution, tiny punched gold patterns, precise gold leaf hatching and real hand-painted tempera detail. Clean, exceptionally sharp and legible at full screen. Keep handmade texture in broad planes. Do not add people or objects, marks, text, inscriptions, borders or letters. No CGI, 3D or realism. Full bleed to every edge.

### Company and opposing cast

> Edit target is the attached small square in-game portrait. Deliver EXACTLY this same illustration painstakingly repainted as a high resolution 1:1 square original character portrait, highest available native resolution. Restore the tiny missing details. Keep EXACT character identity including age, gender, expression, anatomy, direction of gaze, proportions, silhouette, colours, pose and every detail of the outfit, weapon, and background. Preserve this specific Russian Orthodox icon-inspired ink and watercolour illustration style blending delicate gilded flecks, restrained tempera, fine umber ink contours, paper grain and transparent colour washes. Recover exquisite fine pigment and linework where blurry. Stay true to the reference, edge-to-edge same crop. Do not invent new elements, halos, crosses or accessories. No text, letters, borders, UI, 3D render, photograph, or plastic digital art.

### Title

> Re-ink the same portrait in a crisp new high-resolution SQUARE 1:1 detail plate for the game title. Use the full height and crop away the empty LEFT third of this reference to fit everything on the RIGHT TWO THIRDS into the square. Keep a narrow 7% blank petrol margin to left of the crane, top to bottom. Keep Mara's same downcast face, long auburn braid, red and gold robes, wheat crown and engraved halo, preserve her gentle expression and the exact features. Maintain the large crane looking up at her and the tiny skiff at bottom right tied with one thin red thread, the flooded city turning into her red cloak, and the very same scale, composition and colours of the right two thirds. No new elements. Stay true to this exact Russian Orthodox icon painting style of Novgorod and hand-carved woodcut. Precise hand-cut lines, visible gold leaf texture and punched rosettes, ivory, deep petrol teal and vermilion. No text, no frame, no UI, no photograph. Highest native resolution available.

### Glassfen

> Make the attached wordless painted game illustration a vertical 9:19 tall full-bleed high-resolution portrait version for a phone. Recompose the same scene to fit the vertical canvas. Keep the face and wings of the single white crane swooping from upper left, whole golden halo and belltower in upper centre, the one tiny traveller on the crooked dock in the middle, wavy water, red thread and reeds. Keep the lower 30% relatively quiet, dark petrol with sparse gold ripples for a game interface. Stay true to this exact Russian Orthodox icon painting style of Novgorod and hand-carved woodcut. Precise hand-cut lines, visible gold leaf texture and punched rosettes, ivory, deep petrol teal and vermilion. No text, no frame, no UI, no photograph. Highest native resolution available.

### Crew

> Edit the attached game portrait to restore every detail at high resolution as a 1:1 square icon. Keep the EXACT composition, identity, character, facial proportions, features, clothing, colours, expression, existing circular gold disk and plants of this same portrait. Retain the original Russian Orthodox icon painting style, finest hand-painted egg tempera, warm dark ochre shadows, luminous gold leaf with finely punched details, fine precise contours and burnished wood texture. Resolve missing detail in facial features, hair, embroidery and foliage. No additions, writing, inscription, logos, framing, text, or photography.

### Guest speakers

The additional style reference is the original medic portrait.

> Image 1 is the portrait to restore. Image 2 is a STYLE reference ONLY. Create a single exquisite high-definition square painted character portrait of the person in Image 1, exactly their identity, face, age, scars, expression, skin tone, beard or hair, facing straight forward, same tight close-up. Preserve likeness faithfully. Apply the traditional Russian Orthodox icon painting finish of Image 2, finely brushed warm egg tempera, luminous fine lines, russet and ochre underpainting and delicate highlights. Retain the russet background of image 1 with subtle gilded flecks, no halo. No extra accessories, writing, symbols, borders or text. No photorealism.
