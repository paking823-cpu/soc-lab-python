"""Check the offline (service worker) cache in headless Chrome.

Usage: serve the app on http://127.0.0.1:PORT, then
    python3 tests/check_offline.py PORT
Needs Google Chrome in /Applications. Standard library only.
"""
import base64
import json
import os
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DEBUG_PORT = 9339

CHECK = r"""
(async () => {
  const reg = await navigator.serviceWorker.register('sw.js');
  await navigator.serviceWorker.ready;
  const keys = await caches.keys();
  const c = await caches.open(keys[0]);
  const files = ['./', 'index.html', 'app.js', 'lessons.js', 'styles.css',
    'sw.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
    'icons/apple-touch-icon.png', 'icons/icon.svg',
    'assets/fonts/vt323-400.woff2', 'assets/fonts/plexmono-400.woff2',
    'assets/fonts/plexmono-700.woff2'];
  const out = {cache: keys};
  for (const f of files) {
    if (f === 'sw.js') continue;
    out[f] = !!(await c.match(f));
  }
  out.manifest = (await (await fetch('manifest.webmanifest')).json()).short_name;
  return JSON.stringify(out);
})()
"""


class WS:
    """Just enough of a WebSocket client to talk to Chrome."""

    def __init__(self, url):
        rest = url.split("://", 1)[1]
        hostport, path = rest.split("/", 1)
        host, port = hostport.split(":")
        self.s = socket.create_connection((host, int(port)), timeout=20)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET /{path} HTTP/1.1\r\nHost: {hostport}\r\n"
                        "Upgrade: websocket\r\nConnection: Upgrade\r\n"
                        f"Sec-WebSocket-Key: {key}\r\n"
                        "Sec-WebSocket-Version: 13\r\n\r\n").encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.s.recv(1)
        if b" 101 " not in buf.split(b"\r\n")[0]:
            raise RuntimeError(buf)

    def send(self, obj):
        data = json.dumps(obj).encode()
        head = bytearray([0x81])
        if len(data) < 126:
            head.append(0x80 | len(data))
        elif len(data) < 65536:
            head.append(0x80 | 126); head += struct.pack(">H", len(data))
        else:
            head.append(0x80 | 127); head += struct.pack(">Q", len(data))
        mask = os.urandom(4)
        self.s.sendall(bytes(head) + mask
                       + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def _read(self, n):
        buf = b""
        while len(buf) < n:
            part = self.s.recv(n - len(buf))
            if not part:
                raise RuntimeError("closed")
            buf += part
        return buf

    def recv(self):
        b1, b2 = self._read(2)
        n = b2 & 0x7f
        if n == 126:
            n = struct.unpack(">H", self._read(2))[0]
        elif n == 127:
            n = struct.unpack(">Q", self._read(8))[0]
        return json.loads(self._read(n))


def main():
    port = int(sys.argv[1])
    url = f"http://127.0.0.1:{port}/"
    prof = tempfile.mkdtemp()
    chrome = subprocess.Popen(
        [CHROME, "--headless=new", "--disable-gpu", "--no-first-run",
         f"--user-data-dir={prof}", f"--remote-debugging-port={DEBUG_PORT}",
         url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try:
                pages = json.load(urllib.request.urlopen(
                    f"http://127.0.0.1:{DEBUG_PORT}/json/list", timeout=2))
                page = [p for p in pages if p["type"] == "page"][0]
                break
            except Exception:
                time.sleep(0.2)
        else:
            sys.exit("Chrome did not start")
        time.sleep(1.5)
        ws = WS(page["webSocketDebuggerUrl"])
        ws.send({"id": 1, "method": "Runtime.evaluate",
                 "params": {"expression": CHECK, "awaitPromise": True,
                            "returnByValue": True}})
        while True:
            msg = ws.recv()
            if msg.get("id") == 1:
                break
        res = msg["result"]
        if "exceptionDetails" in res:
            sys.exit("FAIL: " + json.dumps(res["exceptionDetails"])[:500])
        out = json.loads(res["result"]["value"])
        print(json.dumps(out, indent=1))
        missing = [k for k, v in out.items() if v is False]
        if missing or not out["cache"]:
            sys.exit("FAIL: not cached: " + ", ".join(missing))
        print("Offline cache OK: every app file is stored for offline use.")
    finally:
        chrome.terminate()


if __name__ == "__main__":
    main()
