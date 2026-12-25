"""Pull one finished print from a flat drawing twice its size.

    python3 tools/prints/press.py <drawing.png> <print.webp> [seed]

The edges wander like hand-cut lino, the ink takes unevenly, and the gold
catches the light in small flakes. Needs Pillow and numpy.
"""
import sys
import numpy as np
from PIL import Image

SIZE = (1672, 941)


def grain(rng, shape, cell, vertical=1.0):
    h, w = shape
    small = rng.random((max(2, int(h / cell / vertical)), max(2, int(w / cell)))).astype(np.float32)
    return np.asarray(Image.fromarray(small).resize((w, h), Image.BICUBIC))


def sample(a, x, y):
    h, w = a.shape[:2]
    x, y = np.clip(x, 0, w - 1.001), np.clip(y, 0, h - 1.001)
    i, j = x.astype(np.int32), y.astype(np.int32)
    u, v = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v


def press(source, seed=1):
    rng = np.random.default_rng(seed)
    a = np.asarray(Image.open(source).convert('RGB'), np.float32) / 255
    shape = h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = (grain(rng, shape, 30) - .5) * 4.4 + (grain(rng, shape, 8) - .5) * 1.7
    dy = (grain(rng, shape, 30) - .5) * 4.4 + (grain(rng, shape, 8) - .5) * 1.7
    a = sample(a, x + dx, y + dy)

    light = a @ np.array([.3, .59, .11], np.float32)
    warm = np.clip((a[..., 0] - a[..., 2]) * 2.2 - .5, 0, 1) * np.clip((a[..., 1] - a[..., 2]) * 3 - .3, 0, 1)
    brush = grain(rng, shape, 22, .16) * .5 + grain(rng, shape, 5, .5) * .5 - .5
    fine = grain(rng, shape, 2.6) - .5
    # Broad ink is mottled. Gold leaf is flecked and brighter where it folds.
    a *= (1 + brush * .26 + fine * .17 + warm * fine * .42)[..., None]
    a += (warm * np.clip(grain(rng, shape, 4) - .74, 0, 1) * 1.5)[..., None] * np.array([1, .86, .45], np.float32)
    # Little gaps in the ink over light ground, and paper through the dark.
    gap = (grain(rng, shape, 5, .5) > .93) & (light > .5)
    a[gap] *= .52
    fleck = (grain(rng, shape, 4) > .966) & (light < .2)
    a[fleck] += np.array([.1, .085, .035], np.float32)

    out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize(SIZE, Image.LANCZOS)
    b = np.asarray(out, np.float32) / 255
    soft = np.asarray(out.resize((SIZE[0] // 2, SIZE[1] // 2), Image.BOX).resize(SIZE, Image.BICUBIC), np.float32) / 255
    b = np.clip(b + (b - soft) * .4, 0, 1)
    return Image.fromarray((b * 255).astype(np.uint8))


if __name__ == '__main__':
    press(sys.argv[1], int(sys.argv[3]) if len(sys.argv) > 3 else 1).save(sys.argv[2], quality=86, method=6)
