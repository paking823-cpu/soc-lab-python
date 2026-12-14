"""Case 5: Web log hunt. Find attacks hidden in a web server log, even when they are encoded."""
import re
from urllib.parse import quote, unquote_plus

import labkit
import logmaker as lm

NUMBER = 5
TITLE = "Web log hunt"
LEVEL = "Intermediate"
AFTER = "Module 10 (URL encoding), with Module 9"
TEACHES = ["pulling the request out of a web log line", "`urllib.parse.unquote_plus`",
           "decoding until nothing changes (double encoding)", "`enumerate(f, 1)` for line numbers",
           "avoiding false alarms on look-alike text"]
MITRE = [["T1190", "Exploit Public-Facing Application"]]
STORY = ("13:00. After the portal break-in, the team wants to know who else has been poking at the public "
         "web server. You get its access log. Most lines are customers browsing the shop. Somewhere in there "
         "are path traversal, script injection and SQL injection attempts, and some are disguised with URL "
         "encoding, once or even twice.")
TASK = [
    "Look at access.log. Each line has the client, the time, the request in quotes, the status, the size, "
    "the referer and the browser. Only the requested path (the part after GET or POST) counts.",
    "Decode the path with `urllib.parse.unquote_plus`. Repeat until it stops changing, because some attackers "
    "encode twice (`%252e` becomes `%2e`, then `.`). Then make it lowercase.",
    "A line is suspicious if the decoded path contains `../`, `<script`, `union select` or `/etc/passwd`.",
    "Print the line number of every suspicious line (the first line is 1).",
]
OUTPUT = "One line per suspicious log line, in any order. You may add the reason after the number:\nLINE 17\nLINE 203 path traversal"
FIX_FILE = "case05_web_hunt.py"
PASS_WORDS = "finds every attack in the web log without false alarms"
STARTER = '''
# Case 5: Web log hunt
# Task: print LINE <number> for every line of access.log whose requested path,
# once fully decoded and lowercased, contains one of:
#   ../    <script    union select    /etc/passwd
#
# Run it yourself from the evidence folder:
#   cd soc_lab/evidence/case05
#   python3 ../../my_fixes/case05_web_hunt.py
#
# Check it:  python3 soc_lab/lab.py check 5
#
# Write your code below this line.

'''
HINTS = [
    "Pick one line and split it on the double quote character: `line.split('\"')`. Print the pieces. Which "
    "piece is the request, and how do you get the path out of it?",
    "Module 10, Step 4 shows URL encoding. `from urllib.parse import unquote_plus` decodes `%2e` to `.` and "
    "`+` to a space. To undo double encoding, keep decoding in a `while` loop (Module 4, Step 9) until the "
    "result is the same as the input.",
    "Put the four patterns in a list and use `any(p in path for p in patterns)`. Use `enumerate(f, 1)` "
    "(Module 4, Step 7) to get line numbers that start at 1. Watch the false alarms: `/blog/union-select-"
    "jobs` is not `union select`, and a referer full of attack text is not this server being attacked.",
    "Fuller help. Write `decode(path)`: set `old = None`; while `path != old`: `old = path` and "
    "`path = unquote_plus(path)`; return `path.lower()`. In the main loop: `for number, line in "
    "enumerate(f, 1):`, take `request = line.split('\"')[1]`, then `target = request.split()[1]`, "
    "decode it, and if any pattern is in it, `print(f\"LINE {number}\")`.",
]
REAL_SOC = ("A web application firewall does this decoding for you, and a SIEM search would look for the same "
            "strings. Attackers use encoding, mixed case and comments to slip past simple filters, which is "
            "why normalising first (decode, lowercase) matters. Real hunts add more patterns, for example from "
            "the OWASP Core Rule Set, and look at status codes: a 200 on `/etc/passwd` is much worse than a 404.")

PAGES = ["/", "/shop", "/shop/boots", "/shop/jackets?page=2", "/cart", "/checkout", "/about", "/contact",
         "/blog", "/blog/winter-hiking-checklist", "/static/css/site.css", "/static/js/app.js",
         "/static/js/script.js", "/images/logo.png", "/search?q=wool+socks", "/search?q=rain%20jacket",
         "/account/orders", "/favicon.ico"]
DECOYS = ["/blog/union-select-jobs", "/search?q=union+station+map", "/docs/select-a-plan",
          "/blog/scripts-for-beginners", "/search?q=selection+of+boots", "/search?q=%3Cb%3Esale%3C%2Fb%3E",
          "/downloads/passwd-manager-guide.pdf", "/search?q=etc+passwords"]
