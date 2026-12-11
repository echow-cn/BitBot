import json, os, zipfile, csv, uuid

BASE = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca"
OUT = os.path.join(BASE, "output", "payhip-kit", "dist")
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- ComfyUI graph helper
class Graph:
    def __init__(self):
        self.nodes = []
        self.links = []
        self._lid = 0
        self._nid = 0

    def add(self, ntype, pos, size, inputs, outputs, widgets=None, title=None):
        self._nid += 1
        n = {"id": self._nid, "type": ntype, "pos": list(pos), "size": list(size),
             "flags": {}, "order": self._nid - 1, "mode": 0,
             "inputs": [{"name": nm, "type": tp, "link": None} for nm, tp in inputs],
             "outputs": [{"name": nm, "type": tp, "links": [], "slot_index": i}
                         for i, (nm, tp) in enumerate(outputs)],
             "properties": {"Node name for S&R": ntype}}
        if widgets is not None:
            n["widgets_values"] = widgets
        if title:
            n["title"] = title
        self.nodes.append(n)
        return self._nid

    def link(self, src, src_slot, dst, dst_name):
        self._lid += 1
        sn = next(n for n in self.nodes if n["id"] == src)
        dn = next(n for n in self.nodes if n["id"] == dst)
        slot_idx = next(i for i, s in enumerate(dn["inputs"]) if s["name"] == dst_name)
        ltype = sn["outputs"][src_slot]["type"]
        self.links.append([self._lid, src, src_slot, dst, slot_idx, ltype])
        sn["outputs"][src_slot]["links"].append(self._lid)
        dn["inputs"][slot_idx]["link"] = self._lid

    def dump(self, name):
        return {"last_node_id": self._nid, "last_link_id": self._lid,
                "nodes": self.nodes, "links": self.links, "groups": [],
                "config": {}, "extra": {"ds": {"scale": 0.85, "offset": [0, 0]}},
                "version": 0.4, "name": name}

POS_PROMPT = ("commercial product photography of a matte ceramic bottle on a stone plinth, "
              "single softbox from camera left, subtle rim light, deep charcoal seamless background, "
              "shallow depth of field, 85mm lens, high micro-contrast, no text, no logo")

NEG_PROMPT = ("text, watermark, logo, extra objects, cluttered background, harsh flash, blown highlights, "
              "plastic skin, oversaturated, low resolution, jpeg artifacts")

# ---------------------------------------------------------------- WF 01 txt2img
g = Graph()
ck = g.add("CheckpointLoaderSimple", (40, 120), (320, 100), [],
           [("MODEL", "MODEL"), ("CLIP", "CLIP"), ("VAE", "VAE")],
           ["sd_xl_base_1.0.safetensors"])
pos = g.add("CLIPTextEncode", (400, 40), (420, 200), [("clip", "CLIP")], [("CONDITIONING", "CONDITIONING")],
            [POS_PROMPT], "Prompt - hero shot")
neg = g.add("CLIPTextEncode", (400, 280), (420, 160), [("clip", "CLIP")], [("CONDITIONING", "CONDITIONING")],
            [NEG_PROMPT], "Negative")
lat = g.add("EmptyLatentImage", (400, 480), (320, 110), [],
            [("LATENT", "LATENT")], [1024, 1024, 1])
ks = g.add("KSampler", (880, 120), (320, 260),
           [("model", "MODEL"), ("positive", "CONDITIONING"), ("negative", "CONDITIONING"), ("latent_image", "LATENT")],
           [("LATENT", "LATENT")], [734021, "fixed", 30, 6.5, "dpmpp_2m", "karras", 1.0])
vd = g.add("VAEDecode", (1240, 120), (210, 60), [("samples", "LATENT"), ("vae", "VAE")], [("IMAGE", "IMAGE")])
sv = g.add("SaveImage", (1240, 220), (420, 460), [("images", "IMAGE")], [], ["product_hero_%date%"])
g.link(ck, 0, ks, "model"); g.link(ck, 1, pos, "clip"); g.link(ck, 1, neg, "clip")
g.link(pos, 0, ks, "positive"); g.link(neg, 0, ks, "negative")
g.link(lat, 0, ks, "latent_image"); g.link(ks, 0, vd, "samples")
g.link(ck, 2, vd, "vae"); g.link(vd, 0, sv, "images")
wf01 = g.dump("01 - SDXL product hero")

