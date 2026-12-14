# SOC Lab: Python for Cybersecurity

An offline study app where you read, run and write real Python. It goes from zero Python to small security tools in 17 lessons, then puts you on shift in a hands-on SOC lab with nine attack cases.

![Home screen: progress readout in a green terminal style](docs/screenshots/home.png)

| A lesson | The SOC lab |
|---|---|
| ![Lesson 9: regular expressions, with runnable code](docs/screenshots/lesson.png) | ![SOC tab: nine cases, easy to hard](docs/screenshots/soc.png) |

**Tech stack:** vanilla JavaScript web app (works offline, installable), Python 3 standard library only for the local code runner and the SOC lab, headless Chrome for the offline check. No installs, no account, no tracking.

## What it does

- **Teaches Python through security work.** 17 short lessons, from strings and loops to sockets, hashing, a safe port scanner and a brute-force detector. You can edit and run the code on the page.
- **Simulates SOC shifts.** In nine cases a script plays the attacker: password guessing, SQL injection, disguised web attacks, password spraying, phishing. It leaves logs, emails or Windows events as evidence.
- **Checks detections properly.** You write the Python that finds or stops the attack. The lab then attacks again with fresh data, so an answer that only fits the first log fails.
- **Practises reporting.** Each case has write-up questions, and the last one ends in a full incident report. Cases are linked to MITRE ATT&CK techniques.
- **Stays on your computer.** The data is made up, attacker addresses come from ranges reserved for documentation, and the toy web app runs only on `127.0.0.1`.

### Inside a case

![Case 5, Web log hunt: status, story, learning goals, ATT&CK technique and the attack button](docs/screenshots/case.png)

The 17 lessons:

| Unit | Lessons |
|---|---|
| Foundations | 1 Hello, Python · 2 Strings (log parsing) · 3 Decisions · 4 Lists and loops · 5 Functions · 6 Dicts and sets |
| Working with data | 7 Files · 8 Errors · 9 Regex · 10 Bytes, hex, Base64 · 11 Hashing |
| Networking | 12 IPs, subnets, ports · 13 Sockets · 14 A safe port scanner |
| Real tools | 15 JSON and APIs · 16 Command-line tools · 17 Capstone: brute-force detector |

Every lesson (module) has the same shape: an **Overview** that says what it covers and which
earlier modules it needs, short numbered **steps** with code you can **run and edit** (the output
is shown under each block), **Key takeaways**, 4 or 5 **review questions**, and an exercise
with a started answer in its own editor that checks your result. There is also a **Lab** page for free practice, a searchable
cheat sheet, and a "Start here" page on ethics and the law.

## SOC lab

The **SOC** tab is a separate section with nine hands-on cases. In each one a script plays the
attacker against a fake environment on this computer (logs, a mailbox, Windows events, a toy
web app on `127.0.0.1`) and leaves evidence. You investigate, write the Python fix in your own
editor, and the lab attacks again with fresh data to check it, then reviews your code.

| # | Case | Level | Teaches |
|---|------|-------|---------|
| 1 | Noisy night | Beginner | read a log, count matching lines |
| 2 | Top offender | Beginner | a dict as a counter, the busiest IP |
| 3 | Burst and break-in | Beginner+ | time windows, detection rules in functions |
| 4 | Bad input at the door | Intermediate | SQL injection and `?` placeholders, input allow-lists |
| 5 | Web log hunt | Intermediate | URL decoding (twice), web attacks, false alarms |
| 6 | Windows events | Intermediate | JSON Lines, password spraying, rogue services |
| 7 | Phishing triage | Intermediate | the `email` module, SPF/DMARC, link and attachment red flags |
| 8 | Detection rules | Advanced | a Sigma-style rule engine |
| 9 | Incident report | Advanced | one timeline from three sources, a written report |

After each case you answer four write-up questions. A **Beyond the lab** page lists what a
real SOC job needs that cannot be simulated here (SIEM, EDR, packet captures, teams) and where
to practise it. Start with `python3 run_app.py` and open the SOC tab, or use the terminal:
`python3 soc_lab/lab.py`. Details, folders and safety: [soc_lab/README.md](soc_lab/README.md).

## How it works

- The app is a web page. `run_app.py` serves it on your computer and runs the code you press
  **Run** on, with the same real Python. All 17 lessons work, including sockets, threads and the
  port scanner (they only ever touch `127.0.0.1`).
- No installs beyond Python 3 itself: only the standard library is used. No account, no tracking.
- Progress, exercise answers and the Lab are saved in your browser on this computer.

