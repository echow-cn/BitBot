from PIL import Image, ImageDraw, ImageFont
import os

OUT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-kit/covers"
os.makedirs(OUT, exist_ok=True)

CANDS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/local/apps/@appcenter/trim.seek/static/assets/NotoSansSC-Regular-Pj8q44XL.ttf",
]
FONT_PATH = next(p for p in CANDS if os.path.exists(p))
W, H = 1200, 630

ITEMS = [
    ("comfyui-pack", "ComfyUI", "E-commerce Workflow Pack",
     "Hero shot / Scene composite / White background / Model swap / Detail page",
     "PAYHIP  $19", (99, 102, 241), (30, 27, 75)),
    ("sdxl-lora", "SDXL", "LoRA Model Pack",
     "Product photography / Film grain / Cyber neon / Minimal white",
     "PAYHIP  $12", (236, 72, 153), (76, 5, 25)),
    ("video-assets", "4K", "Short-Video Asset Pack",
     "B-roll collection / Transitions / Caption styles / Commercial use",
     "PAYHIP  $15", (245, 158, 11), (69, 26, 3)),
    ("n8n-templates", "n8n", "Automation Templates",
     "Social publishing / Email sequences / Order bots / Data sync",
     "PAYHIP  $25", (16, 185, 129), (6, 78, 59)),
    ("prompt-lib", "PROMPT", "Vertical Prompt Library",
     "E-commerce / Portrait lighting / Architecture - Notion + PDF",
     "PAYHIP  $9", (139, 92, 246), (46, 16, 101)),
]

def font(sz):
    return ImageFont.truetype(FONT_PATH, sz)

def fit(text, max_w, start, min_sz=26):
    sz = start
    while sz > min_sz:
        f = font(sz)
        if f.getlength(text) <= max_w:
            return f
        sz -= 2
    return font(min_sz)

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

for slug, big, title, sub, price, c1, c2 in ITEMS:
    img = Image.new("RGB", (W, H), c2)
    d = ImageDraw.Draw(img)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=lerp(c2, c1, (y / H) ** 1.3))

    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([820, -180, 1420, 420], fill=tuple(int(v * 0.55) for v in c1))
    gd.ellipse([-160, 420, 380, 900], fill=tuple(int(v * 0.28) for v in c1))
    img = Image.blend(img, Image.blend(img, glow, 0.35), 0.7)
    d = ImageDraw.Draw(img)

    for i in range(-H, W, 46):
        d.line([(i, H), (i + H // 2, H - H // 2)], fill=lerp(c2, c1, 0.55), width=1)

    d.rounded_rectangle([72, 60, 356, 118], radius=10, fill=(255, 255, 255))
    d.text((96, 72), "DIGITAL PRODUCT", font=font(26), fill=c2)

    d.text((72, 160), big, font=fit(big, 1056, 118), fill=(255, 255, 255))
    d.text((72, 322), title, font=fit(title, 1056, 78), fill=(255, 255, 255))
    d.text((76, 440), sub, font=fit(sub, 1040, 30), fill=lerp((255, 255, 255), c1, 0.35))

    d.rounded_rectangle([72, 520, 470, 584], radius=12, fill=lerp((255, 255, 255), c1, 0.15))
    d.text((96, 533), price, font=font(32), fill=c2)
    d.text((742, 537), "INSTANT DOWNLOAD", font=font(26), fill=(255, 255, 255))

    p = os.path.join(OUT, f"{slug}_cover.png")
    img.save(p, "PNG", optimize=True)
    print("saved", p, os.path.getsize(p))
print("font:", FONT_PATH)