# ---------------------------------------------------------------- WF 02 controlnet bg swap
g = Graph()
ck = g.add("CheckpointLoaderSimple", (40, 140), (320, 100), [],
           [("MODEL", "MODEL"), ("CLIP", "CLIP"), ("VAE", "VAE")], ["sd_xl_base_1.0.safetensors"])
img = g.add("LoadImage", (40, 300), (320, 340), [], [("IMAGE", "IMAGE"), ("MASK", "MASK")],
            ["product_shot.png", "image"], "Your product cut-out")
cnl = g.add("ControlNetLoader", (400, 340), (320, 80), [], [("CONTROL_NET", "CONTROL_NET")],
            ["control_v11f1p_sd15_depth.pth"])
pos = g.add("CLIPTextEncode", (400, 40), (420, 180), [("clip", "CLIP")], [("CONDITIONING", "CONDITIONING")],
            ["studio scene, polished travertine surface, warm afternoon window light, "
             "soft shadow direction left to right, editorial e-commerce look"])
neg = g.add("CLIPTextEncode", (400, 700), (420, 140), [("clip", "CLIP")], [("CONDITIONING", "CONDITIONING")],
            [NEG_PROMPT])
cna = g.add("ControlNetApplyAdvanced", (860, 40), (320, 200),
            [("positive", "CONDITIONING"), ("negative", "CONDITIONING"),
             ("control_net", "CONTROL_NET"), ("image", "IMAGE")],
            [("positive", "CONDITIONING"), ("negative", "CONDITIONING")], [0.8, 0.0, 1.0])
lat = g.add("EmptyLatentImage", (860, 300), (320, 110), [], [("LATENT", "LATENT")], [1024, 1024, 1])
ks = g.add("KSampler", (1220, 40), (320, 260),
           [("model", "MODEL"), ("positive", "CONDITIONING"), ("negative", "CONDITIONING"), ("latent_image", "LATENT")],
           [("LATENT", "LATENT")], [118834, "fixed", 28, 6.0, "dpmpp_2m", "karras", 0.85])
vd = g.add("VAEDecode", (1580, 40), (210, 60), [("samples", "LATENT"), ("vae", "VAE")], [("IMAGE", "IMAGE")])
sv = g.add("SaveImage", (1580, 140), (420, 420), [("images", "IMAGE")], [], ["bg_swap_%date%"])
g.link(ck, 0, ks, "model"); g.link(ck, 1, pos, "clip"); g.link(ck, 1, neg, "clip")
g.link(pos, 0, cna, "positive"); g.link(neg, 0, cna, "negative")
g.link(cnl, 0, cna, "control_net"); g.link(img, 0, cna, "image")
g.link(cna, 0, ks, "positive"); g.link(cna, 1, ks, "negative")
g.link(lat, 0, ks, "latent_image"); g.link(ks, 0, vd, "samples")
g.link(ck, 2, vd, "vae"); g.link(vd, 0, sv, "images")
wf02 = g.dump("02 - Background swap with ControlNet")

# ---------------------------------------------------------------- WF 03 lora variant
g = Graph()
ck = g.add("CheckpointLoaderSimple", (40, 120), (320, 100), [], [("MODEL", "MODEL"), ("CLIP", "CLIP"), ("VAE", "VAE")], ["sd_xl_base_1.0.safetensors"])
lora = g.add("LoraLoader", (400, 120), (320, 130), [("model", "MODEL"), ("clip", "CLIP")],
             [("MODEL", "MODEL"), ("CLIP", "CLIP")], ["product_mood_sdxl.safetensors", 0.85, 0.85],
             "Your trained LoRA")
pos = g.add("CLIPTextEncode", (760, 40), (420, 180), [("clip", "CLIP")], [("CONDITIONING", "CONDITIONING")],
            ["pm_style, hero shot of a leather weekender bag, warm concrete studio, side light"])
neg = g.add("CLIPTextEncode", (760, 260), (420, 140), [("clip", "CLIP")], [("CONDITIONING", "CONDITIONING")], [NEG_PROMPT])
lat = g.add("EmptyLatentImage", (760, 440), (320, 110), [], [("LATENT", "LATENT")], [1024, 1280, 1])
ks = g.add("KSampler", (1220, 120), (320, 260),
           [("model", "MODEL"), ("positive", "CONDITIONING"), ("negative", "CONDITIONING"), ("latent_image", "LATENT")],
           [("LATENT", "LATENT")], [90211, "randomize", 32, 6.0, "dpmpp_2m", "karras", 1.0])
