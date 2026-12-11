import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-kit/assets"
os.makedirs(OUT, exist_ok=True)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FM = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

BG1 = (10, 7, 22)
BG2 = (26, 16, 55)
CARD = (22, 17, 42)
BORDER = (62, 45, 110)
VIOLET = (167, 139, 250)
CYAN = (34, 211, 238)
TEXT = (245, 243, 255)
MUTED = (165, 158, 192)

def font(path, size):
    return ImageFont.truetype(path, size)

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

def rounded(d, box, r, fill=None, outline=None, width=2):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)

def text_wrap(d, text, fnt, maxw):
    words = text.split()
    lines, cur = [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=fnt) <= maxw:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines

# ---------------- HERO BACKGROUND ----------------
W, H = 2400, 1200
hero = vgrad(W, H, BG1, BG2).convert("RGBA")
hero = glow(hero, 380, 150, 900, VIOLET, 120)
hero = glow(hero, 2080, 1080, 900, CYAN, 78)
hero = glow(hero, 1500, 240, 520, (139, 92, 246), 60)
hero = grid(hero, 100, 12)

# floating prompt cards, subtle
d = ImageDraw.Draw(hero, "RGBA")
random.seed(7)
positions = [(1420, 300, 520, 300), (1650, 640, 560, 320), (1120, 700, 420, 240)]
for (x, y, w, h) in positions:
    rounded(d, [x, y, x + w, y + h], 26, fill=(24, 18, 46, 150), outline=(120, 96, 190, 120), width=2)
    d.line([(x + 34, y + 92), (x + w - 34, y + 92)], fill=(120, 96, 190, 90), width=2)
    d.ellipse([x + 34, y + 34, x + 54, y + 54], fill=(34, 211, 238, 200))
    for i in range(3):
        yy = y + 130 + i * 42
        d.rounded_rectangle([x + 34, yy, x + 34 + int((w - 90) * (0.9 if i == 0 else 0.72 if i == 1 else 0.5)), yy + 12], radius=6, fill=(200, 190, 235, 70))
    # accent line at bottom
    d.rounded_rectangle([x + 34, y + h - 46, x + 34 + 120, y + h - 42], radius=2, fill=(167, 139, 250, 170))

hero = hero.filter(ImageFilter.GaussianBlur(0.4))
hero.convert("RGB").save(os.path.join(OUT, "hero_bg.png"), "PNG")
print("hero ok")

# ---------------- LOGO ----------------
L = 512
logo = Image.new("RGBA", (L, L), (0, 0, 0, 0))
dl = ImageDraw.Draw(logo)
dl.rounded_rectangle([0, 0, L, L], radius=112, fill=(16, 11, 32, 255))
lg = Image.new("RGBA", (L, L), (0, 0, 0, 0))
lg = glow(lg, 150, 130, 260, VIOLET, 90)
lg = glow(lg, 380, 400, 260, CYAN, 70)
logo = Image.alpha_composite(logo, lg)
dl = ImageDraw.Draw(logo)
mask = Image.new("L", (L, L), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, L, L], radius=112, fill=255)
logo.putalpha(mask)
dl = ImageDraw.Draw(logo)
f = font(FB, 250)
bb = dl.textbbox((0, 0), "W", font=f)
dl.text(((L - (bb[2] - bb[0])) / 2 - bb[0], (L - (bb[3] - bb[1])) / 2 - bb[1] - 10), "W", font=f, fill=(255, 255, 255, 255))
dl.rounded_rectangle([176, 372, 336, 386], radius=7, fill=(34, 211, 238, 255))
logo.save(os.path.join(OUT, "logo-512.png"), "PNG")
print("logo ok")

# ---------------- PREVIEW 1: WHAT'S INSIDE ----------------
PW, PH = 1600, 1200
img = vgrad(PW, PH, (12, 9, 26), (32, 19, 64)).convert("RGBA")
img = glow(img, 150, 80, 620, VIOLET, 90)
img = glow(img, 1480, 1130, 600, CYAN, 55)
img = grid(img, 80, 10)
d = ImageDraw.Draw(img, "RGBA")
d.text((110, 96), "INSIDE THE PACK", font=font(FB, 30), fill=CYAN)
d.text((110, 150), "160 prompts,", font=font(FB, 96), fill=TEXT)
d.text((110, 258), "three real use cases", font=font(FB, 96), fill=TEXT)
d.text((112, 392), "Organised by commercial job, not dumped as a flat list.", font=font(FR, 34), fill=MUTED)

rows = [("60", "E-commerce photography", "Hero, flat lay, lifestyle, macro detail"),
        ("50", "Portrait lighting", "Rembrandt, split, butterfly, high-key, hard sun"),
        ("50", "Architectural space", "Interior, exterior, dusk, brutalist, minimal")]
