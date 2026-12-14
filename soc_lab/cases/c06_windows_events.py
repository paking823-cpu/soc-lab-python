"""Case 6: Windows events. Password spraying, the account it opened, and a strange new service."""
import json

import labkit
import logmaker as lm

NUMBER = 6
TITLE = "Windows events"
LEVEL = "Intermediate"
AFTER = "Module 15 (JSON), with Module 6 (sets)"
TEACHES = ["reading JSON Lines with `json.loads`", "Windows event IDs 4625, 4624 and 7045",
           "a dictionary of sets", "spotting password spraying", "checking a path against an allow-list"]
MITRE = [["T1110.003", "Brute Force: Password Spraying"], ["T1078", "Valid Accounts"],
         ["T1543.003", "Create or Modify System Process: Windows Service"]]
STORY = ("Monday 08:05. The Windows servers forward their event logs to the SOC, exported as JSON Lines (one "
         "JSON object per line). Over the weekend someone tried one or two passwords on many different "
         "accounts, a trick called password spraying that stays under lockout limits. Then a new service "
         "appeared on a file server. Your lead wants three rules.")
TASK = [
    "Open Security.jsonl and System.jsonl. Each line is one event. Look at EventID, TargetUserName, IpAddress, "
    "LogonType, ServiceName and ImagePath.",
    "SPRAY <ip>: an IP with failed logons (4625) on 3 or more DIFFERENT accounts.",
    "COMPROMISED <account> <ip>: a successful logon (4624) from an IP that is a SPRAY IP.",
    "SERVICE <name>: a new service (7045) whose ImagePath, without quotes and in lowercase, does not start "
    "with `c:\\windows\\` or `c:\\program files`.",
    "Put your rules in functions and end the file with `if __name__ == \"__main__\":`.",
]
OUTPUT = ("One line per finding, in any order:\nSPRAY 203.0.113.45\nCOMPROMISED carol 203.0.113.45\n"
          "SERVICE WinUpdSvc")
FIX_FILE = "case06_windows.py"
PASS_WORDS = "finds the spray, the account it opened and the rogue service"
STARTER = '''
# Case 6: Windows events
# Task: three rules over Security.jsonl and System.jsonl (one JSON object per line).
#   SPRAY <ip>                   failed logons (4625) on 3 or more different accounts
#   COMPROMISED <account> <ip>   a successful logon (4624) from a SPRAY ip
#   SERVICE <name>               a new service (7045) installed outside
#                                c:\\windows\\ and c:\\program files
#
# Run it yourself from the evidence folder:
#   cd soc_lab/evidence/case06
#   python3 ../../my_fixes/case06_windows.py
#
# Check it:  python3 soc_lab/lab.py check 6
#
# Write your code below this line.

'''
HINTS = [
    "Each line is a complete JSON object. Module 15, Step 2 shows `json.loads(text)`, which turns one line into "
    "a dictionary. Then `event[\"EventID\"]` and `event.get(\"IpAddress\")` work as in Module 6.",
    "Spraying is many accounts, few tries each. Brute force is one account, many tries. To tell them apart, "
    "collect a SET of account names per IP: `accounts[ip].add(user)` with a `defaultdict(set)` "
    "(Module 6, Steps 8 and 9). A spray IP has `len(accounts[ip]) >= 3`.",
    "Order matters for COMPROMISED: you need to know the spray IPs before you look at 4624 events. Either read "
    "the file twice, or first load all events into a list. For SERVICE, Windows paths are often in quotes: "
    "`path.strip('\"').lower().startswith((...))` accepts a tuple of prefixes. In Python text, a backslash is "
    "written `\\\\`.",
    "Fuller help. Write `load(name)` that returns a list of dicts (one `json.loads` per non-empty line). "
    "Write `find_sprays(events)` that returns a set of IPs, `find_compromised(events, sprays)` that returns "
    "(user, ip) pairs for EventID 4624 whose IpAddress is in sprays, and `find_services(events)` for 7045. "
    "In `main()`, call them and print in the exact format; then `if __name__ == \"__main__\": main()`.",
]
REAL_SOC = ("These are some of the most watched Windows event IDs. In Microsoft Sentinel (KQL) a spray search "
            "might read: `SecurityEvent | where EventID == 4625 | summarize Accounts = dcount(TargetUserName) by "
            "IpAddress | where Accounts >= 3`. Real logs are exported from Event Viewer or collected by an agent "
            "(Sysmon and Windows Event Forwarding are worth reading about). Here they are simplified to the "
            "fields you need.")

LEGIT_SERVICES = [
    ("GoogleUpdaterService", "\"C:\\Program Files (x86)\\Google\\GoogleUpdater\\updater.exe\" --system --windows-service"),
    ("WinDefend", "\"C:\\Program Files\\Windows Defender\\MsMpEng.exe\""),
    ("BackupAgent", "C:\\Program Files\\Acme Backup\\agent.exe -service"),
    ("Spooler", "C:\\Windows\\System32\\spoolsv.exe"),
    ("wuauserv", "C:\\WINDOWS\\system32\\svchost.exe -k netsvcs -p"),
]
ROGUE_SERVICES = [
    ("WinUpdSvc", "C:\\Users\\Public\\winupd.exe"),
    ("SysHelper", "\"C:\\ProgramData\\SysHelper\\helper.exe\" -k"),
    ("PSEXESVC2", "%SystemRoot%\\..\\Temp\\psx.exe"),
    ("MSUpdate", "cmd.exe /c powershell -nop -w hidden -enc SQBFAFgA"),
    ("NetSvcHost", "C:\\Users\\carol\\AppData\\Local\\Temp\\svchost.exe"),
]
ACCOUNTS = ["administrator", "alice", "bob", "carol", "dmitri", "erin", "farah", "gus", "svc_backup",
            "svc_sql", "helpdesk", "j.santos", "m.reyes"]


