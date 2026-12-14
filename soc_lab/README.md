# SOC lab

Practise Python the way a Security Operations Center (SOC) analyst uses it. In
each case a script plays the attacker against a small, fake environment on this
computer. You investigate the evidence, write the Python that detects or stops
the attack, and the lab attacks again to check your fix.

## Start

One command, from the app folder:

```
python3 run_app.py
```

Then open the **SOC** tab and press **Open case 01**. (Or double-click
**Start SOC Lab**.) The lab also works in a plain terminal with no app:

```
python3 soc_lab/lab.py            # list the cases and what to do next
python3 soc_lab/lab.py brief 1    # the story and your task
python3 soc_lab/lab.py attack 1   # the attacker strikes; evidence appears
python3 soc_lab/lab.py hint 1     # the next hint (the last one is fuller help)
python3 soc_lab/lab.py check 1    # a fresh attack is run against your fix
python3 soc_lab/lab.py reset 1    # clear case 1's evidence and progress (keeps your code)
```

Needs Python 3.9 or newer. Standard library only. Tested on macOS.

## Your first task

1. Run the attack for Case 1.
2. Open `auth.log` in the evidence list and read a few lines.
3. In your own editor, open `soc_lab/my_fixes/case01_count.py` (the attack
   created it) and write code that counts the `Failed password` lines.
4. Run it yourself, then press **Check my fix**.
5. When it passes, answer the four questions in `soc_lab/reports/case01.md`.

## The cases

| # | Case | Level | What it teaches | MITRE ATT&CK |
|---|------|-------|-----------------|--------------|
| 1 | Noisy night | Beginner | Open a file, loop over lines, `in`, count with `+= 1` | T1110.001 |
| 2 | Top offender | Beginner | `split()`, a dict as a counter, `dict.get`, the biggest value | T1110 |
| 3 | Burst and break-in | Beginner+ | Times as seconds, a dict of lists, a 60-second window, rules in functions | T1110.001, T1078 |
| 4 | Bad input at the door | Intermediate | SQL injection, `?` placeholders in `sqlite3`, `re.fullmatch` allow-lists | T1190 |
| 5 | Web log hunt | Intermediate | Web log fields, `unquote_plus` until stable, `enumerate`, false alarms | T1190 |
| 6 | Windows events | Intermediate | JSON Lines, event IDs 4625/4624/7045, password spraying, path allow-lists | T1110.003, T1078, T1543.003 |
| 7 | Phishing triage | Intermediate | The `email` module, SPF/DMARC, Reply-To, link mismatches, risky attachments | T1566.001, T1566.002 |
| 8 | Detection rules | Advanced | A Sigma-style rule engine: `field\|modifier`, `all()`/`any()`, rules as data | T1059.001, T1105, T1033, T1204.002 |
| 9 | Incident report | Advanced | Three time formats, one sorted timeline, a Markdown report, ATT&CK mapping | T1110, T1078, T1105, T1505.003, T1059.004 |

Each case says which modules to finish first. Case 1 needs Modules 1 to 4
and Module 7, Step 2.

## How a case works

- **Attack.** `attack N` writes fresh evidence into `evidence/caseNN/` and
  creates your fix file and write-up template if they do not exist yet. It
  never overwrites your code.
- **Investigate.** Read the evidence in the app (with a line filter) or any
  editor.
- **Fix.** Write your code in `my_fixes/` in your own editor.
- **Check.** `check N` makes brand-new random evidence in a temporary folder,
  runs your script there (20-second limit) and compares its answer with the
  right one. A hard-coded answer cannot pass. Case 4 starts the toy web app
  with your code and attacks it again. Case 8 adds a rule you have not seen.
  Then an automatic review points out common problems (bare `except`, files
  not opened with `with`, unused imports, `== None`, missing docstrings and
  more). For a full review, ask Claude in the chat: "review case N".
- **Hints.** One at a time. The last is "fuller help": the shape of a
  solution, never the solution.
- **Write-up.** Four questions in `reports/caseNN.md`: what happened, the
  evidence, how your code handles it, what the team should do next.

## Folders

| Path | What it holds | Who writes it |
|------|---------------|---------------|
| `lab.py` | The command-line tool | the lab |
| `labkit.py`, `logmaker.py`, `review.py`, `toyapp.py` | Helpers, fake log builders, the code review, the Case 4 web app | the lab |
| `cases/cNN_*.py` | One file per case: story, task, hints, attack and check | the lab |
| `evidence/caseNN/` | What the attacker left behind | the lab (replaced on each attack) |
| `my_fixes/` | Your code | you |
| `reports/` | Your write-ups | you |
| `state.json` | Progress: attacked, passed, hints shown, checks | the lab |

## Safety

- Every attack is simulated. Logs, emails and events are made up.
- Attacker addresses come from 192.0.2.0/24, 198.51.100.0/24 and
  203.0.113.0/24, ranges reserved for documentation that no real machine uses.
  Domains end in `.example`, which is reserved too.
- The only network use is the Case 4 toy web app, bound to 127.0.0.1 on a
  random port for a few seconds. Nothing leaves this computer.
- The lab only writes inside `soc_lab/` and the system's temporary folder.
- Through the app, lab actions need the same per-start key as Run, and
  evidence files are read only from `evidence/`.

## Limits

- The attacker is a script, not a person; each case shows one technique.
- The automatic review is a helper, not a full code review.
- Windows events are simplified JSON exports, not raw `.evtx` files.
- Real SOC tools (SIEM, EDR, Wireshark, ticketing) are not simulated. The
  app's **Beyond the lab** page lists them and where to practise.

## Adding a case

Copy a file in `cases/`, give it the next `NUMBER`, and keep the same names:
`TITLE`, `LEVEL`, `AFTER`, `TEACHES`, `MITRE`, `STORY`, `TASK`, `OUTPUT`,
`FIX_FILE`, `STARTER`, `HINTS`, `REAL_SOC`, `PASS_WORDS`, and the functions
`attack(folder, rng)` and `check(fix_path, rng)`. Then run
`python3 tests/test_soc_lab.py`.
