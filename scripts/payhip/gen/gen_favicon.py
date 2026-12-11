import os, zlib, struct

OUT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/ledger-app/app/static"
os.makedirs(OUT, exist_ok=True)

SS = 4  # 超采样倍数

BG1 = (16, 26, 46)
BG2 = (7, 12, 22)
RING = (34, 211, 238)
BARS = [(34, 211, 238), (167, 139, 250), (52, 211, 153)]


def in_round_rect(px, py, x0, y0, x1, y1, r):
    if px < x0 or px > x1 or py < y0 or py > y1:
        return False
    cx = min(max(px, x0 + r), x1 - r)
    cy = min(max(py, y0 + r), y1 - r)
    return (px - cx) ** 2 + (py - cy) ** 2 <= r * r


def render(size):
    img = []
    s = SS
    n = size * s
    k = 256.0 / n  # 坐标统一到 256 设计稿
    for yy in range(size):
        row = []
        for xx in range(size):
            acc = [0.0, 0.0, 0.0, 0.0]
            for sy in range(s):
                for sx in range(s):
                    px = (xx * s + sx + 0.5) * k
                    py = (yy * s + sy + 0.5) * k
                    if not in_round_rect(px, py, 12, 12, 244, 244, 54):
                        continue
                    # 背景渐变
                    t = (px + py) / 512.0
                    r = BG1[0] + (BG2[0] - BG1[0]) * t
                    g = BG1[1] + (BG2[1] - BG1[1]) * t
                    b = BG1[2] + (BG2[2] - BG1[2]) * t
                    # 内描边
                    if not in_round_rect(px, py, 15, 15, 241, 241, 51):
                        r, g, b = (0.55 * r + 0.45 * RING[0], 0.55 * g + 0.45 * RING[1], 0.55 * b + 0.45 * RING[2])
                    # 三根柱体
                    bars = [(48, 118, 88, 196, 12), (108, 92, 148, 196, 12), (168, 62, 208, 196, 12)]
                    for i, (x0, y0, x1, y1, rad) in enumerate(bars):
                        if in_round_rect(px, py, x0, y0, x1, y1, rad):
                            c = BARS[i]
                            # 纵向轻微提亮
                            tt = max(0.0, min(1.0, (py - y0) / max(1.0, y1 - y0)))
                            f = 0.86 + 0.22 * (1 - tt)
                            r, g, b = min(255, c[0] * f), min(255, c[1] * f), min(255, c[2] * f)
                    acc[0] += r; acc[1] += g; acc[2] += b; acc[3] += 255.0
            cnt = s * s
            if acc[3] == 0:
                row.append((0, 0, 0, 0))
            else:
                a = acc[3] / cnt
                row.append((int(acc[0] / cnt), int(acc[1] / cnt), int(acc[2] / cnt), int(a)))
        img.append(row)
    return img


def png_bytes(pixels, size):
    raw = b"".join(b"\x00" + b"".join(struct.pack("4B", *p) for p in row) for row in pixels)
    def chunk(tag, data):
        c = tag + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr)
            + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


cache = {}
for size in (16, 32, 64, 180, 256):
    px = render(size)
    cache[size] = png_bytes(px, size)

open(os.path.join(OUT, "favicon-32.png"), "wb").write(cache[32])
open(os.path.join(OUT, "apple-touch-icon.png"), "wb").write(cache[180])
open(os.path.join(OUT, "icon-256.png"), "wb").write(cache[256])

# ICO（内嵌 PNG 帧）
frames = [(32, cache[32]), (64, cache[64])]
head = struct.pack("<HHH", 0, 1, len(frames))
offset = 6 + 16 * len(frames)
dirs = b""
blobs = b""
for size, data in frames:
    dirs += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(data), offset + len(blobs))
    blobs += data
open(os.path.join(OUT, "favicon.ico"), "wb").write(head + dirs + blobs)

svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#101a2e"/><stop offset="1" stop-color="#070c16"/>
    </linearGradient>
    <linearGradient id="b1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5ce9ff"/><stop offset="1" stop-color="#22d3ee"/>
    </linearGradient>
    <linearGradient id="b2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#a78bfa"/>
    </linearGradient>
    <linearGradient id="b3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#34d399"/>
    </linearGradient>
  </defs>
  <rect x="12" y="12" width="232" height="232" rx="54" fill="url(#bg)"/>
  <rect x="15" y="15" width="226" height="226" rx="51" fill="none" stroke="#22d3ee" stroke-opacity=".45" stroke-width="2"/>
  <rect x="48" y="118" width="40" height="78" rx="12" fill="url(#b1)"/>
  <rect x="108" y="92" width="40" height="104" rx="12" fill="url(#b2)"/>
  <rect x="168" y="62" width="40" height="134" rx="12" fill="url(#b3)"/>
</svg>
'''
open(os.path.join(OUT, "favicon.svg"), "w", encoding="utf-8").write(svg)

for f in ("favicon.ico", "favicon.svg", "favicon-32.png", "apple-touch-icon.png", "icon-256.png"):
    p = os.path.join(OUT, f)
    print(f, os.path.getsize(p), "bytes")
