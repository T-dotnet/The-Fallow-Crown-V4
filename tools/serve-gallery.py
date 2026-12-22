from functools import partial
from pathlib import Path
from gallery_media import Preview, Server

class Gallery(Preview):
    def do_POST(self):
        self.send_error(405)

    def list_directory(self, path):
        self.send_error(404)

    def send_head(self):
        if self.path.split('?')[0] == '/':
            self.path = '/Gallery.html'
        return super().send_head()

    def parse_request(self):
        if not super().parse_request():
            return False
        if self.headers.get('Host') not in ('127.0.0.1:8006','localhost:8006'):
            self.send_error(403)
            return False
        return True

with Server(('127.0.0.1',8006),partial(Gallery,directory=str(Path(__file__).parent/'public'))) as server:
    server.serve_forever()