def iso(sec):
    return lm.at(sec).strftime("%Y-%m-%dT%H:%M:%SZ")


def ok_path(path):
    p = path.strip().strip('"').lower()
    return p.startswith(("c:\\windows\\", "c:\\program files"))


def make(folder, rng):
    taken = set()
    sec, sysev = [], []
    want = set()

    def logon(t, eid, user, ip, ltype=3):
        sec.append((t, {"EventID": eid, "TimeCreated": iso(t), "Computer": "DC01.acme.local",
                        "TargetUserName": user, "IpAddress": ip, "LogonType": ltype,
                        "Status": "0xc000006a" if eid == 4625 else "0x0"}))

    # the sprayer: one or two tries on many accounts, one works
    spray_ip = labkit.attacker_ip(rng, taken)
    taken.add(spray_ip)
    victims = rng.sample(ACCOUNTS, rng.randint(6, 11))
    t = rng.randint(100, 900)
    for user in victims:
        for _ in range(rng.randint(1, 2)):
            t += rng.randint(20, 90)
            logon(t, 4625, user, spray_ip)
    opened = rng.choice(victims)
    t += rng.randint(20, 90)
    logon(t, 4624, opened, spray_ip)
    want |= {"SPRAY %s" % spray_ip, "COMPROMISED %s %s" % (opened, spray_ip)}
    # a second, smaller sprayer that gets nowhere
    if rng.random() < 0.7:
        ip2 = labkit.attacker_ip(rng, taken)
        taken.add(ip2)
        t2 = rng.randint(2000, 3000)
        for user in rng.sample(ACCOUNTS, 3):
            t2 += rng.randint(30, 200)
            logon(t2, 4625, user, ip2)
        want.add("SPRAY %s" % ip2)
    # a brute forcer on ONE account: not a spray
    bf = labkit.attacker_ip(rng, taken)
    taken.add(bf)
    t3 = rng.randint(3000, 4000)
    for _ in range(rng.randint(10, 25)):
        t3 += rng.randint(1, 5)
        logon(t3, 4625, "administrator", bf)
    # office people: a forgotten password, then success
    for user in rng.sample(ACCOUNTS[1:9], 5):
        ip = labkit.office_ip(rng, taken)
        taken.add(ip)
        s = rng.randint(0, 6000)
        for k in range(rng.randint(0, 4)):
            logon(s + k * 15, 4625, user, ip, 2)
        logon(s + 90, 4624, user, ip, rng.choice([2, 3, 10]))
    # service and system logons with no address
    for _ in range(rng.randint(10, 20)):
        logon(rng.randint(0, 6500), 4624, rng.choice(["SYSTEM", "svc_backup", "svc_sql"]), "-", 5)
    # services
    rogue = rng.choice(ROGUE_SERVICES)
    for name, path in rng.sample(LEGIT_SERVICES, 3) + [rogue]:
        st = rng.randint(t, 6800) if (name, path) == rogue else rng.randint(0, 6800)
        sysev.append((st, {"EventID": 7045, "TimeCreated": iso(st), "Computer": "FS01.acme.local",
                           "ServiceName": name, "ImagePath": path, "StartType": "auto start",
                           "AccountName": "LocalSystem"}))
        if not ok_path(path):
            want.add("SERVICE %s" % name)
    for _ in range(rng.randint(15, 30)):
        st = rng.randint(0, 6800)
        sysev.append((st, {"EventID": 7036, "TimeCreated": iso(st), "Computer": "FS01.acme.local",
                           "ServiceName": rng.choice(["Spooler", "wuauserv", "BITS", "WinDefend"]),
                           "State": rng.choice(["running", "stopped"])}))
    for name, events in (("Security.jsonl", sec), ("System.jsonl", sysev)):
        labkit.write_lines(folder / name, [json.dumps(e) for _, e in sorted(events, key=lambda x: x[0])])
    story = ["%s: tried one or two common passwords on %d accounts. %s opened." % (spray_ip, len(victims), opened),
             "Installed a service called %s on FS01 to come back later." % rogue[0],
             "%s: hammered the administrator account. Locked out." % bf]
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
    got = labkit.answer_lines(run, ("SPRAY", "COMPROMISED", "SERVICE"))
    got = [g.split(" ", 1)[0].upper() + " " + g.split(" ", 1)[1] for g in got if " " in g]
    if not got:
        return False, ["No lines starting with SPRAY, COMPROMISED or SERVICE were printed. Check the format."]
    ok, msgs = labkit.compare_sets(got, want, "findings")
    if not ok:
        extra = set(got) - want
        if any(g.startswith("SPRAY") for g in extra):
            msgs.append("An extra SPRAY: many failures on ONE account is brute force, not spraying. Count "
                        "different account names.")
        if any(g.startswith("SERVICE") for g in extra):
            msgs.append("An extra SERVICE: did you remove the quotes and compare in lowercase?")
    return ok, msgs