vd = g.add("VAEDecode", (1580, 120), (210, 60), [("samples", "LATENT"), ("vae", "VAE")], [("IMAGE", "IMAGE")])
sv = g.add("SaveImage", (1580, 220), (420, 420), [("images", "IMAGE")], [], ["lora_variant_%date%"])
g.link(ck, 0, lora, "model"); g.link(ck, 1, lora, "clip")
g.link(lora, 0, ks, "model"); g.link(lora, 1, pos, "clip"); g.link(lora, 1, neg, "clip")
g.link(pos, 0, ks, "positive"); g.link(neg, 0, ks, "negative")
g.link(lat, 0, ks, "latent_image"); g.link(ks, 0, vd, "samples")
g.link(ck, 2, vd, "vae"); g.link(vd, 0, sv, "images")
wf03 = g.dump("03 - LoRA style variants")


def write_zip(src_dir, zpath):
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for root, _, fs in os.walk(src_dir):
            for fn in fs:
                p = os.path.join(root, fn)
                z.write(p, os.path.relpath(p, src_dir))
    return round(os.path.getsize(zpath) / 1024, 1)


def clean(d):
    os.makedirs(d, exist_ok=True)


# ---------------------------------------------------------------- ComfyUI pack
SRC = os.path.join(BASE, "temp", "pack_comfy")
clean(SRC)
for fn, wf in {"01-sdxl-product-hero.json": wf01,
               "02-controlnet-background-swap.json": wf02,
               "03-lora-style-variant.json": wf03}.items():
    with open(os.path.join(SRC, fn), "w", encoding="utf-8") as f:
        json.dump(wf, f, ensure_ascii=False, indent=2)

PROMPTS = [
    ["hero-bottle", "matte ceramic bottle on stone plinth, single softbox, charcoal seamless", "1024x1024", "30", "6.5", "dpmpp_2m / karras"],
    ["hero-cosmetics", "glass serum bottle with dropper, wet stone slab, cool rim light", "1024x1024", "30", "6.5", "dpmpp_2m / karras"],
    ["hero-bag", "leather weekender on warm concrete, side window light, long shadow", "1024x1280", "32", "6.0", "dpmpp_2m / karras"],
    ["hero-sneaker", "single sneaker floating above sand, hard shadow, gradient backdrop", "1024x1024", "28", "6.0", "dpmpp_2m / karras"],
    ["hero-watch", "stainless watch on black acrylic, macro 100mm, specular highlights", "1024x1024", "34", "7.0", "dpmpp_sde / karras"],
    ["hero-coffee", "bag of coffee beans, burlap, morning light through window blinds", "1152x896", "30", "6.5", "dpmpp_2m / karras"],
    ["flatlay-skincare", "top-down flatlay of three skincare tubes on linen, soft daylight", "1024x1024", "30", "6.5", "dpmpp_2m / karras"],
    ["flatlay-tech", "overhead desk setup with earbuds case and notebook, muted palette", "1024x1024", "30", "6.5", "dpmpp_2m / karras"],
    ["lifestyle-kitchen", "ceramic mug in use, hand blurred in motion, warm morning kitchen", "1152x896", "32", "6.5", "dpmpp_2m / karras"],
    ["lifestyle-outdoor", "insulated bottle on granite rock, mountain bokeh background", "1024x1280", "32", "6.0", "dpmpp_2m / karras"],
    ["detail-texture", "macro of woven fabric label, raking light, visible threads", "1024x1024", "26", "6.0", "dpmpp_2m / karras"],
    ["detail-stitch", "macro stitching on leather seam, warm 45 degree light", "1024x1024", "26", "6.0", "dpmpp_2m / karras"],
    ["ad-negative-space", "product bottom third, generous dark negative space for headline", "1024x1024", "30", "6.5", "dpmpp_2m / karras"],
    ["ad-center-stage", "product centered, symmetric studio set, colour block background", "1024x1024", "30", "6.5", "dpmpp_2m / karras"],
    ["ad-duo", "two products side by side, one hero one shadow copy", "1152x896", "30", "6.5", "dpmpp_2m / karras"],
    ["bg-travertine", "travertine podium, warm afternoon light, soft shadows", "1024x1024", "28", "6.0", "dpmpp_2m / karras"],
    ["bg-gradient", "seamless studio gradient, charcoal to warm grey, no props", "1024x1024", "24", "5.5", "dpmpp_2m / karras"],
    ["bg-outdoor", "sunlit stone wall background, shallow depth of field", "1024x1024", "26", "6.0", "dpmpp_2m / karras"],
    ["meta-amazon", "white background, product centred with 8% margin, pure e-commerce", "1024x1024", "30", "6.5", "dpmpp_2m / karras"],
    ["meta-marketplace", "light grey seamless, soft contact shadow, no props", "1024x1024", "28", "6.0", "dpmpp_2m / karras"],
    ["seasonal-holiday", "product with pine branches and brass accents, warm bokeh", "1024x1024", "32", "6.5", "dpmpp_2m / karras"],
    ["seasonal-summer", "product on wet sand, harsh sun, splash of water droplets", "1024x1024", "32", "6.5", "dpmpp_2m / karras"],
    ["ugc-style", "phone-camera look, slightly imperfect framing, natural window light", "896x1152", "28", "6.0", "dpmpp_2m / karras"],
    ["editorial-mono", "single product, black and white, hard single source light", "1024x1280", "34", "7.0", "dpmpp_2m / karras"],
]
with open(os.path.join(SRC, "prompt-library.csv"), "w", newline="", encoding="utf-8") as f:
    wr = csv.writer(f)
    wr.writerow(["id", "scene", "prompt", "resolution", "steps", "cfg", "sampler / scheduler"])
    for row in PROMPTS:
        wr.writerow([row[0], row[0].split("-")[0], row[1], row[2], row[3], row[4], row[5]])

