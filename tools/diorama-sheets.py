"""Lay small paintings side by side on contact sheets for tools/stage-diorama.mjs.

Reads {sheet: [files]} from stdin, relative to the folder given, writes each
sheet as WebP and prints {sheet: [[file, x, y, w, h]]}.
"""
import json, sys
from pathlib import Path
from PIL import Image

root, out = Path(sys.argv[1]), {}
for sheet, files in json.load(sys.stdin).items():
    pictures = [Image.open(root / f).convert('RGBA') for f in files]
    across = max(1, round(len(files) ** .5)) if pictures[0].width == pictures[0].height else 2
    rows = [pictures[i:i + across] for i in range(0, len(pictures), across)]
    canvas = Image.new('RGBA', (max(sum(p.width for p in r) for r in rows), sum(max(p.height for p in r) for r in rows)))
    places, y = [], 0
    for r in rows:
        x = 0
        for p in r:
            canvas.paste(p, (x, y)); places.append([x, y, p.width, p.height]); x += p.width
        y += max(p.height for p in r)
    (root / sheet).parent.mkdir(parents=True, exist_ok=True)
    if canvas.getextrema()[3][0] == 255 and all(p.getextrema()[3][0] == 255 for p in pictures):
        canvas = canvas.convert('RGB')
    # The sheet that also carries the castle pictures is packed harder, to fit.
    quality = 80 if any(f.startswith('siege/') for f in files) else 92
    canvas.save(root / sheet, 'WEBP', quality=quality, method=4)
    out[sheet] = [[f, *place] for f, place in zip(files, places)]
print(json.dumps(out))
