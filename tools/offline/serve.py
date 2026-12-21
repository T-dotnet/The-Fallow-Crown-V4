"""Serve the installed game from loopback only."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent / 'dist'


class Server(ThreadingHTTPServer):
    request_queue_size = 96


class Game(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript',
                      '.webp': 'image/webp', '.woff2': 'font/woff2'}

    def translate_path(self, url):
        path = Path(super().translate_path(url))
        if not path.suffix and not path.exists() and path.with_suffix('.html').is_file():
            return str(path.with_suffix('.html'))
        return str(path)

    def end_headers(self):
        code = Path(urlsplit(self.path).path).suffix in ('', '.html', '.js', '.mjs', '.css')
        self.send_header('Cache-Control', 'no-store' if code else 'no-cache')
        super().end_headers()


if __name__ == '__main__':
    with Server(('127.0.0.1', 8001), partial(Game, directory=str(ROOT))) as server:
        server.serve_forever()