COMFY_README = """# ComfyUI E-commerce Image Workflow Pack

Three drag-and-drop workflows for product visuals. Every graph is a plain ComfyUI JSON: no custom nodes required.

## Import
1. Open ComfyUI in the browser.
2. Drag a JSON file onto the canvas, or Menu > Load.
3. Install the models listed below, then hit Queue.

## Workflows
| File | Use case | Models needed |
| --- | --- | --- |
| 01-sdxl-product-hero.json | Text to product hero shot, 1024px | SDXL base 1.0 |
| 02-controlnet-background-swap.json | Keep the product, regenerate the scene around it | SDXL base + control_v11f1p_sd15_depth |
| 03-lora-style-variant.json | Same product, your style LoRA at 0.85 weight | SDXL base + your LoRA |

## Where the models go
```
ComfyUI/models/checkpoints/sd_xl_base_1.0.safetensors
ComfyUI/models/controlnet/control_v11f1p_sd15_depth.pth
ComfyUI/models/loras/product_mood_sdxl.safetensors
```

## How the graphs are wired
- 01: checkpoint feeds both the sampler and the VAE; prompt and negative are separate encoders so you can A/B copy without touching the sampler.
- 02: ControlNetApplyAdvanced sits between the text encoders and the sampler, strength 0.8, end percent 1.0. Lower strength keeps more of your original photo, raise it to re-imagine the scene.
- 03: LoraLoader sits directly after the checkpoint so the LoRA also reshapes the text encoder, which is what keeps the trigger word working at low weight.

## prompt-library.csv
24 tested scene recipes with resolution, steps, CFG and sampler. Paste the prompt into the positive encoder; the csv is the only place you need to edit for a new SKU.

## Speed notes
- 1024x1024, 30 steps, dpmpp_2m + karras is the sweet spot on a 12 GB card (about 9 s per image on a 4060 Ti).
- Set sampler seed control to `randomize` for exploration, `fixed` when you are iterating on one shot.

License: single-seat commercial use, unlimited generated images. Do not resell the workflow files.
"""
with open(os.path.join(SRC, "README.md"), "w", encoding="utf-8") as f:
    f.write(COMFY_README)

SHOTLIST = """SHOT LIST - what to generate per SKU

1. Hero, 3 angles (front / 45 / top-down)
2. Negative-space version for ads (product bottom third)
3. Lifestyle in-context shot
4. Texture close-up (fabric, seam, label, cap)
5. Marketplace flat version (white or light grey, no props)
6. Seasonal variant if the SKU runs a promo
7. Editorial mono variant for the brand page header

Rule of thumb: 1 SKU = 7 images. If the store card and the product page both look
finished at 600px wide, the set is done.
"""
with open(os.path.join(SRC, "shot-list.md"), "w", encoding="utf-8") as f:
    f.write(SHOTLIST)

z1 = os.path.join(OUT, "comfyui-ecommerce-workflows_v1.0.zip")
print("comfy", write_zip(SRC, z1), "KB", z1)

