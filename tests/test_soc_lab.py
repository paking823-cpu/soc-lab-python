"""Test the SOC lab: every case, wrong answers, and the app's SOC API.

Usage (from the app folder):
    python3 tests/test_soc_lab.py
    SOC_SOLUTIONS=/path/to/answers python3 tests/test_soc_lab.py   # also prove each case can be passed

Everything runs on a throwaway copy of the app, so your own evidence, fixes,
write-ups and progress are never touched. The reference answers are kept out
of the app folder on purpose: the lab is for writing your own.
"""
import http.client
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
results = []


def check(name, ok, extra=""):
    results.append(ok)
    print(("PASS " if ok else "FAIL ") + name + (f"  [{extra}]" if extra else ""))


def make_copy():
    """A fresh copy of run_app.py and soc_lab/ with no progress in it."""
    root = tempfile.mkdtemp(prefix="soclab-test-")
    shutil.copy(os.path.join(HERE, "run_app.py"), root)
    shutil.copytree(os.path.join(HERE, "soc_lab"), os.path.join(root, "soc_lab"),
                    ignore=shutil.ignore_patterns("evidence", "my_fixes", "reports", "state.json", "__pycache__"))
    return root


def lab(root, *args):
    p = subprocess.run([sys.executable, os.path.join(root, "soc_lab", "lab.py")] + [str(a) for a in args],
                       cwd=root, capture_output=True, text=True, timeout=300)
    return p.returncode, p.stdout + p.stderr


ROOT = make_copy()
FIXES = os.path.join(ROOT, "soc_lab", "my_fixes")
code, out = lab(ROOT, "json")
CASES = json.loads(out)["cases"] if code == 0 else []
check("lab.py json lists 9 cases", len(CASES) == 9, "got %d" % len(CASES))
check("a fresh lab has no progress", not any(c["attacked"] or c["passed"] for c in CASES))

# ------------------------------------------------------------- every case
for c in CASES:
    n = c["number"]
    code, out = lab(ROOT, "attack", n)
    ev = os.path.join(ROOT, "soc_lab", "evidence", "case%02d" % n)
    files = [f for _, _, fs in os.walk(ev) for f in fs]
    check("case %d attack leaves evidence" % n, code == 0 and len(files) > 0 and "Traceback" not in out,
          "%d files" % len(files))
    fix = os.path.join(FIXES, os.path.basename(c["fixFile"]))
    check("case %d starter file created" % n, os.path.exists(fix))
    code, out = lab(ROOT, "check", n)
    check("case %d starter fails cleanly" % n, code == 1 and "NOT YET" in out and "Traceback" not in out)
    code, out = lab(ROOT, "brief", n)
    check("case %d brief" % n, code == 0 and c["title"] in out)

# ------------------------------------------------------- hints and reset
code, out = lab(ROOT, "hint", 1)
code2, out2 = lab(ROOT, "hint", 1)
check("hints come one at a time", "Hint 1 of" in out and "Hint 2 of" not in out and "Hint 2 of" in out2)
for _ in range(5):
    code, out = lab(ROOT, "hint", 1)
check("the last hint is fuller help, and they stop", "Fuller help" in out and "already shown" in out)
code, out = lab(ROOT, "reset", 1)
state = json.loads(open(os.path.join(ROOT, "soc_lab", "state.json")).read())
check("reset clears progress and evidence, keeps the code",
      "1" not in state["cases"] and not os.path.exists(os.path.join(ROOT, "soc_lab", "evidence", "case01"))
      and os.path.exists(os.path.join(FIXES, "case01_count.py")))
lab(ROOT, "attack", 1)

