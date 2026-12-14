"""Test run_app.py: its safety rules, then every lesson snippet run through it.

Usage (from the app folder):  python3 tests/test_runner.py
"""
import http.client
import json
import os
import socket
import subprocess
import sys
import threading
import time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "tests"))
import run_examples  # noqa: E402  (reuses its lesson loader)

results = []


def check(name, ok, extra=""):
    results.append(ok)
    print(("PASS " if ok else "FAIL ") + name + (f"  [{extra}]" if extra else ""))


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


PORT = free_port()
HOSTHDR = f"127.0.0.1:{PORT}"


def request(method, path, body=None, headers=None, host=HOSTHDR, timeout=30):
    c = http.client.HTTPConnection("127.0.0.1", PORT, timeout=timeout)
    h = {"Host": host}
    h.update(headers or {})
    c.putrequest(method, path, skip_host=True)
    for k, v in h.items():
        c.putheader(k, v)
    data = json.dumps(body).encode() if isinstance(body, dict) else body
    if data is not None:
        c.putheader("Content-Length", str(len(data)))
    c.endheaders(data)
    r = c.getresponse()
    raw = r.read()
    c.close()
    try:
        return r.status, json.loads(raw)
    except ValueError:
        return r.status, raw


def main():
    server = subprocess.Popen([sys.executable, "-u", os.path.join(HERE, "run_app.py"),
                               "--no-browser", "--port", str(PORT)],
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    try:
        first = server.stdout.readline()
        check("server starts", "running" in first, first.strip())
        for _ in range(50):
            try:
                socket.create_connection(("127.0.0.1", PORT), timeout=0.2).close()
                break
            except OSError:
                time.sleep(0.1)

        st, page = request("GET", "/")
        check("serves the app", st == 200 and b"SOC Lab" in page)
        st, _ = request("GET", "/", host=f"evil.example:{PORT}")
        check("wrong Host refused (DNS rebinding)", st == 403, st)
        st, info = request("GET", "/api/status")
        key = info.get("key", "") if isinstance(info, dict) else ""
        check("status gives a key", st == 200 and len(key) >= 20, info.get("python") if key else st)
        st, _ = request("GET", "/api/status", headers={"Sec-Fetch-Site": "cross-site"})
        check("cross-site status refused", st == 403, st)
        for path in ("/tests/run_examples.py", "/tools/make_icons.py", "/tests/", "/assets/",
                     "/../run_app.py", "/%2e%2e/%2e%2e/etc/passwd"):
            st, _ = request("GET", path)
            check("hidden or outside path refused: " + path, st in (400, 403, 404), st)

        J = {"Content-Type": "application/json"}
        ok_h = dict(J, **{"X-Run-Key": key})
        st, _ = request("POST", "/api/run", {"code": "print(1)"}, J)
        check("run without key refused", st == 403, st)
        st, _ = request("POST", "/api/run", {"code": "print(1)"}, dict(J, **{"X-Run-Key": "x" * 32}))
        check("run with wrong key refused", st == 403, st)
        st, _ = request("POST", "/api/run", {"code": "print(1)"}, dict(ok_h, Origin="https://evil.example"))
        check("run from another site refused", st == 403, st)
        st, _ = request("POST", "/api/run", {"code": "print(1)"}, dict(ok_h, **{"Sec-Fetch-Site": "cross-site"}))
        check("run marked cross-site refused", st == 403, st)
        st, _ = request("POST", "/api/run", b'{"code":"print(1)"}', {"Content-Type": "text/plain", "X-Run-Key": key})
        check("non-JSON run refused", st == 415, st)
        st, _ = request("POST", "/api/run", {"code": "print(1)"}, ok_h, host=f"evil.example:{PORT}")
        check("run with wrong Host refused", st == 403, st)
        st, _ = request("POST", "/api/run", {"code": "x" * 200_001}, ok_h)
        check("huge code refused", st == 413, st)

        st, r = request("POST", "/api/run", {"code": "print('hi')", "file": "../../evil.py"}, ok_h)
        check("good run works", st == 200 and r["output"] == "hi\n" and r["exitCode"] == 0, r)
        st, r = request("POST", "/api/run", {"code": "import os\nprint(os.listdir('.'))"}, ok_h)
        check("bad file name replaced, fresh empty folder", r["output"].strip() == "['main.py']", r["output"].strip())
        st, r = request("POST", "/api/run", {"code": "1/0"}, ok_h)
        check("errors are shown", r["exitCode"] != 0 and "ZeroDivisionError" in r["output"], r["exitCode"])
        st, r = request("POST", "/api/run", {"code": "input()"}, ok_h)
        check("input() ends instead of hanging", "EOFError" in r["output"] and not r["timedOut"])
        st, r = request("POST", "/api/run", {"code": "print('x' * 300000)"}, ok_h)
        check("output is capped", r["truncated"] and len(r["output"]) <= 100_000)

        code = ("import subprocess, sys\n"
                "subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(120)'])\n"
                "while True:\n    pass\n")
        t0 = time.time()
        st, r = request("POST", "/api/run", {"code": code}, ok_h)
        took = time.time() - t0
        check("endless loop stopped, child too", r["timedOut"] and took < 15, f"{took:.1f}s")

        codes = []

        def slow():
            codes.append(request("POST", "/api/run", {"code": "import time; time.sleep(2)"}, ok_h)[0])
        ts = [threading.Thread(target=slow) for _ in range(3)]
        for t in ts:
            t.start()
            time.sleep(0.15)
        for t in ts:
            t.join()
        check("at most 2 runs at once", sorted(codes) == [200, 200, 429], codes)

        # Every snippet from the lessons, through the runner, like the Run button.
        data = run_examples.load_data()
        n = bad = 0
        for i, les in enumerate(data["lessons"], 1):
            snippets = [b for b in les["blocks"] if b["t"] == "code"]
            snippets.append({"x": les["exercise"]["solution"], "out": les["exercise"].get("out")})
            for b in snippets:
                n += 1
                st, r = request("POST", "/api/run", {"code": run_examples.clean(b["x"]), "file": "example.py"}, ok_h)
                good = st == 200 and r["exitCode"] == 0 and not r["timedOut"]
                if good and b.get("out") is not None:
                    good = run_examples.clean(r["output"]) == run_examples.clean(b["out"])
                if not good:
                    bad += 1
                    print(f"   lesson {i}: {r if st == 200 else st}")
        for c in data["cheats"]:
            n += 1
            st, r = request("POST", "/api/run", {"code": run_examples.clean(c["code"])}, ok_h)
            if not (st == 200 and r["exitCode"] == 0):
                bad += 1
                print("   cheat " + c["title"], r)
        check(f"all {n} snippets run through the runner with the right output", bad == 0, f"{bad} bad")
    finally:
        server.terminate()
        server.wait(timeout=5)

    print(f"\n{sum(results)} of {len(results)} checks passed.")
    sys.exit(0 if all(results) else 1)


if __name__ == "__main__":
    main()
