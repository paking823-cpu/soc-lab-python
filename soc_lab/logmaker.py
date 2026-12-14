"""Builds realistic-looking fake log lines for the SOC Lab cases."""
from datetime import datetime, timedelta

BASE = datetime(2026, 12, 6, 22, 0, 0)
HOST = "web01"
USERS = ["alice", "bob", "carol", "dmitri", "erin", "farah", "gus"]
GUESSED = ["root", "admin", "test", "oracle", "ubuntu", "pi", "postgres", "git", "user", "guest"]


def syslog_time(dt):
    """'Dec  6 23:14:02': the classic Linux log time (no year)."""
    return "%s %2d %s" % (dt.strftime("%b"), dt.day, dt.strftime("%H:%M:%S"))


def sshd(dt, kind, user, ip, rng, pid=None, known=None):
    """One sshd line. known says whether the account exists (default: it is in USERS)."""
    pid = pid or rng.randint(1200, 9800)
    known = (user in USERS) if known is None else known
    port = rng.randint(40000, 65000)
    head = "%s %s sshd[%d]: " % (syslog_time(dt), HOST, pid)
    if kind == "fail":
        who = user if known else "invalid user " + user
        return head + "Failed password for %s from %s port %d ssh2" % (who, ip, port)
    if kind == "ok":
        return head + "Accepted password for %s from %s port %d ssh2" % (user, ip, port)
    if kind == "closed":
        return head + "Connection closed by %s port %d [preauth]" % (ip, port)
    if kind == "pam":
        return head + "pam_unix(sshd:auth): authentication failure; logname= uid=0 euid=0 tty=ssh ruser= rhost=%s" % ip
    raise ValueError(kind)


def noise(dt, rng):
    choice = rng.randint(0, 3)
    t = syslog_time(dt)
    if choice == 0:
        return "%s %s CRON[%d]: pam_unix(cron:session): session opened for user root by (uid=0)" % (t, HOST, rng.randint(1000, 9000))
    if choice == 1:
        return "%s %s systemd[1]: Started Daily apt download activities." % (t, HOST)
    if choice == 2:
        return "%s %s kernel: [%d.%03d] eth0: link up" % (t, HOST, rng.randint(1000, 90000), rng.randint(0, 999))
    return "%s %s sshd[%d]: Server listening on 0.0.0.0 port 22." % (t, HOST, rng.randint(1000, 9000))


def at(seconds):
    return BASE + timedelta(seconds=seconds)


def sort_lines(events):
    """events: list of (datetime, line). Returns lines in time order."""
    return [ln for _, ln in sorted(events, key=lambda e: e[0])]


# ------------------------------------------------------------ web logs
BROWSERS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
    "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
]


def clf_time(dt):
    """'06/Dec/2026:22:14:02 +0000': the time format of web server logs."""
    return dt.strftime("%d/%b/%Y:%H:%M:%S +0000")


def access_line(dt, ip, method, target, status, size, referer="-", agent=None, rng=None):
    """One line in the 'combined' format used by Apache and nginx."""
    agent = agent or (rng.choice(BROWSERS) if rng else BROWSERS[0])
    return '%s - - [%s] "%s %s HTTP/1.1" %d %d "%s" "%s"' % (
        ip, clf_time(dt), method, target, status, size, referer, agent)
