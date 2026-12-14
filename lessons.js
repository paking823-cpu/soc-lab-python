/* Lesson content for SOC Lab.
   Code blocks use C`...` (String.raw) so Python backslashes stay as they are.
   Each "code" block may have "out": the exact output, checked by tests/run_examples.py.
   Inline text: `code` and **bold** are the only markup. */
(function (root) {
"use strict";
var C = String.raw;

var UNITS = [
  { id: "u1", title: "Foundations", blurb: "Python from zero, using security examples." },
  { id: "u2", title: "Working with data", blurb: "Files, errors, regex, bytes and hashes." },
  { id: "u3", title: "Networking", blurb: "IP addresses, sockets and a safe port scanner." },
  { id: "u4", title: "Real tools", blurb: "APIs, command-line tools and a capstone project." }
];

var LESSONS = [
/* ------------------------------------------------------------------ 1 */
{
  id: "l01", unit: "u1", mins: 15,
  title: "Hello, Python",
  use: "Your first lines of code, one step at a time",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Python is the most common language in security work. Analysts use it to read logs, defenders use it to automate checks, and testers use it to build small tools. You need no experience to start." },
    { t: "p", x: "This module covers your first Python: showing text, storing values in **variables**, the main kinds of values, and simple sums and comparisons. Every later module uses these pieces. It ends with the one legal rule for the whole course." },
    { t: "p", x: "Under every code block you can see what it prints, so you never have to guess. Read the notes, press **Run**, and check that you get the same thing." },
    { t: "h", x: "Step 1: show text" },
    { t: "p", x: "`print()` shows text on the screen. Put the text inside the brackets, in quotes." },
    { t: "code", x: C`
print("Hello, Python")
print("Security log viewer")
`, out: C`
Hello, Python
Security log viewer
` },
    { t: "list", x: ["`print` is the command. The brackets `( )` hold what to show.", "The quotes `\"` mark where the text starts and ends. They are not printed.", "Python runs the lines from top to bottom, so you get two lines of output."] },
    { t: "h", x: "Step 2: notes for people" },
    { t: "p", x: "A line that starts with `#` is a **comment**: a note for people. Python skips it." },
    { t: "code", x: C`
# This note is skipped
print("This line runs")
`, out: C`
This line runs
` },
    { t: "h", x: "Step 3: variables" },
    { t: "p", x: "A **variable** is a name that holds a value, like a labelled box. The `=` sign means \"put this value in this name\". It is not \"equals\" as in maths." },
    { t: "code", x: C`
user = "alice"
print(user)
print("User:", user)
`, out: C`
alice
User: alice
` },
    { t: "list", x: ["`user = \"alice\"` stores the text alice under the name `user`. It prints nothing.", "`print(user)` has no quotes, so Python looks inside the box and prints alice.", "Give `print` several items with commas between them, and it puts a space between each one."] },
    { t: "h", x: "Step 4: kinds of values" },
    { t: "p", x: "Every value has a **type**. These are the four you will meet first:" },
    { t: "table", head: ["Type", "Example", "Means"], rows: [["str", "\"alice\"", "text (a string), always in quotes"], ["int", "3", "a whole number (an integer), no quotes"], ["float", "2.5", "a number with a decimal point"], ["bool", "True / False", "yes or no (a Boolean), with a capital letter"]] },
    { t: "p", x: "`type()` tells you the type of a value. Here it checks one variable of each type:" },
    { t: "code", x: C`
user = "alice"
failed = 3
ratio = 2.5
locked = False
print(type(user))
print(type(failed))
print(type(ratio))
print(type(locked))
`, out: C`
<class 'str'>
<class 'int'>
<class 'float'>
<class 'bool'>
` },
    { t: "p", x: "Watch the quotes: `3` is an int, but `\"3\"` in quotes is a str, just text that looks like a number. Module 2 shows how to turn one into the other." },
    { t: "h", x: "Step 5: sums and yes-or-no questions" },
    { t: "p", x: "Python does sums with `+`, `-`, `*` (times) and `/` (divide). A **comparison** such as `>` (bigger than) asks a yes-or-no question, and the answer is `True` or `False`." },
    { t: "code", x: C`
attempts = 7
limit = 5
print(attempts - limit)
print(attempts > limit)
print(attempts < limit)
`, out: C`
2
True
False
` },
    { t: "list", x: ["`attempts - limit` is 7 minus 5, so it prints 2.", "`attempts > limit` asks \"is 7 bigger than 5?\" Yes, so `True`.", "`<` means smaller than. 7 is not smaller than 5, so `False`."] },
    { t: "p", x: "This is how security tools make decisions: \"are the failed logins over the limit?\" Module 3 builds on it." },
    { t: "tip", x: "Press **Edit** on any block, change a value (try `attempts = 3`), and press **Run** again. **Reset** brings the original back. Breaking code on purpose is a good way to learn: when something is wrong, Python prints an error message that names the line it stopped on. Module 8 explains those messages." },
    { t: "ethics", x: "The one rule for this whole course: only test systems you own, or systems you have **written permission** to test. Unauthorised access is a crime in most countries, for example the Cybercrime Prevention Act (RA 10175) in the Philippines, the Computer Fraud and Abuse Act in the US and the Computer Misuse Act in the UK. \"I was only looking\" is not a defence. Practise on your own machine, your own virtual machines, or legal labs such as TryHackMe, Hack The Box, OverTheWire and picoCTF." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["`print()` shows values. Text goes in quotes.", "A line starting with `#` is a comment, which Python skips.", "`name = value` stores a value in a variable. Using the name gives the value back.", "The main types are str (text), int (whole number), float (decimal) and bool (`True` or `False`). `type()` tells you which.", "Comparisons such as `>` and `<` give `True` or `False`.", "Only test systems you own or have written permission to test."] }
  ],
  quiz: [
    { q: "What does `print(\"Hi\")` show?", a: ["Hi", "\"Hi\"", "print Hi"], c: 0, why: "The quotes only mark where the text starts and ends. See Step 1." },
    { q: "`failed = 3`. What does `print(type(failed))` show?", a: ["<class 'int'>", "<class 'str'>", "3"], c: 0, why: "3 has no quotes, so it is a whole number: an int. See Step 4." },
    { q: "`limit = 5`. What does `print(limit > 9)` show?", a: ["True", "False", "limit > 9"], c: 1, why: "Is 5 bigger than 9? No, so False. See Step 5." },
    { q: "Which of these is a legal way to practise?", a: ["Scanning your school network to see if it is safe", "A lab or CTF you signed up for, or your own virtual machines", "Probing a website, as long as you change nothing"], c: 1, why: "Without permission, even \"just looking\" can be illegal access. See the rule at the end of the module." }
  ],
  exercise: {
    task: "Put an address and a port in two variables, then print one line. Your output must be exactly: `Checking 10.0.0.5 on port 22`. The editor already has a start: fill in the steps under the comments.",
    hint: "Step 2 is one line like `limit = 5` in Step 5 of the module, but with the name `port` and the number 22. Step 3 is like `print(\"User:\", user)` in Step 3: text goes in quotes, variable names do not, and commas go between the items.",
    starter: C`
# 1. The address (done for you)
host = "10.0.0.5"

# 2. Make a variable called port
#    that holds 22 (no quotes)


# 3. Print "Checking", host, "on port"
#    and port, with commas between


`,
    solution: C`
host = "10.0.0.5"
port = 22
print("Checking", host, "on port", port)
`, out: C`
Checking 10.0.0.5 on port 22
`
  }
},
/* ------------------------------------------------------------------ 2 */
{
  id: "l02", unit: "u1", mins: 20,
  title: "Strings: reading a log line",
  use: "Cutting up text, such as log lines",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Most security data starts as text: log lines, web addresses, email headers. Text in Python is called a **string** (type str, Module 1). This module shows how to measure, cut, search and clean a string, using one login log line as the example." },
    { t: "p", x: "You need Module 1 (variables and `print`). Module 4 uses these tools on many lines at once." },
    { t: "h", x: "Step 1: positions and length" },
    { t: "p", x: "Each character in a string has a position number, called an **index**. Counting starts at 0, not 1." },
    { t: "code", x: C`
line = "08:15:02 FAIL alice 10.0.0.7"
print(len(line))
print(line[0])
print(line[:8])
`, out: C`
28
0
08:15:02
` },
    { t: "list", x: ["`len(line)` gives the number of characters, spaces included.", "`line[0]` is the character at position 0, the first one.", "`line[:8]` is a **slice**: from the start up to, but not including, position 8. That is positions 0 to 7: the time."] },
    { t: "h", x: "Step 2: counting from the end" },
    { t: "code", x: C`
line = "08:15:02 FAIL alice 10.0.0.7"
print(line[-1])
print(line[-8:])
`, out: C`
7
10.0.0.7
` },
    { t: "list", x: ["A negative index counts from the end: `-1` is the last character.", "`line[-8:]` runs from 8 characters before the end to the end: the IP address."] },
    { t: "h", x: "Step 3: searching and changing case" },
    { t: "p", x: "`in` asks whether one string is inside another. A **method** is a function that belongs to a value, written `value.name()`. `line.lower()` asks the string for a lowercase copy." },
    { t: "code", x: C`
line = "08:15:02 FAIL alice 10.0.0.7"
print("FAIL" in line)
print("OK" in line)
print(line.lower())
print(line)
`, out: C`
True
False
08:15:02 fail alice 10.0.0.7
08:15:02 FAIL alice 10.0.0.7
` },
    { t: "p", x: "The last line shows that `lower()` made a new string. The original in `line` did not change. String methods always work this way." },
    { t: "h", x: "Step 4: split a line into words" },
    { t: "p", x: "`split()` cuts a string at every space and gives back a **list**: several values in square brackets, in order. Positions in a list start at 0, as in a string. Module 4 covers lists fully." },
    { t: "code", x: C`
line = "08:15:02 FAIL alice 10.0.0.7"
parts = line.split()
print(parts)
print(parts[2])
`, out: C`
['08:15:02', 'FAIL', 'alice', '10.0.0.7']
alice
` },
    { t: "h", x: "Step 5: unpack, then fill in an f-string" },
    { t: "code", x: C`
line = "08:15:02 FAIL alice 10.0.0.7"
time, status, user, ip = line.split()
print(user)
print(f"{user} from {ip}: {status}")
`, out: C`
alice
alice from 10.0.0.7: FAIL
` },
    { t: "list", x: ["Four names on the left get the four pieces in order. This is called **unpacking**. The number of names must match the number of pieces.", "A string with `f` just before the quotes is an **f-string**. Each `{name}` inside it is replaced by that variable's value. Without the `f`, you would see the braces themselves."] },
    { t: "h", x: "Step 6: text and numbers" },
    { t: "p", x: "Text that looks like a number is still text. `int()` turns it into a whole number, and `str()` turns a number into text." },
    { t: "code", x: C`
port_text = "22"
port = int(port_text)
print(port + 1)
print("Port " + str(port))
print("22" + "1")
`, out: C`
23
Port 22
221
` },
    { t: "list", x: ["`int(\"22\")` gives the number 22, so `port + 1` is 23.", "`+` between two strings joins them, so `\"22\" + \"1\"` is `\"221\"`, not 23.", "Python refuses to `+` a string and a number. Convert with `str()` first, or use an f-string."] },
    { t: "h", x: "Step 7: cleaning messy text" },
    { t: "p", x: "Lines read from a file end with a hidden line break, written `\\n`. Extra spaces are common too." },
    { t: "code", x: C`
raw = "  ADMIN \n"
clean = raw.strip().lower()
print(repr(raw))
print(repr(clean))
`, out: C`
'  ADMIN \n'
'admin'
` },
    { t: "list", x: ["`strip()` removes spaces and line breaks at both ends.", "You can **chain** methods: `raw.strip().lower()` strips first, then lowercases the result.", "`repr()` shows a string with its quotes and hidden characters, which helps you spot them."] },
    { t: "h", x: "Step 8: other splits, join and replace" },
    { t: "code", x: C`
ip = "10.0.0.7"
print(ip.split("."))
print("-".join(["a", "b", "c"]))
print(ip.replace(".", "[.]"))
`, out: C`
['10', '0', '0', '7']
a-b-c
10[.]0[.]0[.]7
` },
    { t: "list", x: ["`split(\".\")` cuts at each dot instead of at spaces. The pieces are still strings, not numbers.", "`join` does the opposite of split: it glues a list together with the string in front, here `-`.", "`replace` swaps every `.` for `[.]`. This is **defanging**, a habit in threat reports, so nobody clicks or connects to a bad address by accident."] },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["Positions (indexes) start at 0. Negative indexes count from the end.", "`s[a:b]` is a slice: from position a up to, but not including, b.", "`in` searches; methods such as `lower()`, `strip()` and `replace()` give a new string and leave the original alone.", "`split()` turns a line into a list of pieces, which you can unpack into names.", "f-strings fill in `{names}` for you.", "`int()` and `str()` convert between numbers and text."] }
  ],
  quiz: [
    { q: "What is `\"alice\"[-3:]`?", a: ["'ali'", "'ice'", "'e'"], c: 1, why: "-3 means three from the end, and the slice runs to the end. See Step 2." },
    { q: "What does `\"10.0.0.7\".split(\".\")` give?", a: ["['10', '0', '0', '7']", "['10.0.0.7']", "[10, 0, 0, 7]"], c: 0, why: "It cuts at each dot and gives a list of strings, not numbers. See Step 8." },
    { q: "`user = \"bob\"`. What does `print(f\"hi {user}\")` show?", a: ["hi {user}", "hi bob", "hi user"], c: 1, why: "The f makes Python fill in `{user}`. See Step 5." },
    { q: "What does `int(\"22\") + 1` give?", a: ["23", "\"221\"", "An error"], c: 0, why: "int() turns the text into the number 22 first. See Step 6." },
    { q: "Why `strip()` a line read from a file?", a: ["To encrypt it", "To remove spaces and the line break at the ends", "To make it lowercase"], c: 1, why: "Lines from files end with `\\n`. strip() removes it so comparisons work. See Step 7." }
  ],
  exercise: {
    task: "Given `line = \"09:01:44 OK bob 192.168.1.20\"`, print `bob logged in from 192.168.1.20` using `split()` and an f-string.",
    hint: "Step 1 is like `time, status, user, ip = line.split()` in Step 5. Step 2 is `print(f\"...\")` with `{user}` and `{ip}` inside the quotes.",
    starter: C`
line = "09:01:44 OK bob 192.168.1.20"

# 1. Split line into four names:
#    t, status, user, ip


# 2. Print with an f-string:
#    {user} logged in from {ip}

`,
    solution: C`
line = "09:01:44 OK bob 192.168.1.20"
t, status, user, ip = line.split()
print(f"{user} logged in from {ip}")
`, out: C`
bob logged in from 192.168.1.20
`
  }
},
/* ------------------------------------------------------------------ 3 */
{
  id: "l03", unit: "u1", mins: 15,
  title: "Decisions: if, and, or",
  use: "Password and alert rules",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Security tools are full of rules: \"if there are 5 or more failures, raise an alert\". This module shows how to write rules in Python with `if`, `elif` and `else`, and how to combine conditions with `and`, `or` and `not`." },
    { t: "p", x: "You need comparisons from Module 1 (Step 5) and `len()` from Module 2." },
    { t: "h", x: "Step 1: a simple if" },
    { t: "code", x: C`
failed = 6
if failed > 5:
    print("ALERT")
print("Check done")
`, out: C`
ALERT
Check done
` },
    { t: "list", x: ["`if` is followed by a yes-or-no question and a colon `:`.", "The **indented** line (4 spaces in) belongs to the `if`. It runs only when the answer is `True`.", "The last line is not indented, so it always runs. Indentation is how Python knows which lines belong to a rule."] },
    { t: "tip", x: "Press **Edit**, change `failed = 6` to `failed = 2`, and **Run**. Only `Check done` prints." },
    { t: "h", x: "Step 2: else, for the other case" },
    { t: "code", x: C`
failed = 2
if failed > 5:
    print("ALERT")
else:
    print("OK")
`, out: C`
OK
` },
    { t: "p", x: "`else:` runs when the `if` question is `False`. Exactly one of the two branches runs." },
    { t: "h", x: "Step 3: is it equal?" },
    { t: "code", x: C`
port = 22
print(port == 22)
print(port == 80)
print(port != 80)
`, out: C`
True
False
True
` },
    { t: "list", x: ["`==` asks \"are these equal?\"", "`!=` asks \"are these different?\"", "`>=` means bigger than or equal, and `<=` means smaller than or equal."] },
    { t: "warn", x: "`=` stores a value. `==` compares two values. Mixing them up is the most common beginner bug." },
    { t: "h", x: "Step 4: elif, for more than two choices" },
    { t: "code", x: C`
password = "abc123"
if password.isalpha():
    print("Letters only: weak")
elif password.isdigit():
    print("Numbers only: weak")
else:
    print("Mixed characters")
`, out: C`
Mixed characters
` },
    { t: "list", x: ["`isalpha()` is `True` if the string has only letters. `isdigit()` is `True` if it has only digits.", "`elif` means \"else, if\". Python checks the questions from top to bottom and runs only the first branch whose answer is `True`.", "`abc123` has letters and digits, so both questions are `False` and the `else` runs."] },
    { t: "h", x: "Step 5: using len() in a rule" },
    { t: "code", x: C`
password = "Summer2026"
if len(password) >= 12:
    print("Length OK")
else:
    print("Too short:", len(password))
`, out: C`
Too short: 10
` },
    { t: "tip", x: "Length matters more than odd symbols. NIST's password guidance (SP 800-63B) favours long passphrases and checking new passwords against lists of leaked ones, rather than forcing symbols." },
    { t: "h", x: "Step 6: and, or, not" },
    { t: "table", head: ["Word", "Gives True when"], rows: [["a and b", "both a and b are True"], ["a or b", "at least one of them is True"], ["not a", "a is False (it flips the answer)"]] },
    { t: "code", x: C`
failed = 6
from_vpn = False
if failed >= 5 and not from_vpn:
    print("ALERT: possible brute force")
else:
    print("OK")
`, out: C`
ALERT: possible brute force
` },
    { t: "list", x: ["`failed >= 5` is `True` (6 is at least 5).", "`from_vpn` is `False`, so `not from_vpn` is `True`.", "`True and True` is `True`, so the alert prints."] },
    { t: "h", x: "Step 7: is it in a list?" },
    { t: "p", x: "`in` works on lists too (Module 2, Step 4): it asks whether a value is one of the items." },
    { t: "code", x: C`
user = "root"
risky = ["root", "admin", "test"]
if user in risky:
    print(user, "is a high-value account")
`, out: C`
root is a high-value account
` },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["`if question:` runs the indented lines below it only when the answer is `True`.", "`elif` adds more questions; `else` catches everything left. Only the first true branch runs.", "Indentation (4 spaces) shows which lines belong to a rule.", "`==` compares, `=` stores. `!=` means not equal.", "`and`, `or` and `not` combine conditions.", "`in` checks whether something is inside a string or a list."] }
  ],
  quiz: [
    { q: "Which operator compares two values?", a: ["=", "==", "=>"], c: 1, why: "`==` compares. `=` stores. See Step 3." },
    { q: "With `failed = 3`, what does the code in Step 2 print?", a: ["ALERT", "OK", "Both"], c: 1, why: "3 is not bigger than 5, so the else branch runs. See Step 2." },
    { q: "With `password = \"12345\"`, what does the code in Step 4 print?", a: ["Letters only: weak", "Numbers only: weak", "Mixed characters"], c: 1, why: "isalpha() is False, then isdigit() is True, so the elif runs. See Step 4." },
    { q: "What is `5 >= 5 and not True`?", a: ["True", "False", "Error"], c: 1, why: "`5 >= 5` is True, `not True` is False, and True and False is False. See Step 6." }
  ],
  exercise: {
    task: "Set `port = 23`. Print `Telnet: insecure, plain text` if the port is 23, `SSH` if it is 22, and `Other port` for anything else.",
    hint: "Use the shape from Step 4: `if ...:`, `elif ...:`, `else:`, each with its print indented 4 spaces below it. Compare with `==` (Step 3), not `=`.",
    starter: C`
port = 23

# 1. If port is 23, print:
#    Telnet: insecure, plain text

# 2. elif port is 22, print: SSH

# 3. else, print: Other port

`,
    solution: C`
port = 23
if port == 23:
    print("Telnet: insecure, plain text")
elif port == 22:
    print("SSH")
else:
    print("Other port")
`, out: C`
Telnet: insecure, plain text
`
  }
},
/* ------------------------------------------------------------------ 4 */
{
  id: "l04", unit: "u1", mins: 20,
  title: "Lists and loops",
  use: "Counting failed logins",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "A **list** holds many values in order. A **loop** runs the same code once for each value. Together they let you check thousands of log lines with a few lines of code." },
    { t: "p", x: "You need strings (Module 2) and `if` (Module 3). You met lists briefly in Module 2, Step 4." },
    { t: "h", x: "Step 1: make a list" },
    { t: "code", x: C`
ports = [22, 80, 443]
print(ports)
print(ports[0])
print(ports[-1])
print(len(ports))
`, out: C`
[22, 80, 443]
22
443
3
` },
    { t: "list", x: ["A list is written in square brackets, with commas between the items.", "Positions start at 0, and `-1` is the last item, just like in strings.", "`len()` gives the number of items."] },
    { t: "h", x: "Step 2: add to a list" },
    { t: "code", x: C`
ports = [22, 80, 443]
ports.append(8080)
print(ports)
`, out: C`
[22, 80, 443, 8080]
` },
    { t: "p", x: "`append()` adds one item to the end. Unlike string methods, it changes the list itself." },
    { t: "h", x: "Step 3: a for loop" },
    { t: "code", x: C`
ports = [22, 80, 443]
for p in ports:
    print("Checking port", p)
print("Done")
`, out: C`
Checking port 22
Checking port 80
Checking port 443
Done
` },
    { t: "list", x: ["`for p in ports:` means \"take each item in turn and call it `p`\".", "The indented line runs once per item: three items, three times.", "`Done` is not indented, so it runs once, after the loop."] },
    { t: "h", x: "Step 4: decisions inside a loop" },
    { t: "code", x: C`
ports = [22, 80, 3389]
for p in ports:
    if p < 1024:
        print(p, "well-known")
    else:
        print(p, "registered")
`, out: C`
22 well-known
80 well-known
3389 registered
` },
    { t: "p", x: "The `print` lines are indented twice (8 spaces): once because they are inside the loop, and once more because they are inside the `if`. Ports below 1024 are called well-known ports; Module 12 explains ports." },
    { t: "h", x: "Step 5: counting" },
    { t: "code", x: C`
logs = [
    "08:15:02 FAIL alice 10.0.0.7",
    "08:15:09 FAIL alice 10.0.0.7",
    "08:16:30 OK bob 10.0.0.9",
    "08:17:45 FAIL root 10.0.0.66",
]
fails = 0
for line in logs:
    if " FAIL " in line:
        fails += 1
print("Failed logins:", fails)
print("Total lines:", len(logs))
`, out: C`
Failed logins: 3
Total lines: 4
` },
    { t: "list", x: ["A long list can be spread over several lines. A comma after the last item is allowed.", "The count starts at 0 before the loop.", "`fails += 1` is short for `fails = fails + 1`.", "We search for `\" FAIL \"` with spaces around it, so a user called FAILSAFE does not count."] },
    { t: "h", x: "Step 6: repeat a set number of times" },
    { t: "code", x: C`
for i in range(3):
    print("Attempt", i + 1)
`, out: C`
Attempt 1
Attempt 2
Attempt 3
` },
    { t: "p", x: "`range(3)` gives 0, 1 and 2: it starts at 0 and stops before 3. That is why we print `i + 1`." },
    { t: "h", x: "Step 7: number the items" },
    { t: "code", x: C`
users = ["alice", "bob", "root"]
for n, u in enumerate(users, start=1):
    print(n, u)
`, out: C`
1 alice
2 bob
3 root
` },
    { t: "p", x: "`enumerate()` gives a number with each item, so the loop unpacks two names, `n` and `u` (unpacking is in Module 2, Step 5). `start=1` makes counting start at 1." },
    { t: "h", x: "Step 8: build a list in one line" },
    { t: "code", x: C`
users = ["alice", "bob", "root"]
lens = []
for u in users:
    lens.append(len(u))
print(lens)

lens2 = [len(u) for u in users]
print(lens2)
`, out: C`
[5, 3, 4]
[5, 3, 4]
` },
    { t: "p", x: "Both parts build the same list. The second is a **list comprehension**: read it as \"`len(u)` for each `u` in users\". Later modules use this short form, but the long form is always fine to write yourself." },
    { t: "h", x: "Step 9: while and break" },
    { t: "code", x: C`
attempts = 0
while attempts < 10:
    attempts += 1
    if attempts == 3:
        print("Locked after", attempts)
        break
`, out: C`
Locked after 3
` },
    { t: "list", x: ["`while` repeats its indented lines as long as its question is `True`.", "Each time round, `attempts` goes up by 1.", "When it reaches 3, the code prints and `break` leaves the loop at once, even though `attempts < 10` is still `True`. This is how an account lockout counter works."] },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["Lists hold values in order: `[a, b, c]`. Index from 0; `-1` is the last item.", "`append()` adds to the end of a list.", "`for item in list:` runs the indented code once per item.", "A counter starts at 0 and grows with `+= 1`.", "`range(n)` gives 0 up to n - 1; `enumerate()` numbers the items.", "`[expr for x in list]` builds a new list in one line.", "`while` repeats while a question is true; `break` leaves a loop at once."] }
  ],
  quiz: [
    { q: "`ports = [22, 80, 443]`. What is `ports[-1]`?", a: ["22", "443", "Error"], c: 1, why: "-1 is the last item. See Step 1." },
    { q: "How many lines does this print? `for p in [22, 80]:` with `print(p)` indented below it.", a: ["1", "2", "3"], c: 1, why: "The indented line runs once per item, and there are two items. See Step 3." },
    { q: "Which numbers does `range(3)` give?", a: ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3"], c: 1, why: "range starts at 0 and stops before the number you give. See Step 6." },
    { q: "What does `break` do?", a: ["Pauses the program", "Leaves the loop at once", "Stops the whole program"], c: 1, why: "The code after the loop still runs. See Step 9." }
  ],
  exercise: {
    task: "Loop over the log lines in the editor and build a list of the IP addresses from FAIL lines only. Print the list. Expected output: `['10.0.0.7', '10.0.0.66']`.",
    hint: "Inside the loop: `parts = line.split()`, then `if parts[1] == \"FAIL\":` and, indented under it, `bad_ips.append(parts[3])`. The `print` goes back to the left edge so it runs once, after the loop. Steps 4 and 5 show the same shape.",
    starter: C`
logs = [
    "08:15:02 FAIL alice 10.0.0.7",
    "08:16:30 OK bob 10.0.0.9",
    "08:17:45 FAIL root 10.0.0.66",
]
bad_ips = []

# 1. Loop over logs: for line in logs:
#    2. Split the line into parts
#    3. If parts[1] is "FAIL",
#       append parts[3] to bad_ips

# 4. After the loop, print bad_ips

`,
    solution: C`
logs = [
    "08:15:02 FAIL alice 10.0.0.7",
    "08:16:30 OK bob 10.0.0.9",
    "08:17:45 FAIL root 10.0.0.66",
]
bad_ips = []
for line in logs:
    parts = line.split()
    if parts[1] == "FAIL":
        bad_ips.append(parts[3])
print(bad_ips)
`, out: C`
['10.0.0.7', '10.0.0.66']
`
  }
},
/* ------------------------------------------------------------------ 5 */
{
  id: "l05", unit: "u1", mins: 20,
  title: "Functions",
  use: "Reusable security checks",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "A **function** is a named piece of code you can reuse. You have already used functions that come with Python, such as `print()`, `len()` and `int()`. This module shows how to write your own, so you can write a check once, test it, and use it everywhere." },
    { t: "p", x: "You need `if` (Module 3) and lists (Module 4)." },
    { t: "h", x: "Step 1: define and call a function" },
    { t: "code", x: C`
def greet():
    print("Scanner ready")

greet()
greet()
`, out: C`
Scanner ready
Scanner ready
` },
    { t: "list", x: ["`def greet():` **defines** a function called `greet`. The indented lines under it are its body. Defining it runs nothing yet.", "`greet()` **calls** the function: Python runs its body.", "It is called twice, so the line prints twice."] },
    { t: "h", x: "Step 2: give it an input" },
    { t: "code", x: C`
def greet(name):
    print("Hello,", name)

greet("alice")
greet("bob")
`, out: C`
Hello, alice
Hello, bob
` },
    { t: "p", x: "`name` is a **parameter**: a variable that gets whatever value you put in the brackets when you call the function. The value you pass in is called an **argument**." },
    { t: "h", x: "Step 3: send a result back with return" },
    { t: "code", x: C`
def double(n):
    return n * 2

result = double(21)
print(result)
print(double(5))
`, out: C`
42
10
` },
    { t: "list", x: ["`return` sends a value back to the place where the function was called.", "`double(21)` becomes 42, which is stored in `result`.", "`print` only shows a value on the screen. `return` hands it to your code to store or use."] },
    { t: "h", x: "Step 4: a real check" },
    { t: "code", x: C`
def is_valid_port(p):
    """Return True if p is 1-65535."""
    return 1 <= p <= 65535

print(is_valid_port(22))
print(is_valid_port(70000))
`, out: C`
True
False
` },
    { t: "list", x: ["The text in triple quotes is a **docstring**: a note that says what the function does.", "`1 <= p <= 65535` asks \"is p between 1 and 65535, both included?\" Python lets you chain comparisons like this.", "The function returns that `True` or `False` answer. Valid port numbers run from 1 to 65535 (Module 12)."] },
    { t: "h", x: "Step 5: no return gives None" },
    { t: "code", x: C`
def say(x):
    print(x)

r = say("hi")
print(r)
`, out: C`
hi
None
` },
    { t: "p", x: "`say` prints but returns nothing, so `r` holds `None`, Python's value for \"nothing\". If you see `None` where you expected a result, check for a missing `return`." },
    { t: "h", x: "Step 6: return several values" },
    { t: "code", x: C`
def parse_line(line):
    t, status, user, ip = line.split()
    return user, ip, status == "FAIL"

user, ip, failed = parse_line(
    "08:15:02 FAIL alice 10.0.0.7")
print(user, ip, failed)
`, out: C`
alice 10.0.0.7 True
` },
    { t: "list", x: ["Values after `return` separated by commas come back as a **tuple**: like a list, but in round brackets and fixed once made.", "You unpack a tuple into names the same way as a split line (Module 2, Step 5).", "`status == \"FAIL\"` is a comparison, so the third value is `True` or `False`.", "A call can be split over two lines while its brackets are still open."] },
    { t: "h", x: "Step 7: default values" },
    { t: "code", x: C`
def check_password(pw, min_len=12):
    problems = []
    if len(pw) < min_len:
        problems.append("too short")
    if pw.lower() == pw:
        problems.append("no capital")
    return problems

print(check_password("hunter2"))
print(check_password("Tr0ub4dor&3xyz"))
print(check_password("abc", min_len=3))
`, out: C`
['too short', 'no capital']
[]
['no capital']
` },
    { t: "list", x: ["`min_len=12` is a **default**: it is used when the caller gives no value. The last call gives `min_len=3` instead.", "`pw.lower() == pw` means lowercasing changed nothing, so there is no capital letter.", "The function collects problems in a list. An empty list `[]` means no problems were found."] },
    { t: "tip", x: "Small functions that do one job are easy to test. That matters in security: a check that is wrong gives false comfort." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["`def name(parameters):` defines a function; `name(arguments)` calls it.", "`return` sends a value back; a function without `return` gives `None`.", "`print` shows a value; `return` hands it to your code.", "Return several values with commas: they come back as a tuple you can unpack.", "Parameters can have defaults, such as `min_len=12`.", "A docstring in triple quotes says what a function does."] }
  ],
  quiz: [
    { q: "Which line sends a value back to the caller?", a: ["print(x)", "return x", "def x"], c: 1, why: "print only shows it on screen. See Step 3." },
    { q: "What does a function give back if it has no `return` line?", a: ["0", "None", "An error"], c: 1, why: "Python returns None by default. See Step 5." },
    { q: "What does `is_valid_port(0)` give?", a: ["True", "False"], c: 1, why: "Valid ports go from 1 to 65535. See Step 4." },
    { q: "`def scan(host, timeout=2):`. What is `timeout` if you call `scan(\"10.0.0.1\")`?", a: ["0", "2", "None"], c: 1, why: "The default value is used when the caller gives none. See Step 7." }
  ],
  exercise: {
    task: "Write a function `defang(ip)` that returns the IP with each `.` replaced by `[.]`. The last line of the editor already prints `defang(\"8.8.8.8\")`; the output should be `8[.]8[.]8[.]8`.",
    hint: "Use the shape from Step 3: `def defang(ip):`, then an indented `return ...`. Module 2, Step 8 shows `ip.replace(\".\", \"[.]\")`.",
    starter: C`
# 1. Define a function called defang
#    with one parameter: ip
# 2. Inside it, return ip with each "."
#    replaced by "[.]"


# 3. Call it and print the result
print(defang("8.8.8.8"))
`,
    solution: C`
def defang(ip):
    return ip.replace(".", "[.]")

print(defang("8.8.8.8"))
`, out: C`
8[.]8[.]8[.]8
`
  }
},
/* ------------------------------------------------------------------ 6 */
{
  id: "l06", unit: "u1", mins: 25,
  title: "Dictionaries and sets",
  use: "Counting attackers, blocklists",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "A **dictionary** (dict) links keys to values, like each IP address to its number of failed logins. A **set** holds values with no repeats, like a blocklist. Counting and grouping like this is the heart of log analysis." },
    { t: "p", x: "You need loops (Module 4) and functions (Module 5). This module also introduces `import`, which later modules use a lot." },
    { t: "h", x: "Step 1: a dictionary" },
    { t: "code", x: C`
owner = {"10.0.0.7": "alice",
         "10.0.0.9": "bob"}
print(owner["10.0.0.7"])
print(len(owner))
`, out: C`
alice
2
` },
    { t: "list", x: ["A dict is written in curly braces `{ }`. Each entry is `key: value`.", "You look up a value by its key in square brackets: `owner[\"10.0.0.7\"]`.", "`len()` gives the number of entries."] },
    { t: "h", x: "Step 2: add and change entries" },
    { t: "code", x: C`
counts = {}
counts["10.0.0.7"] = 1
counts["10.0.0.7"] = 2
counts["10.0.0.9"] = 1
print(counts)
`, out: C`
{'10.0.0.7': 2, '10.0.0.9': 1}
` },
    { t: "p", x: "`{}` is an empty dict. Storing under a new key adds an entry; storing under an existing key replaces its value. Keys are unique." },
    { t: "h", x: "Step 3: get() for keys that may be missing" },
    { t: "code", x: C`
counts = {"10.0.0.7": 2}
print(counts.get("10.0.0.7", 0))
print(counts.get("10.0.0.66", 0))
`, out: C`
2
0
` },
    { t: "p", x: "`counts[\"10.0.0.66\"]` would crash with a `KeyError`, because that key is not there. `get(key, 0)` gives back 0 instead." },
    { t: "h", x: "Step 4: counting with a loop" },
    { t: "code", x: C`
counts = {}
ips = ["10.0.0.7", "10.0.0.9",
       "10.0.0.7", "10.0.0.66",
       "10.0.0.7"]
for ip in ips:
    counts[ip] = counts.get(ip, 0) + 1
print(counts)
print(counts["10.0.0.7"])
`, out: C`
{'10.0.0.7': 3, '10.0.0.9': 1, '10.0.0.66': 1}
3
` },
    { t: "p", x: "For each IP, `counts.get(ip, 0)` is the count so far (0 the first time), plus 1, stored back under that IP. This one line is the classic way to count things." },
    { t: "h", x: "Step 5: loop over a dict" },
    { t: "code", x: C`
counts = {"10.0.0.7": 3, "10.0.0.9": 1,
          "10.0.0.66": 5}
for ip, n in counts.items():
    print(ip, n)
`, out: C`
10.0.0.7 3
10.0.0.9 1
10.0.0.66 5
` },
    { t: "p", x: "`items()` gives each entry as a (key, value) pair, which the loop unpacks into `ip` and `n`." },
    { t: "h", x: "Step 6: sort by count" },
    { t: "code", x: C`
counts = {"10.0.0.7": 3, "10.0.0.9": 1,
          "10.0.0.66": 5}
top = sorted(counts.items(),
             key=lambda kv: kv[1],
             reverse=True)
print(top)
print("Worst:", top[0])
`, out: C`
[('10.0.0.66', 5), ('10.0.0.7', 3), ('10.0.0.9', 1)]
Worst: ('10.0.0.66', 5)
` },
    { t: "list", x: ["`sorted()` returns a new, sorted list.", "Each pair is a tuple (Module 5, Step 6): `kv[0]` is the IP and `kv[1]` is the count.", "`key=lambda kv: kv[1]` tells `sorted` to sort the pairs by their count. A `lambda` is a tiny one-line function without a name.", "`reverse=True` puts the biggest first.", "This is the hardest line in the module. Step 7 shows an easier way to get the same answer."] },
    { t: "h", x: "Step 7: import, and Counter" },
    { t: "p", x: "Python comes with a large **standard library**: extra tools you load with `import`. Python calls each of these a module too. In this guide, \"Module 6\" with a number means a lesson, and \"the `collections` module\" means Python code you import. `from collections import Counter` loads just the `Counter` tool." },
    { t: "code", x: C`
from collections import Counter
users = ["root", "alice", "root",
         "admin", "root", "alice"]
c = Counter(users)
print(c["root"])
print(c.most_common(2))
`, out: C`
3
[('root', 3), ('alice', 2)]
` },
    { t: "p", x: "A `Counter` counts every item for you, like Step 4 in one line. `most_common(2)` gives the top two as (item, count) tuples." },
    { t: "h", x: "Step 8: defaultdict, for grouping" },
    { t: "code", x: C`
from collections import defaultdict
by_ip = defaultdict(list)
by_ip["10.0.0.7"].append("alice")
by_ip["10.0.0.7"].append("root")
by_ip["10.0.0.9"].append("bob")
print(dict(by_ip))
`, out: C`
{'10.0.0.7': ['alice', 'root'], '10.0.0.9': ['bob']}
` },
    { t: "p", x: "A `defaultdict(list)` is a dict that creates an empty list the first time you use a new key, so you can `append` straight away without a `KeyError`. `dict()` turns it into a plain dict for printing. Module 17 uses this." },
    { t: "h", x: "Step 9: sets" },
    { t: "code", x: C`
ips = ["10.0.0.7", "10.0.0.7", "10.0.0.9"]
unique = set(ips)
print(len(unique))
print("10.0.0.9" in unique)
`, out: C`
2
True
` },
    { t: "p", x: "A set keeps each value only once and has no order. `set(ips)` drops the repeat. Checking `in` a set is very fast, even with millions of entries." },
    { t: "h", x: "Step 10: compare two sets" },
    { t: "table", head: ["Operator", "Gives"], rows: [["a & b", "values in both"], ["a | b", "values in either"], ["a - b", "values in a but not in b"]] },
    { t: "code", x: C`
seen = {"10.0.0.7", "10.0.0.9"}
blocklist = {"10.0.0.9", "203.0.113.5"}
print(seen & blocklist)
print(sorted(seen - blocklist))
print(len(seen | blocklist))
`, out: C`
{'10.0.0.9'}
['10.0.0.7']
3
` },
    { t: "p", x: "Sets are written in curly braces like dicts, but with no `key:` part. `seen & blocklist` finds the addresses we saw that are on the blocklist. `sorted()` turns a set into a sorted list." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["A dict maps keys to values: `{key: value}`. Look up with `d[key]`.", "`d.get(key, 0)` avoids a `KeyError` when the key may be missing.", "`d[k] = d.get(k, 0) + 1` counts things; `Counter` does it for you.", "`items()` loops over (key, value) pairs; `sorted(..., key=...)` sorts them.", "`import` loads tools from Python's standard library.", "`defaultdict(list)` groups values without missing-key errors.", "A set holds unique values; `&`, `|` and `-` compare sets."] }
  ],
  quiz: [
    { q: "`d = {\"a\": 1}`. What does `d[\"a\"]` give?", a: ["\"a\"", "1", "KeyError"], c: 1, why: "You look up a value by its key. See Step 1." },
    { q: "Why use `counts.get(ip, 0)` instead of `counts[ip]`?", a: ["It is faster", "It gives 0 for a missing key instead of a KeyError", "It sorts the dict"], c: 1, why: "get() returns the default when the key is missing. See Step 3." },
    { q: "What does `len({\"a\", \"b\", \"a\"})` give?", a: ["3", "2", "1"], c: 1, why: "Sets keep only unique values. See Step 9." },
    { q: "Which finds IPs that are in both sets?", a: ["a | b", "a & b", "a - b"], c: 1, why: "& means in both. See Step 10." }
  ],
  exercise: {
    task: "Count how many lines have each status (FAIL, OK) in the log lines in the editor, and print the dict. Expected output: `{'FAIL': 2, 'OK': 1}`.",
    hint: "Inside the loop, `status = line.split()[1]` takes item 1 of the split line. Then count it the same way as Step 4: `status_count[status] = status_count.get(status, 0) + 1`.",
    starter: C`
logs = [
    "08:15:02 FAIL alice 10.0.0.7",
    "08:16:30 OK bob 10.0.0.9",
    "08:17:45 FAIL root 10.0.0.66",
]
status_count = {}

# 1. Loop over logs
#    2. status = line.split()[1]
#    3. Add 1 to status_count[status]
#       using get(status, 0), as in Step 4

# 4. After the loop, print status_count

`,
    solution: C`
logs = [
    "08:15:02 FAIL alice 10.0.0.7",
    "08:16:30 OK bob 10.0.0.9",
    "08:17:45 FAIL root 10.0.0.66",
]
status_count = {}
for line in logs:
    status = line.split()[1]
    status_count[status] = (
        status_count.get(status, 0) + 1)
print(status_count)
`, out: C`
{'FAIL': 2, 'OK': 1}
`
  }
},
/* ------------------------------------------------------------------ 7 */
{
  id: "l07", unit: "u2", mins: 20,
  title: "Files",
  use: "Reading logs, writing reports",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Logs live in files, and reports go into files. This module shows how to write a file, read it back line by line, choose the right file mode, and add to a report. It ends with a common file-path attack." },
    { t: "p", x: "You need string cleaning (Module 2), loops (Module 4) and f-strings (Module 2, Step 5)." },
    { t: "tip", x: "Each press of **Run** starts in a new, empty folder that is deleted afterwards. That is why every example below first writes the file it then reads." },
    { t: "h", x: "Step 1: write a file" },
    { t: "code", x: C`
with open("auth.log", "w") as f:
    f.write("08:15:02 FAIL amy 10.0.0.7\n")
    f.write("08:16:30 OK bob 10.0.0.9\n")
print("saved")
`, out: C`
saved
` },
    { t: "list", x: ["`open(\"auth.log\", \"w\")` opens a file called auth.log for writing (`\"w\"`), creating it if needed.", "`with ... as f:` names the open file `f` and closes it for you when the indented block ends, even if something goes wrong.", "`write()` does not add a line break itself, so each line ends with `\\n` (Module 2, Step 7)."] },
    { t: "h", x: "Step 2: read a file line by line" },
    { t: "code", x: C`
with open("auth.log", "w") as f:
    f.write("08:15:02 FAIL amy 10.0.0.7\n")
    f.write("08:16:30 OK bob 10.0.0.9\n")

with open("auth.log") as f:
    for line in f:
        line = line.rstrip("\n")
        if " FAIL " in line:
            print("Bad:", line)
`, out: C`
Bad: 08:15:02 FAIL amy 10.0.0.7
` },
    { t: "list", x: ["With no mode, `open()` reads.", "`for line in f:` reads one line at a time, so even a 5 GB log does not fill your memory.", "Each line still ends with `\\n`. `rstrip(\"\\n\")` removes it from the right-hand end only."] },
    { t: "h", x: "Step 3: file modes" },
    { t: "table", head: ["Mode", "Means"], rows: [["\"r\"", "read (the default)"], ["\"w\"", "write: **erases** the file first if it exists"], ["\"a\"", "append: adds to the end and keeps what is there"], ["\"rb\" / \"wb\"", "read or write raw bytes, for hashing, images and programs (Modules 10 and 11)"]] },
    { t: "h", x: "Step 4: whole files with pathlib" },
    { t: "code", x: C`
from pathlib import Path

Path("auth.log").write_text(
    "08:15:02 FAIL alice 10.0.0.7\n"
    "08:17:45 FAIL root 10.0.0.66\n")

text = Path("auth.log").read_text(
    encoding="utf-8", errors="replace")
lines = text.splitlines()
print(len(lines), "lines")
print(lines[1])
`, out: C`
2 lines
08:17:45 FAIL root 10.0.0.66
` },
    { t: "list", x: ["`Path` (from the `pathlib` module, imported as in Module 6, Step 7) is the modern way to handle files. `write_text` and `read_text` write or read a whole file in one go.", "Two strings next to each other inside brackets are joined into one, which keeps long text readable.", "`splitlines()` splits text into a list of lines and drops the `\\n`.", "`encoding=\"utf-8\"` says how the file's bytes become characters (Module 10). `errors=\"replace\"` stops a crash when a log holds broken characters, which attackers sometimes add on purpose."] },
    { t: "h", x: "Step 5: append to a report" },
    { t: "code", x: C`
from pathlib import Path

lines = ["08:15:02 FAIL alice 10.0.0.7",
         "08:17:45 FAIL root 10.0.0.66"]
with open("report.txt", "a") as out:
    for ln in lines:
        ip = ln.split()[3]
        out.write(f"CHECK {ip}\n")
print(Path("report.txt").read_text())
`, out: C`
CHECK 10.0.0.7
CHECK 10.0.0.66
` },
    { t: "p", x: "`ln.split()[3]` splits the line and takes item 3 straight away: the IP. Mode `\"a\"` adds to the end of report.txt, so running the loop again would add more lines instead of erasing the old ones." },
    { t: "warn", x: "Never build a file path straight from user input. `..` means \"the folder above\", so a name like `../../etc/passwd` can escape the folder you meant. This attack is called **path traversal**. Check that the final path is inside your folder before you open it." },
    { t: "tip", x: "Real logs to look at on your own machine: `/var/log/auth.log` on Ubuntu and Debian, `/var/log/secure` on Red Hat and Fedora, Event Viewer on Windows. Only read logs you are allowed to read." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["`with open(name, mode) as f:` opens a file and closes it for you.", "Mode `\"w\"` erases, `\"a\"` appends, `\"r\"` reads, and adding `b` works with bytes.", "`for line in f:` reads one line at a time; strip the `\\n` before comparing.", "`Path(name).read_text()` and `write_text()` handle a whole file at once.", "`errors=\"replace\"` keeps a tool running on broken characters.", "Never trust a file name from user input: watch for `..`."] }
  ],
  quiz: [
    { q: "What does opening a file with mode `\"w\"` do to its old contents?", a: ["Keeps them", "Erases them", "Moves them to a backup"], c: 1, why: "Use \"a\" to add to the end instead. See Step 3." },
    { q: "Why use `with open(...) as f:`?", a: ["It is faster", "The file is closed for you, even after an error", "It encrypts the file"], c: 1, why: "with handles the cleanup. See Step 1." },
    { q: "Why loop over a file with `for line in f:` instead of reading it all?", a: ["It reads one line at a time, so huge logs fit in memory", "It sorts the lines", "It removes the line breaks"], c: 0, why: "Each line still ends with \\n. See Step 2." },
    { q: "Which mode do you need to hash a file's exact contents?", a: ["\"r\"", "\"rb\"", "\"a\""], c: 1, why: "Hashes work on bytes, so read in binary mode. See Step 3." }
  ],
  exercise: {
    task: "Write the three lines `10.0.0.7`, `10.0.0.9` and `10.0.0.7` to `ips.txt`. Read the file back and print how many different IPs it holds: `2 unique IPs`.",
    hint: "`Path(\"ips.txt\").read_text().split()` gives a list of the IPs (split also cuts at line breaks). `set()` removes repeats (Module 6, Step 9), and `len()` counts what is left.",
    starter: C`
from pathlib import Path

# 1. Write the file (done for you)
Path("ips.txt").write_text(
    "10.0.0.7\n10.0.0.9\n10.0.0.7\n")

# 2. Read it back and split it
#    into a list of IPs


# 3. Print the number of unique IPs,
#    then the words "unique IPs"

`,
    solution: C`
from pathlib import Path
Path("ips.txt").write_text(
    "10.0.0.7\n10.0.0.9\n10.0.0.7\n")
ips = Path("ips.txt").read_text().split()
print(len(set(ips)), "unique IPs")
`, out: C`
2 unique IPs
`
  }
},
/* ------------------------------------------------------------------ 8 */
{
  id: "l08", unit: "u2", mins: 20,
  title: "Errors and exceptions",
  use: "Tools that do not crash on bad input",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Real data is messy, and attackers send broken input on purpose. A tool that crashes on line 3 of a log misses everything after it. This module shows how to read Python's error messages, catch errors with `try` and `except`, and raise your own." },
    { t: "p", x: "You need loops (Module 4), functions (Module 5) and files (Module 7)." },
    { t: "h", x: "Step 1: what an error looks like" },
    { t: "p", x: "When Python hits a problem it stops and prints a **traceback**: the file and line number where it stopped, then the error's name and a message. Python calls these errors **exceptions**. For example, `int(\"http\")` stops with this last line:" },
    { t: "p", x: "`ValueError: invalid literal for int() with base 10: 'http'`" },
    { t: "p", x: "Read a traceback from the bottom up: the last line says what went wrong, and the line above it says where. Try `print(int(\"http\"))` in the **Lab** tab to see a full one." },
    { t: "h", x: "Step 2: catch an error with try and except" },
    { t: "code", x: C`
text = "http"
try:
    port = int(text)
    print("port", port)
except ValueError:
    print("not a number:", text)
print("still running")
`, out: C`
not a number: http
still running
` },
    { t: "list", x: ["Python runs the lines under `try:`.", "If one of them raises a `ValueError`, Python jumps straight to `except ValueError:` and runs its lines. The rest of the `try` is skipped.", "Then the program carries on, instead of stopping."] },
    { t: "h", x: "Step 3: skip bad lines in a loop" },
    { t: "code", x: C`
lines = ["08:15:02 FAIL alice 10.0.0.7",
         "garbage line",
         "08:16:30 OK bob 10.0.0.9"]
for ln in lines:
    try:
        t, status, user, ip = ln.split()
    except ValueError:
        print("Skipping bad line:", ln)
        continue
    print(user, status)
`, out: C`
alice FAIL
Skipping bad line: garbage line
bob OK
` },
    { t: "list", x: ["Unpacking two words into four names raises a `ValueError` (Module 2, Step 5).", "`continue` skips the rest of this round of the loop and moves on to the next item. Compare `break` (Module 4, Step 9), which leaves the loop completely.", "The bad line is reported, not silently lost."] },
    { t: "h", x: "Step 4: read the error message" },
    { t: "code", x: C`
try:
    port = int("http")
except ValueError as e:
    print("Problem:", e)
`, out: C`
Problem: invalid literal for int() with base 10: 'http'
` },
    { t: "p", x: "`as e` stores the error in the name `e`, so you can print its message." },
    { t: "h", x: "Step 5: raise your own error" },
    { t: "code", x: C`
for text in ["22", "443", "http", "-1"]:
    try:
        port = int(text)
        if not 1 <= port <= 65535:
            raise ValueError("out of range")
        print("port", port)
    except ValueError as e:
        print("bad:", repr(text), e)
`, out: C`
port 22
port 443
bad: 'http' invalid literal for int() with base 10: 'http'
bad: '-1' out of range
` },
    { t: "p", x: "`int(\"-1\")` works, but -1 is not a valid port (Module 5, Step 4). `raise ValueError(\"out of range\")` creates an error on purpose, so both kinds of bad input end up in the same `except`." },
    { t: "h", x: "Step 6: finally, and missing files" },
    { t: "code", x: C`
try:
    with open("missing.log") as f:
        data = f.read()
except FileNotFoundError:
    print("No log file yet")
finally:
    print("Check finished")
`, out: C`
No log file yet
Check finished
` },
    { t: "p", x: "Opening a file that does not exist raises `FileNotFoundError`. The `finally:` block always runs, error or not, so it is the place for cleanup and for \"finished\" messages." },
    { t: "h", x: "Step 7: common exceptions" },
    { t: "table", head: ["Exception", "Typical cause", "Module"], rows: [["ValueError", "right type, wrong value, such as int(\"http\")", "2, 8"], ["TypeError", "wrong type, such as \"22\" + 1", "2"], ["KeyError", "a dict key that is not there", "6"], ["IndexError", "a list position that does not exist", "4"], ["FileNotFoundError", "opening a file that is not there", "7"], ["ConnectionRefusedError", "nothing listening on a port", "13"]] },
    { t: "warn", x: "Avoid a bare `except:` that catches everything. It hides real bugs. And in a security check, never treat \"I could not check\" as \"all clear\": report it." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["A traceback's last line names the exception and the problem; read it from the bottom up.", "`try:` / `except SomeError:` handles an error and keeps the program running.", "`continue` moves on to the next loop item; `break` leaves the loop.", "`except SomeError as e:` lets you print the message.", "`raise` creates an error on purpose for input you reject.", "`finally:` always runs.", "Catch specific exceptions, and report checks that could not be done."] }
  ],
  quiz: [
    { q: "Which error does `int(\"abc\")` raise?", a: ["TypeError", "ValueError", "KeyError"], c: 1, why: "The type (str) is fine, but the value cannot become a number. See Step 7." },
    { q: "Inside a loop, what does `continue` do?", a: ["Leaves the loop", "Skips to the next item", "Repeats the same item"], c: 1, why: "break leaves; continue moves on. See Step 3." },
    { q: "When does a `finally` block run?", a: ["Only after an error", "Only when there is no error", "Always"], c: 2, why: "finally always runs, so it is used for cleanup. See Step 6." },
    { q: "A scanner cannot read a file. What should it report?", a: ["All clear", "Nothing", "That the check could not be done"], c: 2, why: "Failing silently gives false comfort. See the warning in Step 7." }
  ],
  exercise: {
    task: "Write `safe_int(text)` that returns the number, or `None` if the text is not a number. The last lines of the editor print `[safe_int(x) for x in texts]`; the output should be `[80, None, 8080]`.",
    hint: "Inside the function: `try:` then, indented, `return int(text)`. Then `except ValueError:` and, indented, `return None`. Module 5 covers `return` and `None`; the last line uses a list comprehension (Module 4, Step 8).",
    starter: C`
# 1. Define safe_int(text)
#    2. try: return int(text)
#    3. except ValueError: return None


texts = ["80", "x", "8080"]
print([safe_int(x) for x in texts])
`,
    solution: C`
def safe_int(text):
    try:
        return int(text)
    except ValueError:
        return None

texts = ["80", "x", "8080"]
print([safe_int(x) for x in texts])
`, out: C`
[80, None, 8080]
`
  }
},
/* ------------------------------------------------------------------ 9 */
{
  id: "l09", unit: "u2", mins: 25,
  title: "Regular expressions",
  use: "Pulling IPs, users and emails out of logs",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "`split()` (Module 2) works when every line has the same shape. Real logs do not: words move around and messages vary. A **regular expression** (regex) is a pattern that describes the text you want, such as \"four groups of digits with dots between\". It is an analyst's favourite tool for logs." },
    { t: "p", x: "You need strings (Module 2), loops (Module 4) and `None` (Module 5, Step 5). Python's regex tools are in the `re` module." },
    { t: "h", x: "Step 1: find an IP address" },
    { t: "code", x: C`
import re

line = ("Failed password for root "
        "from 203.0.113.5 port 52144")
m = re.search(r"\d+\.\d+\.\d+\.\d+", line)
print(m.group())
`, out: C`
203.0.113.5
` },
    { t: "list", x: ["`re.search(pattern, text)` looks for the first place the pattern fits. It gives back a **match object**; `.group()` gives the text that matched.", "`\\d` means a digit, and `+` means \"one or more of the thing before\". So `\\d+` is a number of any length.", "`\\.` is a real dot. A plain `.` in a pattern means \"any character\".", "Write patterns as **raw strings**, `r\"...\"`. The `r` tells Python to leave the backslashes alone for the regex to read."] },
    { t: "h", x: "Step 2: the building blocks" },
    { t: "table", head: ["Token", "Matches"], rows: [["\\d", "a digit 0-9"], ["\\w", "a letter, digit or _"], ["\\s", "a space, tab or new line"], ["\\S", "anything except those"], [".", "any character"], ["+ * ?", "1 or more, 0 or more, 0 or 1 of the thing before"], ["[abc]", "one of a, b or c"], ["^ $", "the start, the end of the text"], ["( )", "a group you can pull out"], ["\\. \\+", "a real dot, a real plus"]] },
    { t: "h", x: "Step 3: when nothing matches" },
    { t: "code", x: C`
import re

m = re.search(r"\d+", "no digits here")
print(m)
if m is None:
    print("no match")
`, out: C`
None
no match
` },
    { t: "p", x: "When the pattern is not found, `re.search` gives back `None`. Calling `.group()` on `None` would crash, so check with `if m is None:` (or `if m:`) first. `is` is the usual way to compare with `None`." },
    { t: "h", x: "Step 4: pull out a part with a group" },
    { t: "code", x: C`
import re

line = ("Failed password for root "
        "from 1.2.3.4")
m = re.search(r"for (\S+) from", line)
print(m.group(0))
print(m.group(1))
`, out: C`
for root from
root
` },
    { t: "p", x: "Brackets make a **group**. `group(0)` (or `group()`) is the whole match; `group(1)` is just the part inside the first brackets: the username." },
    { t: "h", x: "Step 5: named groups, many lines" },
    { t: "code", x: C`
import re

pattern = re.compile(
    r"Failed password for (?P<user>\S+) "
    r"from (?P<ip>[\d.]+)")
log = """\
Failed password for root from 203.0.113.5
Accepted password for bob from 10.0.0.9
Failed password for admin from 198.51.100.7
"""
for m in pattern.finditer(log):
    print(m["user"], m["ip"])
`, out: C`
root 203.0.113.5
admin 198.51.100.7
` },
    { t: "list", x: ["`(?P<user>...)` names a group, so you can read it as `m[\"user\"]`.", "`[\\d.]+` means one or more characters that are each a digit or a dot.", "Text in triple quotes `\"\"\"...\"\"\"` can run over several lines. The `\\` straight after the opening quotes stops the text from starting with an empty line.", "`re.compile` builds the pattern once, which is faster when you use it many times. `finditer` loops over every match. The `Accepted` line does not fit, so it is skipped."] },
    { t: "h", x: "Step 6: findall, for every match at once" },
    { t: "code", x: C`
import re

text = ("Contact a.lee@example.com "
        "or ops@test.org today")
pat = r"[\w.+-]+@[\w-]+\.[\w.-]+"
print(re.findall(pat, text))
print(re.findall(r"port (\d+)",
                 "port 22 and port 80"))
`, out: C`
['a.lee@example.com', 'ops@test.org']
['22', '80']
` },
    { t: "list", x: ["`re.findall` gives a list of every match as strings.", "When the pattern has one group, `findall` gives just the group, here the numbers without the word port.", "The email pattern reads: some name characters, `@`, a domain, a real dot, and the rest."] },
    { t: "h", x: "Step 7: replace with sub" },
    { t: "code", x: C`
import re

print(re.sub(r"\d", "#", "PIN 4821 x 77"))
`, out: C`
PIN #### x ##
` },
    { t: "p", x: "`re.sub(pattern, new, text)` replaces every match. Here it hides digits, a simple way to mask secrets before sharing a log." },
    { t: "warn", x: "`\\d+\\.\\d+\\.\\d+\\.\\d+` also matches `999.999.1.1`, which is not a real IP. Use regex to find candidates, then check them with the `ipaddress` module (Module 12)." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["A regex is a pattern for text; Python's tools are in the `re` module.", "Write patterns as raw strings: `r\"...\"`.", "`\\d`, `\\w`, `\\s`, `.` and `+` are the most used building blocks; `\\.` is a real dot.", "`re.search` gives the first match or `None`; check for `None` before `.group()`.", "Brackets make groups; `(?P<name>...)` names them.", "`findall` lists every match; `sub` replaces them.", "Regex finds candidates. Check them properly afterwards."] }
  ],
  quiz: [
    { q: "What does `\\s` match?", a: ["Any letter", "A space, tab or new line", "The letter s"], c: 1, why: "\\s is whitespace; \\S is the opposite. See Step 2." },
    { q: "Why write patterns as `r\"...\"`?", a: ["It makes them faster", "Python then leaves the backslashes for the regex", "It is required for findall"], c: 1, why: "Without r, Python itself may change some backslash pairs. See Step 1." },
    { q: "What does `re.search` give when nothing matches?", a: ["An empty string", "None", "0"], c: 1, why: "Check for None before calling .group(). See Step 3." },
    { q: "What does `re.findall` return?", a: ["The first match", "A list of all matches", "True or False"], c: 1, why: "search() gives the first match; findall() gives a list. See Step 6." }
  ],
  exercise: {
    task: "From `\"port 22, port 8080 and port 443\"`, pull out every port number as an int and print the list `[22, 8080, 443]`.",
    hint: "`re.findall(r\"port (\\d+)\", text)` gives the numbers as strings (Step 6). Then turn each one into an int with a list comprehension: `[int(p) for p in found]` (Module 4, Step 8; `int()` is in Module 2, Step 6).",
    starter: C`
import re
text = "port 22, port 8080 and port 443"

# 1. found = all the numbers after
#    "port", using re.findall


# 2. ports = each one turned into an int


# 3. print(ports)

`,
    solution: C`
import re
text = "port 22, port 8080 and port 443"
found = re.findall(r"port (\d+)", text)
ports = [int(p) for p in found]
print(ports)
`, out: C`
[22, 8080, 443]
`
  }
},
/* ------------------------------------------------------------------ 10 */
{
  id: "l10", unit: "u2", mins: 20,
  title: "Bytes, hex and Base64",
  use: "Decoding data in CTFs and attacks",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Inside a computer, everything is stored as **bytes**: numbers from 0 to 255. Networks, files and hashes all work with bytes, not text. Security data often shows bytes as hex or Base64, in packet captures, malware, web tokens and CTF puzzles. This module shows how to move between text, bytes, hex, Base64 and URL encoding, and ends with XOR." },
    { t: "p", x: "You need strings (Module 2) and loops (Module 4). Hashing (Module 11) and sockets (Module 13) build on this." },
    { t: "h", x: "Step 1: text to bytes and back" },
    { t: "code", x: C`
s = "admin"
b = s.encode("utf-8")
print(b, type(b))
print(list(b))
print(b.decode("utf-8"))
`, out: C`
b'admin' <class 'bytes'>
[97, 100, 109, 105, 110]
admin
` },
    { t: "list", x: ["`encode()` turns a string into bytes; `decode()` turns bytes back into a string.", "**UTF-8** is the standard rule for turning characters into bytes. Plain English letters take one byte each; letters such as é and emoji take more.", "Python shows bytes with a `b` before the quotes: `b'admin'`. You can write bytes that way yourself too.", "`list(b)` shows the real numbers: a is 97, d is 100, and so on."] },
    { t: "h", x: "Step 2: hex" },
    { t: "p", x: "A **bit** is a single 0 or 1, and a byte is 8 bits, which is why a byte holds 256 different values (0 to 255). **Hexadecimal** (hex) counts in base 16, with the digits 0 to 9 and then a to f (a is 10, f is 15). Two hex digits cover 0 to 255 (`00` to `ff`), so each byte is always exactly two hex characters." },
    { t: "code", x: C`
b = "admin".encode()
print(b.hex())
print(hex(97))
print(bytes.fromhex("61646d696e").decode())
`, out: C`
61646d696e
0x61
admin
` },
    { t: "list", x: ["`b.hex()` writes the bytes as hex: `61` is a, `64` is d, and so on.", "`hex(97)` shows one number in hex. The `0x` in front only marks it as hex: 6 × 16 + 1 = 97.", "`bytes.fromhex()` goes the other way, from hex text to bytes."] },
    { t: "h", x: "Step 3: Base64" },
    { t: "p", x: "**Base64** writes any bytes using only letters, digits, `+` and `/`, so binary data can travel inside text, such as emails and web headers. An `=` at the end is padding." },
    { t: "code", x: C`
import base64

token = base64.b64encode(b"user:pass123")
print(token)
print(base64.b64decode(token))
`, out: C`
b'dXNlcjpwYXNzMTIz'
b'user:pass123'
` },
    { t: "warn", x: "Base64 is **not** encryption. Anyone can decode it. HTTP Basic login sends `user:password` in Base64, which is why it must only be used over HTTPS." },
    { t: "h", x: "Step 4: URL encoding" },
    { t: "p", x: "Web addresses cannot hold some characters, so they are written as `%` and two hex digits: a space is `%20`, a dot is `%2e`. Attackers use this to slip payloads past simple filters, so decoding a web log line often shows the real attempt." },
    { t: "code", x: C`
from urllib.parse import quote, unquote
print(quote("a b&c=<script>"))
print(unquote("%2e%2e%2fetc%2fpasswd"))
`, out: C`
a%20b%26c%3D%3Cscript%3E
../etc/passwd
` },
    { t: "p", x: "The second line decodes to `../etc/passwd`: a path traversal attempt (Module 7)." },
    { t: "h", x: "Step 5: XOR, a CTF classic" },
    { t: "p", x: "`^` is **XOR** (exclusive or). It compares two numbers bit by bit and flips the bits where the key has a 1. Its useful property: XOR with the same key twice gives the original back." },
    { t: "code", x: C`
print(5 ^ 3)
print(6 ^ 3)

def xor(data, key):
    return bytes(b ^ key for b in data)

secret = xor(b"flag{xor}", 42)
print(secret)
print(xor(secret, 42))
`, out: C`
6
5
b'LFKMQREXW'
b'flag{xor}'
` },
    { t: "list", x: ["`5 ^ 3` is 6, and `6 ^ 3` is 5 again: the same key undoes it.", "Looping over bytes gives one number (0 to 255) per byte. `b ^ key for b in data` XORs each one, like a list comprehension (Module 4, Step 8) in round brackets.", "`bytes(...)` collects the results back into bytes.", "Simple malware and CTF puzzles hide strings this way. It is a toy, not real encryption."] },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["Bytes are numbers from 0 to 255; `b'...'` marks bytes in Python.", "`encode()` turns text into bytes; `decode()` turns bytes into text. UTF-8 is the usual rule.", "Hex shows each byte as two characters, 00 to ff.", "Base64 carries bytes inside text. It is an encoding, not encryption.", "URL encoding writes characters as `%` plus hex; decode logs to see real attacks.", "XOR with the same key twice gives the original back."] }
  ],
  quiz: [
    { q: "Which turns a str into bytes?", a: ["decode()", "encode()", "hex()"], c: 1, why: "encode: text to bytes. decode: bytes to text. See Step 1." },
    { q: "What is `b\"hi\".hex()`?", a: ["'6869'", "'hi'", "'0x68'"], c: 0, why: "h is 0x68 and i is 0x69, two hex characters each. See Step 2." },
    { q: "Is Base64 a way to keep a password secret?", a: ["Yes", "No, anyone can decode it"], c: 1, why: "It is an encoding, not encryption. See Step 3." },
    { q: "What is `%2e` in a URL?", a: ["A dot", "A space", "A slash"], c: 0, why: "2e in hex is 46, the code for a dot. See Step 4." }
  ],
  exercise: {
    task: "Decode the Base64 message `aGVsbG8gYW5hbHlzdA==` and print it as normal text.",
    hint: "`base64.b64decode(msg)` gives bytes (Step 3). Add `.decode()` to turn them into a string (Step 1).",
    starter: C`
import base64
msg = "aGVsbG8gYW5hbHlzdA=="

# 1. Decode msg from Base64 (gives bytes)
# 2. Turn the bytes into text
# 3. Print it

`,
    solution: C`
import base64
msg = "aGVsbG8gYW5hbHlzdA=="
print(base64.b64decode(msg).decode())
`, out: C`
hello analyst
`
  }
},
/* ------------------------------------------------------------------ 11 */
{
  id: "l11", unit: "u2", mins: 25,
  title: "Hashing",
  use: "File integrity and password storage",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "A **hash** turns any data into a short fingerprint of fixed length. The same input always gives the same hash, a tiny change gives a completely different one, and you cannot turn a hash back into the input. Hashes are used to check that files have not changed and to store passwords. This module covers both, and shows why weak passwords still fall." },
    { t: "p", x: "You need bytes and hex (Module 10), files (Module 7) and functions (Module 5). Python's hash tools are in the `hashlib` module." },
    { t: "h", x: "Step 1: your first hash" },
    { t: "code", x: C`
import hashlib

h = hashlib.sha256(b"hello").hexdigest()
print(h)
print(len(h), "hex characters")
h2 = hashlib.sha256(b"hellO").hexdigest()
print(h[:16], h2[:16])
`, out: C`
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
64 hex characters
2cf24dba5fb0a30e 04a6f55face2f46b
` },
    { t: "list", x: ["**SHA-256** is a widely used hash. `hashlib.sha256()` takes bytes, not text (Module 10).", "`hexdigest()` gives the hash as hex text. 64 hex characters are 32 bytes, which is 256 bits: hence the name.", "Changing one letter (`o` to `O`) gives a completely different hash."] },
    { t: "h", x: "Step 2: check that a file has not changed" },
    { t: "code", x: C`
import hashlib
from pathlib import Path

def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(65536)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()

Path("tool.sh").write_text("echo hi\n")
known = sha256_file("tool.sh")
Path("tool.sh").write_text("echo pwned\n")
print(sha256_file("tool.sh") == known)
`, out: C`
False
` },
    { t: "list", x: ["The file is opened in `\"rb\"` mode, so we get its exact bytes (Module 7, Step 3).", "`f.read(65536)` reads up to 64 KB at a time, so huge files fit in memory. At the end of the file it gives empty bytes, and `if not chunk:` is `True`, so `break` leaves the loop (Module 4, Step 9).", "`h.update(chunk)` feeds each piece into the same hash.", "The file changed, so its hash no longer matches the one we saved. Compare a download's hash with the one its publisher lists in the same way. Malware analysts also share hashes to name a sample without sharing the file."] },
    { t: "h", x: "Step 3: why fast hashes fail for passwords" },
    { t: "p", x: "A website should never store your password itself, only something it can check against. A plain hash seems ideal, but attackers who steal the hashes can just hash a **word list** of common passwords and look for equal hashes. This is a **dictionary attack**." },
    { t: "code", x: C`
import hashlib

def md5(text):
    data = text.encode()
    return hashlib.md5(data).hexdigest()

leaked = md5("sunshine")  # pretend leak
words = ["password", "123456", "sunshine"]
for word in words:
    if md5(word) == leaked:
        print("Weak password found:", word)
`, out: C`
Weak password found: sunshine
` },
    { t: "list", x: ["MD5 and SHA-256 are built to be fast, so a computer can try billions of guesses per second.", "Attackers also use **rainbow tables**: huge pre-computed lists of hashes for common passwords.", "Two users with the same password get the same plain hash, so cracking one cracks both."] },
    { t: "h", x: "Step 4: storing passwords safely" },
    { t: "code", x: C`
import hashlib, hmac, os

ROUNDS = 600_000

def hash_pw(pw, salt=None):
    salt = salt or os.urandom(16)
    key = hashlib.pbkdf2_hmac(
        "sha256", pw.encode(), salt,
        ROUNDS)
    return salt, key

def check_pw(pw, salt, key):
    _, test = hash_pw(pw, salt)
    return hmac.compare_digest(test, key)

salt, key = hash_pw("correct horse")
print(check_pw("correct horse", salt, key))
print(check_pw("Correct horse", salt, key))
`, out: C`
True
False
` },
    { t: "list", x: ["A **salt** is 16 random bytes from `os.urandom`, stored next to each hash. Two users with the same password now get different hashes, and rainbow tables are useless.", "`salt or os.urandom(16)`: `or` gives the left value if there is one, otherwise the right one. So a new salt is made only when none is passed in.", "**Many rounds** (`600_000`; the underscore only makes the number easier to read) make each guess slow for an attacker but still quick for one login.", "`check_pw` hashes the attempt with the same salt and compares. `_` is a name for a value we do not need.", "`hmac.compare_digest` compares in **constant time**: it takes the same time whether the first or last byte differs, so timing leaks nothing.", "In real apps, prefer a tested library such as argon2 or bcrypt. `pbkdf2_hmac` is used here because it is built into Python."] },
    { t: "warn", x: "MD5 and SHA-1 are broken for security use. A single fast hash such as SHA-256 is also wrong for passwords. Use a slow, salted password hash." },
    { t: "ethics", x: "Cracking hashes is legal only for hashes you own or have permission to test, such as your company's audit with written approval, or CTF challenges. Using leaked password lists against real accounts is a crime." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["A hash is a fixed-length fingerprint: same input, same hash; tiny change, different hash; no way back.", "Hash bytes, not text. Hash files in chunks, opened in `\"rb\"` mode.", "Comparing hashes shows whether a file has changed.", "Fast hashes let attackers test billions of guesses; rainbow tables and word lists crack weak passwords.", "Store passwords with a salt and a slow hash (argon2, bcrypt, or pbkdf2 with many rounds).", "Compare secrets with `hmac.compare_digest`."] }
  ],
  quiz: [
    { q: "Does the same input always give the same SHA-256 hash?", a: ["Yes", "No, it is random"], c: 0, why: "That is what makes hashes useful for checking. See Step 1." },
    { q: "How can a hash show that a file was changed?", a: ["The hash of the new file differs from the saved one", "The file gets bigger", "The hash can be turned back into the old file"], c: 0, why: "Any change gives a different hash. See Step 2." },
    { q: "Why add a salt to password hashes?", a: ["To make them shorter", "So equal passwords get different hashes and pre-computed tables fail", "So they can be decrypted"], c: 1, why: "Salts defeat rainbow tables and hide reused passwords. See Step 4." },
    { q: "Best choice for storing user passwords?", a: ["MD5", "SHA-256 once", "A slow, salted hash such as argon2, bcrypt or pbkdf2", "Base64"], c: 2, why: "Slow and salted is the rule. See Steps 3 and 4." }
  ],
  exercise: {
    task: "Print the first 12 hex characters of the SHA-256 hash of the text `abc`. Expected output: `ba7816bf8f01`.",
    hint: "Hash `b\"abc\"` (or `\"abc\".encode()`), call `hexdigest()` as in Step 1, then take the slice `[:12]` (Module 2, Step 1).",
    starter: C`
import hashlib

# 1. h = the SHA-256 hex digest of b"abc"


# 2. Print the first 12 characters of h

`,
    solution: C`
import hashlib
h = hashlib.sha256(b"abc").hexdigest()
print(h[:12])
`, out: C`
ba7816bf8f01
`
  }
},
/* ------------------------------------------------------------------ 12 */
{
  id: "l12", unit: "u3", mins: 20,
  title: "Networking basics",
  use: "IP addresses, subnets and ports",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Before you can write network tools, you need the words: IP addresses, ports, TCP and UDP, private and public addresses, subnets and DNS. This module explains each one and checks them with Python's `ipaddress` module. Modules 13 and 14 put them to work." },
    { t: "p", x: "You need errors (Module 8), list comprehensions (Module 4, Step 8) and `str()` (Module 2, Step 6)." },
    { t: "h", x: "Step 1: addresses and ports" },
    { t: "p", x: "Every device on a network has an **IP address**. The common form, **IPv4**, is four numbers from 0 to 255 with dots between, such as `10.0.0.5`. Each number is one byte (Module 10), so an IPv4 address is 4 bytes, or 32 bits." },
    { t: "p", x: "One device runs many programs, so each program that waits for connections **listens** on a numbered **port**, from 1 to 65535 (Module 5, Step 4). An address and a port together point at one service, written like `10.0.0.5:22` for SSH. Ports below 1024 are the well-known ports:" },
    { t: "table", head: ["Port", "Service"], rows: [["22", "SSH (remote shell)"], ["23", "Telnet (no encryption)"], ["25", "SMTP (email)"], ["53", "DNS (names to addresses)"], ["80 / 443", "HTTP / HTTPS (web)"], ["445", "SMB (Windows file sharing)"], ["3389", "RDP (Windows remote desktop)"]] },
    { t: "h", x: "Step 2: TCP and UDP" },
    { t: "list", x: ["**TCP** sets up a connection first and makes sure data arrives, in order. The setup is a three-message **handshake**: the client says \"let's talk\" (SYN), the server agrees (SYN-ACK), and the client confirms (ACK). Web, SSH and email use TCP.", "**UDP** just sends packets with no setup and no promise they arrive. It is faster, which suits DNS lookups, calls and streaming.", "Modules 13 and 14 use TCP."] },
    { t: "h", x: "Step 3: private, public and loopback" },
    { t: "code", x: C`
import ipaddress

for text in ["10.0.0.7", "8.8.8.8",
             "192.168.1.20", "127.0.0.1"]:
    ip = ipaddress.ip_address(text)
    print(text, ip.is_private,
          ip.is_loopback)
`, out: C`
10.0.0.7 True False
8.8.8.8 False False
192.168.1.20 True False
127.0.0.1 True True
` },
    { t: "list", x: ["`ipaddress.ip_address(text)` turns text into an address object.", "`is_private` and `is_loopback` have no brackets because they are **attributes**: facts stored on the object, not actions to run.", "**Private** ranges (10.x.x.x, 172.16.x.x to 172.31.x.x, and 192.168.x.x) are used inside homes and companies and cannot be reached directly from the internet. Everything else is **public**.", "`127.0.0.1` is the **loopback** address: it always means your own machine. It is the safe target for Modules 13 and 14. Python also counts it as private."] },
    { t: "h", x: "Step 4: check that input is an address" },
    { t: "code", x: C`
import ipaddress

tests = ["10.0.0.300", "fe80::1", "1.2.3.4"]
for t in tests:
    try:
        ip = ipaddress.ip_address(t)
        print(t, "-> IPv" + str(ip.version))
    except ValueError:
        print(t, "-> not an IP")
`, out: C`
10.0.0.300 -> not an IP
fe80::1 -> IPv6
1.2.3.4 -> IPv4
` },
    { t: "p", x: "300 is more than 255, so `10.0.0.300` raises a `ValueError` (Module 8). This is the proper check after a regex finds candidates (Module 9). `fe80::1` is an **IPv6** address: the newer, much longer form, written in hex with colons." },
    { t: "h", x: "Step 5: subnets" },
    { t: "p", x: "A **subnet** is a block of neighbouring addresses, written in **CIDR** form such as `192.168.1.0/29`. The number after the slash says how many of the 32 bits are fixed. The bits left over can change, and each free bit doubles the number of addresses." },
    { t: "code", x: C`
import ipaddress

net = ipaddress.ip_network("192.168.1.0/29")
print(net.num_addresses)
print([str(h) for h in net.hosts()])
ip = ipaddress.ip_address("192.168.1.5")
print(ip in net)
`, out: C`
8
['192.168.1.1', '192.168.1.2', '192.168.1.3', '192.168.1.4', '192.168.1.5', '192.168.1.6']
True
` },
    { t: "list", x: ["`/29` leaves 32 - 29 = 3 free bits, and 2 × 2 × 2 = 8 addresses.", "The first address (`.0`) names the network and the last (`.7`) is the **broadcast** address for messages to every device, so `hosts()` skips them and lists 6.", "A home network is often `/24`: 8 free bits, 256 addresses.", "`ip in net` asks whether an address is inside the subnet."] },
    { t: "h", x: "Step 6: names and services" },
    { t: "code", x: C`
import socket
print(socket.gethostbyname("localhost"))
print(socket.getservbyname("ssh"))
print(socket.getservbyport(443))
`, out: C`
127.0.0.1
22
https
` },
    { t: "p", x: "**DNS** turns names into addresses. `gethostbyname` does that lookup; the name `localhost` always means your own machine. The two service functions read your computer's list of well-known ports." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["An IPv4 address is four numbers from 0 to 255 (32 bits); a port picks one service on a device.", "TCP connects with a handshake and makes sure data arrives; UDP just sends.", "Private ranges are 10.x, 172.16-31.x and 192.168.x; `127.0.0.1` is your own machine.", "`ipaddress.ip_address()` checks an address; a bad one raises `ValueError`.", "In CIDR, `/n` fixes n bits; the rest decide the size: `/24` is 256 addresses.", "DNS turns names into addresses."] }
  ],
  quiz: [
    { q: "Which port is HTTPS?", a: ["80", "443", "22", "3389"], c: 1, why: "80 is plain HTTP; 443 is HTTPS. See Step 1." },
    { q: "Is `172.16.5.4` a private address?", a: ["Yes", "No"], c: 0, why: "172.16.x.x to 172.31.x.x is a private range. See Step 3." },
    { q: "Which address always means your own machine?", a: ["10.0.0.1", "127.0.0.1", "8.8.8.8"], c: 1, why: "That is the loopback address. See Step 3." },
    { q: "How many addresses are in a `/24` network?", a: ["24", "254", "256"], c: 2, why: "32 - 24 = 8 free bits, and 2 to the power 8 is 256. See Step 5." }
  ],
  exercise: {
    task: "From the list in the editor, print only the public (not private) addresses, one per line. Expected output: `1.1.1.1` then `9.9.9.9`.",
    hint: "In the loop, `ip = ipaddress.ip_address(t)`, then `if not ip.is_private:` and, indented, `print(t)`. Step 3 shows `is_private`; `not` is in Module 3, Step 6.",
    starter: C`
import ipaddress
ips = ["10.1.2.3", "1.1.1.1", "172.16.0.9",
       "9.9.9.9"]

# 1. Loop over ips
#    2. Turn each one into an address
#    3. If it is not private, print it

`,
    solution: C`
import ipaddress
ips = ["10.1.2.3", "1.1.1.1", "172.16.0.9",
       "9.9.9.9"]
for t in ips:
    ip = ipaddress.ip_address(t)
    if not ip.is_private:
        print(t)
`, out: C`
1.1.1.1
9.9.9.9
`
  }
},
/* ------------------------------------------------------------------ 13 */
{
  id: "l13", unit: "u3", mins: 25,
  title: "Sockets",
  use: "Talking to network services",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "A **socket** is one end of a network connection. Every network tool, from a web browser to nmap, is built on sockets. This module builds a tiny server and a client that talk to each other, grabs a service's greeting, and handles closed ports. Both ends run on your own machine (`127.0.0.1`), which is safe and needs no internet." },
    { t: "p", x: "You need bytes (Module 10), ports and TCP (Module 12), functions (Module 5) and errors (Module 8). Python's tools are in the `socket` module." },
    { t: "h", x: "Step 1: the words" },
    { t: "table", head: ["Word", "Means"], rows: [["server", "the program that waits for connections"], ["client", "the program that starts a connection"], ["bind", "the server claims an address and port"], ["listen / accept", "the server waits for, then takes, a client"], ["connect", "the client reaches the server (the TCP handshake, Module 12)"], ["send / recv", "send or receive bytes"], ["thread", "a second line of work that runs at the same time, inside the same program"]] },
    { t: "h", x: "Step 2: an echo server and client" },
    { t: "p", x: "One script plays both parts. The server waits in a thread while the main program acts as the client." },
    { t: "code", x: C`
import socket, threading

srv = socket.socket()
srv.bind(("127.0.0.1", 0))  # 0 = free port
srv.listen()
port = srv.getsockname()[1]

def serve_once():
    conn, addr = srv.accept()
    with conn:
        data = conn.recv(1024)
        conn.sendall(b"ECHO: " + data)

threading.Thread(target=serve_once).start()

with socket.create_connection(
        ("127.0.0.1", port),
        timeout=3) as c:
    c.sendall(b"hello server")
    print(c.recv(1024).decode())
srv.close()
`, out: C`
ECHO: hello server
` },
    { t: "list", x: ["`import socket, threading` loads two modules in one line.", "`socket.socket()` makes a TCP socket. `bind((\"127.0.0.1\", 0))` takes an (address, port) tuple; port 0 asks the system for any free port, and `getsockname()[1]` reads which one it chose.", "`serve_once` waits in `accept()` for a client, reads up to 1024 bytes with `recv(1024)`, and sends them back with `ECHO: ` in front.", "`threading.Thread(target=serve_once).start()` runs `serve_once` in its own thread, so the script can carry on to the client part while the server waits.", "`create_connection` connects (the handshake), with a 3-second **timeout**. Both sides `sendall` and `recv` **bytes**, so the reply is decoded into text before printing (Module 10)."] },
    { t: "h", x: "Step 3: banner grabbing" },
    { t: "p", x: "Many services greet you with a **banner** that names the software and its version. Defenders use banners to find old software; attackers use them to pick exploits. Here is a fake SSH service on our own machine." },
    { t: "code", x: C`
import socket, threading

srv = socket.socket()
srv.bind(("127.0.0.1", 0))
srv.listen()
port = srv.getsockname()[1]

def fake_ssh():
    conn, _ = srv.accept()
    conn.sendall(b"SSH-2.0-OpenSSH_8.9\r\n")
    conn.close()

threading.Thread(target=fake_ssh).start()

s = socket.create_connection(
    ("127.0.0.1", port), timeout=3)
banner = s.recv(100).decode().strip()
print("Banner:", banner)
s.close()
srv.close()
`, out: C`
Banner: SSH-2.0-OpenSSH_8.9
` },
    { t: "p", x: "The client sends nothing: it just reads what the service says first. `\\r\\n` is the line ending network protocols use, and `strip()` removes it (Module 2, Step 7)." },
    { t: "h", x: "Step 4: timeouts and refused connections" },
    { t: "code", x: C`
import socket

s = socket.socket()
s.settimeout(2)
try:
    s.connect(("127.0.0.1", 1))
    print("open")
except (ConnectionRefusedError,
        socket.timeout):
    print("closed or filtered")
finally:
    s.close()
`, out: C`
closed or filtered
` },
    { t: "list", x: ["Nothing listens on port 1, so `connect` fails. Putting two exception names in brackets after `except` (Module 8) catches either one.", "**Refused** means the host answered but nothing listens on that port.", "A **timeout** often means a firewall silently dropped the packets. Without `settimeout`, a connection to a silent host can hang for minutes.", "In newer Pythons (3.10 and later), `socket.timeout` is another name for `TimeoutError`. Both work."] },
    { t: "ethics", x: "Connecting to a service and reading its banner is a probe. Do it only on your own machines, your lab, or targets you have written permission to test." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["A server binds, listens and accepts; a client connects.", "Addresses are (host, port) tuples; port 0 asks for any free port.", "Sockets send and receive bytes: encode before sending, decode after receiving.", "A thread lets one script be server and client at once.", "A banner names a service's software and version.", "Always set a timeout. Refused means nothing listens; a timeout often means a firewall."] }
  ],
  quiz: [
    { q: "What does binding to port `0` do?", a: ["Uses port 0", "Lets the system pick a free port", "Blocks all ports"], c: 1, why: "Handy for tests: you never clash with a port in use. See Step 2." },
    { q: "What type does `recv()` return?", a: ["str", "bytes", "int"], c: 1, why: "Sockets send bytes. Use decode() to get text. See Step 2." },
    { q: "What is a banner?", a: ["A greeting in which a service names its software and version", "A firewall warning", "An error message"], c: 0, why: "Banners help defenders find old software. See Step 3." },
    { q: "Why set a timeout?", a: ["To encrypt the data", "So the program does not hang on a silent host", "TCP requires it"], c: 1, why: "Firewalls often drop packets silently. See Step 4." }
  ],
  exercise: {
    task: "Change the echo server so it replies with the client's message in UPPER case, without the `ECHO:` prefix. The client already sends `hello`; the output should be `HELLO`.",
    hint: "Bytes have an `.upper()` method too, so the reply line becomes `conn.sendall(data.upper())`.",
    starter: C`
import socket, threading

srv = socket.socket()
srv.bind(("127.0.0.1", 0))
srv.listen()
port = srv.getsockname()[1]

def serve_once():
    conn, _ = srv.accept()
    with conn:
        data = conn.recv(1024)
        # Change only the next line
        conn.sendall(b"ECHO: " + data)

threading.Thread(target=serve_once).start()

with socket.create_connection(
        ("127.0.0.1", port),
        timeout=3) as c:
    c.sendall(b"hello")
    print(c.recv(1024).decode())
srv.close()
`,
    solution: C`
import socket, threading

srv = socket.socket()
srv.bind(("127.0.0.1", 0))
srv.listen()
port = srv.getsockname()[1]

def serve_once():
    conn, _ = srv.accept()
    with conn:
        data = conn.recv(1024)
        conn.sendall(data.upper())

threading.Thread(target=serve_once).start()

with socket.create_connection(
        ("127.0.0.1", port),
        timeout=3) as c:
    c.sendall(b"hello")
    print(c.recv(1024).decode())
srv.close()
`, out: C`
HELLO
`
  }
},
/* ------------------------------------------------------------------ 14 */
{
  id: "l14", unit: "u3", mins: 25,
  title: "A simple port scanner",
  use: "Finding open services (on your own machine)",
  blocks: [
    { t: "ethics", x: "**Read this first.** Port scanning someone else's systems without permission can break the law (RA 10175 in the Philippines, the CFAA in the US, the Computer Misuse Act in the UK) and the rules of your internet provider. Scanning is also noisy: it shows up in logs and alarms. Safe targets: `127.0.0.1`, virtual machines you own, lab platforms, and `scanme.nmap.org`, which the Nmap project allows for light testing. At work, get the scope in writing before you start." },
    { t: "h", x: "Overview" },
    { t: "p", x: "A **port scanner** tries to connect to many ports to find which services are running. This module builds one in two versions: a simple one, then a faster one that uses threads. Every example scans only your own machine, against ports it opens itself." },
    { t: "p", x: "You need sockets (Module 13), sets (Module 6, Step 9) and functions (Module 5)." },
    { t: "h", x: "Step 1: what a scan looks for" },
    { t: "list", x: ["**Open**: the TCP handshake (Module 12, Step 2) works, so something is listening.", "**Closed**: the host answers with a refusal: nothing listens there.", "**Filtered**: no answer at all, usually because a firewall drops the packets. The scanner only sees a timeout.", "A **connect scan**, the kind built here, simply tries a full connection on each port."] },
    { t: "h", x: "Step 2: check one port" },
    { t: "code", x: C`
import socket

def is_open(host, port, timeout=0.5):
    with socket.socket() as s:
        s.settimeout(timeout)
        code = s.connect_ex((host, port))
        return code == 0

# Open one port ourselves so there is
# something to find (safe: our machine)
srv = socket.socket()
srv.bind(("127.0.0.1", 0))
srv.listen()
mine = srv.getsockname()[1]

targets = {"port 1": 1, "our port": mine}
for name, port in targets.items():
    ok = is_open("127.0.0.1", port)
    print(name, "open" if ok else "closed")
srv.close()
`, out: C`
port 1 closed
our port open
` },
    { t: "list", x: ["`connect_ex` works like `connect` (Module 13), but instead of raising an error it returns a number: 0 when the connection works, an error number when it does not. So no `try` is needed.", "`with socket.socket() as s:` closes the socket for us, like `with open` (Module 7).", "`\"open\" if ok else \"closed\"` is a one-line if: it gives the first value when `ok` is `True`, otherwise the second.", "The dict maps a label to each port (Module 6), and `items()` loops over both."] },
    { t: "h", x: "Step 3: faster, with threads" },
    { t: "p", x: "Most of a scan is waiting for answers. Threads (Module 13) let many checks wait at the same time. `concurrent.futures` has a ready-made **thread pool**: a group of threads that share out the work." },
    { t: "code", x: C`
import socket
import concurrent.futures as cf

HOST = "127.0.0.1"  # only scan what you own

def check(port):
    with socket.socket() as s:
        s.settimeout(0.3)
        if s.connect_ex((HOST, port)) == 0:
            return port

# three test listeners of our own
listeners, wanted = [], set()
for _ in range(3):
    s = socket.socket()
    s.bind((HOST, 0))
    s.listen()
    listeners.append(s)
    wanted.add(s.getsockname()[1])

ports = sorted(wanted) + [1, 2, 3]
with cf.ThreadPoolExecutor(20) as pool:
    results = pool.map(check, ports)
found = {p for p in results if p}
print("Open:", len(found), "of", len(ports))
print(found == wanted)
for s in listeners:
    s.close()
`, out: C`
Open: 3 of 6
True
` },
    { t: "list", x: ["`import concurrent.futures as cf` loads the module under the short name `cf`.", "`check` returns the port when it is open. Otherwise it reaches the end without a `return`, so it gives `None` (Module 5, Step 5).", "`listeners, wanted = [], set()` makes an empty list and an empty set in one line. `for _ in range(3):` repeats three times; `_` means we do not need the counter.", "`ThreadPoolExecutor(20)` runs up to 20 checks at once. `pool.map(check, ports)` calls `check` on every port and gives back the results in order.", "`{p for p in results if p}` builds a set, like a list comprehension in curly braces. `if p` keeps only real port numbers, because `None` counts as false.", "Adding two lists with `+` joins them. The last line checks that we found exactly our three ports."] },
    { t: "h", x: "Step 4: real tools and the defender's view" },
    { t: "list", x: ["Real tools such as **nmap** are faster, smarter and well tested. Writing your own teaches you what they do.", "Defenders: a burst of connections to many ports from one IP is a classic sign of a scan. Module 17 builds a detector for a similar pattern in login logs.", "Go slow on any shared network. Too many threads can look like an attack, or overload a small device."] },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["A connect scan tries a TCP connection on each port: open, closed or filtered.", "`connect_ex` returns 0 for success instead of raising an error.", "`a if condition else b` is a one-line if.", "A thread pool checks many ports at once, because most time is spent waiting.", "`{x for x in items if x}` builds a set and drops `None` values.", "Scan only what you own or have written permission to test."] }
  ],
  quiz: [
    { q: "What does `connect_ex` return for an open port?", a: ["True", "0", "The port number"], c: 1, why: "0 means no error: the connection worked. See Step 2." },
    { q: "A port gives no answer at all, only a timeout. What is it usually called?", a: ["Open", "Closed", "Filtered"], c: 2, why: "A firewall dropping packets gives no answer. See Step 1." },
    { q: "Why do threads speed up a scanner?", a: ["They make the network faster", "Many ports can be waited on at the same time", "They skip closed ports"], c: 1, why: "The time goes on waiting, not on work. See Step 3." },
    { q: "Your neighbour's Wi-Fi router is in range. May you scan it \"just to look\"?", a: ["Yes, if you change nothing", "No, not without their permission", "Yes, at night"], c: 1, why: "Permission is what makes it legal. See the note at the top." }
  ],
  exercise: {
    task: "Write `scan(host, ports)` that returns a list of the open ports. The editor already opens a test port on `127.0.0.1` and prints whether your result is exactly `[port]`; the output should be `True`.",
    hint: "Start with `found = []`. Loop over the ports; for each one, open a socket with a short timeout as in `is_open` (Step 2), and `append` the port when `connect_ex` gives 0. After the loop, `return found`.",
    starter: C`
import socket

# 1. Define scan(host, ports)
#    2. found = []
#    3. For each port p: if connect_ex
#       gives 0, append p to found
#    4. Return found


# A test port of our own (done for you)
srv = socket.socket()
srv.bind(("127.0.0.1", 0))
srv.listen()
port = srv.getsockname()[1]
found = scan("127.0.0.1", [1, port])
print(found == [port])
srv.close()
`,
    solution: C`
import socket

def scan(host, ports):
    found = []
    for p in ports:
        with socket.socket() as s:
            s.settimeout(0.3)
            if s.connect_ex((host, p)) == 0:
                found.append(p)
    return found

srv = socket.socket()
srv.bind(("127.0.0.1", 0))
srv.listen()
port = srv.getsockname()[1]
found = scan("127.0.0.1", [1, port])
print(found == [port])
srv.close()
`, out: C`
True
`
  }
},
/* ------------------------------------------------------------------ 15 */
{
  id: "l15", unit: "u4", mins: 25,
  title: "JSON and web APIs",
  use: "Threat intelligence lookups",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Security services, such as threat intelligence feeds, ticket systems and cloud consoles, offer **APIs**: web addresses that your code can call to ask questions. Most answer in **JSON**, a text format that Python turns into dicts and lists. This module covers JSON, how a web request works, calling an API, keeping API keys secret, and checking a site's security headers." },
    { t: "p", x: "You need dicts and lists (Modules 4 and 6), bytes (Module 10), and servers and threads (Module 13)." },
    { t: "h", x: "Step 1: JSON looks like Python" },
    { t: "table", head: ["JSON", "Python"], rows: [["{\"ip\": \"1.2.3.4\"} (object)", "dict"], ["[1, 2, 3] (array)", "list"], ["\"text\"", "str"], ["87, 2.5", "int, float"], ["true / false", "True / False"], ["null", "None"]] },
    { t: "h", x: "Step 2: read and write JSON" },
    { t: "code", x: C`
import json

raw = """{"ip": "203.0.113.5",
 "score": 87,
 "tags": ["ssh", "brute-force"]}"""
data = json.loads(raw)
print(data["ip"], data["score"])
print(", ".join(data["tags"]))
if data["score"] > 80:
    print("Block it")
print(json.dumps({"ok": True, "n": 2}))
`, out: C`
203.0.113.5 87
ssh, brute-force
Block it
{"ok": true, "n": 2}
` },
    { t: "list", x: ["`json.loads` (load from a string) turns JSON text into Python objects; here a dict holding a list.", "Then you use ordinary dict and list tools: `data[\"ip\"]`, and `join` from Module 2, Step 8.", "`json.dumps` (dump to a string) turns Python into JSON text. Notice `True` became `true`."] },
    { t: "h", x: "Step 3: how a web request works" },
    { t: "list", x: ["Your program (the client) sends an **HTTP request** to a **URL**, such as `http://127.0.0.1:8000/check`: the scheme (http), the host, the port and a path.", "The most common request is **GET**: \"please send me this\".", "The server sends back a **response**: a **status code**, **headers** (extra facts such as the content type) and a **body** (the data, often JSON)."] },
    { t: "table", head: ["Status", "Means"], rows: [["200", "OK"], ["401", "not logged in: missing or wrong API key"], ["403", "forbidden: logged in, but not allowed"], ["404", "not found"], ["429", "too many requests: slow down"], ["500", "the server had an error"]] },
    { t: "h", x: "Step 4: call an API" },
    { t: "p", x: "So that it runs anywhere, this script first starts a fake threat-intel API on your own machine, then calls it just like a real one." },
    { t: "code", x: C`
import json, threading
from urllib.request import Request, urlopen
from http.server import (
    HTTPServer, BaseHTTPRequestHandler)

REPLY = {"ip": "203.0.113.5", "bad": True}

class FakeAPI(BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps(REPLY).encode()
        self.send_response(200)
        self.send_header("Content-Type",
                         "application/json")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass  # keep the output quiet

srv = HTTPServer(("127.0.0.1", 0), FakeAPI)
threading.Thread(target=srv.serve_forever,
                 daemon=True).start()
port = srv.server_port
url = f"http://127.0.0.1:{port}/check"

req = Request(url, headers={
    "User-Agent": "study-tool/1.0"})
with urlopen(req, timeout=5) as r:
    ctype = r.headers["Content-Type"]
    print(r.status, ctype)
    data = json.load(r)
print(data)
srv.shutdown()
`, out: C`
200 application/json
{'ip': '203.0.113.5', 'bad': True}
` },
    { t: "list", x: ["**The fake server (top half).** `class FakeAPI(...)` is a **class**: a way to group functions into a new type. Writing classes is outside this course; you only need to know that `do_GET` runs each time a GET request arrives, and it sends a 200 status, a header and a JSON body. `pass` means \"do nothing\". `daemon=True` lets the program end without waiting for this thread.", "**The client (bottom half).** This is the part you would write for a real API.", "`Request(url, headers=...)` prepares a GET request. Many APIs expect a `User-Agent` header naming your tool.", "`urlopen(req, timeout=5)` sends it and gives the response. Always set a timeout, as with sockets (Module 13).", "`json.load(r)` (no s) reads JSON straight from the response, instead of from a string.", "Many people use the `requests` library (`pip install requests`) for real APIs. It does the same job with shorter code, but does not come with Python."] },
    { t: "h", x: "Step 5: keep API keys secret" },
    { t: "p", x: "Most real APIs need a secret **API key** that identifies you. Keep it out of your code. Store it in an **environment variable**: a setting that your terminal passes to every program it starts." },
    { t: "code", x: C`
import os

key = os.environ.get("VT_API_KEY")
if key is None:
    print("No API key set. Add it with:")
    print("  export VT_API_KEY=...")
else:
    print("Key loaded, length", len(key))
`, out: C`
No API key set. Add it with:
  export VT_API_KEY=...
` },
    { t: "list", x: ["`os.environ` works like a dict of those settings, so `get` gives `None` when the key is not set (Module 6, Step 3). VT is short for VirusTotal, a common threat-intel service.", "`export NAME=value` sets one in a Mac or Linux terminal. On Windows, use `set NAME=value` in Command Prompt or `$env:NAME=\"value\"` in PowerShell.", "Never print a key: the code prints only its length."] },
    { t: "h", x: "Step 6: check security headers" },
    { t: "p", x: "Websites can send headers that tell browsers to be stricter. A quick audit checks whether they are there." },
    { t: "code", x: C`
headers = {
    "Content-Type": "text/html",
    "Strict-Transport-Security":
        "max-age=31536000",
}
wanted = ["Strict-Transport-Security",
          "Content-Security-Policy",
          "X-Content-Type-Options"]
for h in wanted:
    if h in headers:
        print("ok     ", h)
    else:
        print("MISSING", h)
`, out: C`
ok      Strict-Transport-Security
MISSING Content-Security-Policy
MISSING X-Content-Type-Options
` },
    { t: "list", x: ["**Strict-Transport-Security** (HSTS): always use HTTPS for this site.", "**Content-Security-Policy** (CSP): only run scripts from places the site allows, which limits injected scripts.", "**X-Content-Type-Options: nosniff**: do not guess a file's type, use the one the server states.", "In a real check, `headers` would come from a response, as `r.headers` in Step 4."] },
    { t: "ethics", x: "Read and follow each API's terms and rate limits. Never put keys in code you share or commit to Git. Think before sending data to an outside service: internal IP addresses, customer data or private files may not be yours to share." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["JSON objects become dicts and arrays become lists; `true` becomes `True`, `null` becomes `None`.", "`json.loads` reads JSON text; `json.dumps` writes it; `json.load` reads from a response or file.", "A request goes to a URL; the response has a status code, headers and a body.", "`urlopen(Request(...), timeout=...)` calls an API with only the standard library.", "Keep API keys in environment variables, never in code.", "HSTS, CSP and nosniff are headers worth checking."] }
  ],
  quiz: [
    { q: "Which turns JSON text into Python objects?", a: ["json.dumps", "json.loads", "json.text"], c: 1, why: "loads = load from a string; dumps = dump to a string. See Step 2." },
    { q: "What does JSON `null` become in Python?", a: ["0", "None", "\"null\""], c: 1, why: "See the table in Step 1." },
    { q: "An API returns status 429. What does it mean?", a: ["Success", "Too many requests: slow down", "Not found"], c: 1, why: "Back off and respect the rate limit. See Step 3." },
    { q: "Where should an API key live?", a: ["In the script", "In an environment variable or a secret store", "In a public GitHub repository"], c: 1, why: "Keys in code end up leaked. See Step 5." }
  ],
  exercise: {
    task: "Parse the JSON list of alerts in the editor and print the IP of every alert whose severity is `high`. Expected output: `203.0.113.5` then `198.51.100.7`.",
    hint: "`json.loads(raw)` gives a list of dicts. Loop over it with `for alert in ...:` and check `if alert[\"severity\"] == \"high\":` before printing `alert[\"ip\"]`.",
    starter: C`
import json
raw = """[
 {"ip": "10.0.0.7", "severity": "low"},
 {"ip": "203.0.113.5", "severity": "high"},
 {"ip": "198.51.100.7", "severity": "high"}
]"""

# 1. Turn raw into Python with json.loads
# 2. Loop over the alerts
#    3. If the severity is "high",
#       print the alert's ip

`,
    solution: C`
import json
raw = """[
 {"ip": "10.0.0.7", "severity": "low"},
 {"ip": "203.0.113.5", "severity": "high"},
 {"ip": "198.51.100.7", "severity": "high"}
]"""
for alert in json.loads(raw):
    if alert["severity"] == "high":
        print(alert["ip"])
`, out: C`
203.0.113.5
198.51.100.7
`
  }
},
/* ------------------------------------------------------------------ 16 */
{
  id: "l16", unit: "u4", mins: 20,
  title: "Command-line tools",
  use: "Turning scripts into real tools",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Security tools usually run in a **terminal**: a text window where you type commands, such as `nmap -p 22 10.0.0.5`. This module turns a script into a tool like that: it reads options with `argparse`, reports success or failure with an exit code, and writes messages with `logging`." },
    { t: "p", x: "You need functions (Module 5), lists (Module 4) and f-strings (Module 2)." },
    { t: "h", x: "Step 1: the words" },
    { t: "p", x: "Everything typed after the program's name is an **argument**. In `python3 tool.py auth.log -t 3 -v`:" },
    { t: "table", head: ["Part", "Kind", "Means"], rows: [["auth.log", "positional argument", "required, known by its place"], ["-t 3", "option", "a name plus a value; often has a long form, --threshold 3"], ["-v", "flag", "an option with no value: on when given"]] },
    { t: "h", x: "Step 2: read arguments with argparse" },
    { t: "code", x: C`
import argparse

parser = argparse.ArgumentParser(
    description="Count failed logins")
parser.add_argument("logfile")
parser.add_argument(
    "-t", "--threshold", type=int,
    default=5)
parser.add_argument(
    "-v", "--verbose", action="store_true")

# In a terminal you would run:
#   python3 tool.py auth.log -t 3
# Here we pass the same words by hand:
demo = ["auth.log", "-t", "3"]
args = parser.parse_args(demo)
print(args.logfile, args.threshold)
print("verbose:", args.verbose)
`, out: C`
auth.log 3
verbose: False
` },
    { t: "list", x: ["`add_argument(\"logfile\")` adds a positional argument.", "`\"-t\", \"--threshold\"` gives an option both a short and a long name. `type=int` converts the typed text to a number (Module 2, Step 6), and `default=5` is used when it is not given.", "`action=\"store_true\"` makes a flag that is `False` unless it is typed.", "`parse_args(demo)` reads our hand-made list, because the Run button has no terminal. In a real tool, call `parser.parse_args()` with nothing in the brackets: it reads what was typed.", "argparse also writes a `--help` page for free from these lines."] },
    { t: "h", x: "Step 3: main() and exit codes" },
    { t: "code", x: C`
import sys

def main(argv):
    if not argv:
        print("usage: tool.py FILE",
              file=sys.stderr)
        return 2
    print("checking", argv[0])
    return 0

if __name__ == "__main__":
    # real tool:
    #   sys.exit(main(sys.argv[1:]))
    code = main(["auth.log"])
    print("exit code", code)
`, out: C`
checking auth.log
exit code 0
` },
    { t: "list", x: ["Putting the work in a `main` function keeps the tool tidy and easy to test.", "An **exit code** tells other programs how it went: 0 means success, anything else a problem (2 is the usual code for wrong usage). `sys.exit(code)` ends the program with it.", "`sys.argv` is the list of words typed in the terminal; `sys.argv[1:]` skips the program's own name.", "`file=sys.stderr` sends a message to the **error stream**, a separate output for problems, so it does not mix with real results.", "`if __name__ == \"__main__\":` is `True` only when the file is run directly. When another script imports this file to reuse `main`, the block below it does not run."] },
    { t: "h", x: "Step 4: logging instead of print" },
    { t: "code", x: C`
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s %(message)s")
log = logging.getLogger("scanner")
log.info("Scan started")
log.warning("Port 23 open: telnet")
log.debug("hidden at INFO level")
`, out: C`
INFO Scan started
WARNING Port 23 open: telnet
` },
    { t: "list", x: ["Each message has a **level**: DEBUG, INFO, WARNING, ERROR or CRITICAL, from least to most serious.", "`level=logging.INFO` shows INFO and above, so the DEBUG line is hidden. Changing one setting turns detail on or off, which `print` cannot do.", "`format` sets how each line looks; here the level, then the message. Logging writes to the error stream by default."] },
    { t: "tip", x: "To use a tool for real, save it as a file such as `tool.py`, open a terminal in that folder, and run `python3 tool.py auth.log -t 3`, or `python3 tool.py --help`. Never log passwords, tokens or full card numbers: logs are read by many people and kept for a long time." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["Arguments are positional (by place), options (name plus value) or flags (on or off).", "`argparse` reads them, converts types, sets defaults and writes `--help`.", "Exit code 0 means success; anything else a problem.", "Error messages go to `sys.stderr`.", "`if __name__ == \"__main__\":` runs code only when the file is run directly.", "`logging` gives messages levels you can turn up or down."] }
  ],
  quiz: [
    { q: "In `python3 tool.py auth.log -v`, what is `-v`?", a: ["A positional argument", "A flag", "The exit code"], c: 1, why: "An option with no value is a flag. See Step 1." },
    { q: "What does `action=\"store_true\"` do?", a: ["Makes the option required", "Makes a flag that is True only when given", "Stores a number"], c: 1, why: "Good for -v / --verbose. See Step 2." },
    { q: "A tool exits with code 1. What does that usually mean?", a: ["Success", "Something went wrong"], c: 1, why: "0 is success; non-zero is a problem. See Step 3." },
    { q: "Why use `if __name__ == \"__main__\":`?", a: ["It speeds up Python", "The code runs only when the file is run directly, not on import", "It is needed for argparse"], c: 1, why: "It lets other scripts import your functions safely. See Step 3." }
  ],
  exercise: {
    task: "Build a parser with a positional `host` and an option `--port` (an int, default 22). Parse the list `demo` in the editor and print `10.0.0.5:2222`.",
    hint: "`p.add_argument(\"host\")`, then `p.add_argument(\"--port\", type=int, default=22)` (Step 2). After `a = p.parse_args(demo)`, print `f\"{a.host}:{a.port}\"`.",
    starter: C`
import argparse
p = argparse.ArgumentParser()

# 1. Add a positional argument: host
# 2. Add an option --port: int, default 22


demo = ["10.0.0.5", "--port", "2222"]
# 3. a = p.parse_args(demo)
# 4. Print host:port with an f-string

`,
    solution: C`
import argparse
p = argparse.ArgumentParser()
p.add_argument("host")
p.add_argument("--port", type=int,
               default=22)
demo = ["10.0.0.5", "--port", "2222"]
a = p.parse_args(demo)
print(f"{a.host}:{a.port}")
`, out: C`
10.0.0.5:2222
`
  }
},
/* ------------------------------------------------------------------ 17 */
{
  id: "l17", unit: "u4", mins: 30,
  title: "Capstone: brute-force detector",
  use: "Putting it all together",
  blocks: [
    { t: "h", x: "Overview" },
    { t: "p", x: "Time to combine what you have learned into a real defensive tool. It reads a login log and raises two kinds of alert:" },
    { t: "list", x: ["**BRUTE FORCE**: 5 or more failures from one IP within 60 seconds. **Brute force** means guessing passwords again and again, usually with a program.", "**LOGIN AFTER FAILS**: a success from an IP that failed 3 or more times. This may be a guessed password, so it matters most."] },
    { t: "table", head: ["Piece", "From"], rows: [["regex with named groups", "Module 9, Step 5"], ["functions returning several values", "Module 5"], ["defaultdict(list)", "Module 6, Step 8"], ["list comprehensions", "Module 4, Step 8"], ["skipping bad lines", "Module 8"], ["f-strings", "Module 2"]] },
    { t: "p", x: "Three pieces are new: times you can subtract (Step 1), a time window (Step 2), and `fullmatch` (Step 4)." },
    { t: "h", x: "Step 1: times you can subtract" },
    { t: "code", x: C`
from datetime import datetime, timedelta

FMT = "%H:%M:%S"
a = datetime.strptime("08:00:01", FMT)
b = datetime.strptime("08:00:46", FMT)
print(b - a)
print(b - a <= timedelta(seconds=60))
`, out: C`
0:00:45
True
` },
    { t: "list", x: ["`datetime.strptime(text, FMT)` reads a time from text. `%H:%M:%S` means hours, minutes and seconds with colons between.", "Subtracting two times gives the gap between them: 45 seconds.", "`timedelta(seconds=60)` is a length of time, so you can ask \"is the gap 60 seconds or less?\""] },
    { t: "h", x: "Step 2: a time window" },
    { t: "p", x: "To spot a burst, keep only the failures from the last 60 seconds. With times as plain seconds:" },
    { t: "code", x: C`
fails = [1, 3, 4, 6, 7]
now = 7
recent = [x for x in fails
          if now - x <= 60]
print(len(recent))
now = 90
recent = [x for x in fails
          if now - x <= 60]
print(len(recent))
`, out: C`
5
0
` },
    { t: "p", x: "At second 7, all five failures are less than 60 seconds old: an alert. At second 90, they are all too old to count. The list comprehension can use `if` to keep only some items." },
    { t: "h", x: "Step 3: the whole detector" },
    { t: "code", x: C`
import re
from collections import defaultdict
from datetime import datetime, timedelta

LOG = """\
08:00:01 FAIL root 203.0.113.5
08:00:03 FAIL admin 203.0.113.5
08:00:04 FAIL root 203.0.113.5
08:00:06 FAIL test 203.0.113.5
08:00:07 FAIL root 203.0.113.5
08:00:09 OK root 203.0.113.5
not a log line
08:02:10 FAIL bob 10.0.0.9
08:02:15 OK bob 10.0.0.9
08:30:00 FAIL alice 198.51.100.7
08:45:00 FAIL alice 198.51.100.7
"""

LINE = re.compile(
    r"(?P<t>\d\d:\d\d:\d\d) "
    r"(?P<st>FAIL|OK) "
    r"(?P<user>\S+) (?P<ip>\S+)")
FMT = "%H:%M:%S"
SPAN = timedelta(seconds=60)
LIMIT = 5

def parse(text):
    events, skipped = [], 0
    for ln in text.splitlines():
        m = LINE.fullmatch(ln.strip())
        if not m:
            skipped += 1
            continue
        t = datetime.strptime(m["t"], FMT)
        events.append((t, m["st"],
                       m["user"], m["ip"]))
    return events, skipped

def detect(events):
    fails = defaultdict(list)
    alerts = []
    for t, st, user, ip in events:
        if st == "FAIL":
            fails[ip].append(t)
            recent = [x for x in fails[ip]
                      if t - x <= SPAN]
            if len(recent) == LIMIT:
                alerts.append(
                    f"BRUTE FORCE {ip}")
        elif len(fails[ip]) >= 3:
            alerts.append(
                f"LOGIN AFTER FAILS {ip} "
                f"user={user}")
    return alerts

events, skipped = parse(LOG)
for a in detect(events):
    print(a)
print(len(events), "events,",
      skipped, "lines skipped")
`, out: C`
BRUTE FORCE 203.0.113.5
LOGIN AFTER FAILS 203.0.113.5 user=root
10 events, 1 lines skipped
` },
    { t: "h", x: "Step 4: how it works" },
    { t: "list", x: ["Names in capitals (`LOG`, `LINE`, `SPAN`, `LIMIT`) are **constants**: settings that do not change while the program runs. Putting them at the top makes them easy to adjust.", "`(?P<st>FAIL|OK)`: `|` means \"or\", so the status must be FAIL or OK.", "`parse` uses `LINE.fullmatch(...)` instead of `search` (Module 9): it only matches when the **whole** line fits the pattern, not just part of it. Junk lines are counted with `continue` (Module 8, Step 3), not silently lost.", "Each event is stored as a tuple: (time, status, user, ip).", "`detect` keeps a list of failure times per IP in a `defaultdict(list)`. For each new failure it keeps only those inside the last 60 seconds (Step 2). When there are exactly 5, it alerts, so one burst gives one alert, not one per extra failure.", "For a success (`elif`, so the status is OK), 3 or more earlier failures from that IP raise the second alert.", "bob failed once and then logged in: normal. alice failed twice, 15 minutes apart: not a burst. No alerts for them."] },
    { t: "h", x: "Step 5: make it yours" },
    { t: "list", x: ["Read the log from a file given on the command line with `argparse` (Modules 7 and 16).", "Change the regex to match real sshd lines, such as `Failed password for root from 203.0.113.5` (Module 9, Step 5).", "Check each IP with `ipaddress` and treat public IPs as more serious (Module 12).", "Write the alerts to a JSON file (Modules 7 and 15)."] },
    { t: "ethics", x: "Logs hold personal data: usernames, IP addresses, times. Only analyse logs you are allowed to see, keep them safe, and keep them no longer than needed." },
    { t: "h", x: "Key takeaways" },
    { t: "list", x: ["Parse first, strictly, and count what you could not read.", "`datetime.strptime` turns text into times you can subtract; `timedelta` is a length of time.", "A time window separates an attack burst from ordinary typos.", "`defaultdict(list)` collects events per IP.", "A success after many failures is the alert that matters most.", "Small functions (`parse`, `detect`) keep a tool easy to test and extend."] }
  ],
  quiz: [
    { q: "What does `b - a` give for two `datetime` times?", a: ["A string", "The gap between them", "An error"], c: 1, why: "Subtracting times gives a timedelta. See Step 1." },
    { q: "Why check failures inside a time window?", a: ["Five failures over a month is normal; five in a minute is an attack pattern", "To save memory only", "Python needs it"], c: 0, why: "Speed is what separates typos from automated guessing. See Step 2." },
    { q: "Why use `fullmatch` instead of `search` here?", a: ["It is faster", "The whole line must fit the pattern, so odd lines are rejected", "search does not support groups"], c: 1, why: "Strict parsing stops crafted lines from being misread. See Step 4." },
    { q: "Which alert matters most?", a: ["One failed login", "A success after many failures from the same IP", "A success with no failures"], c: 1, why: "It may mean the attacker guessed the password. See the Overview." }
  ],
  exercise: {
    task: "Add a **password spraying** rule. Spraying means trying a few common passwords against many accounts, instead of many passwords against one. Flag any IP that failed with 3 or more **different** usernames, and print `SPRAY? <ip> <sorted usernames>`. Expected output: `SPRAY? 203.0.113.5 ['admin', 'root', 'test']`.",
    hint: "Use `users = defaultdict(set)` (like Module 6, Step 8, but with sets) and `users[ip].add(user)` for each FAIL line; a set ignores repeats. Then loop over `users.items()` and print when `len(names) >= 3`, using `sorted(names)`.",
    starter: C`
from collections import defaultdict

LOG = """\
08:00:01 FAIL root 203.0.113.5
08:00:03 FAIL admin 203.0.113.5
08:00:04 FAIL test 203.0.113.5
08:02:10 FAIL bob 10.0.0.9
08:02:30 FAIL bob 10.0.0.9
"""
users = defaultdict(set)

# 1. For each line in LOG.splitlines():
#    split it into t, st, user, ip;
#    if st is "FAIL", add user to
#    users[ip]
# 2. For each ip, names in users.items():
#    if there are 3 or more names, print
#    "SPRAY?", ip, sorted(names)

`,
    solution: C`
from collections import defaultdict

LOG = """\
08:00:01 FAIL root 203.0.113.5
08:00:03 FAIL admin 203.0.113.5
08:00:04 FAIL test 203.0.113.5
08:02:10 FAIL bob 10.0.0.9
08:02:30 FAIL bob 10.0.0.9
"""
users = defaultdict(set)
for ln in LOG.splitlines():
    t, st, user, ip = ln.split()
    if st == "FAIL":
        users[ip].add(user)
for ip, names in users.items():
    if len(names) >= 3:
        print("SPRAY?", ip, sorted(names))
`, out: C`
SPRAY? 203.0.113.5 ['admin', 'root', 'test']
`
  }
}
];

