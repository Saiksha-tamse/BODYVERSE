#!/usr/bin/env python3
"""
BODYVERSE Full-Stack Server (Static Frontend + SQLite REST API)
Zero external dependencies — runs with Python 3 standard library.
"""

import http.server
import json
import os
import socketserver
import sys
import urllib.parse
import webbrowser

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BACKEND_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

import db  # noqa: E402


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class BodyverseHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Profile-Id")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _send_json(self, status_code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw else {}

    def _get_profile_id(self, query_params, body=None):
        if query_params and query_params.get("profileId"):
            return query_params["profileId"][0]
        if self.headers.get("X-Profile-Id"):
            return self.headers.get("X-Profile-Id")
        if isinstance(body, dict) and body.get("profileId"):
            return body["profileId"]
        return "default"

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return super().do_GET()

        qs = urllib.parse.parse_qs(parsed.query)
        try:
            if parsed.path == "/api/health":
                profiles = db.list_profiles()
                return self._send_json(
                    200,
                    {
                        "ok": True,
                        "service": "BODYVERSE Backend API",
                        "database": "sqlite3",
                        "profilesCount": len(profiles),
                    },
                )

            if parsed.path == "/api/profiles":
                return self._send_json(200, {"profiles": db.list_profiles()})

            if parsed.path == "/api/state":
                profile_id = self._get_profile_id(qs)
                return self._send_json(200, db.get_full_state(profile_id))

            return self._send_json(404, {"error": "Endpoint not found"})
        except Exception as exc:
            return self._send_json(500, {"error": str(exc)})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return self._send_json(405, {"error": "Method not allowed"})

        qs = urllib.parse.parse_qs(parsed.query)
        try:
            body = self._read_json_body()
            profile_id = self._get_profile_id(qs, body)

            if parsed.path == "/api/auth/register":
                email = body.get("email", "")
                password = body.get("password", "")
                state_payload = body.get("state") or {"profile": body.get("profile")}
                try:
                    pid, saved_state = db.register_user(email, password, state_payload)
                    return self._send_json(201, {"ok": True, "profileId": pid, "state": saved_state})
                except ValueError as err:
                    return self._send_json(409, {"ok": False, "error": str(err)})

            if parsed.path == "/api/auth/login":
                identifier = body.get("identifier") or body.get("email") or ""
                password = body.get("password", "")
                pid, result = db.authenticate_user(identifier, password)
                if not pid:
                    return self._send_json(401, {"ok": False, "error": result})
                return self._send_json(200, {"ok": True, "profileId": pid, "state": result})

            if parsed.path == "/api/profile":
                profile = body.get("profile") if "profile" in body else body
                is_demo = bool(body.get("isDemoMode", False))
                saved = db.upsert_profile(profile_id, profile, is_demo=is_demo)
                return self._send_json(200, {"ok": True, "profile": saved, "profileId": profile_id})

            if parsed.path == "/api/observations":
                entry = body.get("entry") if "entry" in body else body
                saved = db.add_external_log(profile_id, entry)
                return self._send_json(201, {"ok": True, "entry": saved})

            return self._send_json(404, {"error": "Endpoint not found"})
        except Exception as exc:
            return self._send_json(500, {"error": str(exc)})

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return self._send_json(405, {"error": "Method not allowed"})

        qs = urllib.parse.parse_qs(parsed.query)
        try:
            body = self._read_json_body()
            profile_id = self._get_profile_id(qs, body)

            if parsed.path == "/api/state":
                saved = db.save_full_state(profile_id, body)
                return self._send_json(200, saved)

            if parsed.path.startswith("/api/logs/"):
                log_date = parsed.path.split("/api/logs/", 1)[1].strip("/")
                log_entry = body.get("log") if "log" in body else body
                log_entry["date"] = log_entry.get("date") or log_date
                saved = db.upsert_daily_log(profile_id, log_entry)
                return self._send_json(200, {"ok": True, "log": saved})

            if parsed.path == "/api/routine":
                routine = body.get("routine") if "routine" in body else body
                saved = db.save_routine(profile_id, routine)
                return self._send_json(200, {"ok": True, "routine": saved})

            if parsed.path == "/api/chat":
                messages = body.get("messages") if "messages" in body else []
                saved = db.save_chat_history(profile_id, messages)
                return self._send_json(200, {"ok": True, "chatHistory": saved})

            return self._send_json(404, {"error": "Endpoint not found"})
        except Exception as exc:
            return self._send_json(500, {"error": str(exc)})

    def do_PATCH(self):
        return self.do_POST()

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return self._send_json(405, {"error": "Method not allowed"})

        qs = urllib.parse.parse_qs(parsed.query)
        try:
            profile_id = self._get_profile_id(qs)
            if parsed.path == "/api/state":
                db.delete_profile_state(profile_id)
                return self._send_json(200, {"ok": True})

            if parsed.path.startswith("/api/logs/"):
                log_date = parsed.path.split("/api/logs/", 1)[1].strip("/")
                db.delete_daily_log(profile_id, log_date)
                return self._send_json(200, {"ok": True, "date": log_date})

            return self._send_json(404, {"error": "Endpoint not found"})
        except Exception as exc:
            return self._send_json(500, {"error": str(exc)})


def run(open_browser=True):
    db.init_db()
    env_port = os.environ.get("PORT")
    start_port = int(env_port) if env_port else 3000
    server = None
    port = start_port

    if env_port:
        server = ThreadingHTTPServer(("0.0.0.0", port), BodyverseHandler)
    else:
        for p in range(start_port, start_port + 20):
            try:
                server = ThreadingHTTPServer(("", p), BodyverseHandler)
                port = p
                break
            except OSError:
                continue

    if not server:
        print(f"[-] Could not bind to any port starting at {start_port}")
        sys.exit(1)

    url = f"http://localhost:{port}"
    print("=" * 65)
    print("  BODYVERSE Full-Stack Server (Frontend + SQLite REST API)")
    print(f"  Database: {db.DB_PATH}")
    print(f"  URL:      {url}")
    print("  API:      /api/health, /api/state, /api/logs/<date>, /api/profile")
    print("=" * 65)

    if open_browser and not env_port and "--no-browser" not in sys.argv:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Server stopped.")
        server.server_close()


if __name__ == "__main__":
    run()