**Safety.** `run_app.py` runs code, so it only accepts requests from this computer:
it listens on `127.0.0.1` only, checks the Host header (blocks DNS-rebinding tricks), refuses
requests a browser marks as cross-site, and every run needs a random key that changes each
time it starts. Each run gets an empty temporary folder, a 10-second limit and an output limit.
Your code still runs as you, with your permissions, so only run code you understand.
Never change it to listen on a network address.

## Design: "Phosphor Terminal"

An old green-screen monitor: gritty, retro, green. The rules live at the top of `styles.css`.

- **Colour:** phosphor green `#39FF6A` on near-black `#070B07` (dominant). Amber `#FFB000` is the one accent: the main button on each screen, warnings, wrong answers and errors.
- **Glow:** only on the home readout and on run output. Everything else stays flat.
- **Signature:** the `[x]` done, `[>]` started, `[ ]` not yet marks.
- **Fonts:** VT323 for headings, labels and buttons. IBM Plex Mono for body text and code. Both are bundled in `assets/fonts/` (open licence, see `FONTS.md`), so they work offline.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64 px. Tap targets are at least 44px.
- **States:** a booting screen while loading; "No sessions logged" on first start; "Awaiting input" on unanswered review questions; "0 matches" in cheat-sheet search. There are error screens for a missing file, a bad lesson link, progress that cannot be saved, and damaged saved data.
- **Phones:** one column, with code and quiz panels running edge to edge so 44-character code lines fit a 375px screen, and a bottom tab bar.

## Start it

You need Python 3.9 or newer. Nothing else to install.

```bash
git clone https://github.com/paking823-cpu/soc-lab-python.git
cd soc-lab-python
python3 run_app.py
```

It prints the address (normally http://127.0.0.1:8000) and opens it in your browser. Press Ctrl+C to stop. If port 8000 is busy it
picks the next free one. Options: `--port 9000`, `--no-browser`.

**Shortcuts:** on a Mac you can double-click **Start SOC Lab.command** (the first time, right-click it and choose *Open*). On Windows, install Python 3 from python.org (tick "Add python.exe to PATH"), then double-click **Start SOC Lab.bat**.

Opened any other way (double-clicking `index.html`, or another web server), the app still works
for reading, quizzes and progress, but **Run** says "No Python runner found".

## Phone (read-only)

The phone layout still works for reading and quizzes, but a phone cannot reach the Python on
your computer, so **Run** is not available there. Hosting it on an HTTPS site still gives a read-only phone
version that works offline (Add to Home Screen).

## Changing the content

- Lessons, review questions and the cheat sheet are in `lessons.js`.
- A code block shows its output by default; add `show: false` to hide it behind a button.
- An exercise can have a `starter`: the text its editor starts with.
- If you change how many review questions a lesson has, saved answers for that lesson reset.
- After any change, run the checks below.
- If the app is hosted, change `VERSION` in `sw.js` (for example from `pysec-v8` to `pysec-v9`)
  so installed copies fetch the update.

## Checks

```bash
python3 tests/run_examples.py
```

Runs every lesson example, exercise solution and cheat-sheet snippet (118 in all), compares
106 of them with their exact expected output, checks quiz answers, and flags code lines
too wide for a phone.

```bash
python3 tests/test_runner.py
```

Starts `run_app.py`, checks its safety rules (missing key, wrong key, wrong Host, cross-site
requests, time limit, hidden folders), then runs every lesson snippet **through the runner**
and compares the output.

```bash
python3 tests/check_offline.py 8000
```

With the server running on that port, checks in headless Chrome that every app file is
stored for offline use.

```bash
python3 tests/test_soc_lab.py
```

On a throwaway copy of the lab: runs every case's attack, checks that the starters and
deliberately wrong answers fail, tests hints and reset, the code review, and the SOC API's
safety rules (key, cross-site, Host, paths outside the evidence folder). With
`SOC_SOLUTIONS=<folder>` it also proves each case can be passed, using reference answers
kept outside the app.

`tools/make_icons.py` redraws the app icons.

## Licence

[MIT](LICENSE). The bundled fonts keep their own open licence, see [FONTS.md](assets/fonts/FONTS.md).

## How this was built

I designed this as a way to learn Python for security work and to practise the SOC
loop: the lesson path, the nine attack cases, the detection exercises and the local
code runner's safety model are mine. I used Claude (an AI assistant) as a coding pair
to draft and refactor code and write the docs, and I reviewed and ran everything —
the test suites (63 and 26 checks) pass, and the runner binds to localhost only. I
can walk through any lesson or case.
