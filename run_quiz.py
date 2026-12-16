#!/usr/bin/env python3
"""Start the quiz on loopback, exposing only the static app files."""
import functools
import http.server
import threading
import webbrowser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
FILES = ("index.html", "questions_data.js", "quiz.css", "quiz.js")


class QuizHandler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        if urlsplit(self.path).path not in ["/" + f for f in FILES] + ["/"]:
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    if (ROOT / "Tong_hop_cau_hoi_CNMT.xlsx").is_file():
        from sync_questions import sync
        sync()
    for name in FILES:
        if not (ROOT / name).is_file():
            raise SystemExit("Missing file: " + name)
    handler = functools.partial(QuizHandler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/index.html"
        print("Quiz:", url, " (Ctrl+C to stop)")
        threading.Timer(0.5, webbrowser.open, args=(url,)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