/* ------------------------------------------------------------ Cheat sheet */
var CHEATS = [
  { title: "Strings", code: C`
s = " FAIL root 10.0.0.7 "
s.strip()            # trim ends
s.split()            # list of words
s.lower(); s.upper()
"root" in s          # True
s.replace(".", "[.]")
s.strip()[:4]        # 'FAIL'
f"{len(s)} chars"    # f-string
` },
  { title: "Lists and loops", code: C`
ports = [22, 80, 443]
ports.append(8080)
ports[0]; ports[-1]; len(ports)
for i, p in enumerate(ports):
    pass
low = [p for p in ports if p < 1024]
sorted(ports, reverse=True)
` },
  { title: "Dicts, sets, Counter", code: C`
from collections import Counter
from collections import defaultdict
d = {"10.0.0.7": 3}
d.get("1.2.3.4", 0)   # 0, no error
for k, v in d.items():
    pass
seen = {"a", "b"}; bad = {"b"}
seen & bad; seen | bad; seen - bad
Counter(["x", "y", "x"]).most_common(1)
groups = defaultdict(list)
` },
  { title: "Files", code: C`
from pathlib import Path
Path("a.log").write_text("x\n")
with open("a.log") as f:       # "r"
    for line in f:
        line = line.rstrip("\n")
with open("out.txt", "a") as f:
    f.write("note\n")
Path("a.log").read_text(errors="replace")
with open("a.log", "rb") as f:
    raw = f.read()             # bytes
` },
  { title: "Errors", code: C`
try:
    n = int("abc")
except ValueError as e:
    n = None
finally:
    pass                       # cleanup
# FileNotFoundError, KeyError,
# ConnectionRefusedError, socket.timeout
` },
  { title: "Regex", code: C`
import re
line = "Failed for root from 1.2.3.4"
re.search(r"\d+(\.\d+){3}", line).group()
re.findall(r"\w+", line)
re.sub(r"\d", "#", line)
p = re.compile(r"for (?P<user>\S+)")
p.search(line)["user"]          # 'root'
re.fullmatch(r"\d+", "443")     # whole
` },
  { title: "Bytes, hex, Base64, URL", code: C`
import base64
from urllib.parse import quote, unquote
b = "admin".encode(); b.decode()
b.hex(); bytes.fromhex("6869")
base64.b64encode(b"x")
base64.b64decode("eA==")
quote("<a b>"); unquote("%2e%2e%2f")
` },
  { title: "Hashing", code: C`
import hashlib, hmac, os
hashlib.sha256(b"data").hexdigest()
h = hashlib.sha256()
h.update(b"chunk1"); h.update(b"chunk2")
salt = os.urandom(16)
key = hashlib.pbkdf2_hmac(
    "sha256", b"pw", salt, 200_000)
hmac.compare_digest(key, key)  # True
` },
  { title: "IP addresses", code: C`
import ipaddress
ip = ipaddress.ip_address("10.0.0.7")
ip.is_private; ip.is_loopback; ip.version
net = ipaddress.ip_network("10.0.0.0/24")
ip in net; net.num_addresses   # 256
` },
  { title: "Sockets", code: C`
import socket
s = socket.socket()            # TCP
s.settimeout(1)
code = s.connect_ex(("127.0.0.1", 1))
s.close()                      # 0 = open
socket.gethostbyname("localhost")
# server: bind, listen, accept,
#         recv / sendall (bytes)
` },
  { title: "JSON, HTTP, environment", code: C`
import json, os
data = json.loads('{"ok": true}')
text = json.dumps(data, indent=2)
key = os.environ.get("API_KEY")
# from urllib.request import urlopen
# urlopen(url, timeout=5)
# codes: 200 ok, 401/403 no access,
#        404 missing, 429 slow down
` },
  { title: "Command-line tool skeleton", code: C`
import argparse, sys

def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("target")
    p.add_argument("-p", "--port",
                   type=int, default=22)
    p.add_argument("-v", "--verbose",
                   action="store_true")
    args = p.parse_args(argv)
    print(args.target, args.port)
    return 0

if __name__ == "__main__":
    main(["127.0.0.1"])
    # real tool: sys.exit(main())
` }
];

