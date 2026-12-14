"""SOC Lab: practise Python as a Security Operations Center analyst.

    python3 soc_lab/lab.py              list the cases and what to do next
    python3 soc_lab/lab.py brief 1      read case 1: the story and your task
    python3 soc_lab/lab.py attack 1     the attacker strikes; evidence appears
    python3 soc_lab/lab.py hint 1       show the next hint (the last one is fuller help)
    python3 soc_lab/lab.py check 1      a fresh attack is run against your fix
    python3 soc_lab/lab.py reset 1      delete case 1's evidence and progress (keeps your code)

Everything runs on this computer only: fake logs, fake emails and a toy web
app on 127.0.0.1. Standard library only, Python 3.9 or newer.
"""
import importlib.util
import json
import random
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import labkit  # noqa: E402
import review  # noqa: E402

CASE_DIR = HERE / "cases"


def load_cases():
    cases = []
    for path in sorted(CASE_DIR.glob("c[0-9][0-9]_*.py")):
        spec = importlib.util.spec_from_file_location("soccase_" + path.stem, path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        cases.append(mod)
    return cases


CASES = load_cases()


def get_case(text):
    try:
        n = int(text)
    except (TypeError, ValueError):
        raise SystemExit("Give a case number, for example: python3 soc_lab/lab.py attack 1")
    for c in CASES:
        if c.NUMBER == n:
            return c
    raise SystemExit("There is no case %s. Cases are 1 to %d." % (text, len(CASES)))


def paths(case):
    return {
        "evidence": labkit.EVIDENCE / ("case%02d" % case.NUMBER),
        "fix": labkit.FIXES / case.FIX_FILE,
        "report": labkit.REPORTS / ("case%02d.md" % case.NUMBER),
    }


def ensure_files(case):
    """Create the starter fix file and the write-up template if missing. Never overwrites."""
    p = paths(case)
    labkit.FIXES.mkdir(exist_ok=True)
    labkit.REPORTS.mkdir(exist_ok=True)
    created = []
    if not p["fix"].exists():
        p["fix"].write_text(case.STARTER.lstrip("\n"), encoding="utf-8")
        created.append(p["fix"])
    if not p["report"].exists():
        p["report"].write_text(labkit.report_template(case), encoding="utf-8")
        created.append(p["report"])
    return created


def rel(path):
    try:
        return str(Path(path).relative_to(HERE.parent))
    except ValueError:
        return str(path)


def how_to_run(case, absolute=False):
    """The commands to run your fix by hand. absolute=True works from any folder (for the app)."""
    p = paths(case)
    own = getattr(case, "RUN_YOURSELF", None)
    if own:
        return ("cd \"%s\"\n%s" % (HERE.parent, own)) if absolute else own
    folder = str(p["evidence"]) if absolute else rel(p["evidence"])
    return "cd \"%s\"\npython3 ../../my_fixes/%s" % (folder, case.FIX_FILE)


# ------------------------------------------------------------- commands
def cmd_list():
    state = labkit.load_state()
    print("SOC Lab: %d cases. Your fixes go in %s" % (len(CASES), rel(labkit.FIXES)))
    print()
    nxt = None
    for c in CASES:
        cs = state["cases"].get(str(c.NUMBER), {})
        mark = "[x]" if cs.get("passed") else ("[>]" if cs.get("attacked") else "[ ]")
        if nxt is None and not cs.get("passed"):
            nxt = c
        print("  %s %2d  %-28s %s" % (mark, c.NUMBER, c.TITLE, c.LEVEL))
    print()
    if nxt:
        cs = state["cases"].get(str(nxt.NUMBER), {})
        step = "check" if cs.get("attacked") else "attack"
        print("Next: python3 soc_lab/lab.py brief %d   then   python3 soc_lab/lab.py %s %d"
              % (nxt.NUMBER, step, nxt.NUMBER))
    else:
        print("All cases solved. See \"Beyond the lab\" in the app's SOC tab for what to learn next.")


def cmd_brief(case):
    p = paths(case)
    print("CASE %02d: %s   (%s, after %s)" % (case.NUMBER, case.TITLE, case.LEVEL, case.AFTER))
    print()
    print(case.STORY)
    print()
    print("Your task:")
    for i, step in enumerate(case.TASK, 1):
        print("  %d. %s" % (i, step))
    print()
    print("Your script must print:")
    for ln in case.OUTPUT.splitlines():
        print("  " + ln)
    print()
    print("Write your code in:  " + rel(p["fix"]))
    print("Teaches: " + "; ".join(case.TEACHES))
    print("MITRE ATT&CK: " + "; ".join("%s %s" % (t, n) for t, n in case.MITRE))


def cmd_attack(case):
    p = paths(case)
    rng = random.Random()
    folder = labkit.fresh_dir(p["evidence"])
    created = ensure_files(case)
    print("=== ATTACK: case %02d, %s ===" % (case.NUMBER, case.TITLE))
    story = case.attack(folder, rng)
    for ln in story:
        print("[attacker] " + ln)
    print()
    print("Evidence left in " + rel(folder) + ":")
    for f in labkit.evidence_files(folder):
        print("  - " + f)
    if created:
        print()
        for f in created:
            print("Created for you: " + rel(f))
    print()
    print("Investigate the evidence, then write your code in " + rel(p["fix"]) + ".")
    print("Run it yourself while you work:")
    for ln in how_to_run(case).splitlines():
        print("  " + ln)
    print("When it works:  python3 soc_lab/lab.py check %d" % case.NUMBER)
    state = labkit.load_state()
    labkit.case_state(state, case.NUMBER)["attacked"] = int(time.time())
    labkit.save_state(state)


def cmd_hint(case):
    state = labkit.load_state()
    cs = labkit.case_state(state, case.NUMBER)
    shown = cs["hints"]
    if shown >= len(case.HINTS):
        print("All %d hints are already shown:" % len(case.HINTS))
        shown = len(case.HINTS)
    else:
        shown += 1
        cs["hints"] = shown
        labkit.save_state(state)
    for i in range(shown):
        label = "Fuller help" if i == len(case.HINTS) - 1 else "Hint %d" % (i + 1)
        print("%s of %d. %s" % (label, len(case.HINTS), case.HINTS[i]))
        print()
    if shown < len(case.HINTS):
        print("Need more? Run this command again for the next hint.")


def cmd_check(case):
    p = paths(case)
    ensure_files(case)
    state = labkit.load_state()
    cs = labkit.case_state(state, case.NUMBER)
    cs["attempts"] += 1
    print("=== CHECK: case %02d, %s ===" % (case.NUMBER, case.TITLE))
    print("The attacker strikes again with new data, then your code runs on it.")
    print("Your code: " + rel(p["fix"]))
    print()
    notes = review.review(p["fix"], case.NUMBER)
    blocked = [("Line %d: " % ln if ln else "") + m for k, ln, m in notes if k == "fix" and ("no code yet" in m or "Could not read" in m
                                                         or "Python cannot read" in m)]
    if blocked:
        passed, msgs = False, blocked
        notes = None
    else:
        passed, msgs = case.check(p["fix"], random.Random())
    for m in msgs:
        for i, ln in enumerate(str(m).splitlines()):
            print(("  " if i else "- ") + ln)
    print()
    if passed:
        print("PASS: your code %s." % case.PASS_WORDS)
        cs["passed"] = cs.get("passed") or int(time.time())
    else:
        print("NOT YET: read the notes above, change your code and check again.")
        print("Stuck? python3 soc_lab/lab.py hint %d" % case.NUMBER)
    cs["last"] = "pass" if passed else "fail"
    labkit.save_state(state)
    if notes is not None:
        print()
        for ln in review.format_review(notes):
            print(ln)
    print()
    if passed:
        if labkit.report_done(p["report"]):
            print("Write-up: done (%s)." % rel(p["report"]))
        else:
            print("Last step: answer the questions in " + rel(p["report"]) + " (the write-up).")
        print("For a full review, ask Claude in the chat: \"review case %d\"." % case.NUMBER)
    return 0 if passed else 1


def cmd_reset(case):
    p = paths(case)
    labkit.fresh_dir(p["evidence"]).rmdir()
    state = labkit.load_state()
    state["cases"].pop(str(case.NUMBER), None)
    labkit.save_state(state)
    print("Case %d reset: evidence and progress cleared. Your code in %s was kept."
          % (case.NUMBER, rel(p["fix"])))


def cmd_json():
    """Everything the app's SOC tab needs, as JSON."""
    state = labkit.load_state()
    out = []
    for c in CASES:
        p = paths(c)
        cs = state["cases"].get(str(c.NUMBER), {})
        out.append({
            "number": c.NUMBER, "title": c.TITLE, "level": c.LEVEL, "after": c.AFTER,
            "teaches": c.TEACHES, "mitre": c.MITRE, "story": c.STORY, "task": c.TASK,
            "output": c.OUTPUT, "realSoc": c.REAL_SOC, "hintCount": len(c.HINTS),
            "hints": c.HINTS[:cs.get("hints", 0)],
            "fixFile": rel(p["fix"]), "fixPath": str(p["fix"]), "fixExists": p["fix"].exists(),
            "report": rel(p["report"]), "reportDone": labkit.report_done(p["report"]),
            "reportQuestions": labkit.REPORT_QUESTIONS,
            "evidence": labkit.evidence_files(p["evidence"]), "evidenceDir": rel(p["evidence"]),
            "runYourself": how_to_run(c, absolute=True),
            "attacked": bool(cs.get("attacked")), "passed": bool(cs.get("passed")),
            "attempts": cs.get("attempts", 0), "last": cs.get("last"),
        })
    print(json.dumps({"lab": str(HERE), "cases": out}))


def main(argv):
    if not argv:
        cmd_list()
        return 0
    action = argv[0]
    if action == "json":
        cmd_json()
        return 0
    if action in ("list", "status"):
        cmd_list()
        return 0
    if action not in ("brief", "attack", "hint", "check", "reset"):
        print(__doc__)
        return 2
    if len(argv) < 2:
        raise SystemExit("Which case? For example: python3 soc_lab/lab.py %s 1" % action)
    case = get_case(argv[1])
    return {"brief": cmd_brief, "attack": cmd_attack, "hint": cmd_hint,
            "check": cmd_check, "reset": cmd_reset}[action](case) or 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
