"""Draw the app icons (a phosphor-green ">_" prompt on a dark screen) as PNG files.
Uses only the standard library. Run: python3 tools/make_icons.py"""
import os
import struct
import zlib

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "icons")
BG = (7, 11, 7)
FG = (57, 255, 106)
DIM = (28, 68, 36)


def inside_chevron(x, y):
    # ">" : two thick strokes meeting at (0.46, 0.5)
    t = 0.075
    for (x0, y0, x1, y1) in ((0.22, 0.28, 0.46, 0.5), (0.46, 0.5, 0.22, 0.72)):
        dx, dy = x1 - x0, y1 - y0
        k = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)))
        if (x - x0 - k * dx) ** 2 + (y - y0 - k * dy) ** 2 <= t * t / 4 * 4:
            return True
    return False


def pixel(x, y):
    if inside_chevron(x, y):
        return FG
    if 0.54 <= x <= 0.80 and 0.66 <= y <= 0.74:   # "_" cursor
        return FG
    if 0.06 <= x <= 0.94 and 0.06 <= y <= 0.94:
        edge = min(x - 0.06, 0.94 - x, y - 0.06, 0.94 - y)
        if edge < 0.012:                          # thin screen frame
            return DIM
        if int(y * 64) % 3 == 0:                  # scanlines
            return (4, 7, 4)
    return BG


def draw(size, path):
    ss = 4  # samples per side, for smooth edges
    rows = []
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            r = g = b = 0
            for sy in range(ss):
                for sx in range(ss):
                    c = pixel((px + (sx + .5) / ss) / size,
                              (py + (sy + .5) / ss) / size)
                    r += c[0]; g += c[1]; b += c[2]
            n = ss * ss
            row += bytes((r // n, g // n, b // n))
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(kind, data):
        c = struct.pack(">I", len(data)) + kind + data
        return c + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff)

    png = (b"\x89PNG\r\n\x1a\n"
           + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(raw, 9))
           + chunk(b"IEND", b""))
    with open(path, "wb") as f:
        f.write(png)


SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<rect width="100" height="100" fill="#070B07"/>
<rect x="6" y="6" width="88" height="88" fill="none" stroke="#1C4424" stroke-width="1.5"/>
<path d="M22 28 46 50 22 72" fill="none" stroke="#39FF6A" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="54" y="66" width="26" height="8" fill="#39FF6A"/>
</svg>
"""

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    draw(192, os.path.join(OUT, "icon-192.png"))
    draw(512, os.path.join(OUT, "icon-512.png"))
    draw(180, os.path.join(OUT, "apple-touch-icon.png"))
    with open(os.path.join(OUT, "icon.svg"), "w") as f:
        f.write(SVG)
    print("icons written to", OUT)
