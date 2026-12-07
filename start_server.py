#!/usr/bin/env python3
"""
BODYVERSE - Local Web Server Launcher
Serves the BODYVERSE Human Digital Twin application on localhost.
"""

import os
import sys
import webbrowser
import http.server
import socketserver

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)


def run():
    os.chdir(DIRECTORY)
    port = PORT
    server = None

    for p in range(PORT, PORT + 20):
        try:
            socketserver.TCPServer.allow_reuse_address = True
            server = socketserver.TCPServer(("", p), Handler)
            port = p
            break
        except OSError:
            continue

    if not server:
        print(f"[-] Could not bind to any port between {PORT} and {PORT + 20}")
        sys.exit(1)

    url = f"http://localhost:{port}"
    print("=" * 65)
    print("  BODYVERSE - Your Life. Your Body. Your Digital Twin.")
    print("  BETATHON 2026 | Fitness Track Prototype")
    print("=" * 65)
    print(f"[*] Serving files from: {DIRECTORY}")
    print(f"[*] Web Server URL:    {url}")
    print("[*] Press Ctrl+C to stop the server.")
    print("=" * 65)

    if "--no-browser" not in sys.argv:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Server stopped.")
        server.server_close()


if __name__ == "__main__":
    run()
