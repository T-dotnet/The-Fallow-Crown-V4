"""Lossless JPEG coding for a static deployment checkout, preserving each DCT block."""
from pathlib import Path
import subprocess as sp
import sys
import hashlib

checkout = Path(sys.argv[1]).resolve()
screens = checkout / "dist/screens"
assert screens.is_dir() and (checkout / ".openai/hosting.json").is_file()
total = count = 0


def decode(file):
    return hashlib.sha256(sp.check_output(["djpeg", "-dct", "int", "-nosmooth", str(file)])).digest()


for photo in sorted(screens.glob("*.jpg")):
    candidate = photo.with_suffix(".jpeg-staged")
    try:
        # Regenerate scan order and Huffman coding, leaving the quantized
        # coefficients alone. Never ship a change to the original pixel data.
        sp.run(["jpegtran", "-copy", "all", "-optimize", "-progressive", "-outfile",
                str(candidate), str(photo)], check=True)
        saving = photo.stat().st_size - candidate.stat().st_size
        if saving > 0 and decode(photo) == decode(candidate):
            candidate.replace(photo)
            total += saving
            count += 1
    finally:
        candidate.unlink(missing_ok=True)
print(count, "photos, saved", total, "bytes with identical decoded pixels")
