"""
Local API server — runs the exact same handlers Vercel runs, without the Vercel CLI.

    python dev_server.py            # API on http://localhost:3001
    cd frontend && npm run dev      # UI on http://localhost:5173 (proxies /api -> 3001)

Keys are read from .env in the repo root (copy .env.example).
"""
import os, sys, types, importlib
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", 3001))

# Load .env BEFORE importing the handlers — they read keys at import time.
env = ROOT / ".env"
if env.exists():
    for line in env.read_text(encoding="utf-8").splitlines():
        line = line.split(" #", 1)[0].strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

sys.path.insert(0, str(ROOT / "api"))
HANDLERS = {name: importlib.import_module(name).handler
            for name in ("classify", "chat", "tts", "quota")}


class Router(BaseHTTPRequestHandler):
    def _dispatch(self, method):
        parts = urlparse(self.path).path.strip("/").split("/")
        cls = HANDLERS.get(parts[1]) if len(parts) == 2 and parts[0] == "api" else None
        fn = getattr(cls, method, None) if cls else None
        if not fn:
            return self.send_error(404)
        self._send = types.MethodType(cls._send, self)
        fn(self)

    def do_GET(self):  self._dispatch("do_GET")
    def do_POST(self): self._dispatch("do_POST")

    def log_message(self, fmt, *args):
        print(f"  {self.command} {self.path} -> {args[1] if len(args) > 1 else ''}")


if __name__ == "__main__":
    keys = [k for k in ("GROQ_API_KEY", "GEMINI_API_KEY", "SARVAM_API_KEY") if os.environ.get(k)]
    print(f"API on http://localhost:{PORT}  (keys: {', '.join(keys) or 'none - ONNX-only mode'})")
    ThreadingHTTPServer(("127.0.0.1", PORT), Router).serve_forever()
