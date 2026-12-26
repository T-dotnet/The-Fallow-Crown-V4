# V5 review · The Fallow Crown

**Pending review.** The working branch is `codex/v5-improvements-review` in
`T-dotnet/The-Fallow-Crown-V4`. The reference build is V5 at
[01e3906](https://github.com/T-dotnet/The-Fallow-Crown-V4/commit/01e3906639316f80f8306e6b98bcb319cbd15a79).
Keep this work separate from the game until the combined result is approved.

## What to compare

| Area | In play | Up close |
| --- | --- | --- |
| Battlegrounds | Follow the safe route and find blocked tiles, flood edges, hazards and objectives before looking at the scenery. Check more than one act. | Keep the ink contours and watercolour washes. Preserve the local stone, timber, water, snow or furnace colours under the new surface detail. |
| Enemies | Identify the enemy type, its facing and the square it occupies. The active unit’s gold halo should remain distinct from ornament. | Compare the profile with the portrait. Check the silhouette, planted feet, gear at the joints, paint in motion, and contact during strikes and falls. |
| Gameplay and UX | Read the objective and turn order, preview an order, cancel it and confirm a different one. Check the action cost, remaining HP, focus and position. | Maintain the ink, gold and vermilion controls. Check touch targets, keyboard focus, text fit, reduced motion and the return from dialogue. |

The [painting notes](../art/v4/PAINTINGS.md#battlefield-watercolours) and
[Glassfen direction](../DIORAMA.md) establish the visual reference.
Use the [packaged V5 campaign](../START-HERE.md#package-the-campaign)
to judge the result. The older unbundled pages can use different models,
materials and interfaces.

## Baseline

- All 2,839 Node tests passed. The art checks decoded 44 gallery previews,
  the five maps, 30 map close-ups, 52 chapter images, the campaign loading
  paintings and all 25 dungeon and siege loading illustrations.
- The eight siege cards loaded at 320, 390, 768 and 1,450 pixels wide. Recovery
  from a short response, interrupted connection and server error also passed.
- The [packager](../tools/stage-diorama.mjs) produced 512 files and
  267,311,182 bytes. The limits are 512 files and 268,435,456 bytes.
  This leaves 1,124,274 bytes and no extra file slots. Measure the combined
  build before considering a release.
- Count a phone test as a 3D pass only when the game canvas has an active
  WebGL 2 context. A successful 2D recovery does not qualify. Chromium touch
  emulation checks the layout and renderer choice. Physical device speed,
  memory pressure and Safari still need separate evidence.
