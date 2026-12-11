import os, zipfile, shutil

BASE = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca"
CLIPS = os.path.join(BASE, "temp", "pack_video", "clips")
SRC = os.path.join(BASE, "temp", "pack_video", "pkg")
OUT = os.path.join(BASE, "output", "payhip-kit", "dist")
os.makedirs(os.path.join(SRC, "loops"), exist_ok=True)
os.makedirs(os.path.join(SRC, "previews"), exist_ok=True)

KEEP = ["01-mesh-teal", "02-mesh-amber", "03-mesh-graphite", "04-light-sweep"]
for k in KEEP:
    shutil.copy2(os.path.join(CLIPS, k + ".mp4"), os.path.join(SRC, "loops", k + "_4k_loop.mp4"))
    shutil.copy2(os.path.join(CLIPS, k + ".jpg"), os.path.join(SRC, "previews", k + "_still.jpg"))

README = """# 4K Short-Video Asset Pack - B-roll loops for product video

Four native 4K loops, no stock footage, no attribution required. Drop them under your
product clip, add a headline, export. That is the whole workflow.

## Files
| File | Look | Best for | Duration |
| --- | --- | --- | --- |
| 01-mesh-teal_4k_loop.mp4 | Deep teal gradient mesh, slow drift | skincare, supplements, tea, jewellery | 16 s seamless |
| 02-mesh-amber_4k_loop.mp4 | Warm amber mesh, copper tone | coffee, leather, chocolate, candles | 16 s seamless |
| 03-mesh-graphite_4k_loop.mp4 | Graphite mesh, neutral | tech, apparel, watches, anything | 16 s seamless |
| 04-light-sweep_4k_loop.mp4 | Anamorphic light sweep across black | reveal, unboxing, logo sting | 16 s seamless |

Specs: 3840x2160, 30 fps, H.264 High, yuv420p, faststart. Every clip is a palindrome loop,
so the first and last frame are identical - no visible cut when it repeats.

## How to use it in 3 minutes
Premiere Pro / Resolve / CapCut:
1. Put the loop on V1, scale to frame, set the product clip on V2.
2. Set the loop's blend mode to Normal and drop opacity to 100 % - it is already dark enough for white type.
3. For 04-light-sweep, set blend mode to Screen or Add at 60-80 % over your product clip.
4. Add your headline: white, 6-8 % of frame height, 12 % margin from the edge.

## Reformat for social without re-shooting
- 9:16 (Reels / Shorts / TikTok): scale to 300 %, position the bright area behind the subject.
- 1:1: scale to 200 %, centre.
- 16:9 already native.

## Colour
Delivered in Rec.709. If you grade in log, convert the loop with your input LUT before grading
the product, otherwise the background drifts warmer than the product.

License: royalty-free commercial use in your own ads, organic posts and client work.
Not allowed: reselling the clips, uploading them to stock libraries, or claiming authorship.
"""

with open(os.path.join(SRC, "README.md"), "w", encoding="utf-8") as f:
    f.write(README)

with open(os.path.join(SRC, "LICENSE.txt"), "w", encoding="utf-8") as f:
    f.write("ROYALTY-FREE COMMERCIAL LICENSE - 4K Short-Video Asset Pack\n"
            "Copyright (c) 2026 Wee Store\n\n"
            "You may use these clips in unlimited commercial and client projects.\n"
            "You may not resell, redistribute or re-upload the raw clip files.\n"
            "No attribution required. No warranty of fitness for a particular purpose.\n")

z = os.path.join(OUT, "4k-shortvideo-asset-pack_v1.0.zip")
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as zf:
    for root, _, fs in os.walk(SRC):
        for fn in fs:
            p = os.path.join(root, fn)
            zf.write(p, os.path.relpath(p, SRC))
print("video", round(os.path.getsize(z) / 1024 / 1024, 1), "MB", z)

# rebuild prompt-lib zip reference check
for f in sorted(os.listdir(OUT)):
    print(f, round(os.path.getsize(os.path.join(OUT, f)) / 1024, 1), "KB")
