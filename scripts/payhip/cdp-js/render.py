# -*- coding: utf-8 -*-
"""Render product preview images from real delivery-pack data."""
import json, os, glob
from PIL import Image, ImageDraw, ImageFont

W, H = 1440, 960
BG = (10, 14, 19)
CARD = (18, 26, 34)
EDGE = (36, 50, 62)
WHITE = (242, 246, 249)
MUTED = (143, 163, 176)
ACC = (61, 220, 151)
ACC2 = (25, 195, 177)
AMBER = (232, 168, 75)

FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FM = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

def f(path, size):
    return ImageFont.truetype(path, size)

def rounded(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)

def bg_gradient():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    # subtle vertical glow
    for y in range(H):
        k = int(14 * (1 - abs(y - 260) / H))
        d.line([(0, y), (W, y)], fill=(10 + k // 2, 14 + k, 19 + k))
    # faint grid
    for x in range(0, W, 48):
        d.line([(x, 0), (x, H)], fill=(14, 19, 25))
    for y in range(0, H, 48):
        d.line([(0, y), (W, y)], fill=(14, 19, 25))
    return img

def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def eyebrow(d, text, y, color=ACC):
    font = f(FB, 22)
    d.text((90, y), text.upper(), font=font, fill=color)
    w = d.textlength(text.upper(), font=font)
    d.line([(90, y + 34), (90 + w, y + 34)], fill=color, width=2)

def footer(d, left, right):
    d.line([(90, H - 96), (W - 90, H - 96)], fill=EDGE, width=2)
    d.text((90, H - 74), left, font=f(FR, 22), fill=MUTED)
    tw = d.textlength(right, font=f(FB, 22))
    d.text((W - 90 - tw, H - 74), right, font=f(FB, 22), fill=ACC)

# ---------------- hero cards ----------------
HERO = {
 "UxyYv": dict(tag="VERTICAL PROMPT LIBRARY", t1="160 prompts that", t2="already sold the shot",
   sub="E-commerce, portrait lighting and architecture - copy, paste, render.",
   pts=["60 e-commerce scenes: hero, flat-lay, macro, lifestyle",
        "50 portrait lighting set-ups with lens and aperture notes",
        "50 interior / exterior spaces + a universal negative pack"],
   foot="PDF + Markdown · Midjourney, SDXL, Flux, ComfyUI"),
 "joFw8": dict(tag="COMFYUI WORKFLOW PACK", t1="Three graphs that", t2="replace a reshoot",
   sub="Drag in, hit Queue, get a product hero at 1024 px.",
   pts=["01 product hero - SDXL, 30 steps, ~9 s per frame on a 4060 Ti",
        "02 background swap - keep the product, rebuild the scene around it",
        "03 LoRA variant - your style at 0.85, one look for the campaign"],
   foot="3 JSON + 24-recipe CSV · no custom nodes required"),
 "ay7KG": dict(tag="SDXL LORA RECIPE", t1="The recipe behind", t2="four store styles",
   sub="Config, dataset rules, trigger sheet and a 40-prompt test suite.",
   pts=["kohya_ss config: dim 32, alpha 16, 2000 steps, bf16",
        "dataset guide - 30-60 images captioned in 45 minutes",
        "eval checklist - ship or retrain in 10 minutes"],
   foot="Runs on 12 GB VRAM · ~2.5 h on a 4060 Ti 16 GB"),
 "oMmHk": dict(tag="4K SHORT-VIDEO ASSETS", t1="Backdrops for", t2="product video, in 4K",
   sub="Four seamless loops. No stock licence, no attribution.",
   pts=["Teal / amber / graphite mesh gradients, 16 s seamless",
        "Anamorphic light sweep for reveals and logo stings",
        "Palindrome loops - first and last frame identical, no cut"],
   foot="3840x2160 · 30 fps · H.264 · Rec.709"),
 "AXECD": dict(tag="N8N AUTOMATION TEMPLATES", t1="Working automations,", t2="not demo flows",
   sub="Exported from a live store. Credentials stripped, import and run.",
   pts=["Order to sheet - Payhip webhook to Google Sheets + Telegram",
        "Content publishing - RSS to X and LinkedIn, weekdays 08:00",
        "Lead follow-up - free download to day-2 email, no spreadsheet"],
   foot="3 JSON · n8n 1.60+ · core nodes only"),
 "JzTcD": dict(tag="FREE SAMPLER", t1="Twenty prompts", t2="before you pay anything",
   sub="The same structure as the full library, no email required.",
   pts=["12 e-commerce scenes", "4 portrait lighting set-ups", "4 architectural spaces"],
   foot="Markdown + negative prompt · commercial use"),
}

def hero_card(code, out):
    cfg = HERO[code]
    img = bg_gradient()
    d = ImageDraw.Draw(img)
    rounded(d, (60, 60, W - 60, H - 60), 28, fill=(12, 17, 23), outline=EDGE, width=2)
    eyebrow(d, cfg["tag"], 110)
    y = 190
    for key in ("t1", "t2"):
        font = f(FB, 76)
        d.text((90, y), cfg[key], font=font, fill=WHITE if key == "t1" else ACC)
        y += 92
    y += 14
    for line in wrap(d, cfg["sub"], f(FR, 30), W - 220):
        d.text((90, y), line, font=f(FR, 30), fill=MUTED)
        y += 44
    y += 34
    rf = f(FR, 26)
    for p in cfg["pts"]:
        rounded(d, (90, y + 8, 116, y + 34), 6, fill=(24, 60, 46), outline=ACC, width=2)
        d.line([(97, y + 21), (103, y + 27), (110, y + 15)], fill=ACC, width=3)
        for i, line in enumerate(wrap(d, p, rf, W - 300)):
            d.text((136, y + i * 34), line, font=rf, fill=(210, 220, 228))
        y += 34 * max(1, len(wrap(d, p, rf, W - 300))) + 18
    footer(d, cfg["foot"], "instant download")
    img.save(out)

# ---------------- n8n workflow ----------------
def n8n_card(path, title, label, out):
    data = json.load(open(path))
    nodes = [n for n in data["nodes"] if "stickyNote" not in n.get("type", "")]
    conns = data.get("connections", {})
    # longest path layering
    names = [n["name"] for n in nodes]
    layer = {n: 0 for n in names}
    for _ in range(len(names)):
        for a, v in conns.items():
            if a not in layer: continue
            for outs in v.get("main", []) or []:
                for c in outs or []:
                    b = c.get("node")
                    if b in layer and layer[b] < layer[a] + 1:
                        layer[b] = layer[a] + 1
    cols = {}
    for n in names:
        cols.setdefault(layer.get(n, 0), []).append(n)
    ncol = max(cols) + 1
    img = bg_gradient(); d = ImageDraw.Draw(img)
    rounded(d, (50, 40, W - 50, H - 40), 24, fill=(11, 16, 22), outline=EDGE, width=2)
    d.text((90, 78), label.upper(), font=f(FB, 20), fill=ACC)
    d.text((90, 112), title, font=f(FB, 40), fill=WHITE)
    d.text((W - 90 - d.textlength("n8n 1.60+ · core nodes", font=f(FR, 22)), 128),
           "n8n 1.60+ · core nodes", font=f(FR, 22), fill=MUTED)

    top, bot = 210, H - 150
    nw, nh, gapx = 250, 74, 40
    gapy = min(34, (bot - top - nh) / max(1, max(len(v) for v in cols.values()) - 1) - nh)
    pos = {}
    for c, ns in cols.items():
        x = 90 + c * (nw + gapx) + (0 if ncol < 5 else 0)
        total = len(ns) * nh + (len(ns) - 1) * gapy
        y0 = top + (bot - top - total) / 2
        for i, n in enumerate(ns):
            pos[n] = (x, y0 + i * (nh + gapy))
    # edges
    for a, v in conns.items():
        for outs in v.get("main", []) or []:
            for c in outs or []:
                b = c.get("node")
                if a in pos and b in pos:
                    x1, y1 = pos[a][0] + nw, pos[a][1] + nh / 2
                    x2, y2 = pos[b][0], pos[b][1] + nh / 2
                    mx = (x1 + x2) / 2
                    d.line([(x1, y1), (mx, y1), (mx, y2), (x2 - 6, y2)], fill=(52, 96, 84), width=3)
                    d.polygon([(x2, y2), (x2 - 10, y2 - 6), (x2 - 10, y2 + 6)], fill=ACC)
    for n in names:
        x, y = pos[n]
        rounded(d, (x, y, x + nw, y + nh), 12, fill=CARD, outline=EDGE, width=2)
        col = ACC2 if "Trigger" in n or "webhook" in n or "Email" in n else (AMBER if "http" in n or "code" in n else (110, 160, 220))
        d.rectangle((x, y + 10, x + 5, y + nh - 10), fill=col)
        lines = wrap(d, n, f(FB, 19), nw - 40)
        ty = y + (nh - 22 * len(lines)) / 2
        for line in lines[:2]:
            d.text((x + 20, ty), line, font=f(FB, 19), fill=WHITE); ty += 22
    footer(d, label + " · import by dragging the JSON onto the canvas", "AXECD")
    img.save(out)

# ---------------- ComfyUI workflow ----------------
def comfy_card(path, title, label, out):
    data = json.load(open(path))
    nodes = data["nodes"]
    xs = [n["pos"][0] for n in nodes]; ys = [n["pos"][1] for n in nodes]
    x2 = [n["pos"][0] + n["size"][0] for n in nodes]; y2 = [n["pos"][1] + n["size"][1] for n in nodes]
    minx, miny, maxx, maxy = min(xs), min(ys), max(x2), max(y2)
    img = bg_gradient(); d = ImageDraw.Draw(img)
    rounded(d, (50, 40, W - 50, H - 40), 24, fill=(11, 16, 22), outline=EDGE, width=2)
    d.text((90, 78), label.upper(), font=f(FB, 20), fill=ACC)
    d.text((90, 112), title, font=f(FB, 40), fill=WHITE)
    d.text((W - 90 - d.textlength("ComfyUI · SDXL", font=f(FR, 22)), 128), "ComfyUI · SDXL", font=f(FR, 22), fill=MUTED)
    ax0, ay0, ax1, ay1 = 90, 200, W - 90, H - 140
    sc = min((ax1 - ax0) / (maxx - minx), (ay1 - ay0) / (maxy - miny))
    ox = ax0 + ((ax1 - ax0) - (maxx - minx) * sc) / 2
    oy = ay0 + ((ay1 - ay0) - (maxy - miny) * sc) / 2
    P = {n["id"]: (ox + (n["pos"][0] - minx) * sc, oy + (n["pos"][1] - miny) * sc,
                   n["size"][0] * sc, n["size"][1] * sc) for n in nodes}
    for l in data["links"]:
        _, fr, _, to, _, _ = l[:6]
        if fr in P and to in P:
            x1, y1, w1, h1 = P[fr]; x2, y2, w2, h2 = P[to]
            d.line([(x1 + w1, y1 + h1 / 2), (x2, y2 + h2 / 2)], fill=(52, 96, 84), width=2)
    for n in nodes:
        x, y, w, h = P[n["id"]]
        rounded(d, (x, y, x + w, y + h), 10, fill=CARD, outline=EDGE, width=2)
        d.rectangle((x, y, x + w, y + 26), fill=(24, 34, 44))
        d.text((x + 10, y + 6), n["type"], font=f(FB, 13 if len(n["type"]) > 20 else 15), fill=ACC)
        if n.get("title"):
            d.text((x + 10, y + 34), n["title"][:34], font=f(FR, 13), fill=MUTED)
    footer(d, label + " · plain JSON, import with a drag", "joFw8")
    img.save(out)

def contact_sheet(base, files, out):
    img = bg_gradient(); d = ImageDraw.Draw(img)
    rounded(d, (50, 40, W - 50, H - 40), 24, fill=(11, 16, 22), outline=EDGE, width=2)
    d.text((90, 78), "4K SHORT-VIDEO ASSETS", font=f(FB, 20), fill=ACC)
    d.text((90, 112), "Four loops, four moods", font=f(FB, 40), fill=WHITE)
    d.text((W - 90 - d.textlength("3840x2160 · 16 s seamless", font=f(FR, 22)), 128),
           "3840x2160 · 16 s seamless", font=f(FR, 22), fill=MUTED)
    cw, ch, gx, gy = 610, 320, 30, 88
    for i, fp in enumerate(files):
        col, row = i % 2, i // 2
        x = 90 + col * (cw + gx); y = 200 + row * (ch + gy)
        im = Image.open(fp).convert("RGB"); im.thumbnail((cw, ch)); 
        canvas = Image.new("RGB", (cw, ch), (16, 22, 28))
        canvas.paste(im, ((cw - im.width) // 2, (ch - im.height) // 2))
        img.paste(canvas, (x, y))
        d.rectangle((x, y, x + cw, y + ch), outline=EDGE, width=2)
        name = os.path.basename(fp).replace("_still.jpg", "")
        d.text((x, y + ch + 10), name, font=f(FB, 20), fill=WHITE)
    footer(d, "stills from the delivered loops, no grade applied", "oMmHk")
    img.save(out)

LOOP = {"01-mesh-teal": "01-mesh-teal - skincare, supplements, tea",
        "02-mesh-amber": "02-mesh-amber - coffee, leather, candles",
        "03-mesh-graphite": "03-mesh-graphite - tech, apparel, watches",
        "04-light-sweep": "04-light-sweep - reveals, logo stings"}

def lora_card(base, out):
    img = bg_gradient(); d = ImageDraw.Draw(img)
    rounded(d, (50, 40, W - 50, H - 40), 24, fill=(11, 16, 22), outline=EDGE, width=2)
    d.text((90, 78), "SDXL LORA RECIPE", font=f(FB, 20), fill=ACC)
    d.text((90, 112), "The settings, and why", font=f(FB, 40), fill=WHITE)
    rows = [("dim / alpha", "32 / 16", "style capacity without swallowing the product"),
            ("min_snr_gamma", "5", "keeps highlights clean on glossy packaging"),
            ("keep_tokens", "1", "locks the trigger word against shuffle_caption"),
            ("noise_offset", "0.02", "stops dark-background collapse"),
            ("max_train_steps", "2000", "~2.5 h on a 4060 Ti 16 GB, 12 GB VRAM ok")]
    y = 210
    d.text((90, y), "PARAMETER", font=f(FB, 18), fill=MUTED)
    d.text((430, y), "VALUE", font=f(FB, 18), fill=MUTED)
    d.text((640, y), "WHY IT IS SET THIS WAY", font=f(FB, 18), fill=MUTED)
    y += 34
    for k, v, why in rows:
        d.line([(90, y), (W - 90, y)], fill=EDGE, width=1)
        d.text((90, y + 16), k, font=f(FM, 22), fill=ACC)
        d.text((430, y + 16), v, font=f(FB, 22), fill=WHITE)
        d.text((640, y + 18), why, font=f(FR, 21), fill=(200, 212, 220))
        y += 58
    d.line([(90, y), (W - 90, y)], fill=EDGE, width=1)
    tips = ["4 trigger words · 40 test prompts · 10-minute eval checklist",
            "Weights are not included on purpose: a LoRA trained on another catalogue rarely fits yours."]
    y += 34
    for t in tips:
        for line in wrap(d, t, f(FR, 23), W - 200):
            d.text((90, y), line, font=f(FR, 23), fill=MUTED); y += 34
        y += 8
    footer(d, "kohya_ss config + dataset guide + trigger sheet", "ay7KG")
    img.save(out)

if __name__ == "__main__":
    out = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-detail-v2/previews"
    os.makedirs(out, exist_ok=True)
    base = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/temp/insp"
    for c in HERO:
        hero_card(c, f"{out}/00-hero-{c}.png")
    n8n = [
        ("n8n-automation-templates_v1.0/01-content-publishing.json", "RSS to X and LinkedIn, weekdays 08:00", "AXECD · workflow 01", f"{out}/AXECD-01-content-publishing.png"),
        ("n8n-automation-templates_v1.0/02-order-to-sheet.json", "Payhip order to Google Sheets + Telegram", "AXECD · workflow 02", f"{out}/AXECD-02-order-to-sheet.png"),
        ("n8n-automation-templates_v1.0/03-lead-follow-up.json", "Free download to day-2 email", "AXECD · workflow 03", f"{out}/AXECD-03-lead-follow-up.png"),
    ]
    for p, t, l, o in n8n: n8n_card(os.path.join(base, p), t, l, o)
    comfy = [
        ("comfyui-ecommerce-workflows_v1.0/01-sdxl-product-hero.json", "01 product hero, 1024 px", "joFw8 · workflow 01", f"{out}/joFw8-01-product-hero.png"),
        ("comfyui-ecommerce-workflows_v1.0/02-controlnet-background-swap.json", "02 keep product, rebuild scene", "joFw8 · workflow 02", f"{out}/joFw8-02-background-swap.png"),
        ("comfyui-ecommerce-workflows_v1.0/03-lora-style-variant.json", "03 your LoRA at 0.85", "joFw8 · workflow 03", f"{out}/joFw8-03-lora-variant.png"),
    ]
    for p, t, l, o in comfy: comfy_card(os.path.join(base, p), t, l, o)
    stills = sorted(glob.glob(os.path.join(base, "4k-shortvideo-asset-pack_v1.0/previews/*.jpg")))
    contact_sheet(base, stills, f"{out}/oMmHk-contact-sheet.png")
    lora_card(base, f"{out}/ay7KG-settings.png")
    print("done", len(os.listdir(out)))