ATTACKS = [
    ("traversal", "/download?file=../../../../etc/passwd"),
    ("traversal", "/download?file=..%2f..%2f..%2fetc%2fpasswd"),
    ("traversal", "/static/%2e%2e/%2e%2e/config/app.ini"),
    ("traversal", "/download?file=%252e%252e%252f%252e%252e%252fetc%252fshadow"),
    ("xss", "/search?q=<script>alert(1)</script>"),
    ("xss", "/search?q=%3CScRiPt%3Edocument.location%3D%27http%3A%2F%2F198.51.100.7%2F%27%3C%2Fscript%3E"),
    ("xss", "/search?q=%253Cscript%253Ealert(document.cookie)%253C%252Fscript%253E"),
    ("sqli", "/shop?id=1+UNION+SELECT+username,password+FROM+users--"),
    ("sqli", "/shop?id=1%20UnIoN%20SeLeCt%20null,version()--"),
    ("sqli", "/shop?id=1%2520union%2520select%2520card_number%2520from%2520payments"),
    ("file", "/cgi-bin/view?f=/etc/passwd"),
]
PATTERNS = ["../", "<script", "union select", "/etc/passwd"]


def decode(path):
    old = None
    while path != old:
        old, path = path, unquote_plus(path)
    return path.lower()


def make(folder, rng):
    taken = set()
    customers = [labkit.office_ip(rng, taken).replace("10.20.", "100.%d." % rng.randint(64, 127))
                 for _ in range(12)]
    events = []
    for _ in range(rng.randint(250, 420)):
        t = rng.randint(0, 6800)
        page = rng.choice(PAGES)
        status = 404 if page == "/favicon.ico" and rng.random() < 0.5 else 200
        events.append((lm.at(t), lm.access_line(lm.at(t), rng.choice(customers), "GET", page, status,
                                                rng.randint(300, 40000), rng=rng)))
    for page in rng.sample(DECOYS, 5):
        t = rng.randint(0, 6800)
        events.append((lm.at(t), lm.access_line(lm.at(t), rng.choice(customers), "GET", page, 200,
                                                rng.randint(900, 9000), rng=rng)))
    # attack text in the referer only: not an attack on this server's paths
    t = rng.randint(0, 6800)
    events.append((lm.at(t), lm.access_line(
        lm.at(t), rng.choice(customers), "GET", "/shop", 200, 5120,
        referer="https://forum.example/thread?q=" + quote("' union select 1--"), rng=rng)))
    attackers = [labkit.attacker_ip(rng, taken) for _ in range(3)]
    picked = rng.sample(ATTACKS, rng.randint(7, len(ATTACKS)))
    kinds = {}
    for kind, path in picked:
        t = rng.randint(0, 6800)
        status = rng.choice([400, 403, 404, 200])
        ip = rng.choice(attackers)
        kinds[kind] = kinds.get(kind, 0) + 1
        events.append((lm.at(t), lm.access_line(lm.at(t), ip, "GET", path, status, rng.randint(150, 2000),
                                                agent=rng.choice([lm.BROWSERS[3], "curl/8.7.1", "sqlmap/1.8"]))))
    lines = lm.sort_lines(events)
    labkit.write_lines(folder / "access.log", lines)
    want = set()
    for n, ln in enumerate(lines, 1):
        target = ln.split('"')[1].split()[1]
        if any(p in decode(target) for p in PATTERNS):
            want.add("LINE %d" % n)
    story = ["Scanned the shop from %s." % ", ".join(attackers)]
    names = {"traversal": "path traversal", "xss": "script injection", "sqli": "SQL injection",
             "file": "direct file read"}
    story += ["Tried %d %s request(s), some URL-encoded once or twice." % (c, names[k]) for k, c in sorted(kinds.items())]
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
    got = []
    for ln in run.lines:
        m = re.match(r"(?i)line\s*:?\s*(\d+)", ln)
        if m:
            got.append("LINE %d" % int(m.group(1)))
    if not got:
        return False, ["No lines like `LINE 17` were printed. Check the output format."]
    ok, msgs = labkit.compare_sets(got, want, "suspicious lines")
    if not ok:
        msgs.append("To see why, open access.log and go to the example line number. Is it encoded twice? "
                    "Is the attack text only in the referer?")
        if min(int(g.split()[1]) for g in got) == 0:
            msgs.append("A line number 0 appeared: line numbers should start at 1 (`enumerate(f, 1)`).")
    return ok, msgs
