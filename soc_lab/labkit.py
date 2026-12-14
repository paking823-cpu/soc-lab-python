"""Shared helpers for the SOC Lab cases. Standard library only, Python 3.9+.

Everything here works inside the soc_lab folder: evidence/, my_fixes/, reports/
and state.json. Nothing touches the network except 127.0.0.1.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

LAB = Path(__file__).resolve().parent
EVIDENCE = LAB / "evidence"
FIXES = LAB / "my_fixes"
REPORTS = LAB / "reports"
STATE_FILE = LAB / "state.json"
USER_TIMEOUT = 20  # seconds your script may run during a check

# Attacker addresses come from the ranges set aside for documentation
# (RFC 5737), so they can never be a real machine on the internet.
ATTACKER_NETS = ["203.0.113.", "198.51.100.", "192.0.2."]


def attacker_ip(rng, taken=()):
    while True:
        ip = rng.choice(ATTACKER_NETS) + str(rng.randint(2, 250))
        if ip not in taken:
            return ip


def office_ip(rng, taken=()):
    while True:
        ip = "10.20.%d.%d" % (rng.randint(1, 9), rng.randint(2, 250))
        if ip not in taken:
            return ip


# ---------------------------------------------------------------- state
def load_state():
    try:
        data = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("cases"), dict):
            return data
    except (OSError, ValueError):
        pass
    return {"cases": {}}


def save_state(state):
    tmp = STATE_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, indent=2), encoding="utf-8")
    os.replace(tmp, STATE_FILE)


def case_state(state, number):
    cs = state["cases"].setdefault(str(number), {})
    cs.setdefault("hints", 0)
    cs.setdefault("attempts", 0)
    return cs


# ---------------------------------------------------------------- files
def fresh_dir(path):
    """Empty a folder that the lab owns (evidence only), then return it."""
    path = Path(path)
    if path.exists():
        for p in sorted(path.rglob("*"), reverse=True):
            if p.is_dir():
                p.rmdir()
            else:
                p.unlink()
    path.mkdir(parents=True, exist_ok=True)
    return path


def write_lines(path, lines):
    Path(path).write_text("\n".join(lines) + "\n", encoding="utf-8")


def evidence_files(folder):
    folder = Path(folder)
    if not folder.exists():
        return []
    return sorted(str(p.relative_to(folder)) for p in folder.rglob("*") if p.is_file())


# ------------------------------------------------------- running your code
class UserRun:
    def __init__(self, out, err, code, timed_out):
        self.out, self.err, self.code, self.timed_out = out, err, code, timed_out

    @property
    def lines(self):
        return [ln.strip() for ln in self.out.splitlines() if ln.strip()]

    def problem(self):
        """A plain-words reason the run failed, or None."""
        if self.timed_out:
            return ("Your script was still running after %d seconds. "
                    "Is there a loop that never ends?" % USER_TIMEOUT)
        if self.code != 0:
            last = [ln for ln in self.err.strip().splitlines() if ln.strip()]
            return "Your script stopped with an error:\n    " + (last[-1] if last else "exit code %s" % self.code)
        return None


def run_user(script, cwd, args=()):
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONDONTWRITEBYTECODE="1")
    try:
        p = subprocess.run([sys.executable, str(script)] + [str(a) for a in args],
                           cwd=str(cwd), env=env, stdin=subprocess.DEVNULL,
                           capture_output=True, text=True, timeout=USER_TIMEOUT)
        return UserRun(p.stdout, p.stderr, p.returncode, False)
    except subprocess.TimeoutExpired as e:
        out = e.stdout.decode(errors="replace") if isinstance(e.stdout, bytes) else (e.stdout or "")
        return UserRun(out, "", None, True)


def temp_workdir():
    return Path(tempfile.mkdtemp(prefix="soclab-check-"))


# ---------------------------------------------------------- comparisons
def compare_sets(got, want, what):
    """Return (ok, [messages]) comparing two sets of answer strings."""
    got, want = set(got), set(want)
    msgs = []
    missed = sorted(want - got)
    extra = sorted(got - want)
    if not missed and not extra:
        return True, ["All %d %s found, and nothing extra." % (len(want), what)]
    msgs.append("Found %d of %d %s." % (len(want) - len(missed), len(want), what))
    if missed:
        msgs.append("Missed %d. Example: %s" % (len(missed), missed[0]))
    if extra:
        msgs.append("%d extra that should not be there. Example: %s" % (len(extra), extra[0]))
    return False, msgs


def norm(line):
    return re.sub(r"\s+", " ", line.strip())


def answer_lines(run, prefixes):
    """Output lines that start with one of the given words, spacing tidied."""
    out = []
    for ln in run.lines:
        n = norm(ln)
        if any(n.upper().startswith(p) for p in prefixes):
            out.append(n)
    return out


# ------------------------------------------------------------- reports
REPORT_QUESTIONS = [
    "What happened? (two or three sentences, as if telling your manager)",
    "What evidence shows it? (file names, line numbers, IPs, accounts, times)",
    "How does your code detect or stop it?",
    "What should the team do next? (one or two actions)",
]


def report_template(case):
    lines = ["# Case %02d write-up: %s" % (case.NUMBER, case.TITLE), "",
             "Answer each question under it, in your own words. Delete nothing above the answers.", ""]
    for q in REPORT_QUESTIONS:
        lines += ["## " + q, "", ""]
    return "\n".join(lines)


def report_done(path):
    """True when every question has at least one line of answer."""
    try:
        text = Path(path).read_text(encoding="utf-8")
    except OSError:
        return False
    parts = re.split(r"^## .*$", text, flags=re.M)[1:]
    if len(parts) < len(REPORT_QUESTIONS):
        return False
    return all(any(ln.strip() for ln in part.splitlines()) for part in parts)
