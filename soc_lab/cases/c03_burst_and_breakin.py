"""Case 3: Burst and break-in. Detect fast password guessing and a guess that worked."""
import labkit
import logmaker as lm

NUMBER = 3
TITLE = "Burst and break-in"
LEVEL = "Beginner+"
AFTER = "Module 6, plus Module 5 (functions)"
TEACHES = ["turning a time like 23:14:02 into seconds", "a dictionary of lists",
           "a sliding window: 5 events within 60 seconds", "writing your own detection rule in a function"]
MITRE = [["T1110.001", "Brute Force: Password Guessing"], ["T1078", "Valid Accounts"]]
STORY = ("04:30. A quiet night, but the log on web01 has one worrying line: a successful login from an address "
         "outside the office. Counting is not enough any more. Your lead wants two detection rules that a "
         "computer could run every minute: one for fast guessing, and one for a guess that worked.")
TASK = [
    "Read auth.log. Notice that some addresses guess fast, some guess slowly, and one office user just mistyped.",
    "Rule 1, BRUTE FORCE: an IP with 5 or more `Failed password` lines within 60 seconds "
    "(from the first of the five to the fifth, 60 seconds or less).",
    "Rule 2, BREAK-IN: an `Accepted password` line from an IP that had 3 or more `Failed password` lines "
    "before it. Report the IP and the user it logged in as.",
    "Print one line per finding, each IP only once per rule.",
]
OUTPUT = ("One line per finding, in any order:\nBRUTE FORCE 203.0.113.45\nBREAK-IN 203.0.113.45 alice\n"
          "If nothing matches a rule, print nothing for it.")
FIX_FILE = "case03_detect.py"
PASS_WORDS = "detects every brute force and break-in with no false alarms"
STARTER = '''
# Case 3: Burst and break-in
# Task: two detection rules for auth.log.
#   BRUTE FORCE <ip>         5 or more failed logins from one IP within 60 seconds
#   BREAK-IN <ip> <user>     a successful login from an IP with 3 or more earlier failures
#
# Run it yourself from the evidence folder:
#   cd soc_lab/evidence/case03
#   python3 ../../my_fixes/case03_detect.py
#
# Check it:  python3 soc_lab/lab.py check 3
#
# Tip: write a small function first, for example to_seconds("23:14:02") -> 83642,
# and test it on its own before you build the rules.
#
# Write your code below this line.

'''
HINTS = [
    "Look at the times. One address fails every few seconds; another fails only every minute or two. "
    "Rule 1 must catch the first and not the second. Which piece of the line holds the time, and how would "
    "you compare two times?",
    "Turn the time into a number of seconds: split `\"23:14:02\"` on `\":\"`, then hours * 3600 + minutes * 60 "
    "+ seconds (Module 2, Step 8 and Step 6). Put that in a function (Module 5, Step 3). All times in this "
    "log are on the same night, before midnight.",
    "Keep a dictionary that maps each IP to a list of its failure times (Module 6, Step 8, defaultdict). "
    "The lines are already in time order. For rule 1, for each position i in an IP's list, compare "
    "`times[i + 4] - times[i]`. For rule 2, when you reach an `Accepted` line, how many failures has that IP "
    "had so far?",
    "Fuller help. One pass over the file. For `Failed password` lines: find the IP (the word after `from`) and "
    "append the time in seconds to `fails[ip]`. For `Accepted password` lines: the user is the word after "
    "`for`, the IP the word after `from`; if `len(fails[ip]) >= 3`, remember (ip, user). After the loop, for "
    "each ip in fails, loop i from 0 to len(times) - 5 and check the 60-second window; add the IP to a set "
    "so it prints once. Print with f-strings in the exact format.",
]
REAL_SOC = ("Rules like these are the core of a SIEM. A Splunk version of rule 1 could use `bin _time span=60s | "
            "stats count by src_ip, _time | where count >= 5` (a fixed window, simpler than yours). Real teams "
            "tune the numbers (5 in 60 seconds) to their own traffic, and write them as Sigma rules you will meet "
            "in Case 8. A break-in alert would page the on-call analyst at once.")


