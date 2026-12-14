"""Run every code example, exercise solution and cheat-sheet snippet in lessons.js.

Usage (from the app folder):  python3 tests/run_examples.py
It reads lessons.js through macOS's JavaScriptCore (jsc), runs each snippet in a
fresh temporary folder, and compares output with the "out" text when given.
It also checks quiz answers are valid and that code lines are short enough
to fit a phone screen.
"""
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSC = ("/System/Library/Frameworks/JavaScriptCore.framework/"
       "Versions/A/Helpers/jsc")
MAX_LINE = 44  # characters that fit a 375px-wide phone without scrolling


def load_data():
    dump = os.path.join(tempfile.mkdtemp(), "dump.js")
    with open(dump, "w") as f:
        f.write('load(%s); print(JSON.stringify(this.PYSEC));'
                % json.dumps(os.path.join(HERE, "lessons.js")))
    res = subprocess.run([JSC, dump], capture_output=True, text=True)
    if res.returncode != 0:
        sys.exit("jsc failed: " + res.stderr)
    return json.loads(res.stdout)


def clean(text):
    return text.strip("\n").rstrip()


def run(code):
    with tempfile.TemporaryDirectory() as d:
        env = dict(os.environ)
        env.pop("VT_API_KEY", None)
        res = subprocess.run([sys.executable, "-c", code], cwd=d,
                             capture_output=True, text=True,
                             timeout=30, env=env)
    return res.returncode, res.stdout + res.stderr


def main():
    data = load_data()
    snippets = []  # (label, code, expected or None)
    problems = []
    unit_ids = {u["id"] for u in data["units"]}
    for n, les in enumerate(data["lessons"], 1):
        if les["unit"] not in unit_ids:
            problems.append(f"{les['id']}: unknown unit")
        k = 0
        for b in les["blocks"]:
            if b["t"] == "code":
                k += 1
                snippets.append((f"lesson {n} example {k}",
                                 b["x"], b.get("out")))
        ex = les["exercise"]
        snippets.append((f"lesson {n} exercise", ex["solution"],
                         ex.get("out")))
        if len(les["quiz"]) < 3:
            problems.append(f"lesson {n}: fewer than 3 quiz questions")
        for q in les["quiz"]:
            if not 0 <= q["c"] < len(q["a"]):
                problems.append(f"lesson {n}: bad answer index: {q['q']}")
    for c in data["cheats"]:
        snippets.append(("cheat sheet: " + c["title"], c["code"], None))

    passed = 0
    long_lines = []
    for label, code, expected in snippets:
        code = clean(code)
        for line in code.splitlines():
            if len(line) > MAX_LINE:
                long_lines.append(f"{label}: ({len(line)}) {line}")
        try:
            rc, output = run(code)
        except subprocess.TimeoutExpired:
            problems.append(f"{label}: timed out")
            continue
        if rc != 0:
            problems.append(f"{label}: exit {rc}\n{output}")
            continue
        if expected is not None and clean(output) != clean(expected):
            problems.append(f"{label}: output differs\n--- expected\n"
                            f"{clean(expected)}\n--- got\n{clean(output)}")
            continue
        passed += 1

    print(f"{passed} of {len(snippets)} snippets ran and matched.")
    with_out = sum(1 for s in snippets if s[2] is not None)
    print(f"{with_out} of them had their exact output checked.")
    print(f"{len(data['lessons'])} lessons, "
          f"{sum(len(l['quiz']) for l in data['lessons'])} quiz questions.")
    if long_lines:
        print(f"\n{len(long_lines)} code lines longer than {MAX_LINE}:")
        print("\n".join(long_lines))
    if problems:
        print("\nPROBLEMS:")
        print("\n\n".join(problems))
        sys.exit(1)
    print("All good.")


if __name__ == "__main__":
    main()
