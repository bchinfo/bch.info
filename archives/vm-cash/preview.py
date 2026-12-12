"""Serve the extracted site directory using the upstream /opcodes route."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


class OpcodesHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path in ("/", "/opcodes"):
            self.path = "/index.html"
        super().do_GET()


if __name__ == "__main__":
    site = Path(__file__).resolve().parent / "site"
    if not (site / "index.html").is_file():
        raise SystemExit("Extract site.zip into site/ first.")
    print("Open http://127.0.0.1:8137/opcodes", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8137), partial(OpcodesHandler, directory=site)).serve_forever()