y = 500
for num, title, sub in rows:
    rounded(d, [100, y, PW - 100, y + 190], 28, fill=(23, 18, 44, 210), outline=BORDER, width=2)
    d.text((150, y + 42), num, font=font(FB, 92), fill=VIOLET)
    d.text((330, y + 44), title, font=font(FB, 46), fill=TEXT)
    d.text((332, y + 108), sub, font=font(FR, 30), fill=MUTED)
    y += 210
d.text((110, 1120), "Plus: universal negative prompt pack  ·  Notion duplicate  ·  PDF export", font=font(FR, 28), fill=MUTED)
img.convert("RGB").save(os.path.join(OUT, "preview_prompt_1.png"), "PNG")
print("p1 ok")

# ---------------- PREVIEW 2: SAMPLE PROMPTS ----------------
img = vgrad(PW, PH, (12, 9, 26), (30, 18, 60)).convert("RGBA")
img = glow(img, 1450, 120, 620, VIOLET, 80)
img = glow(img, 180, 1120, 620, CYAN, 50)
d = ImageDraw.Draw(img, "RGBA")
d.text((110, 96), "SAMPLE PROMPTS", font=font(FB, 30), fill=CYAN)
d.text((110, 150), "Copy. Paste. Ship.", font=font(FB, 92), fill=TEXT)
d.text((112, 268), "Every prompt carries lens, aperture and light direction.", font=font(FR, 32), fill=MUTED)

samples = [("P001", "hero product shot of a matte black wireless earbud case, floating on seamless charcoal backdrop, soft top light with subtle rim, 100mm macro, f/8, crisp edge definition, commercial studio quality"),
           ("P002", "single glass perfume bottle on wet black stone slab, backlit with gradient amber light, water droplets, reflections controlled, 85mm, f/5.6, luxury cosmetics hero"),
           ("P012", "flat lay of skincare routine set, five bottles arranged diagonally on marble, negative space top-right for text, 50mm top-down, f/9, branding ready")]
y = 370
for pid, body in samples:
    rounded(d, [100, y, PW - 100, y + 250], 26, fill=(20, 16, 38, 225), outline=BORDER, width=2)
    d.text((136, y + 30), pid, font=font(FM, 30), fill=CYAN)
    lines = text_wrap(d, body, font(FM, 27), PW - 320)
    yy = y + 82
    for ln in lines[:4]:
        d.text((136, yy), ln, font=font(FM, 27), fill=(216, 210, 240))
        yy += 40
    y += 270
img.convert("RGB").save(os.path.join(OUT, "preview_prompt_2.png"), "PNG")
print("p2 ok")

# ---------------- PREVIEW 3: WHAT YOU CAN DO ----------------
img = vgrad(PW, PH, (12, 9, 26), (34, 20, 66)).convert("RGBA")
img = glow(img, 800, 620, 780, VIOLET, 70)
img = grid(img, 80, 10)
d = ImageDraw.Draw(img, "RGBA")
d.text((110, 96), "AFTER THE DOWNLOAD", font=font(FB, 30), fill=CYAN)
d.text((110, 150), "From blank canvas", font=font(FB, 88), fill=TEXT)
d.text((110, 250), "to client-ready shots", font=font(FB, 88), fill=TEXT)

steps = [("01", "Pick the brief", "E-commerce, portrait or interior. Each block is labelled by the job it solves."),
         ("02", "Paste the prompt", "Works in Midjourney v6/v7, SDXL, Flux, ComfyUI and any text-to-image model."),
         ("03", "Tune and deliver", "Swap product names, adapt lens settings, export at commercial resolution.")]
y = 420
for num, title, body in steps:
    rounded(d, [100, y, PW - 100, y + 175], 26, fill=(22, 17, 42, 215), outline=BORDER, width=2)
    d.text((140, y + 56), num, font=font(FB, 54), fill=VIOLET)
    d.text((270, y + 38), title, font=font(FB, 42), fill=TEXT)
    d.text((272, y + 100), body, font=font(FR, 27), fill=MUTED)
    y += 195

badges = ["COMMERCIAL LICENSE", "INSTANT DOWNLOAD", "LIFETIME UPDATES"]
x = 100
for b in badges:
    w = int(d.textlength(b, font=font(FB, 26))) + 56
    rounded(d, [x, 1030, x + w, 1092], 31, fill=(34, 211, 238, 26), outline=(34, 211, 238, 150), width=2)
    d.text((x + 28, 1044), b, font=font(FB, 26), fill=CYAN)
    x += w + 22
img.convert("RGB").save(os.path.join(OUT, "preview_prompt_3.png"), "PNG")
print("p3 ok")
