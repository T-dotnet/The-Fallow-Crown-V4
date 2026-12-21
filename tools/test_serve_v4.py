"""Exercise V4 media and wishlist requests without touching a real signup or save."""
import io
import json
import os
import runpy
import sqlite3
import unittest
from contextlib import closing
from http.client import HTTPResponse
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch


Preview = runpy.run_path(str(Path(__file__).with_name('serve-v4.py')))['Preview']


class Connection:
    def __init__(self, data):
        self.request = io.BytesIO(data)
        self.reply = io.BytesIO()

    def makefile(self, mode, *args):
        return self.request

    def sendall(self, block):
        self.reply.write(block)


class WishlistRequests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name, 'dist')
        self.root.mkdir()
        self.db = self.root.parent / 'wishlist.sqlite3'
        config = patch.dict(os.environ, FALLOW_WISHLIST_DB=str(self.db))
        config.start()
        self.addCleanup(config.stop)

    def post(self, email, path='/api/wishlist', origin='http://localhost:8004',
             content_type='application/json'):
        body = json.dumps({'email': email}).encode()
        headers = (f'POST {path} HTTP/1.1\r\nHost: localhost:8004\r\nOrigin: {origin}\r\n'
                   f'Content-Type: {content_type}\r\nContent-Length: {len(body)}\r\n\r\n')
        wire = Connection(headers.encode() + body)
        Preview(wire, ('127.0.0.1', 12345), None, directory=self.root)
        reply = HTTPResponse(Connection(wire.reply.getvalue()))
        reply.begin()
        self.assertEqual(json.load(reply), {'ok': reply.status == 200})
        return reply.status

    def test_persistence_and_duplicate(self):
        self.assertEqual(self.post('  Mara+V4@example.org '), 200)
        self.assertEqual(self.post('mara+v4@example.org'), 200)
        with closing(sqlite3.connect(self.db)) as db:
            self.assertEqual(db.execute('SELECT email FROM wishlist').fetchall(),
                             [('mara+v4@example.org',)])
        self.assertFalse(self.db.stat().st_mode & 0o077)

    def test_invalid_submission(self):
        for value in (None, 4, 'bad', 'a@a', 'a@-domain.net', 'a@domain..org', 'x @a.org',
                      'a@example.org\r\nBcc: b@example.org', 'a' * 65 + '@example.org'):
            self.assertEqual(self.post(value), 400)
        self.assertEqual(self.post('a' * 1100), 413)
        self.assertEqual(self.post('a@example.org', origin='https://other.example'), 403)
        self.assertEqual(self.post('a@example.org', content_type='text/plain'), 415)
        self.assertEqual(self.post('a@example.org', path='/unknown'), 404)
        self.assertFalse(self.db.exists())

    def test_reject_public_storage(self):
        with patch.dict(os.environ, FALLOW_WISHLIST_DB=str(self.root / 'emails.sqlite3')):
            self.assertEqual(self.post('a@example.org'), 503)
        self.assertFalse(list(self.root.iterdir()))


class MediaRequests(unittest.TestCase):
    data = bytes(range(256)) * 520

    def test_root_opens_v4(self):
        for method in ('GET', 'HEAD'):
            wire = Connection(f'{method} / HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n'.encode())
            Preview(wire, ('127.0.0.1', 12345), None)
            reply = HTTPResponse(Connection(wire.reply.getvalue()))
            reply.begin()
            self.assertEqual((reply.status, reply.getheader('Location')), (302, '/v4/'))
            self.assertEqual(reply.read(), b'')

    def request(self, name, byte_range=None):
        with TemporaryDirectory() as folder:
            Path(folder, name).write_bytes(self.data)
            headers = f'Range: {byte_range}\r\n' if byte_range else ''
            wire = Connection(f'GET /{name}?v=4 HTTP/1.1\r\nHost: localhost\r\n{headers}'
                              'Connection: close\r\n\r\n'.encode())
            Preview(wire, ('127.0.0.1', 12345), None, directory=folder)
            reply = HTTPResponse(Connection(wire.reply.getvalue()))
            reply.begin()
            return reply

    def test_probe_and_seeking(self):
        for name in ('prologue.mp3', 'combat.mp4'):
            for spec, start, stop in [('0-1', 0, 2), ('17-66000', 17, 66001),
                                      ('133110-', 133110, len(self.data)),
                                      ('-24', len(self.data) - 24, len(self.data)),
                                      ('133100-999999', 133100, len(self.data))]:
                with self.subTest(name=name, spec=spec):
                    response = self.request(name, 'bytes=' + spec)
                    self.assertEqual(response.status, 206)
                    self.assertEqual(response.getheader('Accept-Ranges'), 'bytes')
                    self.assertEqual(response.getheader('Content-Range'),
                                     f'bytes {start}-{stop - 1}/{len(self.data)}')
                    self.assertEqual(response.read(), self.data[start:stop])

    def test_unavailable_offset(self):
        response = self.request('music.mp3', 'bytes=999999-')
        self.assertEqual(response.status, 416)
        self.assertEqual(response.getheader('Content-Range'), f'bytes */{len(self.data)}')
        self.assertEqual(response.read(), b'')

    def test_full_requests_and_other_game_assets(self):
        for name, spec in [('music.mp3', None), ('map.mjs', 'bytes=0-1'),
                           ('music.mp3', 'bytes=0-1,3-7')]:
            response = self.request(name, spec)
            self.assertEqual(response.status, 200)
            self.assertEqual(response.read(), self.data)


if __name__ == '__main__':
    unittest.main()
