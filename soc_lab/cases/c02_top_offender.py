"""Case 2: Top offender. Find the IP address with the most failed logins."""
import re

import labkit
import logmaker as lm

NUMBER = 2
TITLE = "Top offender"
LEVEL = "Beginner"
AFTER = "Module 6 (dictionaries)"
TEACHES = ["`split()` to pull a field out of a line", "a dictionary as a counter",
           "`dict.get(key, 0)`", "finding the biggest value"]
MITRE = [["T1110", "Brute Force"]]
STORY = ("02:10. The next night the SSH log on web01 is busy again, but this time the failures come from "
         "several places at once. The firewall team can block addresses, but only a few. They ask: which "
         "single address failed the most, and how many times?")
TASK = [
    "Open auth.log and look at a `Failed password` line. Find where the IP address sits (it comes after the word `from`).",
    "For every failed line, take out the IP address.",
    "Count the failures per IP in a dictionary.",
    "Print the IP with the most failures and its count.",
]
OUTPUT = "One line: the IP, a space, the count. For example:\n203.0.113.45 212"
FIX_FILE = "case02_top_ip.py"
PASS_WORDS = "finds the top offending IP and its count"
STARTER = '''
# Case 2: Top offender
# Task: find the IP address with the most failed logins in auth.log.
# Print the IP and its count on one line, for example:  203.0.113.45 212
#
# Run it yourself from the evidence folder:
#   cd soc_lab/evidence/case02
#   python3 ../../my_fixes/case02_top_ip.py
#
# Check it:  python3 soc_lab/lab.py check 2
#
# Write your code below this line.

'''
HINTS = [
    "Split a failed line into words with `line.split()` and print the list once. The IP is the word right "
    "after `from`. Can you find its position with `words.index(\"from\")`? Why is that safer than a fixed "
    "position like `words[10]`? (Look at lines for `invalid user`.)",
    "A dictionary can count: the key is the IP, the value is how many times you saw it. Module 6, Step 3 and "
    "Step 4 show `counts[ip] = counts.get(ip, 0) + 1`.",
    "To find the biggest: Module 6, Step 6 sorts a dict by its values. `max(counts, key=counts.get)` also gives "
    "the key with the biggest value. Module 6, Step 7 shows `Counter` and `most_common(1)`, which does both jobs.",
    "Fuller help. Plan: an empty dict before the loop. In the loop, skip lines without `Failed password`. "
    "Split the line, find the word after `from`, add 1 to that IP in the dict. After the loop, find the IP "
    "with the largest count and print `ip` and `counts[ip]` with one print.",
]
REAL_SOC = ("This is the most common question in a SOC: top talkers. In Splunk: `\"Failed password\" | rex \"from "
            "(?<src_ip>\\S+)\" | stats count by src_ip | sort -count | head 1`. In Microsoft Sentinel (KQL): "
            "`SecurityEvent | where EventID == 4625 | summarize count() by IpAddress | top 1 by count_`. "
            "Both are illustrations; names vary between companies.")


def make(folder, rng):
    taken = set()
    attackers = [labkit.attacker_ip(rng, taken) for _ in range(rng.randint(3, 5))]
    taken.update(attackers)
    counts = sorted(rng.sample(range(15, 260), len(attackers)), reverse=True)
    if counts[0] - counts[1] < 8:
        counts[0] = counts[1] + rng.randint(8, 30)
    events = []
    for ip, n in zip(attackers, counts):
        t = rng.randint(0, 3000)
        for _ in range(n):
            t += rng.randint(1, 9)
            user = rng.choice(lm.GUESSED + lm.USERS[:2])
            events.append((lm.at(t), lm.sshd(lm.at(t), "fail", user, ip, rng)))
            if rng.random() < 0.25:
                events.append((lm.at(t), lm.sshd(lm.at(t), "pam", user, ip, rng)))
    for user in rng.sample(lm.USERS, 4):
        ip = labkit.office_ip(rng)
        s = rng.randint(0, 5000)
        for k in range(rng.randint(0, 3)):
            events.append((lm.at(s + k * 9), lm.sshd(lm.at(s + k * 9), "fail", user, ip, rng)))
        events.append((lm.at(s + 40), lm.sshd(lm.at(s + 40), "ok", user, ip, rng)))
    for _ in range(rng.randint(30, 60)):
        s = rng.randint(0, 6000)
        events.append((lm.at(s), lm.noise(lm.at(s), rng)))
    labkit.write_lines(folder / "auth.log", lm.sort_lines(events))
    story = ["Rented %d machines to spread the guessing out." % len(attackers)]
    story += ["%s guessed %d times." % (ip, n) for ip, n in zip(attackers, counts)]
    story.append("Hoping the busiest one hides among the others.")
    return story, {"ip": attackers[0], "count": counts[0], "second": attackers[1]}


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
        return False, ["Your script printed nothing."]
    text = " ".join(run.lines[-3:])
    ips = re.findall(r"\b\d{1,3}(?:\.\d{1,3}){3}\b", text)
    numbers = [int(n) for n in re.findall(r"(?<![\d.])\d+(?![\d.])", text)]
    msgs = []
    ok_ip = want["ip"] in ips
    ok_n = want["count"] in numbers
    if ok_ip and ok_n:
        return True, ["The top offender in the new log was %s with %d failures. Your script found it."
                      % (want["ip"], want["count"])]
    msgs.append("In the new log the top offender was %s with %d failures." % (want["ip"], want["count"]))
    msgs.append("Your script printed: %s" % run.lines[-1])
    if not ok_ip and want["second"] in ips:
        msgs.append("You found the second busiest IP. Are you keeping the biggest count, not the last or the first?")
    elif not ok_ip:
        msgs.append("The IP is not right. Check which word you take from the line: print it for a few lines.")
    elif not ok_n:
        msgs.append("The IP is right but the count is not. Count only `Failed password` lines.")
    return False, msgs
