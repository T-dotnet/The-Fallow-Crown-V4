"""Three Last Gates • words, shot timings and local Kokoro-82M performances."""
import hashlib
import json
import os
from pathlib import Path

for variable in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ[variable] = "1"

import numpy as np
from scipy.io import wavfile

WORK = Path("/tmp/fg-gates-score")
RATE = 24000
# Timings are local to each 5.5 second shot. The full film offsets are
# integer multiples of 24 seconds. Captions stay through the eyeline hold.
LINES = {
    "bridge": (
        (340, 2600, "Veyra", "No one crosses the bridge."),
        (2850, 5350, "Mara", "The water’s reached the beds."),
    ),
    "quarry": (
        (340, 2600, "Petar", "We lit every lamp we had."),
        (2850, 5350, "Petar", "Can you see us from up there?"),
    ),
    "granary": (
        (340, 2600, "Dask", "That grain will feed the city."),
        (2850, 5350, "Mara", "Who counted the quarry?"),
    ),
}
# The four fields follow tools/voices/record.py. Keep the original Mara.
# The other roles are new fictional cast blends in this chapter.
CAST = {
    "Mara": ("bf_emma", "bf_isabella", .18, .92),
    "Veyra": ("bf_lily", "bf_alice", .21, .978),
    "Petar": ("am_puck", "am_echo", .27, .734),
    "Dask": ("am_onyx", "am_fenrir", .14, .886),
}


def signature(text, speaker):
    line = text.replace("’", "'")
    return hashlib.sha256(json.dumps([line, CAST[speaker]]).encode()).hexdigest()


def record():
    from kokoro_onnx import Kokoro
    import onnxruntime as rt
    rt.disable_telemetry_events()
    models = Path(os.environ["KOKORO_DIR"])
    conf = rt.SessionOptions()
    conf.inter_op_num_threads = 1
    conf.intra_op_num_threads = 1
    conf.add_session_config_entry("session.intra_op.allow_spinning", "0")
    session = rt.InferenceSession(str(models / "kokoro-v1.0.int8.onnx"), sess_options=conf,
                                  providers=["CPUExecutionProvider"])
    engine = Kokoro.from_session(session, str(models / "voices-v1.0.bin"))
    WORK.mkdir(exist_ok=True, parents=True)
    for act, lines in LINES.items():
        for i, (start, end, speaker, text) in enumerate(lines):
            first, second, amount, speed = CAST[speaker]
            style = (1 - amount) * engine.get_voice_style(first) + amount * engine.get_voice_style(second)
            lang = "en-gb" if first.startswith("b") else "en-us"
            words = text.replace("’", "'")
            stamp = signature(text, speaker)
            target = WORK / f"{act}-{i}.wav"
            manifest = target.with_suffix(".txt")
            if target.exists() and manifest.exists() and manifest.read_text() == stamp:
                continue
            pcm, rate = engine.create(words, style, speed=speed, lang=lang,
                                      sentence_pause=.26, clause_pause=.09)
            if rate != RATE or not np.isfinite(pcm).all() or len(pcm) < .5 * RATE:
                raise ValueError(f"Bad audio from {speaker}")
            wavfile.write(target, RATE, pcm.astype(np.float32))
            manifest.write_text(stamp)
            print(act, i + 1, speaker, f"{len(pcm) / RATE:.3f} s",
                  engine.tokenizer.phonemize(words, lang), flush=True)


if __name__ == "__main__":
    record()
