#!/usr/bin/env python3
"""
BODYVERSE - Full-Stack Web Server Launcher
Starts the Python + SQLite REST Backend and serves the BODYVERSE Frontend.
"""

import os
import sys

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

import server  # noqa: E402


if __name__ == "__main__":
    server.run(open_browser="--no-browser" not in sys.argv)
