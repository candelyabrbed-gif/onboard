"""Static server with aggressive no-cache headers.

Babel Standalone fetches each .jsx via XHR, and Python's default http.server
sends no cache headers, so browsers cache the JSX indefinitely. That makes
edits invisible until a hard refresh. This wrapper adds Cache-Control: no-store
so every reload pulls fresh files.

Run: python serve.py
"""
import http.server
import socketserver

PORT = 5173
HOST = "127.0.0.1"


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


class ThreadedServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    with ThreadedServer((HOST, PORT), NoCacheHandler) as httpd:
        print(f"Serving with no-cache at http://{HOST}:{PORT}/")
        httpd.serve_forever()
