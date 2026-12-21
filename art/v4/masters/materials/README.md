# V4 surface paintings

These are the original 1254 × 1254 PNG paintings behind the compact V4 textures. The corresponding WebPs in `dist/v4/art/detail/` preserve the native dimensions, orientation and framing. Export each directly with libwebp quality 95, effort 5 and smart chroma subsampling.

| Master | Use | Compact side |
| --- | --- | --- |
| `brocade.png` | Gold thread and heraldry | 768 px |
| `brush.png` | Dry brush on cloth, water, stone and skin | 768 px |
| `pigments.png` | Four mirrored pigment swatches outside battle | 1024 px |
| `vesna.png` | Sanctuary mosaic and icon panels | 1024 px |

The high-detail renderer selects these in `dist/shrine/lacquer.mjs`. The combat court keeps the original 1254 × 1254 battle washes. For close views, `dist/v4/scene/tempera.mjs` samples the paint at a second, fourfold scale to pick up fine bristle marks. This adds no extra textures. Battle reflections, small touch screens and the Low setting skip that extra pass.
