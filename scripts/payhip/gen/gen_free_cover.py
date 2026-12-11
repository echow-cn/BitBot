from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
W, H = 1600, 1200
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FM = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
OUT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-kit/assets"
os.makedirs(OUT, exist_ok=True)

def grad(c1, c2):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
    return img

def glow(img, pos, r, color, a=90):
    l = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(l)
    d.ellipse([pos[0] - r, pos[1] - r, pos[0] + r, pos[1] + r], fill=color + (a,))
    l = l.filter(ImageFilter.GaussianBlur(180))
    return Image.alpha_composite(img.convert("RGBA"), l)

s = dict(label="FREE · PROMPT SAMPLER", big="20", title="20 Free\nCommercial\nPrompts",
         chips=["12 e-commerce", "4 portrait", "4 architecture"], c1=(10, 22, 20), c2=(26, 56, 46), acc=(255, 196, 84))
img = grad(s["c1"], s["c2"])
img = glow(img, (1250, 180), 520, s["acc"], 70)
img = glow(img, (200, 1050), 440, (255, 255, 255), 26)
d = ImageDraw.Draw(img)
g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
dg = ImageDraw.Draw(g)
for x in range(0, W, 80): dg.line([(x, 0), (x, H)], fill=(255, 255, 255, 10))
for y in range(0, H, 80): dg.line([(0, y), (W, y)], fill=(255, 255, 255, 10))
img = Image.alpha_composite(img.convert("RGBA"), g)
d = ImageDraw.Draw(img)
d.rectangle([96, 96, 96 + 96, 96 + 8], fill=s["acc"])
d.text((96, 132), s["label"], font=ImageFont.truetype(FM, 32), fill=(214, 222, 232))
f_title = ImageFont.truetype(FB, 124)
y = 300
for line in s["title"].split("\n"):
    d.text((96, y), line, font=f_title, fill=(247, 249, 252))
    y += 150
d.text((W - 560, H - 520), s["big"], font=ImageFont.truetype(FB, 330), fill=tuple(min(255, c + 30) for c in s["acc"]))
f_ch = ImageFont.truetype(FM, 28)
x = 96
cy = H - 190
for c in s["chips"]:
    tw = d.textlength(c, font=f_ch) + 56
    d.rounded_rectangle([x, cy, x + tw, cy + 64], radius=32, outline=tuple(s["acc"]), width=3, fill=(16, 22, 30))
    d.text((x + 28, cy + 18), c, font=f_ch, fill=(255, 255, 255))
    x += tw + 18
d.text((96, H - 92), "WEE STORE", font=ImageFont.truetype(FB, 30), fill=(255, 255, 255))
p = os.path.join(OUT, "cover_free.png")
img.convert("RGB").save(p, quality=95)
print("WROTE", p, img.size)
