import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-kit/assets"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FM = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
BG1, BG2 = (9, 6, 20), (33, 19, 66)
VIOLET, CYAN, TEXT, MUTED = (167, 139, 250), (34, 211, 238), (246, 244, 255), (186, 178, 210)


def vgrad(w, h, c1, c2):
    base = Image.new("RGB", (1, h))
    d = ImageDraw.Draw(base)
    for y in range(h):
        t = y / max(h - 1, 1)
        d.point((0, y), tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
    return base.resize((w, h), Image.BICUBIC)


def glow(img, cx, cy, r, color, strength=110):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    steps = 24
    for i in range(steps, 0, -1):
        rr = r * i / steps
        a = int(strength * (1 - i / steps) ** 1.6)
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=color + (a,))
    layer = layer.filter(ImageFilter.GaussianBlur(r * 0.18))
    return Image.alpha_composite(img.convert("RGBA"), layer)


def grid(img, step=80, alpha=10):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for x in range(0, img.width, step):
        d.line([(x, 0), (x, img.height)], fill=(167, 139, 250, alpha))
    for y in range(0, img.height, step):
        d.line([(0, y), (img.width, y)], fill=(167, 139, 250, alpha))
    return Image.alpha_composite(img.convert("RGBA"), layer)


def wrap(d, text, font, maxw, limit=99):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines[:limit]


def card(d, box, radius=26, fill=(23, 18, 44, 235)):
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=(120, 100, 200, 120), width=2)


# ================= COVER: PROMPT LIBRARY 1600x1200 =================
W, H = 1600, 1200
ACC = (167, 139, 250)
im = vgrad(W, H, BG1, (39, 22, 76)).convert("RGBA")
im = glow(im, 1280, 200, 560, ACC, 90)
im = glow(im, 220, 1040, 480, CYAN, 40)
im = grid(im, 80, 10)
d = ImageDraw.Draw(im)
d.rectangle([96, 96, 192, 104], fill=ACC)
d.text((96, 132), "PROMPT LIBRARY · COMMERCIAL", font=ImageFont.truetype(FM, 32), fill=(216, 208, 240))
f_title = ImageFont.truetype(FB, 112)
y = 300
for line in ["160 Prompts", "for Commercial", "E-commerce"]:
    d.text((96, y), line, font=f_title, fill=(247, 249, 252))
    y += 138
d.text((W - 470, H - 500), "160", font=ImageFont.truetype(FB, 290), fill=tuple(min(255, c + 30) for c in ACC))
chips = ["e-commerce", "portrait", "interior", "architecture"]
f_ch = ImageFont.truetype(FM, 28)
x, cy = 96, H - 190
for c in chips:
    tw = d.textlength(c, font=f_ch) + 56
    d.rounded_rectangle([x, cy, x + tw, cy + 64], radius=32, outline=ACC, width=3, fill=(16, 22, 30))
    d.text((x + 28, cy + 18), c, font=f_ch, fill=(255, 255, 255))
    x += tw + 16
d.text((96, H - 92), "WEE STORE", font=ImageFont.truetype(FB, 30), fill=(255, 255, 255))
im.convert("RGB").save(os.path.join(OUT, "cover_prompt_lib.png"))
print("cover 1600x1200 ok")

# ================= PREVIEWS: PORTRAIT 1000x1500 =================
PW, PH = 1000, 1500
M = 80

# ---- P1 ----
img = vgrad(PW, PH, (12, 9, 26), (32, 19, 64)).convert("RGBA")
img = glow(img, 120, 100, 520, VIOLET, 85)
img = glow(img, 900, 1400, 500, CYAN, 45)
img = grid(img, 80, 10)
d = ImageDraw.Draw(img, "RGBA")
d.text((M, 96), "INSIDE THE PACK", font=ImageFont.truetype(FB, 30), fill=CYAN)
d.text((M, 148), "160 prompts,", font=ImageFont.truetype(FB, 84), fill=TEXT)
d.text((M, 244), "three real", font=ImageFont.truetype(FB, 84), fill=TEXT)
d.text((M, 340), "use cases", font=ImageFont.truetype(FB, 84), fill=TEXT)
d.text((M, 466), "Organised by commercial job,", font=ImageFont.truetype(FR, 32), fill=MUTED)
d.text((M, 510), "not dumped as a flat list.", font=ImageFont.truetype(FR, 32), fill=MUTED)

rows = [("60", "E-commerce photography", "Hero, flat lay, lifestyle, macro detail"),
        ("50", "Portrait lighting", "Rembrandt, split, butterfly, high-key"),
        ("50", "Architectural space", "Interior, exterior, dusk, brutalist, minimal")]
y = 590
for num, title, sub in rows:
    card(d, [M, y, PW - M, y + 230])
    d.text((M + 40, y + 56), num, font=ImageFont.truetype(FB, 84), fill=VIOLET)
    d.text((M + 190, y + 48), title, font=ImageFont.truetype(FB, 40), fill=TEXT)
    yy = y + 108
    for ln in wrap(d, sub, ImageFont.truetype(FR, 28), PW - 2 * M - 230):
        d.text((M + 192, yy), ln, font=ImageFont.truetype(FR, 28), fill=MUTED)
        yy += 38
    y += 250