def make(folder, rng):
    taken = set()
    events = []

    def add(sec, kind, user, ip):
        events.append((lm.at(sec), lm.sshd(lm.at(sec), kind, user, ip, rng)))

    want = set()
    # fast attacker who gets in
    victim = rng.choice(lm.USERS)
    a1 = labkit.attacker_ip(rng, taken)
    taken.add(a1)
    t = rng.randint(200, 800)
    for _ in range(rng.randint(12, 30)):
        t += rng.randint(1, 5)
        add(t, "fail", rng.choice(lm.GUESSED + [victim]), a1)
    t += rng.randint(2, 6)
    add(t, "ok", victim, a1)
    want |= {"BRUTE FORCE %s" % a1, "BREAK-IN %s %s" % (a1, victim)}
    # fast attacker who gives up
    a2 = labkit.attacker_ip(rng, taken)
    taken.add(a2)
    t = rng.randint(1500, 2500)
    for _ in range(rng.randint(8, 25)):
        t += rng.randint(1, 8)
        add(t, "fail", rng.choice(lm.GUESSED), a2)
    want.add("BRUTE FORCE %s" % a2)
    # slow attacker: never 5 in 60 s, but gets in at the end
    a3 = labkit.attacker_ip(rng, taken)
    taken.add(a3)
    slow_user = rng.choice([u for u in lm.USERS if u != victim])
    t = rng.randint(100, 400)
    for _ in range(rng.randint(6, 12)):
        t += rng.randint(70, 140)
        add(t, "fail", rng.choice(lm.GUESSED + [slow_user]), a3)
    t += rng.randint(70, 140)
    add(t, "ok", slow_user, a3)
    want.add("BREAK-IN %s %s" % (a3, slow_user))
    # near miss: exactly 4 fast failures
    a4 = labkit.attacker_ip(rng, taken)
    taken.add(a4)
    t = rng.randint(3000, 4000)
    for _ in range(4):
        t += rng.randint(2, 10)
        add(t, "fail", rng.choice(lm.GUESSED), a4)
    # near miss: 5 failures spread just over 60 seconds
    a5 = labkit.attacker_ip(rng, taken)
    taken.add(a5)
    t = rng.randint(4200, 5000)
    for k in range(5):
        add(t + k * 16, "fail", rng.choice(lm.GUESSED), a5)
    # office users: up to 2 typos, then success
    for user in rng.sample(lm.USERS, 4):
        ip = labkit.office_ip(rng, taken)
        taken.add(ip)
        s = rng.randint(0, 6000)
        for k in range(rng.randint(0, 2)):
            add(s + k * 6, "fail", user, ip)
        add(s + 20, "ok", user, ip)
    for _ in range(rng.randint(30, 60)):
        s = rng.randint(0, 6500)
        events.append((lm.at(s), lm.noise(lm.at(s), rng)))
    labkit.write_lines(folder / "auth.log", lm.sort_lines(events))
    story = ["%s: guessed fast, found the password for %s." % (a1, victim),
             "%s: guessed fast, gave up." % a2,
             "%s: guessed slowly, once a minute or two, to stay under the radar. Got in as %s." % (a3, slow_user),
             "%s and %s: a few quick tries each, then stopped." % (a4, a5)]
    return story, want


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
    got = labkit.answer_lines(run, ("BRUTE FORCE", "BREAK-IN"))
    got = [g.replace("brute force", "BRUTE FORCE").replace("break-in", "BREAK-IN") for g in got]
    if not got:
        return False, ["No lines starting with BRUTE FORCE or BREAK-IN were printed. Check the output format."]
    ok, msgs = labkit.compare_sets(got, want, "findings")
    if not ok:
        extra = set(got) - want
        if any(g.startswith("BRUTE FORCE") for g in extra):
            msgs.append("A BRUTE FORCE alert that should not be there: is your window really 60 seconds, and do "
                        "you need 5 failures inside it?")
        if any(g.startswith("BREAK-IN") for g in extra):
            msgs.append("A BREAK-IN alert that should not be there: an office user with 1 or 2 typos is not a "
                        "break-in. Count the failures before the success.")
        if len(got) != len(set(got)):
            msgs.append("Some lines are printed more than once. Each IP should appear once per rule.")
    return ok, msgs
