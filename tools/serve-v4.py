"""Serve the installed V4 game or a working preview on loopback."""
import argparse
import json
import os
import re
import sqlite3
from contextlib import closing
from functools import partial
from pathlib import Path
from urllib.parse import urlsplit

from offline.serve import Game, Server


def wishlist_address(value):
    if not isinstance(value, str):
        return None
    email = value.strip().lower()
    local, _, domain = email.partition('@')
    if not 1 <= len(local) <= 64 or len(email) > 254:
        return None
    if not re.fullmatch(r"[a-z0-9!#$%&'*+/=?^_`{|}~.-]+", local):
        return None
    if local.startswith('.') or local.endswith('.') or '..' in local:
        return None
    labels = domain.split('.')
    if len(labels) < 2 or any(not re.fullmatch(
            r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', part) for part in labels):
        return None
    return email


def join_wishlist(email, web_root):
    # The installer replaces game/ on each refresh. Keep signups outside it.
    default = Path.home() / 'Library/Application Support/The Fallow Crown V4/wishlist.sqlite3'
    db = Path(os.environ.get('FALLOW_WISHLIST_DB', default)).expanduser().resolve()
    if Path(web_root).resolve() in db.parents:
        raise ValueError('The wishlist must be outside the web root.')
    db.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    db.touch(mode=0o600, exist_ok=True)
    with closing(sqlite3.connect(db)) as connection, connection:
        connection.execute('''CREATE TABLE IF NOT EXISTS wishlist (
            email TEXT PRIMARY KEY COLLATE NOCASE,
            joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )''')
        connection.execute('INSERT OR IGNORE INTO wishlist (email) VALUES (?)', (email,))


class Preview(Game):
    """Serve single media ranges so WebKit can probe and seek without a full download."""

    def do_POST(self):
        # Close after each submission, including rejections with an unread body.
        self.close_connection = True

        def reply(status):
            body = json.dumps({'ok': status == 200}).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Connection', 'close')
            self.end_headers()
            self.wfile.write(body)

        if self.path != '/api/wishlist':
            return reply(404)
        if (self.headers.get('Origin') != 'http://' + self.headers.get('Host', '') or
                self.headers.get('Sec-Fetch-Site', 'same-origin') != 'same-origin'):
            return reply(403)
        if self.headers.get_content_type() != 'application/json':
            return reply(415)
        length = self.headers.get('Content-Length', '')
        if not re.fullmatch(r'[0-9]{1,4}', length) or int(length) > 1024:
            return reply(413)
        try:
            data = json.loads(self.rfile.read(int(length)).decode('utf-8'))
        except (ValueError, RecursionError):
            return reply(400)
        email = wishlist_address(data.get('email') if isinstance(data, dict) else None)
        if not email:
            return reply(400)
        try:
            join_wishlist(email, self.directory)
        except (OSError, ValueError, sqlite3.Error):
            return reply(503)
        return reply(200)

    def send_head(self):
        if self.path == '/':
            self.send_response(302)
            self.send_header('Location', '/v4/')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        return super().send_head()

    def is_media(self):
        return Path(urlsplit(self.path).path).suffix.lower() in ('.mp3', '.mp4')

    def end_headers(self):
        if self.is_media():
            self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    def do_GET(self):
        # Unknown, multipart and conditional ranges use the ordinary full response.
        match = re.fullmatch(r'bytes=([0-9]{0,20})-([0-9]{0,20})',
                             self.headers.get('Range', '').strip(), re.I)
        if not match or not any(match.groups()) or 'If-Range' in self.headers or not self.is_media():
            return super().do_GET()

        path = self.translate_path(self.path)
        try:
            media = open(path, 'rb')
        except OSError:
            return super().do_GET()
        with media:
            info = os.fstat(media.fileno())
            size = info.st_size
            first, last = match.groups()
            start = int(first) if first else max(0, size - int(last))
            end = min(int(last), size - 1) if first and last else size - 1
            if start > end:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{size}')
                self.send_header('Content-Length', '0')
                self.end_headers()
                return

            remaining = end - start + 1
            self.send_response(206)
            self.send_header('Content-Type', self.guess_type(path))
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            self.send_header('Content-Length', str(remaining))
            self.send_header('Last-Modified', self.date_time_string(info.st_mtime))
            self.end_headers()
            media.seek(start)
            while remaining:
                block = media.read(min(remaining, 65536))
                if not block:
                    break
                try:
                    self.wfile.write(block)
                except (BrokenPipeError, ConnectionResetError):
                    # A browser can cancel the old range when seeking or closing the film.
                    self.close_connection = True
                    return
                remaining -= len(block)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8004)
    port = parser.parse_args().port
    root = Path(__file__).resolve().parents[1] / 'dist'
    with Server(('127.0.0.1', port), partial(Preview, directory=str(root))) as server:
        print(f'V4 at http://127.0.0.1:{server.server_port}/v4/', flush=True)
        server.serve_forever()
