"""Capture the native Bellfounder summon and publish a standalone local proof."""
import argparse
import contextlib
import functools
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import threading

from PIL import Image

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[3]
FPS = 24
TAKE = 5.8
COUNT = round(TAKE * FPS)
SECONDS = COUNT / FPS


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


@contextlib.contextmanager
def local_game():
    if os.environ.get('BASE'):
        yield os.environ['BASE'].rstrip('/')
        return
    handler = functools.partial(QuietHandler, directory=str(PROJECT / 'dist'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield 'http://127.0.0.1:' + str(server.server_port)
        finally:
            server.shutdown()
            worker.join()


def run(*cmd, **kwargs):
    subprocess.run(cmd, check=True, cwd=PROJECT, **kwargs)


def capture(directory):
    with local_game() as address:
        env = dict(os.environ, FILM_DIR=str(directory), BASE=address)
        env.pop('PROOF', None)
        run('node', HERE.parent / 'vesna.cjs', env=env)


def inspect_sequence(folder):
    expected = [folder / f'{i:04d}.jpg' for i in range(COUNT)]
    invalid = [p.name for p in expected if not p.is_file() or p.stat().st_size <= 32000]
    if invalid:
        raise ValueError(f'{len(invalid)} missing or empty frames starting at {invalid[0]}')
    sizes, unique = set(), set()
    for path in expected:
        data = path.read_bytes()
        if not data.endswith(b'\xff\xd9'):
            raise ValueError('Truncated JPEG ' + path.name)
        digest = hashlib.sha256(data).digest()
        if digest in unique:
            raise ValueError('Repeated picture ' + path.name)
        unique.add(digest)
        with Image.open(path) as image:
            if image.format != 'JPEG':
                raise ValueError('Unexpected image format ' + path.name)
            sizes.add(image.size)
            image.verify()
    if len(sizes) != 1 or sizes.pop() not in {(1152, 648), (1280, 720)}:
        raise ValueError('Capture must have one consistent 1152×648 or 1280×720 size')
    print(f'{COUNT} unique WebGL frames verified in {folder}', flush=True)


def soundtrack(work):
    cue = work / 'events.json'
    cue.write_text(json.dumps([{'kind': 'vesna', 'time': 0, 'duration': TAKE}]))
    wav = work / 'native.wav'
    run(sys.executable, '-B', PROJECT / 'tools/score/mix.py', cue, str(SECONDS), wav,
        '--offset', '22.2')
    return wav


def encode(folder, wav, movie):
    run('ffmpeg', '-nostdin', '-y', '-hide_banner', '-loglevel', 'error',
        '-framerate', str(FPS), '-threads', '1', '-start_number', '0',
        '-i', folder / '%04d.jpg', '-i', wav, '-frames:v', str(COUNT),
        '-map', '0:v:0', '-map', '1:a:0', '-filter_threads', '1',
        '-vf', 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=pc:out_range=tv,format=yuv420p',
        '-color_primaries', 'bt709', '-colorspace', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-preset', 'slow', '-threads', '1', '-crf', '16',
        '-maxrate', '7600k', '-bufsize', '12300k', '-profile:v', 'high', '-level', '3.1',
        '-af', 'volume=-0.8dB', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
        '-movflags', '+faststart', '-metadata', 'title=Vesna’s Reprieve',
        '-metadata', 'artist=The Fallow Crown', '-metadata', 'comment=Act II • The Winter Scales',
        movie)


def verify_movie(movie):
    info = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams',
                                    '-of', 'json', movie])
    video, audio = json.loads(info)['streams']
    ok = (int(video['nb_frames']) == COUNT and video['r_frame_rate'] == f'{FPS}/1'
          and video['codec_name'] == 'h264' and video['pix_fmt'] == 'yuv420p'
          and video['color_space'] == 'bt709' and audio['codec_name'] == 'aac'
          and audio['channels'] == 2 and int(audio['sample_rate']) == 48000
          and abs(float(video['duration']) - SECONDS) < .001
          and abs(float(audio['duration']) - SECONDS) < .04)
    if not ok:
        raise ValueError('Unexpected movie streams ' + info.decode())
    run('ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-xerror',
        '-threads', '1', '-i', movie, '-f', 'null', '-')


def render(directory, existing):
    directory.mkdir(exist_ok=True, parents=True)
    folder = directory / 'release/live/vesna'
    if not existing:
        capture(directory)
    inspect_sequence(folder)
    with tempfile.TemporaryDirectory(dir=directory, prefix='vesna-mix-') as tmp:
        movie = Path(tmp) / 'vesna.mp4'
        encode(folder, soundtrack(Path(tmp)), movie)
        verify_movie(movie)
        movie.replace(directory / movie.name)
    shutil.copyfile(folder / '0049.jpg', directory / 'vesna.jpg')
    shutil.copyfile(HERE / 'vesna.vtt', directory / 'vesna.vtt')
    print(f'Vesna’s Reprieve • {SECONDS:.3f}s • {directory / "vesna.mp4"}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--existing', action='store_true', help='Use a complete native frame sequence')
    args = parser.parse_args()
    render(Path(os.environ.get('FILM_DIR', '/tmp/films')).resolve(), args.existing)
