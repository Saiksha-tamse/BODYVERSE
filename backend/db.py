"""
BODYVERSE Backend - SQLite Relational Database Layer
Stores user profiles, daily logs (meals + lifestyle), physical measurements,
optional daily routines, and AI companion chat history.
"""

import hashlib
import json
import os
import secrets
import sqlite3
from datetime import datetime, timezone

DB_PATH = os.environ.get(
    "BODYVERSE_DB_PATH",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "bodyverse.db"),
)


def _utc_now():
    return datetime.now(timezone.utc).isoformat()


def get_conn():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    conn = get_conn()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS profiles (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT,
                password_hash TEXT,
                age INTEGER,
                height_cm REAL,
                weight_kg REAL,
                gender TEXT,
                fitness_goal TEXT,
                activity_level TEXT,
                is_demo INTEGER DEFAULT 0,
                profile_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS daily_logs (
                id TEXT NOT NULL,
                profile_id TEXT NOT NULL,
                log_date TEXT NOT NULL,
                log_json TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (profile_id, log_date),
                FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS external_logs (
                id TEXT PRIMARY KEY,
                profile_id TEXT NOT NULL,
                log_date TEXT NOT NULL,
                entry_type TEXT NOT NULL,
                entry_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS routines (
                profile_id TEXT PRIMARY KEY,
                routine_json TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS chat_history (
                profile_id TEXT PRIMARY KEY,
                messages_json TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
            );
            """
        )
        # Safe migration for existing databases
        cols = {r["name"] for r in conn.execute("PRAGMA table_info(profiles)").fetchall()}
        if "email" not in cols:
            conn.execute("ALTER TABLE profiles ADD COLUMN email TEXT;")
        if "password_hash" not in cols:
            conn.execute("ALTER TABLE profiles ADD COLUMN password_hash TEXT;")
        conn.commit()
    finally:
        conn.close()


def hash_password(password):
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000).hex()
    return f"{salt}${digest}"


def verify_password(password, stored_hash):
    if not stored_hash or "$" not in stored_hash:
        return False
    salt, expected = stored_hash.split("$", 1)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000).hex()
    return secrets.compare_digest(digest, expected)


def find_profile_by_identifier(identifier):
    ident = (identifier or "").strip().lower()
    if not ident:
        return None
    conn = get_conn()
    try:
        row = conn.execute(
            """
            SELECT * FROM profiles
            WHERE lower(coalesce(email, '')) = ? OR lower(name) = ? OR id = ?
            ORDER BY updated_at DESC LIMIT 1
            """,
            (ident, ident, identifier.strip()),
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def register_user(email, password, state_dict):
    profile = state_dict.get("profile") or {}
    clean_email = (email or "").strip().lower()
    if clean_email:
        existing = find_profile_by_identifier(clean_email)
        if existing:
            raise ValueError("An account with this email already exists. Please log in instead.")

    pid = f"user-{secrets.token_hex(6)}"
    profile_copy = dict(profile)
    profile_copy["email"] = clean_email
    profile_copy["id"] = pid

    state_copy = dict(state_dict)
    state_copy["profile"] = profile_copy
    state_copy["isDemoMode"] = False
    saved = save_full_state(pid, state_copy)

    if password:
        conn = get_conn()
        try:
            conn.execute(
                "UPDATE profiles SET email = ?, password_hash = ? WHERE id = ?",
                (clean_email or None, hash_password(password), pid),
            )
            conn.commit()
        finally:
            conn.close()

    return pid, saved


def authenticate_user(identifier, password):
    row = find_profile_by_identifier(identifier)
    if not row:
        return None, "No account found with that email or name."
    stored_hash = row.get("password_hash")
    if stored_hash:
        if not password or not verify_password(password, stored_hash):
            return None, "Incorrect password. Please try again."
    return row["id"], get_full_state(row["id"])


def _sort_logs_desc(items, key="date"):
    return sorted(items, key=lambda x: x.get(key, ""), reverse=True)


def list_profiles():
    conn = get_conn()
    try:
        rows = conn.execute(
            """
            SELECT p.id, p.name, p.email, p.password_hash, p.age, p.fitness_goal, p.is_demo, p.updated_at,
                   (SELECT COUNT(*) FROM daily_logs d WHERE d.profile_id = p.id) AS logs_count
            FROM profiles p
            ORDER BY p.updated_at DESC
            """
        ).fetchall()
        return [
            {
                "id": r["id"],
                "name": r["name"],
                "email": r["email"] or "",
                "hasPassword": bool(r["password_hash"]),
                "age": r["age"],
                "fitnessGoal": r["fitness_goal"],
                "isDemo": bool(r["is_demo"]),
                "dailyLogsCount": r["logs_count"],
                "updatedAt": r["updated_at"],
            }
            for r in rows
        ]
    finally:
        conn.close()


def get_full_state(profile_id="default"):
    conn = get_conn()
    try:
        p_row = conn.execute("SELECT * FROM profiles WHERE id = ?", (profile_id,)).fetchone()
        if not p_row:
            return {
                "profile": None,
                "dailyLogs": [],
                "externalLogs": [],
                "routine": None,
                "chatHistory": [],
                "isDemoMode": False,
                "profileId": profile_id,
            }

        profile = json.loads(p_row["profile_json"])
        profile["id"] = p_row["id"]

        d_rows = conn.execute(
            "SELECT log_json FROM daily_logs WHERE profile_id = ? ORDER BY log_date DESC",
            (profile_id,),
        ).fetchall()
        daily_logs = _sort_logs_desc([json.loads(r["log_json"]) for r in d_rows])

        e_rows = conn.execute(
            "SELECT entry_json FROM external_logs WHERE profile_id = ? ORDER BY log_date DESC, created_at DESC",
            (profile_id,),
        ).fetchall()
        external_logs = _sort_logs_desc([json.loads(r["entry_json"]) for r in e_rows])

        r_row = conn.execute("SELECT routine_json FROM routines WHERE profile_id = ?", (profile_id,)).fetchone()
        routine = json.loads(r_row["routine_json"]) if r_row else None

        c_row = conn.execute("SELECT messages_json FROM chat_history WHERE profile_id = ?", (profile_id,)).fetchone()
        chat_history = json.loads(c_row["messages_json"]) if c_row else []

        return {
            "profile": profile,
            "dailyLogs": daily_logs,
            "externalLogs": external_logs,
            "routine": routine,
            "chatHistory": chat_history,
            "isDemoMode": bool(p_row["is_demo"]),
            "profileId": profile_id,
        }
    finally:
        conn.close()


def upsert_profile(profile_id, profile_dict, is_demo=False):
    now = _utc_now()
    clean = dict(profile_dict)
    clean["id"] = profile_id
    conn = get_conn()
    try:
        existing = conn.execute("SELECT created_at FROM profiles WHERE id = ?", (profile_id,)).fetchone()
        created_at = existing["created_at"] if existing else now
        conn.execute(
            """
            INSERT INTO profiles (id, name, age, height_cm, weight_kg, gender, fitness_goal, activity_level, is_demo, profile_json, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                age = excluded.age,
                height_cm = excluded.height_cm,
                weight_kg = excluded.weight_kg,
                gender = excluded.gender,
                fitness_goal = excluded.fitness_goal,
                activity_level = excluded.activity_level,
                is_demo = excluded.is_demo,
                profile_json = excluded.profile_json,
                updated_at = excluded.updated_at
            """,
            (
                profile_id,
                clean.get("name", "User"),
                clean.get("age"),
                clean.get("heightCm"),
                clean.get("weightKg"),
                clean.get("gender"),
                clean.get("fitnessGoal"),
                clean.get("activityLevel"),
                1 if is_demo else 0,
                json.dumps(clean),
                created_at,
                now,
            ),
        )
        conn.commit()
        return clean
    finally:
        conn.close()


def save_full_state(profile_id, state_dict):
    profile = state_dict.get("profile")
    if not profile:
        delete_profile_state(profile_id)
        return get_full_state(profile_id)

    is_demo = bool(state_dict.get("isDemoMode", False))
    upsert_profile(profile_id, profile, is_demo=is_demo)

    now = _utc_now()
    conn = get_conn()
    try:
        conn.execute("DELETE FROM daily_logs WHERE profile_id = ?", (profile_id,))
        for log in state_dict.get("dailyLogs") or []:
            log_date = log.get("date")
            if not log_date:
                continue
            conn.execute(
                """
                INSERT OR REPLACE INTO daily_logs (id, profile_id, log_date, log_json, updated_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (log.get("id") or f"log-{log_date}", profile_id, log_date, json.dumps(log), log.get("updatedAt") or now),
            )

        conn.execute("DELETE FROM external_logs WHERE profile_id = ?", (profile_id,))
        for ext in state_dict.get("externalLogs") or []:
            ext_id = ext.get("id") or f"ext-{now}"
            conn.execute(
                """
                INSERT OR REPLACE INTO external_logs (id, profile_id, log_date, entry_type, entry_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (ext_id, profile_id, ext.get("date", ""), ext.get("entryType", "user-reported"), json.dumps(ext), now),
            )

        if state_dict.get("routine") is not None:
            conn.execute(
                """
                INSERT OR REPLACE INTO routines (profile_id, routine_json, updated_at)
                VALUES (?, ?, ?)
                """,
                (profile_id, json.dumps(state_dict["routine"]), now),
            )

        if state_dict.get("chatHistory") is not None:
            conn.execute(
                """
                INSERT OR REPLACE INTO chat_history (profile_id, messages_json, updated_at)
                VALUES (?, ?, ?)
                """,
                (profile_id, json.dumps((state_dict["chatHistory"] or [])[-40:]), now),
            )

        conn.commit()
    finally:
        conn.close()

    return get_full_state(profile_id)


def upsert_daily_log(profile_id, log_dict):
    now = _utc_now()
    log_date = log_dict.get("date")
    if not log_date:
        raise ValueError("Missing log date")
    conn = get_conn()
    try:
        conn.execute(
            """
            INSERT INTO daily_logs (id, profile_id, log_date, log_json, updated_at)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(profile_id, log_date) DO UPDATE SET
                id = excluded.id,
                log_json = excluded.log_json,
                updated_at = excluded.updated_at
            """,
            (log_dict.get("id") or f"log-{log_date}", profile_id, log_date, json.dumps(log_dict), log_dict.get("updatedAt") or now),
        )
        conn.execute("UPDATE profiles SET updated_at = ? WHERE id = ?", (now, profile_id))
        conn.commit()
        return log_dict
    finally:
        conn.close()


def delete_daily_log(profile_id, log_date):
    conn = get_conn()
    try:
        conn.execute("DELETE FROM daily_logs WHERE profile_id = ? AND log_date = ?", (profile_id, log_date))
        conn.commit()
        return True
    finally:
        conn.close()


def add_external_log(profile_id, entry_dict):
    now = _utc_now()
    ext_id = entry_dict.get("id") or f"ext-{int(datetime.now().timestamp() * 1000)}"
    clean = dict(entry_dict)
    clean["id"] = ext_id
    conn = get_conn()
    try:
        conn.execute(
            """
            INSERT OR REPLACE INTO external_logs (id, profile_id, log_date, entry_type, entry_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (ext_id, profile_id, clean.get("date", ""), clean.get("entryType", "user-reported"), json.dumps(clean), now),
        )
        conn.commit()
        return clean
    finally:
        conn.close()


def save_routine(profile_id, routine_dict):
    now = _utc_now()
    conn = get_conn()
    try:
        conn.execute(
            """
            INSERT OR REPLACE INTO routines (profile_id, routine_json, updated_at)
            VALUES (?, ?, ?)
            """,
            (profile_id, json.dumps(routine_dict), now),
        )
        conn.commit()
        return routine_dict
    finally:
        conn.close()


def save_chat_history(profile_id, messages):
    now = _utc_now()
    trimmed = (messages or [])[-40:]
    conn = get_conn()
    try:
        conn.execute(
            """
            INSERT OR REPLACE INTO chat_history (profile_id, messages_json, updated_at)
            VALUES (?, ?, ?)
            """,
            (profile_id, json.dumps(trimmed), now),
        )
        conn.commit()
        return trimmed
    finally:
        conn.close()


def delete_profile_state(profile_id):
    conn = get_conn()
    try:
        conn.execute("DELETE FROM profiles WHERE id = ?", (profile_id,))
        conn.commit()
        return True
    finally:
        conn.close()
