"""Case 4: Bad input at the door. Close an SQL injection hole in a toy login page."""
import ast
import json

import labkit

NUMBER = 4
TITLE = "Bad input at the door"
LEVEL = "Intermediate"
AFTER = "Module 9 (regular expressions)"
TEACHES = ["how SQL injection works", "query placeholders (`?`) in `sqlite3`",
           "allow-list input checks with `re.fullmatch`", "reading web and app logs together"]
MITRE = [["T1190", "Exploit Public-Facing Application"]]
STORY = ("09:15. The Acme staff portal is a small login page on 127.0.0.1. Overnight someone signed in as "
         "admin and downloaded the user list, without ever knowing the admin password. The login code is "
         "already in your fixes folder, because this time you are the developer on call. Find out how they "
         "got in, then close the hole.")
TASK = [
    "Read app.log first, then access.log. Find the attacker's address and the strange usernames they typed. "
    "Why does the web log not show them?",
    "Open my_fixes/case04_login.py. Find the line that builds the SQL query. Work out what the query becomes "
    "when the username is `admin' --`.",
    "Fix `check_login` so the username and password hash are passed as parameters with `?` placeholders, "
    "never joined into the query text.",
    "Write `is_valid_username(name)`: True only for 3 to 20 characters, each a lowercase letter, a digit "
    "or `_`. Everything else is False.",
    "Keep normal logins working: alice must still get in with her real password.",
    "To try your code, run the attack again: it starts the toy app with your current file. When every trick "
    "is refused, press Check my fix.",
]
OUTPUT = ("Nothing to print. The check starts the toy app with your code, attacks it again, "
          "and tests both functions directly.")
FIX_FILE = "case04_login.py"
PASS_WORDS = "blocks the SQL injection and keeps normal logins working"
RUN_YOURSELF = "python3 soc_lab/lab.py attack 4"
STARTER = '''
"""Login code for the Acme staff portal (Case 4).

The toy app in soc_lab/toyapp.py calls these two functions for every login.
This file has a security hole. Find it and fix it. Do not rename the functions.

Try your changes:  python3 soc_lab/lab.py attack 4   (the attack runs against this file)
Check them:        python3 soc_lab/lab.py check 4
"""
import hashlib


def hash_password(password):
    """Return the SHA-256 hex digest of a password, as stored in the users table."""
    return hashlib.sha256(password.encode()).hexdigest()


def is_valid_username(name):
    """Return True if name is an acceptable username.

    The rule: 3 to 20 characters, each a lowercase letter, a digit or _.
    """
    return True  # TODO: this accepts everything


def check_login(db, username, password):
    """Return the username if the password is right, otherwise None.

    db is an open sqlite3 connection with a table:
        users(username TEXT, password_hash TEXT, role TEXT)
    """
    query = ("SELECT username FROM users WHERE username = '" + username +
             "' AND password_hash = '" + hash_password(password) + "'")
    row = db.execute(query).fetchone()
    if row:
        return row[0]
    return None
'''
HINTS = [
    "Write out the query by hand with the username `admin' --`. The quote closes the text early, and in SQL "
    "`--` starts a comment. What is left of the query, and what does the database answer?",
    "The safe way is not to clean up the text, but to never build a query from text at all. `sqlite3` lets "
    "you write `?` where a value goes and pass the values separately: `db.execute(\"... WHERE username = ?\", "
    "(username,))`. The database then treats the whole username as data, quotes and all.",
    "For the username check: Module 9 covers `re.fullmatch(pattern, text)`, which only matches if the whole "
    "text fits. A pattern needs a character class for the allowed characters and a `{3,20}` count. "
    "`fullmatch` returns None when it does not match; how do you turn that into True or False?",
    "Fuller help. In `check_login`, replace the joined string with one fixed query that has two `?` marks, "
    "one for the username and one for the password hash, and pass a tuple of the two values as the second "
    "argument of `execute`. In `is_valid_username`, `import re` at the top and return whether "
    "`re.fullmatch` with the pattern `[a-z0-9_]{3,20}` found a match (compare with `is not None`). "
    "Then run the attack again yourself: every trick should now be refused.",
]
REAL_SOC = ("SQL injection is still on the OWASP Top 10. In a SOC you would usually see it as a web application "
            "firewall (WAF) alert or a burst of 500 errors, and you would hand the fix to the developers. The "
            "lesson for an analyst: the access log does not show POST bodies, so the app log (or the WAF) is "
            "where the proof lives. Also note the stored hashes are plain SHA-256: Module 11 explains why real "
            "apps use a slow, salted hash instead.")

def _builds_text(node):
    """True if node builds a string from parts that are not all fixed text."""
    if isinstance(node, ast.JoinedStr):
        return any(isinstance(v, ast.FormattedValue) for v in node.values)
    if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Mod)):
        return not all(isinstance(n, ast.Constant) for n in ast.walk(node) if not isinstance(n, (ast.BinOp, ast.operator)))
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "format":
        return True
    return False


def _sql_text(node):
    return any(isinstance(n, ast.Constant) and isinstance(n.value, str)
               and any(w in n.value.lower() for w in ("select", "where", "username ="))
               for n in ast.walk(node))


def query_problems(path):
    """Look at the code (without running it) for a query built from joined text."""
    try:
        tree = ast.parse(open(path, encoding="utf-8").read())
    except (OSError, SyntaxError):
        return []
    found = []
    for func in ast.walk(tree):
        if not (isinstance(func, ast.FunctionDef) and func.name == "check_login"):
            continue
        for node in ast.walk(func):
            if _builds_text(node) and _sql_text(node):
                found.append(node.lineno)
    return sorted(set(found))


def _run_toyapp(fix, folder, mode, seed):
    run = labkit.run_user(labkit.LAB / "toyapp.py", folder, args=(mode, fix, seed))
    problem = run.problem()
    if problem:
        return None, problem.replace("Your script", "The toy app, using your code,")
    for ln in reversed(run.lines):
        if ln.startswith("{"):
            try:
                return json.loads(ln), None
            except ValueError:
                break
    return None, "The toy app did not report back. Is something in your file printing a lot of text?"


def attack(folder, rng):
    data, problem = _run_toyapp(labkit.FIXES / FIX_FILE, folder, "attack", rng.randint(1, 10 ** 9))
    if problem:
        return ["The toy app could not start with your login code:", problem]
    return ["Found the Acme staff portal login page."] + data["story"]


def check(fix, rng):
    work = labkit.temp_workdir()
    data, problem = _run_toyapp(fix, work, "check", rng.randint(1, 10 ** 9))
    if problem:
        return False, [problem]
    msgs = ["Not yet: " + m for m in data["bad"]] + ["OK: " + m for m in data["ok"]]
    lines = query_problems(fix)
    if lines:
        msgs.append("Not yet: line %d of your file still builds the SQL query by joining text. Even if this "
                    "attack is refused, the next one may not be: use `?` placeholders." % lines[0])
    return not data["bad"] and not lines, msgs
