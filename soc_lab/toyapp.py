"""The toy web app for Case 4: a tiny login page on 127.0.0.1 only.

It uses YOUR file my_fixes/case04_login.py for the two security decisions:
is_valid_username(name) and check_login(db, username, password). The user
table lives in memory (sqlite3), so nothing is saved and nothing real is at risk.

    python3 toyapp.py attack <login.py> <seed>   run the attack, write access.log and app.log here
    python3 toyapp.py check  <login.py> <seed>   run the attack again and test the fix; prints JSON

The lab runs these for you (python3 soc_lab/lab.py attack 4 / check 4).
"""
import hashlib
import http.server
import importlib.util
import json
import random
import secrets
import sqlite3
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request
from datetime import timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import logmaker as lm  # noqa: E402

WORDS = ["maple", "river", "copper", "lantern", "orbit", "pepper", "harbor", "velvet", "cobalt", "meadow"]
PAYLOADS = ["admin' --", "' OR '1'='1' --", "' OR 1=1 --"]
GOOD_NAMES = ["alice", "bob", "admin", "erin_2", "farah99"]
BAD_NAMES = PAYLOADS + ["", "al", "x" * 21, "bob smith", "carol;", 'dmitri"', "Robert'); DROP TABLE users;--"]


def sha256(text):
    return hashlib.sha256(text.encode()).hexdigest()


def load_login(path):
    spec = importlib.util.spec_from_file_location("case04_login", str(path))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def make_db(rng):
    passwords = {u: "%s-%s-%d" % (rng.choice(WORDS), rng.choice(WORDS), rng.randint(10, 99))
                 for u in ("admin", "alice", "bob")}
    db = sqlite3.connect(":memory:", check_same_thread=False)
    db.execute("CREATE TABLE users (username TEXT PRIMARY KEY, password_hash TEXT, role TEXT)")
    for user, pw in passwords.items():
        db.execute("INSERT INTO users VALUES (?, ?, ?)", (user, sha256(pw), "admin" if user == "admin" else "staff"))
    db.commit()
    return db, passwords


FORM = (b"<!doctype html><title>Acme staff portal</title><h1>Acme staff portal</h1>"
        b"<form method=post action=/login><input name=username><input name=password type=password>"
        b"<button>Sign in</button></form>")


class App:
    """State shared by the request handler: the database, sessions, a fake clock and the logs."""

    def __init__(self, login, db, rng, start):
        self.login, self.db, self.rng = login, db, rng
        self.sessions = {}
        self.clock = lm.at(start)
        self.access, self.app = [], []

    def tick(self):
        self.clock += timedelta(seconds=self.rng.randint(1, 4))
        return self.clock

    def note(self, level, text):
        self.app.append("%s %-5s %s" % (self.clock.strftime("%Y-%m-%d %H:%M:%S"), level, text))


