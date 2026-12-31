"""Loopback-only website and Android web asset previews."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import unquote, urlsplit
import mimetypes
import re

ROOT = Path(__file__).resolve().parent
APP = ROOT / 'android/app/src/main/assets'
BUNDLE = ROOT / 'android/app/build/generated/website-tools'


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        port = self.server.server_port
        if self.headers.get('Host') not in (f'127.0.0.1:{port}', f'localhost:{port}'):
            return self.send_error(403)
        android = port == 8766
        path = unquote(urlsplit(self.path).path).lstrip('/')
        if (android and not path) or (not android and path == 'mobile'):
            title, src = ('Android web preview', '/calculator-tools.html') if android else ('Mobile website', '/')
            return self.respond(f"""<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
            <title>{title}</title><style>body{{margin:0;background:#e2e8ef;display:grid;place-items:center;height:100dvh}}
            iframe{{width:min(390px,100vw);height:min(844px,100dvh);border:0;background:white;box-shadow:0 8px 35px #18334a33}}</style>
            <iframe title="{title}" src="{src}"></iframe>""".encode(), 'text/html')
        if not path or path.endswith('/'):
            path += 'index.html'
        parts = Path(path).parts
        if (not parts or any(p.startswith('.') or ':' in p for p in parts)
                or parts[0].lower() in ('android', 'android app release 1.0.0', 'tmp', 'outputs')
                or Path(path).suffix.lower() not in '.html .js .css .json .svg .webp .png .jpg .jpeg .ico .woff .woff2 .ttf .gif .pdf .webmanifest .avif .wasm .mjs'.split()):
            return self.send_error(404)
        for base in ([APP, BUNDLE] if android else [ROOT]):
            file = (base / path).resolve()
            if file.is_relative_to(base) and file.is_file():
                data = file.read_bytes()
                source = (ROOT / path).resolve()
                if base == BUNDLE and source.is_relative_to(ROOT) and source.is_file() and source.stat().st_mtime > file.stat().st_mtime:
                    original = data
                    data = source.read_bytes()
                    if file.suffix == '.html' and b'src="app.js"' in original:
                        data = re.sub(rb'<script defer src="assets/js/site-search.js[^"]*"></script>', b'', data)
                        data = data.replace(b'</head>', b'<link rel="stylesheet" href="app.css"><script src="app.js"></script></head>')
                return self.respond(data, mimetypes.guess_type(path)[0] or 'application/octet-stream')
        self.send_error(404)

    def respond(self, data, mime):
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    web, app = [ThreadingHTTPServer(('127.0.0.1', port), Preview) for port in (8765, 8766)]
    Thread(target=app.serve_forever, daemon=True).start()
    web.serve_forever()
