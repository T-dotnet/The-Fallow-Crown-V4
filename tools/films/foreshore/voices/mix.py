"""Lay the six English lines against Three Last Gates at the picture clock."""
from takes import LINES, RATE, WORK, signature
import json
import re
import subprocess as sp
import wave
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, resample_poly, sosfilt

SCORE = Path("/tmp/films/foreshore-score.wav")
OUT = Path("/tmp/films/foreshore-mix.wav")
FF = ["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-y", "-threads", "1",
      "-filter_threads", "1", "-filter_complex_threads", "1"]
PCM = ["-f", "f32le", "-ar", str(RATE), "-ac", "1"]
# Two walls on the causeway, the lip of the quarry and the wooden granary.
REFLECTIONS = {
    "bridge": ((.026, .062), (.051, -.037), (.097, .026), (.117, .011)),
    "quarry": ((.039, .074), (.081, -.051), (.127, .043), (.173, .022)),
    "granary": ((.022, .064), (.048, -.038), (.072, .029), (.103, .013)),
}


def audio(x, args):
    return sp.check_output(FF + ["-v", "error"] + PCM + ["-i", "pipe:0"] + args,
                           input=x.astype("<f4").tobytes())


def rms(x):
    return np.sqrt(np.mean(x.astype(np.float64) ** 2))


def db(x):
    return 20 * np.log10(max(1.e-12, x))


def bounds(x):
    # Five-millisecond energy bins exclude the model's silent leader, while
    # keeping sibilants and stops. These bounds describe the actual line,
    # distinct from the subtitle hold and the trailing room.
    width = RATE // 200
    bins = x[:len(x) // width * width].reshape(-1, width)
    energy = np.sqrt(np.mean(bins ** 2, axis=1))
    active = np.flatnonzero(energy > .013 * max(energy))
    if not len(active):
        raise ValueError("No line to place")
    return active[0] * width, (active[-1] + 1) * width


def shape(x, speaker):
    # Soft consonant control and an independent 14 ms level envelope.
    low = 58 if speaker == "Dask" else 71
    x = sosfilt(butter(2, [low, 10100], btype="bandpass", output="sos", fs=RATE), x)
    if speaker in ("Dask", "Veyra"):
        chest = sosfilt(butter(2, [84, 267], btype="bandpass", output="sos", fs=RATE), x)
        x += (.24 if speaker == "Dask" else .13) * chest
        if speaker == "Dask":
            # Low, gently driven harmonics survive small speakers.
            x += .017 * np.tanh(chest * (1.7 / rms(chest)))
    air = sosfilt(butter(1, 5510, btype="highpass", output="sos", fs=RATE), x)

    def follow(y, ms):
        a = np.exp(-1000 / (ms * RATE))
        return np.sqrt(np.maximum(0, lfilter([1 - a], [1, -a], y * y)))

    x -= air * .398 * np.clip((follow(air, 5) / (follow(x, 5) + 1.e-7) - .38) * 2.4, 0, 1)
    x *= .132 / rms(x)
    x /= np.maximum(1, follow(x, 14) / .163) ** .51
    return .711 * np.tanh(x * (.146 / rms(x)) / .711)


def take(place, i, start, end, speaker):
    if (WORK / f"{place}-{i}.txt").read_text() != signature(LINES[place][i][3], speaker):
        raise ValueError(f"Stale take for {speaker}, run takes.py first")
    rate, pcm = wavfile.read(WORK / f"{place}-{i}.wav")
    if rate != RATE or pcm.ndim != 1 or not np.isfinite(pcm).all():
        raise ValueError(f"Bad take for {speaker}")
    x = pcm.astype(np.float64)
    if speaker == "Veyra":
        x = resample_poly(x, 10, 9)
    if speaker == "Dask":
        x = resample_poly(x, 17, 16)
    left, right = bounds(x)
    seconds = (right - left) / RATE
    # Retain the natural cadence. Only adjust lines close to the edit or
    # especially short questions. WSOLA preserves the cast's vocal pitch.
    pace = max(.916, min(1., seconds / 1.91), seconds / ((end - start - 65) / 1000))
    if pace > 1.12:
        raise ValueError(f"Take needs more time for {speaker}: {seconds:.3f}s")
    if abs(pace - 1) > .005:
        x = np.frombuffer(audio(x, ["-af", f"atempo={pace:.6f}"] + PCM + ["pipe:1"]),
                          dtype="<f4").astype(np.float64)
    x = shape(x, speaker)
    left, right = bounds(x)
    lead = min(round(.029 * RATE), left)
    x = x[left - lead:min(len(x), right + round(.047 * RATE))]
    fade = round(.009 * RATE)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    dry = x
    spoken = bounds(dry)
    taps = REFLECTIONS[place]
    x = np.pad(dry, (0, round(taps[-1][0] * RATE)))
    wall = sosfilt(butter(2, 3680, fs=RATE, output="sos"), dry)
    for lag, g in taps:
        pos = round(lag * RATE)
        x[pos:pos + len(dry)] += wall * g
    at = round(start * RATE / 1000)
    return at, x, round(pace, 4), spoken


def level(x):
    # K-weighted dialogue power, 48 kHz stereo with a centered mono source.
    y = resample_poly(x, 2, 1)
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285],
                [1, -1.69065929318241, .73248077421585], y)
    y = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y)
    return -.691 + 10 * np.log10(2 * np.mean(y * y))


def stamp(ms):
    minutes, rest = divmod(ms, 60000)
    seconds, fraction = divmod(rest, 1000)
    return f"00:{minutes:02d}:{seconds:02d}.{fraction:03d}"