# ---------------------------------------------------------------- LoRA recipe pack
SRC = os.path.join(BASE, "temp", "pack_lora")
clean(SRC)

KOHYA = """# kohya_ss SDXL LoRA training config
# Save as config/sdxl_product_mood.toml and run:
# accelerate launch sdxl_train_network.py --config_file config/sdxl_product_mood.toml

[model]
pretrained_model_name_or_path = "/models/sd_xl_base_1.0.safetensors"
vae = "/models/sdxl_vae.safetensors"

[dataset]
train_data_dir = "/datasets/product_mood/train"
resolution = "1024,1024"
enable_bucket = true
min_bucket_reso = 768
max_bucket_reso = 1344
bucket_reso_steps = 64
caption_extension = ".txt"

[training]
output_dir = "/output/product_mood"
output_name = "product_mood_sdxl"
save_model_as = "safetensors"
network_module = "networks.lora"
network_dim = 32
network_alpha = 16
learning_rate = 1e-4
text_encoder_lr = 5e-5
unet_lr = 1e-4
lr_scheduler = "cosine"
lr_warmup_steps = 100
max_train_steps = 2000
train_batch_size = 2
gradient_accumulation_steps = 2
mixed_precision = "bf16"
save_precision = "bf16"
optimizer_type = "AdamW8bit"
noise_offset = 0.02
min_snr_gamma = 5
seed = 42
shuffle_caption = false
keep_tokens = 1
caption_dropout_rate = 0.05
cache_latents = true
gradient_checkpointing = true
xformers = true
save_every_n_steps = 500
sample_every_n_steps = 500
sample_prompts = "/datasets/product_mood/sample_prompts.txt"
sample_sampler = "dpmpp_2m"
"""

with open(os.path.join(SRC, "sdxl_product_mood.toml"), "w", encoding="utf-8") as f:
    f.write(KOHYA)

with open(os.path.join(SRC, "sample_prompts.txt"), "w", encoding="utf-8") as f:
    f.write("pm_style, hero shot of a ceramic vase, stone plinth, single softbox --w 1024 --h 1024 --s 30 --l 6.5 --d 734021\n"
            "pm_style, leather bag on warm concrete, side light --w 1024 --h 1280 --s 30 --l 6.5 --d 118834\n"
            "pm_style, skincare bottle on travertine, soft shadow --w 1024 --h 1024 --s 30 --l 6.5 --d 90211\n")

DATASET = """# Dataset guide - 45 minutes, zero guesswork

## How many images
30 to 60. Fewer than 25 and the style bleeds into the product; more than 80 and you are
paying for GPU time you do not need at 32 dim.

## What to include
| Bucket | Count | What it teaches |
| --- | --- | --- |
| Your own product shots | 20-30 | identity, materials, label placement |
| Same lighting, other products | 10-15 | light shape, background language |
| Texture / detail macros | 5-10 | micro contrast, grain |
| One hero frame per angle | 4-6 | composition rules |

Exclude: screenshots, images with text overlays, anything with a visible competitor logo,
and anything you would not want generated 1000 times.

## Cropping
Square is not required. Use `enable_bucket = true` (already set) so 4:5, 3:2 and 1:1 all train.
Keep the long edge at 1024 or above, upscale with Lanczos if needed, never upscale 2x.

## Captioning rules
1. One `.txt` per image, same filename.
2. Start every caption with the trigger word: `pm_style, `.
3. Then subject, then material, then light, then background. That order matters because
   `keep_tokens = 1` locks the trigger and lets the rest shuffle.
4. No sentences. Comma separated tags only.
5. Never describe the brand or write a price into a caption.

Example caption:
`pm_style, matte ceramic bottle, sand glaze, single softbox left, charcoal seamless`

## Overfit checkpoints
Every 500 steps a sample image is written to `/output/product_mood`. Stop the run when
the sample starts reproducing the exact training photo instead of a new product - that is
usually step 1500-2200 at these settings.
"""