var REFS = {
  ports: [["20/21", "FTP"], ["22", "SSH"], ["23", "Telnet"], ["25", "SMTP"], ["53", "DNS"], ["80", "HTTP"], ["110 / 143", "POP3 / IMAP"], ["443", "HTTPS"], ["445", "SMB"], ["3306", "MySQL"], ["3389", "RDP"], ["8080", "HTTP alt"]],
  regex: [["\\d \\w \\s", "digit, word char, space"], ["\\D \\W \\S", "the opposites"], [".", "any character"], ["+ * ?", "1+, 0+, 0 or 1"], ["{3} {2,4}", "exactly 3, 2 to 4"], ["[a-z]", "one of a range"], ["^ $", "start, end"], ["(?P<name>...)", "named group"]],
  safe: [
    "Only test what you own or have **written permission** for. Keep the scope in writing.",
    "Practise on `127.0.0.1`, your own virtual machines, and legal labs: TryHackMe, Hack The Box, OverTheWire, picoCTF.",
    "`scanme.nmap.org` allows light scanning by the Nmap project. Nothing else on the internet is fair game.",
    "Never use real leaked passwords against real accounts.",
    "Keep API keys out of code. Respect rate limits and terms of service.",
    "Logs hold personal data. Read only what you are allowed to, and keep it safe.",
    "Found a real bug? Report it through the owner's disclosure policy. Do not test further."
  ]
};

root.PYSEC = { units: UNITS, lessons: LESSONS, cheats: CHEATS, refs: REFS };
})(typeof window !== "undefined" ? window : this);