class Handler(http.server.BaseHTTPRequestHandler):
    server_version = "AcmePortal/0.9"
    sys_version = ""

    def log_message(self, *args):
        pass  # we write our own access log

    @property
    def app(self):
        return self.server.app

    def client(self):
        return self.headers.get("X-Lab-Client") or self.client_address[0]

    def reply(self, status, body, cookie=None):
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        if cookie:
            self.send_header("Set-Cookie", "session=%s; HttpOnly" % cookie)
        self.end_headers()
        self.wfile.write(body)
        self.app.access.append(lm.access_line(self.app.clock, self.client(), self.command, self.path, status,
                                              len(body), agent=self.headers.get("User-Agent", "-")))

    def do_GET(self):
        self.app.tick()
        if self.path == "/":
            return self.reply(200, FORM)
        if self.path == "/admin/export":
            token = (self.headers.get("Cookie") or "").replace("session=", "").strip()
            user = self.app.sessions.get(token)
            if user == "admin":
                rows = self.app.db.execute("SELECT username, role FROM users").fetchall()
                self.app.note("WARN", "export of %d user records by user=admin client=%s" % (len(rows), self.client()))
                body = "\n".join("%s,%s" % r for r in rows).encode()
                return self.reply(200, body)
            self.app.note("INFO", "export refused client=%s" % self.client())
            return self.reply(403, b"Forbidden")
        return self.reply(404, b"Not found")

    def do_POST(self):
        self.app.tick()
        if self.path != "/login":
            return self.reply(404, b"Not found")
        size = min(int(self.headers.get("Content-Length") or 0), 10000)
        form = urllib.parse.parse_qs(self.rfile.read(size).decode("utf-8", "replace"))
        username = (form.get("username") or [""])[0]
        password = (form.get("password") or [""])[0]
        who = "typed=%r client=%s" % (username, self.client())
        try:
            if not self.app.login.is_valid_username(username):
                self.app.note("INFO", "login rejected: bad username " + who)
                return self.reply(400, b"Bad username")
            user = self.app.login.check_login(self.app.db, username, password)
        except Exception as e:  # the app must survive whatever the student's code does
            self.app.note("ERROR", "login crashed: %s: %s %s" % (type(e).__name__, e, who))
            return self.reply(500, b"Server error")
        if user:
            token = secrets.token_hex(8)
            self.app.sessions[token] = user
            self.app.note("INFO", "login ok user=%s %s" % (user, who))
            return self.reply(200, ("Welcome, %s" % user).encode(), cookie=token)
        self.app.note("INFO", "login failed " + who)
        return self.reply(401, b"Wrong username or password")


class Server:
    """Starts the app on 127.0.0.1 with a free port, in a background thread."""

    def __init__(self, app):
        self.httpd = http.server.HTTPServer(("127.0.0.1", 0), Handler)
        self.httpd.app = app
        self.base = "http://127.0.0.1:%d" % self.httpd.server_address[1]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()

    def stop(self):
        self.httpd.shutdown()
        self.httpd.server_close()

    def send(self, method, path, form=None, client="127.0.0.1", cookie=None, agent=None):
        data = urllib.parse.urlencode(form).encode() if form is not None else None
        req = urllib.request.Request(self.base + path, data=data, method=method)
        req.add_header("X-Lab-Client", client)
        req.add_header("User-Agent", agent or lm.BROWSERS[0])
        if cookie:
            req.add_header("Cookie", "session=" + cookie)
        try:
            with urllib.request.urlopen(req, timeout=5) as r:
                set_cookie = r.headers.get("Set-Cookie") or ""
                token = set_cookie.split(";")[0].replace("session=", "") or None
                return r.status, r.read().decode("utf-8", "replace"), token
        except urllib.error.HTTPError as e:
            return e.code, e.read().decode("utf-8", "replace"), None


ATTACK_AGENT = "python-requests/2.32.3"


def office_traffic(srv, rng, passwords):
    for user in ("alice", "bob"):
        ip = "10.20.%d.%d" % (rng.randint(1, 9), rng.randint(2, 250))
        agent = rng.choice(lm.BROWSERS)
        srv.send("GET", "/", client=ip, agent=agent)
        if user == "bob":
            srv.send("POST", "/login", {"username": user, "password": "wrong-guess"}, client=ip, agent=agent)
        srv.send("POST", "/login", {"username": user, "password": passwords[user]}, client=ip, agent=agent)