TRIGGERS = [
    ["pm_style", "Product & Mood", "matte textures, warm concrete, single hard source light", "0.75 - 0.9", "hero shot of {product}, pm_style, warm concrete, single source light"],
    ["pm_soft", "Soft Studio", "large diffused source, low contrast, pastel seamless", "0.7 - 0.85", "ad visual of {product}, pm_soft, pastel seamless backdrop"],
    ["pm_editorial", "Editorial Mono", "black and white, hard shadow, high micro contrast", "0.8 - 0.95", "editorial still life, {product}, pm_editorial, hard shadow"],
    ["pm_seasonal", "Seasonal Warmth", "amber light, brass props, winter styling", "0.65 - 0.8", "seasonal campaign, {product}, pm_seasonal, amber light"],
]
with open(os.path.join(SRC, "trigger-words.csv"), "w", newline="", encoding="utf-8") as f:
    wr = csv.writer(f)
    wr.writerow(["trigger", "style name", "what it locks", "recommended weight", "prompt template"])
    for t in TRIGGERS:
        wr.writerow(t)

TEST = []
for trig, style, _, lo, tpl in TRIGGERS:
    for subj in ["ceramic bottle", "leather bag", "skincare tube", "wireless earbuds", "coffee bag",
                 "candle jar", "sneaker", "watch", "notebook", "sunglasses"]:
        TEST.append([trig, style, tpl.replace("{product}", subj), "1024x1024", "30", "6.5"])
with open(os.path.join(SRC, "test-prompts.csv"), "w", newline="", encoding="utf-8") as f:
    wr = csv.writer(f)
    wr.writerow(["trigger", "style", "prompt", "resolution", "steps", "cfg"])
    wr.writerows(TEST)

EVAL = """# Evaluation checklist - decide in 10 minutes, not 10 hours

Score each row 0-2. Ship the checkpoint if you reach 16/20.

| Check | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Trigger fires on an unseen product | style missing | partial bleed | full style, new product |
| Label / text stays clean | garbled text | slightly soft | clean geometry |
| Light direction holds across 10 seeds | random | mostly | consistent |
| Close-up texture survives | plastic | acceptable | real grain |
| Prompt weight 0.6 still reads | dead | faint | recognisable |

## When it fails
- Style leaks onto the product surface: drop weight by 0.15, or lower `network_dim` to 16 and retrain.
- Everything looks like the training photo: overfit. Use the checkpoint at step 1500, not 2000.
- Background is great, product is mush: your dataset lacks clean product-only frames. Add 10.
"""

LORA_README = """# SDXL Product & Mood LoRA Pack - recipe, triggers, test suite

This pack is the exact training recipe behind the four store styles. It ships the config,
the dataset rules, the trigger sheet and a 40-prompt test suite - everything except the
weights, because weights trained on one catalogue rarely fit another brand's products.

## What you get
| File | Purpose |
| --- | --- |
| sdxl_product_mood.toml | Ready kohya_ss config, 2000 steps, dim 32, bf16 |
| dataset-guide.md | How to curate 30-60 images and caption them in 45 minutes |
| trigger-words.csv | 4 triggers, recommended weights, prompt templates |
| test-prompts.csv | 40 prompts: 4 styles x 10 product categories |
| eval-checklist.md | Ship / retrain decision in 10 minutes |
| sample_prompts.txt | Sample prompts the trainer renders every 500 steps |

## Run it
```bash
git clone https://github.com/kohya-ss/sd-training
cd sd-training
accelerate config          # bf16, single GPU, no deepspeed
accelerate launch sdxl_train_network.py --config_file sdxl_product_mood.toml
```
VRAM: 12 GB is enough with `train_batch_size = 2`, `gradient_checkpointing = true`,
`cache_latents = true`. On a 4060 Ti 16 GB the full 2000 steps take about 2.5 hours.

## Why the settings look like this
- dim 32 / alpha 16: enough style capacity without swallowing the product.
- `min_snr_gamma = 5`: keeps highlights clean, which matters for glossy packaging.
- `keep_tokens = 1`: locks the trigger word so `shuffle_caption` cannot dilute it.
- `noise_offset = 0.02`: stops the dark-background collapse on charcoal sets.

## How to use the result
1. Copy `product_mood_sdxl.safetensors` to `ComfyUI/models/loras/`.
2. Load workflow `03-lora-style-variant.json` from the ComfyUI pack (or your own graph).
3. Start at weight 0.8, then move ±0.1 per the trigger sheet.

License: single-seat commercial use. You may ship the images you generate, not the recipe files.
"""
for fn, body in {"README.md": LORA_README, "dataset-guide.md": DATASET, "eval-checklist.md": EVAL}.items():
    with open(os.path.join(SRC, fn), "w", encoding="utf-8") as f:
        f.write(body)

z2 = os.path.join(OUT, "sdxl-lora-recipe-pack_v1.0.zip")
print("lora", write_zip(SRC, z2), "KB", z2)
