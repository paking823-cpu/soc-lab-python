"""Case 7: Phishing. Triage a mailbox and flag the emails with red flags in their headers, links or files."""
import re
from email.message import EmailMessage
from email.utils import format_datetime

import labkit
import logmaker as lm

NUMBER = 7
TITLE = "Phishing triage"
LEVEL = "Intermediate"
AFTER = "Module 15, with Module 9 (regex) and Module 10"
TEACHES = ["the `email` module: reading .eml files", "SPF and DMARC results in Authentication-Results",
           "From versus Reply-To", "links whose text and real address differ", "risky attachment types",
           "`pathlib.Path.glob`"]
MITRE = [["T1566.001", "Phishing: Spearphishing Attachment"], ["T1566.002", "Phishing: Spearphishing Link"]]
STORY = ("10:40. Staff forward suspicious emails to a shared mailbox, and it is full again. Most are real "
         "newsletters and invoices. A few are phishing. You will write a first-pass triage tool that reads every "
         "email file and flags the ones with clear red flags, so the analysts look at those first.")
TASK = [
    "Open a few files in inbox/. An .eml file is a whole email: headers at the top, then the body and any "
    "attachments.",
    "Flag an email when ANY of these is true: (1) its Authentication-Results header says `spf=fail`, "
    "`spf=softfail` or `dmarc=fail`; (2) it has a Reply-To whose domain differs from the From domain; "
    "(3) a link's visible text is a web address whose host differs from the host the link really goes to; "
    "(4) an attachment name ends in .html, .htm, .zip, .iso, .exe, .js or .lnk.",
    "Print one line per flagged email with its file name and the first reason you found.",
]
OUTPUT = "One line per flagged email, in any order:\nPHISH msg_04.eml reply-to differs\nPHISH msg_09.eml attachment invoice.iso"
FIX_FILE = "case07_phish.py"
PASS_WORDS = "flags every phishing email and none of the real ones"
STARTER = '''
# Case 7: Phishing triage
# Task: read every .eml file in inbox/ and print
#   PHISH <file name> <reason>
# for each email with a red flag: SPF or DMARC fail, a Reply-To on another domain,
# a link whose text shows a different host than it goes to, or a risky attachment.
#
# Run it yourself from the evidence folder:
#   cd soc_lab/evidence/case07
#   python3 ../../my_fixes/case07_phish.py
#
# Check it:  python3 soc_lab/lab.py check 7
#
# Write your code below this line.

'''
HINTS = [
    "Read one email with the standard library: `from email import policy` and `from email.parser import "
    "BytesParser`, then `msg = BytesParser(policy=policy.default).parse(f)` with the file opened in `\"rb\"` "
    "mode. After that, `msg[\"From\"]` and `msg[\"Authentication-Results\"]` are plain text. "
    "`Path(\"inbox\").glob(\"*.eml\")` lists the files.",
    "For addresses, `email.utils.parseaddr(msg[\"From\"])` gives (name, address); the domain is after the `@`. "
    "Compare it with the Reply-To domain only when there is a Reply-To. For attachments, loop over "
    "`msg.iter_attachments()` and look at `part.get_filename()`; `.endswith()` accepts a tuple.",
    "For links, get the HTML body with `msg.get_body(preferencelist=(\"html\",)).get_content()`. A regular "
    "expression (Module 9, Step 6, findall) such as `<a href=\"([^\"]+)\">(.*?)</a>` gives (address, text) "
    "pairs. Only compare when the text itself starts with `http`. `urllib.parse.urlparse(url).hostname` "
    "gives the host.",
    "Fuller help. Write one function per red flag, each taking `msg` and returning a reason string or None: "
    "`auth_fail(msg)`, `reply_to_differs(msg)`, `link_mismatch(msg)`, `risky_attachment(msg)`. In `main()`, "
    "loop over the sorted .eml files, parse each, call the four functions in order and print the first "
    "reason that is not None. Remember `if __name__ == \"__main__\":`.",
]
REAL_SOC = ("Real phishing triage uses the same clues, plus tools: a mail gateway's verdicts, URL sandboxes, "
            "and reputation lookups for domains and file hashes (VirusTotal, URLhaus). Many SOCs have a "
            "\"report phishing\" button that feeds a queue like this one. A tool that flags is a helper: an "
            "analyst still decides, and a clean result never proves an email is safe.")

