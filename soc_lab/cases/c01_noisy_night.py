"""Case 1: Noisy night. Count the failed SSH logins."""
import re

import labkit
import logmaker as lm

NUMBER = 1
TITLE = "Noisy night"
LEVEL = "Beginner"
AFTER = "Module 4 (and Module 7, Step 2 for files)"
TEACHES = ["opening a file", "looping over its lines", "`in` to search a line", "counting with `+= 1`"]
MITRE = [["T1110.001", "Brute Force: Password Guessing"]]
STORY = ("23:40. The monitoring screen shows the web server web01 working hard, and the SSH log is growing fast. "
         "Someone on the internet is guessing passwords. Your shift lead asks one simple question before "
         "deciding how serious it is: how many failed logins are in the log?")
TASK = [
    "Open evidence/case01/auth.log in the Evidence list and read a few lines. Find what a failed login looks like.",
    "In your file, open auth.log and go through it line by line.",
    "Count every line that contains the words `Failed password`.",
    "Print the total.",
]
OUTPUT = "One line with the total, for example:\nFailed logins: 187"
FIX_FILE = "case01_count.py"
PASS_WORDS = "counts the failed logins correctly"
STARTER = '''
# Case 1: Noisy night
# Task: count the failed SSH logins in auth.log and print the total.
#
# Run it yourself from the evidence folder (in Terminal):
#   cd soc_lab/evidence/case01
#   python3 ../../my_fixes/case01_count.py
#
# Check it:  python3 soc_lab/lab.py check 1
# Stuck?     python3 soc_lab/lab.py hint 1
#
# Write your code below this line.

'''
HINTS = [
    "Look at the lines in auth.log. Every failed login contains the same two words. Lines such as "
    "`authentication failure` or `Connection closed` are not failed logins, so do not count them.",
    "You need three ideas, all in the modules: reading a file line by line (Module 7, Step 2), checking whether "
    "a line contains some text with `in` (Module 2, Step 3), and a counter that starts at 0 and grows with "
    "`+= 1` (Module 4, Step 5).",
    "Here are the pieces, in the wrong order: `count += 1`, `with open(\"auth.log\") as f:`, "
    "`if \"Failed password\" in line:`, `count = 0`, `for line in f:`, `print(\"Failed logins:\", count)`. "
    "Put them in order. The indentation decides which lines run once and which run for every line.",
    "Fuller help. The shape is: make the counter (before anything else); open the file; loop over its lines "
    "(indented 4 under the with); inside the loop, the `if` (indented 8); inside the if, add 1 (indented 12); "
    "and the print at the left edge, after everything, so it runs once. Run it with the command in your file "
    "and compare with a rough count of your own.",
]
REAL_SOC = ("In a SIEM you would ask the same question with a search instead of a script. In Splunk it might look "
            "like `index=linux sourcetype=linux_secure \"Failed password\" | stats count`; field and index names "
            "differ between companies. The idea is identical: filter the lines, then count them.")


def make(folder, rng):
    attacker = labkit.attacker_ip(rng)
    events = []
    fails = rng.randint(120, 260)
    t = rng.randint(600, 1200)
    for _ in range(fails):
        t += rng.randint(1, 6)
        user = rng.choice(lm.GUESSED + ["root"] * 4)
        events.append((lm.at(t), lm.sshd(lm.at(t), "fail", user, attacker, rng)))
        if rng.random() < 0.3:
            events.append((lm.at(t), lm.sshd(lm.at(t), "pam", user, attacker, rng)))
        if rng.random() < 0.2:
            events.append((lm.at(t + 1), lm.sshd(lm.at(t + 1), "closed", user, attacker, rng)))
    typos = 0
    for user in rng.sample(lm.USERS, 3):
        ip = labkit.office_ip(rng)
        s = rng.randint(0, 4000)
        n = rng.randint(0, 2)
        typos += n
        for k in range(n):
            events.append((lm.at(s + k * 7), lm.sshd(lm.at(s + k * 7), "fail", user, ip, rng)))
        events.append((lm.at(s + 30), lm.sshd(lm.at(s + 30), "ok", user, ip, rng)))
    for _ in range(rng.randint(30, 60)):
        s = rng.randint(0, 4500)
        events.append((lm.at(s), lm.noise(lm.at(s), rng)))
    labkit.write_lines(folder / "auth.log", lm.sort_lines(events))
    story = ["Found SSH open on web01 (10.20.1.10:22).",
             "Guessed %d passwords for root, admin, test and other common names from %s." % (fails, attacker),
             "No luck yet. Leaving the noise in /var/log/auth.log, copied to auth.log."]
    return story, {"total": fails + typos}


def attack(folder, rng):
    story, _ = make(folder, rng)
    return story


def check(fix, rng):
    work = labkit.temp_workdir()
    _, want = make(work, rng)
    run = labkit.run_user(fix, work)
    problem = run.problem()
    if problem:
        return False, [problem]
    if not run.lines:
        return False, ["Your script printed nothing. Add a `print(...)` at the end."]
    if len(run.lines) > 5:
        return False, ["Your script printed %d lines. Print only the total, on one line." % len(run.lines)]
    numbers = [int(n) for n in re.findall(r"\b\d+\b", " ".join(run.lines))]
    if want["total"] in numbers:
        return True, ["The new log had %d failed logins and your script said %d." % (want["total"], want["total"])]
    got = numbers[-1] if numbers else None
    msgs = ["The new log had %d failed logins, but your script printed: %s" % (want["total"], run.lines[-1])]
    if got is not None and got > want["total"]:
        msgs.append("Too many: are you counting lines that only say `authentication failure` or `Connection closed`?")
    elif got is not None:
        msgs.append("Too few: does your count look at every line, and match `Failed password` exactly (capital F)?")
    return False, msgs
