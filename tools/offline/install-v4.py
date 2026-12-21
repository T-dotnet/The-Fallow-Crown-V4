"""Install or refresh the current V4 game for this macOS login."""
import os
import plistlib
import shutil
import socket
import subprocess
import time
from http.client import HTTPConnection, HTTPException
from pathlib import Path
from tempfile import TemporaryDirectory


PROJECT = Path(__file__).resolve().parents[2]
LIBRARY = Path.home() / 'Library'
ROOT = LIBRARY / 'Application Support' / 'The Fallow Crown V4'
GAME = ROOT / 'game'
LABEL = 'local.fallowcrown.v4'
PLIST = LIBRARY / 'LaunchAgents' / (LABEL + '.plist')
DOMAIN = f'gui/{os.getuid()}'
ADDRESS = ('127.0.0.1', 8004)


def stage(folder):
    # Keep the complete shared asset tree outside Documents. APFS clones
    # share unchanged blocks but remain available if the checkout moves.
    source = PROJECT / 'dist'
    if not (source / 'v4/index.html').is_file() or any(p.is_symlink() for p in source.rglob('*')):
        raise SystemExit('Expected a complete dist directory without symbolic links.')
    folder.mkdir()
    subprocess.run(['/bin/cp', '-cR', source, folder / 'dist'], check=True)
    (folder / 'tools/offline').mkdir(parents=True)
    for name in ('tools/serve-v4.py', 'tools/offline/serve.py'):
        shutil.copyfile(PROJECT / name, folder / name)
    gallery = folder / 'dist/screens/index.html'
    gallery.write_text(gallery.read_text().replace(
        'https://fallow-crown-cinema.lagpostadi.chatgpt.site/', '/screens/'))
    # The gallery may be staged before the extended reel is exported.
    # In that case show the bundled trailer with its own label.
    reel = folder / 'dist/v4/gallery/reel.mp4'
    if (reel.parent / 'gallery.mjs').is_file() and not reel.exists():
        exported = PROJECT / 'outputs/v4/Extended-Reel/The-Fallow-Crown-V4-Widescreen.mp4'
        # An export in progress can already exist but lack a playable movie.
        probe = shutil.which('ffprobe')
        if exported.is_file() and probe and subprocess.run(
                [probe, '-v', 'error', '-show_entries', 'format=duration', exported],
                capture_output=True).returncode == 0:
            subprocess.run(['/bin/cp', '-c', exported, reel], check=True)
        else:
            subprocess.run(['/bin/cp', '-c', folder / 'dist/v4/visit/trailer.mp4', reel], check=True)
            page = reel.parent / 'index.html'
            page.write_text(page.read_text().replace('Watch reel <span>1:30</span>', 'Watch trailer')
                            .replace('V4 extended reel', 'V4 trailer'))


def verify():
    expected = (GAME / 'dist/v4/index.html').read_bytes()
    for _ in range(120):
        connection = HTTPConnection(*ADDRESS, timeout=2)
        try:
            connection.request('GET', '/v4/')
            response = connection.getresponse()
            if response.status == 200 and response.read() == expected:
                return
        except (OSError, HTTPException):
            pass
        finally:
            connection.close()
        time.sleep(.25)
    raise RuntimeError('The local V4 title screen did not respond.')


def install():
    os.umask(0o077)
    agent = plistlib.dumps(dict(
        Label=LABEL, RunAtLoad=True, KeepAlive=True, ThrottleInterval=3,
        WorkingDirectory=str(GAME),
        ProgramArguments=['/usr/bin/python3', '-B', str(GAME / 'tools/serve-v4.py')]))
    if PLIST.exists() and PLIST.read_bytes() != agent:
        raise SystemExit(f'Unexpected launch agent. Check {PLIST} before updating.')
    if GAME.exists() and not (GAME / 'tools/serve-v4.py').is_file():
        raise SystemExit(f'Unrecognized installation at {GAME}.')
    service = f'{DOMAIN}/{LABEL}'
    loaded = subprocess.run(['launchctl', 'print', service], capture_output=True).returncode == 0
    if not loaded:
        with socket.socket() as probe:
            if probe.connect_ex(ADDRESS) == 0:
                raise SystemExit('Port 8004 is busy. Stop the temporary V4 preview before installing.')

    ROOT.mkdir(parents=True, exist_ok=True)
    PLIST.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=ROOT) as temp:
        new, old = Path(temp) / 'new', Path(temp) / 'old'
        stage(new)
        if not PLIST.exists():
            pending = Path(temp) / PLIST.name
            pending.write_bytes(agent)
            subprocess.run(['plutil', '-lint', pending], check=True)
            pending.replace(PLIST)
        if GAME.exists():
            GAME.rename(old)
        try:
            new.rename(GAME)
            if loaded:
                subprocess.run(['launchctl', 'kickstart', '-k', service], check=True)
            else:
                subprocess.run(['launchctl', 'bootstrap', DOMAIN, PLIST], check=True)
            verify()
        except BaseException:
            if GAME.exists():
                GAME.rename(new)
            if old.exists():
                old.rename(GAME)
                if loaded:
                    subprocess.run(['launchctl', 'kickstart', '-k', service], check=True)
            elif not loaded:
                subprocess.run(['launchctl', 'bootout', service], capture_output=True)
                PLIST.unlink()
            raise
    print('The Fallow Crown V4 is available at http://127.0.0.1:8004/v4/')


if __name__ == '__main__':
    install()