d.text((M, 1370), "Plus: negative prompt pack", font=ImageFont.truetype(FR, 30), fill=MUTED)
d.text((M, 1412), "Notion duplicate  ·  PDF export", font=ImageFont.truetype(FR, 30), fill=MUTED)
img.convert("RGB").save(os.path.join(OUT, "preview_prompt_1.png"))
print("p1 1000x1500 ok")

# ---- P2 ----
img = vgrad(PW, PH, (12, 9, 26), (30, 18, 60)).convert("RGBA")
img = glow(img, 900, 120, 520, VIOLET, 80)
img = glow(img, 120, 1400, 480, CYAN, 45)
d = ImageDraw.Draw(img, "RGBA")
d.text((M, 96), "SAMPLE PROMPTS", font=ImageFont.truetype(FB, 30), fill=CYAN)
d.text((M, 148), "Copy. Paste.", font=ImageFont.truetype(FB, 84), fill=TEXT)
d.text((M, 244), "Ship.", font=ImageFont.truetype(FB, 84), fill=TEXT)
d.text((M, 360), "Every prompt carries lens,", font=ImageFont.truetype(FR, 30), fill=MUTED)
d.text((M, 400), "aperture and light direction.", font=ImageFont.truetype(FR, 30), fill=MUTED)

samples = [("P001", "hero product shot of a matte black wireless earbud case, floating on seamless charcoal backdrop, soft top light with subtle rim, 100mm macro, f/8, crisp edge definition"),
           ("P002", "single glass perfume bottle on wet black stone slab, backlit with amber gradient, water droplets, reflections controlled, 85mm, f/5.6, luxury cosmetics hero"),
           ("P012", "flat lay of skincare set, five bottles arranged diagonally on marble, negative space top-right for text, 50mm top-down, f/9, branding ready")]
y = 470
fm = ImageFont.truetype(FM, 25)
for pid, body in samples:
    card(d, [M, y, PW - M, y + 300], fill=(20, 16, 38, 240))
    d.text((M + 36, y + 26), pid, font=ImageFont.truetype(FM, 30), fill=CYAN)
    yy = y + 76
    for ln in wrap(d, body, fm, PW - 2 * M - 72, 8):
        d.text((M + 36, yy), ln, font=fm, fill=(220, 214, 244))
        yy += 34
    y += 320
img.convert("RGB").save(os.path.join(OUT, "preview_prompt_2.png"))
print("p2 1000x1500 ok")

# ---- P3 ----
img = vgrad(PW, PH, (12, 9, 26), (34, 20, 66)).convert("RGBA")
img = glow(img, 500, 700, 620, VIOLET, 60)
img = grid(img, 80, 10)
d = ImageDraw.Draw(img, "RGBA")
d.text((M, 96), "AFTER THE DOWNLOAD", font=ImageFont.truetype(FB, 30), fill=CYAN)
d.text((M, 148), "From blank", font=ImageFont.truetype(FB, 82), fill=TEXT)
d.text((M, 240), "canvas to", font=ImageFont.truetype(FB, 82), fill=TEXT)
d.text((M, 332), "client-ready shots", font=ImageFont.truetype(FB, 82), fill=TEXT)

steps = [("01", "Pick the brief", "E-commerce, portrait or interior. Each block is labelled by the job it solves."),
         ("02", "Paste the prompt", "Works in Midjourney v6/v7, SDXL, Flux, ComfyUI and any text-to-image model."),
         ("03", "Tune and deliver", "Swap product names, adapt lens settings, export at commercial resolution.")]
y = 500
for num, title, body in steps:
    card(d, [M, y, PW - M, y + 230], fill=(22, 17, 42, 235))
    d.text((M + 36, y + 84), num, font=ImageFont.truetype(FB, 54), fill=VIOLET)
    d.text((M + 150, y + 34), title, font=ImageFont.truetype(FB, 38), fill=TEXT)
    yy = y + 96
    for ln in wrap(d, body, ImageFont.truetype(FR, 26), PW - 2 * M - 186):
        d.text((M + 152, yy), ln, font=ImageFont.truetype(FR, 26), fill=MUTED)
        yy += 34
    y += 250

badges = ["COMMERCIAL LICENSE", "INSTANT DOWNLOAD", "LIFETIME UPDATES"]
fb = ImageFont.truetype(FB, 24)
x, by = M, 1220
for b in badges:
    w = int(d.textlength(b, font=fb)) + 56
    if x + w > PW - M:
        x = M; by += 74
    d.rounded_rectangle([x, by, x + w, by + 62], radius=31, fill=(34, 211, 238, 8), outline=CYAN, width=2)
    d.text((x + 28, by + 15), b, font=fb, fill=CYAN)
    x += w + 20
img.convert("RGB").save(os.path.join(OUT, "preview_prompt_3.png"))
print("p3 1000x1500 ok")
