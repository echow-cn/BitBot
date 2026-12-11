import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-kit/assets"
os.makedirs(OUT, exist_ok=True)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FM = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if os.path.exists("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf") else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

BG1, BG2 = (9, 6, 20), (33, 19, 66)
VIOLET, CYAN, TEXT, MUTED = (167, 139, 250), (34, 211, 238), (246, 244, 255), (168, 160, 196)


def vgrad(w, h, c1, c2):
    base = Image.new("RGB", (1, h))
    d = ImageDraw.Draw(base)
    for y in range(h):
        t = y / max(h - 1, 1)
        d.point((0, y), tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
    return base.resize((w, h), Image.BICUBIC)


def glow(img, cx, cy, r, color, strength=120):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    steps = 26
    for i in range(steps, 0, -1):
        rr = r * i / steps
        a = int(strength * (1 - i / steps) ** 1.6)
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=color + (a,))
    layer = layer.filter(ImageFilter.GaussianBlur(r * 0.18))
    return Image.alpha_composite(img.convert("RGBA"), layer)


def grid(img, step=80, alpha=14):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for x in range(0, img.width, step):
        d.line([(x, 0), (x, img.height)], fill=(167, 139, 250, alpha), width=1)
    for y in range(0, img.height, step):
        d.line([(0, y), (img.width, y)], fill=(167, 139, 250, alpha), width=1)
    return Image.alpha_composite(img.convert("RGBA"), layer)


def ctext(d, y, s, fnt, fill, w):
    tw = d.textlength(s, font=fnt)
    d.text(((w - tw) / 2, y), s, font=fnt, fill=fill)


# ---------- avatar 600x600 ----------
S = 600
av = vgrad(S, S, BG1, (44, 26, 84)).convert("RGBA")
av = glow(av, S * 0.25, S * 0.2, S * 0.6, VIOLET, 95)
av = glow(av, S * 0.82, S * 0.85, S * 0.55, CYAN, 70)
av = grid(av, step=60, alpha=10)
d = ImageDraw.Draw(av)
# orbital ring
f = ImageFont.truetype(FB, 300)
tw = d.textlength("W", font=f)
d.text(((S - tw) / 2, S * 0.16), "W", font=f, fill=TEXT)
f2 = ImageFont.truetype(FM, 34)
ctext(d, S * 0.80, "WEE STORE", f2, (206, 196, 240), S)
av.convert("RGB").save(os.path.join(OUT, "avatar_w.png"), quality=95)
print("avatar ok")

# ---------- product cover 1200x1200 ----------
W = H = 1200
im = vgrad(W, H, BG1, (39, 22, 76)).convert("RGBA")
im = glow(im, W * 0.18, H * 0.12, W * 0.62, VIOLET, 105)
im = glow(im, W * 0.88, H * 0.9, W * 0.5, CYAN, 70)
im = grid(im, step=100, alpha=10)
d = ImageDraw.Draw(im)

# top label
f_lab = ImageFont.truetype(FM, 34)
lab = "COMMERCIAL ASSET PACK"
tw = d.textlength(lab, font=f_lab)
d.rounded_rectangle([(W - tw) / 2 - 34, 96, (W + tw) / 2 + 34, 168], radius=36, fill=(167, 139, 250, 38), outline=(167, 139, 250, 120), width=2)
d.text(((W - tw) / 2, 112), lab, font=f_lab, fill=(214, 205, 245))

# main title
f_t1 = ImageFont.truetype(FB, 104)
ctext(d, 236, "VERTICAL", f_t1, TEXT, W)
ctext(d, 352, "PROMPT LIBRARY", f_t1, TEXT, W)

# big 160
f_num = ImageFont.truetype(FB, 300)
ctext(d, 486, "160", f_num, VIOLET, W)
f_nl = ImageFont.truetype(FM, 36)
ctext(d, 826, "TESTED PROMPTS", f_nl, (222, 214, 248), W)

# chips
chips = ["E-COMMERCE", "PORTRAIT", "INTERIOR", "ARCHITECTURE"]
f_ch = ImageFont.truetype(FM, 26)
cw = [d.textlength(c, font=f_ch) + 44 for c in chips]
gap = 16
total = sum(cw) + gap * (len(chips) - 1)
x = (W - total) / 2
for c, w in zip(chips, cw):
    d.rounded_rectangle([x, 900, x + w, 952], radius=26, fill=(255, 255, 255, 14), outline=(140, 170, 255, 90), width=2)
    d.text((x + 22, 912), c, font=f_ch, fill=(206, 214, 250))
    x += w + gap

# footer strip
d.line([(120, 1020), (W - 120, 1020)], fill=(167, 139, 250, 90), width=2)
f_ft = ImageFont.truetype(FB, 32)
ctext(d, 1052, "INSTANT DOWNLOAD  ·  COMMERCIAL LICENSE", f_ft, (226, 220, 250), W)

im.convert("RGB").save(os.path.join(OUT, "cover_prompt_lib.png"), quality=95)
print("cover ok")