ORG = "acme.example"
GOOD = [
    ("Acme IT", "it-support@" + ORG, "Planned maintenance on Saturday", "https://status." + ORG + "/maint",
     "https://status." + ORG + "/maint", None),
    ("Northwind Supplies", "billing@northwind.example", "Invoice NW-20931", "View your invoice",
     "https://portal.northwind.example/inv/20931", "NW-20931.pdf"),
    ("Contoso Travel", "news@contoso-travel.example", "Your December newsletter", "https://contoso-travel.example/deals",
     "https://contoso-travel.example/deals", None),
    ("HR Team", "hr@" + ORG, "Holiday schedule", "Open the calendar", "https://intranet." + ORG + "/holidays",
     "holidays-2026.pdf"),
    ("Fabrikam Bank", "alerts@fabrikam-bank.example", "Your statement is ready", "https://fabrikam-bank.example/login",
     "https://fabrikam-bank.example/login", None),
    ("Tailspin Courier", "track@tailspin.example", "Parcel delivered", "Track parcel", "https://tailspin.example/t/88412",
     None),
    ("Acme Facilities", "facilities@" + ORG, "Parking garage closed Friday", None, None, "garage-map.png"),
]
BAD = [
    ("spf=fail", dict(name="Fabrikam Bank", addr="alerts@fabrikam-bank.example", subject="Unusual sign-in detected",
                      auth="spf=fail smtp.mailfrom=fabrikam-bank.example; dkim=none; dmarc=fail")),
    ("reply-to differs", dict(name="Acme CEO", addr="ceo@" + ORG, subject="Quick favour, are you at your desk?",
                              reply="ceo.private@freemail.example")),
    ("link mismatch", dict(name="Microsoft 365", addr="no-reply@" + ORG, subject="Your password expires today",
                           text="https://login.microsoftonline.com/reset",
                           href="https://login-micros0ft.example/reset")),
    ("attachment", dict(name="Northwind Supplies", addr="billing@northwind.example", subject="Overdue invoice",
                        attach="invoice_NW-20977.iso")),
    ("attachment", dict(name="Tailspin Courier", addr="track@tailspin.example", subject="Delivery failed",
                        attach="label.html")),
    ("dmarc=fail", dict(name="Acme Payroll", addr="payroll@" + ORG, subject="Update your bank details",
                        auth="spf=softfail smtp.mailfrom=" + ORG + "; dkim=fail; dmarc=fail")),
    ("link mismatch", dict(name="Contoso Travel", addr="news@contoso-travel.example", subject="You won a free trip",
                           text="https://contoso-travel.example/prize", href="http://198.51.100.77/prize")),
    ("attachment", dict(name="Acme Scanner", addr="scanner@" + ORG, subject="Scanned document",
                        attach="scan_0042.zip")),
]


def build(name, addr, subject, when, text=None, href=None, attach=None, reply=None, auth=None):
    msg = EmailMessage()
    msg["From"] = "%s <%s>" % (name, addr)
    msg["To"] = "analyst@" + ORG
    msg["Subject"] = subject
    msg["Date"] = format_datetime(when)
    msg["Message-ID"] = "<%d.%s>" % (int(when.timestamp()), addr.replace("@", ".at."))
    if reply:
        msg["Reply-To"] = reply
    domain = addr.split("@")[1]
    msg["Authentication-Results"] = "mx.%s; %s" % (ORG, auth or "spf=pass smtp.mailfrom=%s; dkim=pass "
                                                        "header.d=%s; dmarc=pass" % (domain, domain))
    plain = "Hello,\n\n%s.\n\nKind regards,\n%s\n" % (subject, name)
    msg.set_content(plain)
    link = '<p><a href="%s">%s</a></p>' % (href, text) if href else ""
    msg.add_alternative("<html><body><p>Hello,</p><p>%s.</p>%s<p>Kind regards,<br>%s</p></body></html>"
                        % (subject, link, name), subtype="html")
    if attach:
        kind = {"pdf": ("application", "pdf"), "png": ("image", "png"), "zip": ("application", "zip"),
                "iso": ("application", "octet-stream"), "html": ("text", "html")}[attach.rsplit(".", 1)[1]]
        if kind[0] == "text":
            msg.add_attachment("<html><body>Sign in to view</body></html>", subtype="html", filename=attach)
        else:
            msg.add_attachment(b"\x00" * 64, maintype=kind[0], subtype=kind[1], filename=attach)
    return msg


def make(folder, rng):
    inbox = folder / "inbox"
    inbox.mkdir(parents=True, exist_ok=True)
    picks = [("good", g) for g in rng.sample(GOOD, rng.randint(5, len(GOOD)))]
    picks += [("bad", b) for b in rng.sample(BAD, rng.randint(4, 6))]
    rng.shuffle(picks)
    want = set()
    reasons = []
    for i, (kind, item) in enumerate(picks, 1):
        fname = "msg_%02d.eml" % i
        when = lm.at(rng.randint(0, 6800))
        if kind == "good":
            name, addr, subject, text, href, attach = item
            msg = build(name, addr, subject, when, text=text, href=href, attach=attach)
        else:
            reason, kw = item
            msg = build(when=when, **kw)
            want.add("PHISH " + fname)
            reasons.append(reason)
        (inbox / fname).write_bytes(bytes(msg))
    story = ["Sent %d emails to Acme staff, hidden among %d real ones." % (len(want), len(picks) - len(want)),
             "Tricks used: " + ", ".join(sorted(set(reasons))) + "."]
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
        m = re.match(r"(?i)phish\s+(\S+\.eml)", ln)
        if m:
            got.append("PHISH " + m.group(1).split("/")[-1])
    if not got:
        return False, ["No lines like `PHISH msg_04.eml reason` were printed. Check the format."]
    ok, msgs = labkit.compare_sets(got, want, "phishing emails")
    if not ok:
        msgs.append("Open the example file in inbox/ and look for which red flag your code missed or "
                    "misread. A link whose text is `View your invoice` is not a mismatch: only compare when "
                    "the text is itself a web address.")
    return ok, msgs