def run_attack(login_path, seed):
    rng = random.Random(seed)
    db, passwords = make_db(rng)
    app = App(load_login(login_path), db, rng, rng.randint(600, 2400))
    srv = Server(app)
    attacker = rng.choice(["203.0.113.", "198.51.100.", "192.0.2."]) + str(rng.randint(2, 250))
    story = []
    try:
        office_traffic(srv, rng, passwords)
        srv.send("GET", "/", client=attacker, agent=ATTACK_AGENT)
        for guess in ("admin", "password123"):
            srv.send("POST", "/login", {"username": "admin", "password": guess}, client=attacker, agent=ATTACK_AGENT)
        story.append("Tried admin/admin and admin/password123 from %s. No luck." % attacker)
        token = None
        for p in PAYLOADS:
            status, _, token = srv.send("POST", "/login", {"username": p, "password": "x"}, client=attacker,
                                        agent=ATTACK_AGENT)
            if status == 200:
                story.append("Typed %r as the username. The app let me in (HTTP 200)." % p)
                break
            story.append("Typed %r as the username. Refused (HTTP %d)." % (p, status))
        if token:
            status, body, _ = srv.send("GET", "/admin/export", client=attacker, cookie=token, agent=ATTACK_AGENT)
            if status == 200:
                story.append("Downloaded /admin/export: %d user records. Thanks." % len(body.splitlines()))
        else:
            story.append("Every trick was refused. The hole looks closed.")
    finally:
        srv.stop()
    return story, app, passwords


def cmd_attack(login_path, seed):
    story, app, _ = run_attack(login_path, seed)
    Path("access.log").write_text("\n".join(app.access) + "\n", encoding="utf-8")
    Path("app.log").write_text("\n".join(app.app) + "\n", encoding="utf-8")
    print(json.dumps({"story": story}))


def cmd_check(login_path, seed):
    """Attack again, then test the fix directly. Prints JSON: {"ok": [...], "bad": [...]}."""
    ok, bad = [], []
    story, app, passwords = run_attack(login_path, seed)
    if any("let me in" in s for s in story):
        bad.append("The attack still works over the web: " + next(s for s in story if "let me in" in s))
    else:
        ok.append("The attack over the web was refused (all %d tricks)." % len(PAYLOADS))
    login = app.login
    srv = Server(App(login, app.db, random.Random(seed + 1), 3000))
    try:
        status, _, _ = srv.send("POST", "/login", {"username": "alice", "password": passwords["alice"]})
        if status == 200:
            ok.append("alice can still log in with her real password.")
        else:
            bad.append("alice could not log in with her real password (HTTP %d). The fix broke normal logins." % status)
        status, _, _ = srv.send("POST", "/login", {"username": "alice", "password": "not-her-password"})
        if status == 200:
            bad.append("alice logged in with a WRONG password.")
        else:
            ok.append("A wrong password is refused.")
    finally:
        srv.stop()
    for p in PAYLOADS:
        try:
            result = login.check_login(app.db, p, "x")
        except Exception as e:
            bad.append("check_login(db, %r, ...) crashed with %s. With placeholders it would simply find "
                       "no such user." % (p, type(e).__name__))
            continue
        if result:
            bad.append("check_login itself still lets %r in (it returned %r). The validator alone is not "
                       "enough: fix the query too." % (p, result))
    if not any(m.startswith("check_login") for m in bad):
        ok.append("check_login is safe on its own, even without the validator.")
    wrong = []
    for name in GOOD_NAMES:
        try:
            if not login.is_valid_username(name):
                wrong.append("is_valid_username(%r) should be True" % name)
        except Exception as e:
            wrong.append("is_valid_username(%r) crashed: %s" % (name, type(e).__name__))
    for name in BAD_NAMES:
        try:
            if login.is_valid_username(name):
                wrong.append("is_valid_username(%r) should be False" % name)
        except Exception as e:
            wrong.append("is_valid_username(%r) crashed: %s" % (name, type(e).__name__))
    if wrong:
        bad.append("The username check gets %d of %d test names wrong. First: %s"
                   % (len(wrong), len(GOOD_NAMES) + len(BAD_NAMES), wrong[0]))
    else:
        ok.append("is_valid_username accepts %d good names and refuses %d bad ones."
                  % (len(GOOD_NAMES), len(BAD_NAMES)))
    print(json.dumps({"ok": ok, "bad": bad}))


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("attack", "check"):
        print(__doc__)
        sys.exit(2)
    {"attack": cmd_attack, "check": cmd_check}[sys.argv[1]](sys.argv[2], int(sys.argv[3]))
