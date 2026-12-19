"""Check native game contacts in the master or a film mux, with NumPy."""
import argparse
from functools import lru_cache
from pathlib import Path
import re
import subprocess as sp

import numpy as np

from render import FFMPEG, FPS, HERE, RATE, SOUNDS

FRAME = RATE // FPS


@lru_cache(maxsize=32)
def mono(path):
    data = sp.check_output(FFMPEG + [
        "-v", "error", "-i", str(path), "-map", "0:a:0", "-vn",
        "-ar", str(RATE), "-ac", "1", "-f", "f32le", "pipe:1"])
    return np.frombuffer(data, dtype="<f4")


def contacts():
    # Keep one schedule. The soundtrack's contact calls use numeric literals.
    source = (HERE / "locations.hpp").read_text()
    events = re.findall(r'contact\(\s*([\d.]+)\s*,\s*"([a-z-]+)"\s*,([^)]*)\)', source)
    if not events or len(events) != source.count("contact("):
        raise ValueError("Check the contact schedule in locations.hpp")
    for pos, name, args in events:
        duration, _, *extra = [float(v.strip().rstrip("f")) for v in args.split(",")]
        speed = extra[0] if extra else 1.0
        yield float(pos), name, duration, speed


def align(mix, pos, name, duration, speed):
    # Compare about 170 ms of the weapon, including 16 ms before impact.
    # A first difference rejects sustained musical pitches that could
    # produce several nearly identical correlation peaks one cycle apart.
    length, lead, guard = 8192, 768, 3 * FRAME
    start = round(pos * RATE) - lead
    action = mono(SOUNDS / (name + ".mp3"))
    x = (np.arange(length) - lead) * speed + .46 * duration * RATE
    reference = np.diff(np.interp(x, np.arange(len(action)), action))
    excerpt = np.diff(mix[start - guard:start + length + guard].astype(np.float64))
    if len(excerpt) != len(reference) + 2 * guard:
        raise ValueError(f"No audio around {pos} s")
    n = 1 << (len(excerpt) + len(reference) - 1).bit_length()
    product = np.fft.rfft(excerpt, n) * np.fft.rfft(reference, n).conj()
    match = np.fft.irfft(product, n)[:2 * guard + 1]
    power = np.cumsum(np.r_[0., excerpt**2])
    energy = power[len(reference):] - power[:-len(reference)]
    corr = match / np.sqrt(np.maximum(energy * np.dot(reference, reference), 1.e-20))
    peak = int(np.argmax(corr))
    return peak - guard, corr[peak]


def check(path):
    mix = mono(path)
    errors, weak = [], []
    for pos, name, duration, speed in contacts():
        lag, strength = align(mix, pos, name, duration, speed)
        print(f"{pos:7.3f}s   {name:10}  {lag:+6d} samples   r = {strength:.3f}")
        errors.append(abs(lag))
        if strength < .12:
            weak.append((pos, name))
    print(f"{len(errors)} contacts, maximum offset {max(errors)} samples")
    if weak or max(errors) > FRAME // 2:
        raise RuntimeError(f"Check alignment against picture. Weak matches {weak}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", nargs="?", type=Path, default=Path("/tmp/films/release-score.wav"))
    check(parser.parse_args().file)