# ------------------------------------------------------- wrong answers fail
WRONG = {
    1: ("hard-coded count", 'print("Failed logins: 187")\n'),
    2: ("first IP, not the top one",
        'with open("auth.log") as f:\n    for line in f:\n        if "Failed password" in line:\n'
        '            w = line.split()\n            print(w[w.index("from") + 1], 1)\n            break\n'),
    3: ("no 60-second window",
        'from collections import Counter\nc = Counter()\nfor line in open("auth.log"):\n'
        '    if "Failed password" in line:\n        w = line.split()\n        c[w[w.index("from") + 1]] += 1\n'
        'for ip, n in c.items():\n    if n >= 5:\n        print("BRUTE FORCE", ip)\n'),
    4: ("validator only, query still joined",
        'import hashlib\nimport re\n\ndef hash_password(p):\n    return hashlib.sha256(p.encode()).hexdigest()\n\n'
        'def is_valid_username(name):\n    return re.fullmatch(r"[a-z0-9_]{3,20}", name) is not None\n\n'
        'def check_login(db, username, password):\n'
        '    q = "SELECT username FROM users WHERE username = \'" + username + "\' AND password_hash = \'" + '
        'hash_password(password) + "\'"\n    row = db.execute(q).fetchone()\n    return row[0] if row else None\n'),
    5: ("decodes only once",
        'from urllib.parse import unquote_plus\nP = ["../", "<script", "union select", "/etc/passwd"]\n'
        'for n, line in enumerate(open("access.log"), 1):\n    t = unquote_plus(line.split(\'"\')[1].split()[1]).lower()\n'
        '    if any(p in t for p in P):\n        print("LINE", n)\n'),
    6: ("counts failures, not accounts",
        'import json\nfrom collections import Counter\nc = Counter()\nfor line in open("Security.jsonl"):\n'
        '    e = json.loads(line)\n    if e["EventID"] == 4625:\n        c[e["IpAddress"]] += 1\n'
        'for ip, n in c.items():\n    if n >= 3:\n        print("SPRAY", ip)\n'),
    7: ("flags every email",
        'from pathlib import Path\nfor p in sorted(Path("inbox").glob("*.eml")):\n    print("PHISH", p.name, "all")\n'),
    8: ("rules written into the code",
        'import json\nfor line in open("process_events.jsonl"):\n    e = json.loads(line)\n'
        '    if e["image"].lower().endswith("\\\\whoami.exe"):\n        print("ALERT R003", e["id"])\n'),
    9: ("report with headings but no content",
        'from pathlib import Path\nPath("report.md").write_text("## Summary\\n\\n## Timeline\\n\\n## Indicators\\n\\n'
        '## MITRE ATT&CK\\n\\n## Recommendations\\n")\n'),
}
for c in CASES:
    n = c["number"]
    why, src = WRONG[n]
    with open(os.path.join(FIXES, os.path.basename(c["fixFile"])), "w") as f:
        f.write(src)
    code, out = lab(ROOT, "check", n)
    check("case %d rejects a wrong answer (%s)" % (n, why), code == 1 and "NOT YET" in out and "Traceback" not in out)

# ---------------------------------------------- the review sees bad habits
with open(os.path.join(FIXES, "case03_detect.py"), "w") as f:
    f.write("import os\nf = open('auth.log')\ntry:\n    x = 1\nexcept:\n    pass\nif x == None:\n    print('x')\n")
code, out = lab(ROOT, "check", 3)
check("review flags bare except, open() and unused import",
      "bare `except:`" in out and "with open" in out and "`os` is imported" in out and "is None" in out)
with open(os.path.join(FIXES, "case02_top_ip.py"), "w") as f:
    f.write("for line in open('auth.log')\n    print(line)\n")
code, out = lab(ROOT, "check", 2)
check("a syntax error is reported with its line, without running", "Line 1: Python cannot read" in out)

# --------------------------------------------- reference answers pass
SOL = os.environ.get("SOC_SOLUTIONS")
if SOL and os.path.isdir(SOL):
    for c in CASES:
        n = c["number"]
        name = os.path.basename(c["fixFile"])
        src = os.path.join(SOL, name)
        if not os.path.exists(src):
            check("case %d reference answer present" % n, False, src)
            continue
        shutil.copy(src, os.path.join(FIXES, name))
        ok = True
        for _ in range(3):
            code, out = lab(ROOT, "check", n)
            ok = ok and code == 0 and "PASS" in out
        check("case %d: a correct answer passes 3 fresh attacks" % n, ok, "" if ok else out[-400:])