def vtt(clips, path):
    lines = ["WEBVTT", ""]
    for base_ms, scene in clips:
        for start, end, speaker, text in scene:
            lines += [f"{stamp(base_ms + start)} --> {stamp(base_ms + end)}",
                      f"{speaker} — {text}", ""]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def scene(name, base, cues):
    game = np.zeros(round(RATE * 5.5))
    dub = np.zeros_like(game)
    last = 0
    for i, (start, end, speaker, text) in enumerate(LINES[name]):
        at, x, pace, (left, right) = take(name, i, start, end, speaker)
        stop = at + len(x)
        # Match the other in-game films. For the stereo film, level-match
        # individual lines by ear-weighted energy rather than raw sample peak.
        if at < last or stop > len(game) or at + right > (end + 45) * RATE / 1000:
            raise ValueError(f"Edit collides with {name}, {speaker}: {stop / RATE:.3f}s")
        last = stop
        game[at:stop] = x
        gain = 10 ** ((-16.7 - level(x[left:right])) / 20)
        dub[at:stop] = x * gain
        onset = round(float((at + left) / RATE), 3)
        tail = round(float((at + right) / RATE), 3)
        cues.append(dict(scene=name, speaker=speaker, text=text,
                         caption_in=base + start / 1000, caption_out=base + end / 1000,
                         speech_in=round(base + onset, 3), speech_out=round(base + tail, 3),
                         room_out=round(base + stop / RATE, 3), tempo=pace))
        print(f"{name} {speaker}  +{onset:.3f}–{tail:.3f} s  room to +{stop/RATE:.3f}"
              f"  tempo {pace:.3f}  film gain {db(gain):.1f} dB", flush=True)
    target = WORK / f"{name}.mp3"
    audio(game, ["-c:a", "libmp3lame", "-q:a", "2", "-threads", "1", "-map_metadata", "-1",
                 "-write_xing", "1", str(target)])
    decoded = np.frombuffer(sp.check_output(FF + ["-v", "error", "-i", str(target)]
                                           + PCM + ["pipe:1"]), dtype="<f4")
    if len(decoded) != len(game) or np.max(np.abs(decoded)) > .96:
        raise ValueError(f"MP3 duration or levels changed in {name}")
    for start, end, _, _ in LINES[name]:
        a, b = round(start * RATE / 1000), round(end * RATE / 1000)
        if db(rms(decoded[a:b])) < -24 or db(rms(decoded[a-1024:a])) > -45:
            raise ValueError(f"Check silence and speech at {name} {start}")
    vtt([(0, LINES[name])], WORK / f"{name}.vtt")
    return resample_poly(dub, 2, 1)

def add_voice(data, voice, rng):
    # Decode just the 5.5-second scene in fixed-point, apply dither only
    # while the actors speak, and leave the rest of the film bit-identical.
    buf = np.frombuffer(data, np.uint8).reshape(-1, 2, 3).astype(np.int32)
    value = buf[:, :, 0] + (buf[:, :, 1] << 8) + (buf[:, :, 2] << 16)
    value = ((value << 8) >> 8).astype(np.int64)
    dub = voice * (1 << 23)
    dub += (rng.random(len(dub)) - rng.random(len(dub))) * (voice != 0)
    value += np.rint(dub).astype(np.int64)[:, None]
    if np.max(np.abs(value)) > .887 * (1 << 23):
        raise ValueError("Insufficient headroom in dialogue mix")
    return value.astype("<i4").view(np.uint8).reshape(-1, 4)[:, :3].tobytes()


def measure(source, encoded=None):
    cmd = FF + ["-i", str(source), "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"]
    result = sp.run(cmd, input=encoded, stderr=sp.PIPE, check=True)
    summary = result.stderr.decode(errors="replace").split("Summary:")[-1]
    level, peak = [float(re.search(key + r":\s*([-0-9.]+)", summary)[1]) for key in ("I", "Peak")]
    print(f"{'AAC' if encoded else 'WAV'}  {level:.1f} LUFS  {peak:.1f} dBTP", flush=True)
    if not -17 <= level <= -14.5 or peak > -1.5:
        raise ValueError("Check mix headroom")


def mix():
    cues = []
    rng = np.random.default_rng(4113)
    target = WORK / "voiced.wav"
    with wave.open(str(SCORE), "rb") as source, wave.open(str(target), "wb") as out:
        if source.getparams()[:4] != (2, 3, 48000, 3456000):
            raise ValueError("Use the 72-second foreshore score")
        out.setparams(source.getparams())
        for i, name in enumerate(LINES):
            voice = scene(name, i * 24, cues)
            out.writeframesraw(add_voice(source.readframes(len(voice)), voice, rng))
            out.writeframesraw(source.readframes(24 * 48000 - len(voice)))
    with wave.open(str(target), "rb") as check, wave.open(str(SCORE), "rb") as source:
        if check.getparams() != source.getparams():
            raise ValueError("Film duration or PCM format changed")
        for index in range(3):
            offset = index * 24 * 48000 + round(5.5 * 48000)
            check.setpos(offset)
            source.setpos(offset)
            if check.readframes(888000) != source.readframes(888000):
                raise ValueError("Changed audio outside the opening scene")
    vtt([(i * 24000, lines) for i, lines in enumerate(LINES.values())], WORK / "foreshore.vtt")
    (WORK / "foreshore-cues.json").write_text(json.dumps(cues, ensure_ascii=False, indent=2) + "\n")
    measure(target)
    encoded = sp.check_output(FF + ["-v", "error", "-i", str(target), "-c:a", "aac",
                                    "-threads", "1", "-b:a", "160k", "-f", "adts", "pipe:1"])
    measure("pipe:0", encoded)
    target.replace(OUT)
    print(f"Verified 3 game MP3s and {OUT}")


if __name__ == "__main__":
    mix()
