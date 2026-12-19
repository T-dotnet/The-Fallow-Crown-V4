"""Build the Three Last Gates music and effects bed with a one-thread renderer."""
import argparse
import math
import os
from pathlib import Path
import re
import subprocess
import tempfile
import wave

HERE = Path(__file__).resolve().parent
SCRATCH = Path("/tmp/fg-gates-score")
OUTPUT = Path("/tmp/films/foreshore-score.wav")
FFMPEG = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-threads", "1",
          "-filter_threads", "1", "-filter_complex_threads", "1"]
RATE, FPS, DURATION = 48000, 24, 72


def measure(path, audio=None):
    cmd = FFMPEG + ["-i", str(path), "-af", "ebur128=peak=true:framelog=info",
                    "-f", "null", "-"]
    result = subprocess.run(cmd, input=audio, stderr=subprocess.PIPE, check=True)
    log = result.stderr.decode(errors="replace")
    summary = log.split("Summary:")[-1]

    def read(key):
        return float(re.search(key + r":\s*([+\-0-9.]+)", summary)[1])

    # Momentary values are 400 ms windows ending at the reported clock.
    windows = [(float(t), float(m)) for t, m in
               re.findall(r" t:\s*([\d.]+).*? M:\s*([-\d.]+)", log)]
    return read("I"), read("LRA"), read("Peak"), windows


def check_impacts(wav):
    """Keep the contact in the picture frame after folding stereo to mono."""
    span = int(.04 * RATE)

    def energy(start):
        wav.setpos(start)
        raw = wav.readframes(span)
        mono = stereo = 0
        for i in range(0, len(raw), 6):
            left = int.from_bytes(raw[i:i + 3], "little", signed=True)
            right = int.from_bytes(raw[i + 3:i + 6], "little", signed=True)
            mono += (left + right) ** 2 / 4
            stereo += (left * left + right * right) / 2
        return max(1, mono), max(1, stereo)

    rise, loss = [], []
    for act in (0, 24, 48):
        for hit in (14.25, 17.75, 21.75):
            at = round((act + hit) * RATE)
            before, _ = energy(at - span)
            mono, stereo = energy(at)
            rise.append(10 * math.log10(mono / before))
            loss.append(10 * math.log10(stereo / mono))
            if rise[-1] < 3 or loss[-1] > .75:
                raise ValueError(f"Check the mono impact at {act + hit} seconds")
    print(f"{len(rise)} impacts   minimum rise {min(rise):.1f} dB   maximum mono loss {max(loss):.1f} dB")


def verify(path):
    with wave.open(str(path), "rb") as wav:
        if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth(), wav.getnframes(),
                wav.getcomptype()) != (RATE, 2, 3, RATE * DURATION, "NONE"):
            raise ValueError(f"Unexpected WAV header {wav.getparams()}")
        wav.setpos(RATE * DURATION - 1)
        if len(wav.readframes(1)) != 6:
            raise ValueError("Incomplete last sample")
        check_impacts(wav)
    print(f"{RATE * DURATION:,} stereo sample frames / {FPS * DURATION:,} picture frames")
    pcm, span, peak, windows = measure(path)
    print(f"PCM 24 bit   {pcm:.1f} LUFS   {span:.1f} LU range   {peak:.1f} dBTP")
    if abs(pcm + 16) > .3 or peak > -3:
        raise ValueError("Loudness or dialogue headroom out of range")

    def median(start, end):
        levels = sorted(m for t, m in windows if start + .4 <= t < end)
        if not levels:
            raise ValueError("Missing FFmpeg loudness windows")
        return levels[len(levels) // 2]

    for i, stage in enumerate(("Bridge", "Quarry", "Granary")):
        at = i * 24
        speech = median(at, at + 5.5)
        action = median(at + 5.5, at + 22.5)
        print(f"{stage:8s} median momentary   dialogue {speech:.1f}   action {action:.1f} LUFS")
        if not -35 < speech < action - 5:
            raise ValueError(f"Check the dialogue bed for {stage}")
    encode = FFMPEG + ["-v", "error", "-i", str(path), "-c:a", "aac", "-threads", "1",
                       "-b:a", "160k", "-f", "adts", "pipe:1"]
    aac = subprocess.check_output(encode)
    level, span, peak, _ = measure("pipe:0", aac)
    print(f"AAC 160k     {level:.1f} LUFS   {span:.1f} LU range   {peak:.1f} dBTP")
    if abs(level + 16) > .6 or peak > -2:
        raise ValueError("AAC audition misses loudness or peak target")


def render(out, levels=None):
    SCRATCH.mkdir(parents=True, exist_ok=True)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=SCRATCH) as directory:
        cwd = Path(directory)
        binary = cwd / "gates"
        staged = cwd / "mix.wav"
        subprocess.run([os.environ.get("CXX", "c++"), "-std=c++17", "-O3",
                        str(HERE / "gates.cpp"), "-o", str(binary)], check=True,
                       cwd=cwd, env={**os.environ, "TMPDIR": directory})
        meters = subprocess.check_output([str(binary), str(staged)], cwd=cwd)
        verify(staged)
        if levels:
            levels.parent.mkdir(parents=True, exist_ok=True)
            levels.write_bytes(meters)
        staged.replace(out)
    print(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, default=OUTPUT)
    parser.add_argument("--verify", action="store_true", help="Check a rendered WAV")
    parser.add_argument("--levels", type=Path, help="Keep per-second RMS, sample peak and stereo correlation CSV")
    args = parser.parse_args()
    path = args.output.resolve()
    if args.levels and (args.verify or args.levels.resolve() == path):
        parser.error("Use --levels only when rendering, with a separate CSV path")
    if args.verify:
        verify(path)
    else:
        render(path, args.levels)
