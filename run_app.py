"""SOC Lab: start the app on this computer, with a real Python runner.

    python3 run_app.py              # opens the app in your browser
    python3 run_app.py --port 8123  # pick another port
    python3 run_app.py --no-browser

It serves the app at http://127.0.0.1:PORT and runs the code you press Run on,
with the same Python that started this file. Standard library only.

Safety (this program runs code, so it is careful about who can ask):
  * listens on 127.0.0.1 only: other devices cannot reach it;
  * checks the Host header, which blocks "DNS rebinding" tricks from websites;
  * refuses requests that a browser marks as coming from another site;
  * every run needs a random key that changes each time you start this program;
  * each run has a time limit, an output limit, and its own throwaway folder.
It runs code only when you press Run. Do not expose it to a network.

The SOC tab uses three more addresses, with the same checks:
  GET  /api/soc            the lab's cases and your progress (soc_lab/lab.py json)
  GET  /api/soc/file       one evidence file, read only, from soc_lab/evidence/
  POST /api/soc/run        attack, check, hint or reset one case (needs the key)
"""
import argparse
import json
import os
import re
import secrets
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

APP_DIR = os.path.dirname(os.path.abspath(__file__))
HOST = "127.0.0.1"
TIME_LIMIT = 10          # seconds per run
MAX_CODE = 100_000       # bytes of code accepted
MAX_OUTPUT = 100_000     # characters of output returned
MAX_RUNS_AT_ONCE = 2
KEY = secrets.token_urlsafe(24)
RUN_SLOTS = threading.BoundedSemaphore(MAX_RUNS_AT_ONCE)
HIDDEN = ("tests/", "tools/", "soc_lab/", ".")   # not served to the browser
LAB_PY = os.path.join(APP_DIR, "soc_lab", "lab.py")
EVIDENCE = os.path.join(APP_DIR, "soc_lab", "evidence")
LAB_TIME_LIMIT = 120     # seconds for one lab action (a check runs your code several times)
MAX_EVIDENCE = 200_000   # bytes of one evidence file sent to the browser
LAB_ACTIONS = ("attack", "check", "hint", "reset")
LAB_LOCK = threading.Lock()   # one lab action at a time: they share soc_lab/state.json