else:
    print("SKIP reference answers (set SOC_SOLUTIONS to a folder of answers to run them)")

# ------------------------------------------------------------ the SOC API
def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


PORT = free_port()


def request(method, path, body=None, headers=None, host=None):
    c = http.client.HTTPConnection("127.0.0.1", PORT, timeout=200)
    h = {"Host": host or "127.0.0.1:%d" % PORT}
    h.update(headers or {})
    c.putrequest(method, path, skip_host=True)
    for k, v in h.items():
        c.putheader(k, v)
    data = json.dumps(body).encode() if body is not None else b""
    if body is not None:
        c.putheader("Content-Type", "application/json")
        c.putheader("Content-Length", str(len(data)))
    c.endheaders(data if body is not None else None)
    r = c.getresponse()
    raw = r.read()
    try:
        return r.status, json.loads(raw)
    except ValueError:
        return r.status, raw


server = subprocess.Popen([sys.executable, os.path.join(ROOT, "run_app.py"), "--no-browser", "--port", str(PORT)],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(50):
        try:
            st, status = request("GET", "/api/status")
            break
        except OSError:
            time.sleep(0.1)
    key = status["key"]
    st, d = request("GET", "/api/soc")
    check("GET /api/soc lists the cases", st == 200 and len(d.get("cases", [])) == 9)
    check("the app gets commands that work from any folder",
          d["cases"][0]["runYourself"].startswith('cd "' + os.path.join(os.path.realpath(ROOT), "soc_lab", "evidence")))
    st, _ = request("POST", "/api/soc/run", {"action": "attack", "case": 2})
    check("a lab action without the key is refused", st == 403)
    st, _ = request("POST", "/api/soc/run", {"action": "attack", "case": 2}, {"X-Run-Key": key, "Sec-Fetch-Site": "cross-site"})
    check("a lab action from another site is refused", st == 403)
    st, r = request("POST", "/api/soc/run", {"action": "attack", "case": 2}, {"X-Run-Key": key})
    check("POST /api/soc/run attack works", st == 200 and r["exitCode"] == 0 and "ATTACK" in r["output"])
    st, _ = request("POST", "/api/soc/run", {"action": "rm -rf", "case": 2}, {"X-Run-Key": key})
    st2, _ = request("POST", "/api/soc/run", {"action": "attack", "case": "2; ls"}, {"X-Run-Key": key})
    check("unknown actions and bad case numbers are refused", st == 400 and st2 == 400)
    st, f = request("GET", "/api/soc/file?case=2&name=auth.log")
    check("an evidence file can be read", st == 200 and "sshd" in f.get("text", ""))
    bad = ["../../lab.py", "..%2F..%2Flab.py", "/etc/passwd", "a/b/c", "", ".."]
    codes = [request("GET", "/api/soc/file?case=2&name=" + b)[0] for b in bad]
    check("paths outside the evidence folder are refused", all(s in (400, 404) for s in codes), str(codes))
    st, _ = request("GET", "/api/soc/file?case=7&name=nothing.txt")
    check("a missing evidence file is 404", st == 404)
    st, _ = request("GET", "/soc_lab/lab.py")
    st2, _ = request("GET", "/soc_lab/state.json")
    check("lab files are not served as pages", st == 404 and st2 == 404)
    st, _ = request("GET", "/api/soc", host="evil.example:%d" % PORT)
    check("a wrong Host header is refused", st == 403)
finally:
    server.terminate()
    server.wait(timeout=10)
    shutil.rmtree(ROOT, ignore_errors=True)

print()
print("%d of %d checks passed." % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
