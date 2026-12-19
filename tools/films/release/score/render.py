"""Produce and verify the stereo release mix. Python standard library only."""
import argparse
import os
from pathlib import Path
import re
import subprocess as sp
import tempfile
import wave

HERE = Path(__file__).resolve().parent
SOUNDS = HERE.parents[3] / "dist" / "shrine" / "sound"
FFMPEG = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-threads", "1",
          "-filter_threads", "1"]
RATE, SECONDS, FPS = 48000, 180, 24


def measure(label, path, source=None):
    meter = sp.run(FFMPEG + ["-i", str(path), "-af", "ebur128=peak=true:framelog=verbose",
                             "-f", "null", "-"], input=source, stderr=sp.PIPE)
    summary = meter.stderr.decode(errors="replace").split("Summary:")[-1]
    if meter.returncode:
        raise RuntimeError(summary)
    def value(key):
        return float(re.search(key + r":\s*([+\-0-9.]+)", summary)[1])
    integrated, dynamic, peak = value("I"), value("LRA"), value("Peak")
    print(f"{label}   {integrated:.1f} LUFS   {dynamic:.1f} LU range   {peak:.1f} dBTP")
    if not (-16 <= integrated <= -14 and peak < -1.5):
        raise RuntimeError("Master missed the loudness or true peak specification")


def verify(path, seconds):
    with wave.open(str(path), "rb") as wav:
        if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth(), wav.getnframes()) != (
                RATE, 2, 3, seconds * RATE):
            raise RuntimeError(f"Unexpected PCM stream {wav.getparams()}")
        print(f"{wav.getnframes():,} sample frames, {seconds * FPS:,} picture frames")
    measure("PCM 24 bit", path)
    encoded = sp.check_output(FFMPEG + ["-v", "error", "-i", str(path), "-c:a", "aac",
                                        "-b:a", "160k", "-f", "adts", "pipe:1"])
    measure("AAC 160k  ", "pipe:0", encoded)


def render(out, seconds, levels=None):
    # The binary, assembler output, and validation copy share the destination
    # filesystem. Move the WAV into place only after all checks have passed.
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent, prefix="release-score-") as work:
        program = Path(work) / "answering"
        path = Path(work) / "mix.wav"
        sp.run([os.environ.get("CXX", "c++"), "-std=c++17", "-O3", str(HERE / "answering.cpp"),
                "-o", str(program)], check=True, env={**os.environ, "TMPDIR": work})
        with (Path(work) / "meters.csv").open("w") as log:
            sp.run([str(program), str(path), str(seconds)], cwd=SOUNDS, stdout=log, check=True)
        verify(path, seconds)
        if levels is not None:
            levels.parent.mkdir(parents=True, exist_ok=True)
            levels.write_bytes((Path(work) / "meters.csv").read_bytes())
        path.replace(out)
    print(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, default=Path("/tmp/films/release-score.wav"))
    parser.add_argument("--verify", action="store_true", help="Check an existing master")
    parser.add_argument("--seconds", type=int, default=SECONDS, help="Shorter audition of the opening")
    parser.add_argument("--levels", type=Path, help="Save per-second RMS, sample peak and stereo correlation as CSV")
    args = parser.parse_args()
    if args.seconds != SECONDS and args.output == parser.get_default("output"):
        parser.error("Choose a separate output path for the audition")
    if not 3 <= args.seconds <= SECONDS:
        parser.error("Select a duration between 3 and 180 seconds")
    if args.levels and (args.verify or args.levels.resolve() == args.output.resolve()):
        parser.error("Use --levels with a separate CSV path during a render")
    if args.verify:
        verify(args.output.resolve(), args.seconds)
    else:
        render(args.output.resolve(), args.seconds, args.levels)