def run_process(cmd, cwd, limit):
    """Run a command, stop it (and its children) after limit seconds. Returns (text, code, timed_out, secs)."""
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONUNBUFFERED"] = "1"
    kwargs = {}
    if os.name == "posix":
        kwargs["start_new_session"] = True      # so a stuck run can be stopped with its children
    else:
        kwargs["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP
    start = time.monotonic()
    proc = subprocess.Popen(cmd, cwd=cwd, env=env,
                            stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, **kwargs)
    timed_out = False
    try:
        raw, _ = proc.communicate(timeout=limit)
    except subprocess.TimeoutExpired:
        timed_out = True
        if os.name == "posix":
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except OSError:
                proc.kill()
        else:
            proc.kill()
        raw, _ = proc.communicate()
    return (raw.decode("utf-8", errors="replace"), proc.returncode, timed_out,
            round(time.monotonic() - start, 2))


def result(text, code, timed_out, secs):
    return {"output": text[:MAX_OUTPUT], "truncated": len(text) > MAX_OUTPUT,
            "exitCode": code, "timedOut": timed_out, "seconds": secs}


def run_python(code, filename):
    """Run code in a fresh temporary folder. Returns a result dict."""
    work = tempfile.mkdtemp(prefix="pysec-run-")
    path = os.path.join(work, filename)
    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    try:
        text, rc, timed_out, secs = run_process([sys.executable, filename], work, TIME_LIMIT)
    finally:
        shutil.rmtree(work, ignore_errors=True)
    return result(text.replace(work + os.sep, ""), rc, timed_out, secs)


def run_lab(args, limit=LAB_TIME_LIMIT):
    """Run soc_lab/lab.py with the given arguments from the app folder."""
    return run_process([sys.executable, LAB_PY] + [str(a) for a in args], APP_DIR, limit)


def evidence_file(query):
    """Return (status, body) for GET /api/soc/file?case=N&name=path. Read only, inside evidence/caseNN."""
    params = parse_qs(query)
    try:
        case = int((params.get("case") or [""])[0])
    except ValueError:
        return HTTPStatus.BAD_REQUEST, {"error": "bad case"}
    name = (params.get("name") or [""])[0]
    if not 1 <= case <= 99 or not re.fullmatch(r"[A-Za-z0-9_.-]{1,80}(/[A-Za-z0-9_.-]{1,80})?", name) \
            or ".." in name:
        return HTTPStatus.BAD_REQUEST, {"error": "bad name"}
    folder = os.path.realpath(os.path.join(EVIDENCE, "case%02d" % case))
    path = os.path.realpath(os.path.join(folder, name))
    if not path.startswith(folder + os.sep) or not os.path.isfile(path):
        return HTTPStatus.NOT_FOUND, {"error": "not found"}
    size = os.path.getsize(path)
    with open(path, "rb") as f:
        raw = f.read(MAX_EVIDENCE)
    return HTTPStatus.OK, {"name": name, "size": size, "truncated": size > MAX_EVIDENCE,
                           "text": raw.decode("utf-8", errors="replace")}


class Handler(SimpleHTTPRequestHandler):
    server_version = "SOCLabRunner/1.0"
    sys_version = ""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=APP_DIR, **kwargs)

    # --- safety checks -------------------------------------------------------
    def host_ok(self):
        port = self.server.server_address[1]
        return self.headers.get("Host", "") in (f"127.0.0.1:{port}", f"localhost:{port}")

    def same_site(self):
        site = self.headers.get("Sec-Fetch-Site")
        if site is not None and site not in ("same-origin", "none"):
            return False
        origin = self.headers.get("Origin")
        if origin is not None:
            port = self.server.server_address[1]
            return origin in (f"http://127.0.0.1:{port}", f"http://localhost:{port}")
        return True

    def send_json(self, status, obj):
        body = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    # --- requests ------------------------------------------------------------
    def do_GET(self):
        if not self.host_ok():
            return self.send_json(HTTPStatus.FORBIDDEN, {"error": "bad host"})
        path, _, query = self.path.partition("?")
        if path.startswith("/api/"):
            if not self.same_site():
                return self.send_json(HTTPStatus.FORBIDDEN, {"error": "cross-site request"})
            if path == "/api/status":
                return self.send_json(HTTPStatus.OK, {
                    "ok": True, "key": KEY, "python": sys.version.split()[0],
                    "timeLimit": TIME_LIMIT})
            if path == "/api/soc":
                text, rc, timed_out, _ = run_lab(["json"], 30)
                try:
                    return self.send_json(HTTPStatus.OK, json.loads(text.strip().splitlines()[-1]))
                except (ValueError, IndexError):
                    return self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR,
                                          {"error": "lab failed", "output": text[-2000:]})
            if path == "/api/soc/file":
                return self.send_json(*evidence_file(query))
            return self.send_json(HTTPStatus.NOT_FOUND, {"error": "unknown"})
        rel = path.lstrip("/")
        if rel.startswith(HIDDEN) or "/." in path:
            return self.send_json(HTTPStatus.NOT_FOUND, {"error": "not found"})
        return super().do_GET()

    def do_HEAD(self):
        if not self.host_ok():
            return self.send_json(HTTPStatus.FORBIDDEN, {"error": "bad host"})
        return super().do_HEAD()

    def do_POST(self):
        if not self.host_ok() or not self.same_site():
            return self.send_json(HTTPStatus.FORBIDDEN, {"error": "not allowed"})
        if self.path not in ("/api/run", "/api/soc/run"):
            return self.send_json(HTTPStatus.NOT_FOUND, {"error": "unknown"})
        if not secrets.compare_digest(self.headers.get("X-Run-Key", ""), KEY):
            return self.send_json(HTTPStatus.FORBIDDEN, {"error": "bad key"})
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
            return self.send_json(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, {"error": "json only"})
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            size = -1
        if not 0 < size <= MAX_CODE + 1000:
            return self.send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "code too long"})
        if self.path == "/api/soc/run":
            return self.soc_run(size)
        try:
            data = json.loads(self.rfile.read(size))
            code = data["code"]
            name = data.get("file") or "main.py"
            if not isinstance(code, str) or len(code.encode()) > MAX_CODE:
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "bad request"})
        if not re.fullmatch(r"[a-z0-9_]{1,40}\.py", str(name)):
            name = "main.py"
        if not RUN_SLOTS.acquire(blocking=False):
            return self.send_json(HTTPStatus.TOO_MANY_REQUESTS, {"error": "busy"})
        try:
            result = run_python(code, name)
        finally:
            RUN_SLOTS.release()
        return self.send_json(HTTPStatus.OK, result)

    def soc_run(self, size):
        try:
            data = json.loads(self.rfile.read(size))
            action, case = data["action"], data["case"]
            if action not in LAB_ACTIONS or not isinstance(case, int) or not 1 <= case <= 99:
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "bad request"})
        if not LAB_LOCK.acquire(blocking=False):
            return self.send_json(HTTPStatus.TOO_MANY_REQUESTS, {"error": "busy"})
        try:
            out = result(*run_lab([action, case]))
        finally:
            LAB_LOCK.release()
        return self.send_json(HTTPStatus.OK, out)

    def list_directory(self, path):
        self.send_json(HTTPStatus.NOT_FOUND, {"error": "not found"})
        return None

    def log_message(self, fmt, *args):
        pass  # keep the terminal quiet


def free_port(preferred):
    for port in [preferred] + list(range(preferred + 1, preferred + 20)):
        with socket.socket() as s:
            # Same option the server uses, so a port the last run just closed counts as free.
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                s.bind((HOST, port))
                return port
            except OSError:
                continue
    raise SystemExit("No free port found. Try: python3 run_app.py --port 9000")


def main():
    p = argparse.ArgumentParser(description="Start SOC Lab with a Python runner.")
    p.add_argument("--port", type=int, default=8000)
    p.add_argument("--no-browser", action="store_true")
    args = p.parse_args()
    port = free_port(args.port)
    server = ThreadingHTTPServer((HOST, port), Handler)
    server.daemon_threads = True
    url = f"http://{HOST}:{port}/"
    print("SOC Lab is running.")
    print(f"  Open:   {url}")
    print(f"  Python: {sys.version.split()[0]} ({sys.executable})")
    print("  Stop:   press Ctrl+C here (closing this window also stops it)")
    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
