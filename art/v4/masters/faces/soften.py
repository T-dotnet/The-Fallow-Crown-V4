"""Quiet the engraved hatching on the portraits, towards Mara's clean washes.

Reads the untouched paintings (the PNG masters here, and compact/ for the
small plates, which have their own registration) and rewrites the shipped
WebPs. Geometry is never moved, so the measured landmarks still hold.
Run from anywhere: python3 art/v4/masters/faces/soften.py
Needs numpy, Pillow and opencv-python-headless.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[3] / 'dist/v4/art'
# Pupil and lip rows of each square, as fractions of its height.
PLATES = {
    'archer-mage': [(.417, .708), (.420, .736)],
    'guard-healer': [(.286, .613), (.376, .665)],
    'smith-scout': [(.349, .645), (.406, .731)],
    'lida': [(.385, .683)],
    'marko': [(.375, .705)],
    'sera': [(.390, .711)],
    'sima': [(.390, .685)],
    'councillor': [(.356, .671)],
    'surveyor': [(.377, .714)],
    'petar': [(.339, .672)],
}


def soften(face, eyes, lips):
    size = face.shape[0]
    s = size / 887
    flat = cv2.bilateralFilter(face, 0, 30, 4.5 * s)
    flat = cv2.bilateralFilter(flat, 0, 22, 7 * s)
    lab = cv2.cvtColor(face, cv2.COLOR_BGR2LAB).astype(np.float32)
    near = cv2.GaussianBlur(lab, (0, 0), 4 * s)
    yy, xx = np.mgrid[0:size, 0:size] / size

    def disc(x, y, r=.03):
        return (xx - x) ** 2 + (yy - y) ** 2 < r * r

    # Skin is whatever matches this face's own cheeks and nose bridge.
    samples = near[disc(.36, eyes + .13) | disc(.64, eyes + .13) | disc(.5, eyes + .07, .022)]
    away = near - np.median(samples, 0)
    away[..., 0] *= .35
    skin = np.clip((26 - np.sqrt((away ** 2).sum(2))) / 12, 0, 1)
    oval = np.clip((1 - ((xx - .5) / .3) ** 2 - ((yy - eyes - .1) / .42) ** 2) * 3, 0, 1)
    skin = cv2.GaussianBlur((skin * oval).astype(np.float32), (0, 0), 3 * s)
    # Drawn lines, creases and freckle clusters keep the painter's mark.
    light = lab[..., 0]
    contrast = np.abs(light - cv2.GaussianBlur(light, (0, 0), 5 * s))
    keep = np.clip((cv2.GaussianBlur(contrast, (0, 0), 2.2 * s) - 11) / 10, 0, 1)
    weight = (skin * (.94 - .62 * keep) + (1 - skin) * .22)[..., None]
    out = face * (1 - weight) + flat * weight
    # A quieter orange wash. Lightness stays as painted.
    out = cv2.cvtColor(np.round(out).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
    out[..., 1] = 128 + (out[..., 1] - 128) * (1 - .07 * skin)
    out[..., 2] = 128 + (out[..., 2] - 128) * (1 - .1 * skin)
    out = cv2.cvtColor(np.round(out).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
    # Crisp the eyes, brows and lips.
    features = np.zeros_like(xx)
    for x, y, rx, ry in [(.345, eyes - .02, .13, .075), (.655, eyes - .02, .13, .075),
                         (.5, lips, .14, .06)]:
        features = np.maximum(features, np.clip((1 - ((xx - x) / rx) ** 2 - ((yy - y) / ry) ** 2) * 2.5, 0, 1))
    out += (out - cv2.GaussianBlur(out, (0, 0), 1.6 * s)) * .55 * features[..., None]
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def export(source, target, rows):
    plate = cv2.cvtColor(np.array(Image.open(source).convert('RGB')), cv2.COLOR_RGB2BGR)
    h = plate.shape[0]
    plate = np.hstack([soften(plate[:, i * h:(i + 1) * h], *row) for i, row in enumerate(rows)])
    Image.fromarray(cv2.cvtColor(plate, cv2.COLOR_BGR2RGB)).save(
        target, 'WEBP', quality=95, method=5, use_sharp_yuv=True)


if __name__ == '__main__':
    for name, rows in PLATES.items():
        export(HERE / (name + '.png'), OUT / 'detail' / (name + '.webp'), rows)
        export(HERE / 'compact' / (name + '.webp'), OUT / 'faces' / (name + '.webp'), rows)
        print(name)
