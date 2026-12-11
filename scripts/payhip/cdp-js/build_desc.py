# -*- coding: utf-8 -*-
import json, os, re

OUT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-detail-v2"

def page(hook, lead, results, get_title, get_items, works, diff, extra, faq, cta):
    h = []
    h.append(f"<p><strong>{hook}</strong></p>")
    h.append(f"<p>{lead}</p>")
    h.append("<p><strong>What it does for you</strong></p><ul>")
    h += [f"<li>{x}</li>" for x in results]
    h.append("</ul>")
    h.append(f"<p><strong>{get_title}</strong></p><ul>")
    h += [f"<li><strong>{a}</strong> — {b}</li>" for a, b in get_items]
    h.append("</ul>")
    h.append(f"<p><strong>Works with</strong><br>{works}</p>")
    h.append(f"<p><strong>Why this instead of free tutorials</strong><br>{diff}</p>")
    for e in extra:
        h.append(e)
    h.append("<p><strong>Delivery and terms</strong></p><ul>"
             "<li>Instant download after checkout — the link is on the receipt, no waiting for a manual send.</li>"
             "<li>Single-seat commercial licence: use the output in your own ads, product pages and client work. Reselling or redistributing the files is not allowed.</li>"
             "<li>If it does not run on your machine, email support@echow.cn and I will fix it or refund it.</li></ul>")
    h.append("<p><strong>Questions buyers ask</strong></p><ul>")
    h += [f"<li><strong>{q}</strong><br>{a}</li>" for q, a in faq]
    h.append("</ul>")
    h.append(f"<p>{cta}</p>")
    return "".join(h)

DESC = {}

DESC["UxyYv"] = page(
 hook="160 prompts, filed by the job they do — not a text dump you have to decode.",
 lead="You need a skincare hero shot before the campaign goes live, not a folder of cinematic one-liners to test one by one. This library is organised the way work actually arrives: hero, flat lay, macro, portrait, interior, dusk. Pick the use case, swap the bracketed product, render.",
 results=[
  "Choose a prompt by the shot you need, replace the bracketed subject, hit render — no prompt engineering required.",
  "Every line carries the lens, aperture and lighting setup, so the look repeats across a whole product range instead of drifting shot to shot.",
  "The negative pack is included, which is the part free lists leave out: it kills plastic skin, warped hands and fake bokeh.",
  "Copy-paste blocks are formatted for Midjourney, SDXL, Flux and ComfyUI, so the same prompt survives a switch of tool.",
 ],
 get_title="What you get",
 get_items=[
  ("60 e-commerce prompts", "hero, floating product, flat lay, lifestyle, macro detail (prompts/ecommerce_photo.md)"),
  ("50 portrait lighting prompts", "Rembrandt, split, butterfly, high-key, hard sun, with modifier notes"),
  ("50 architectural prompts", "interior, exterior, dusk, brutalist, minimal space"),
  ("Universal negative pack", "one block to paste under any positive prompt (negative_pack.md)"),
  ("Searchable PDF index", "the same 160 prompts as a typeset PDF (exports/提示词库.pdf)"),
  ("Bilingual usage notes", "Chinese and English, plus a licence card"),
 ],
 works="Midjourney, SDXL, Flux, ComfyUI, Leonardo, Firefly — it is plain descriptive text. No plugin, no node graph, no account. Local SDXL needs about 8 GB VRAM at 1024 px.",
 diff="Free prompt lists are written to look clever in a screenshot. These are written to build a frame: subject, light position, lens, aperture, and what to keep out of the image. That is why the same line gives you a usable frame on the first or second try instead of the tenth.",
 extra=[
  "<p><strong>How a session looks</strong></p><ol><li>Open the section that matches the job — e-commerce, portrait or architecture.</li><li>Copy the prompt, swap the bracketed product or subject.</li><li>Paste the negative pack under it, then tune only the light modifier if the mood is off.</li><li>Save the three that work as your brand block and reuse them for the next SKU.</li></ol>",
  "<p><strong>Not sure yet?</strong> The 20-prompt sampler is free and needs no email: <a href=\"https://payhip.com/b/JzTcD\">take the sampler first</a>, check the structure, then decide.</p>",
 ],
 faq=[
  ("Can I sell the images I make with these?", "Yes. The licence covers commercial output — ads, product pages, client deliverables. You just cannot resell or redistribute the prompt files themselves."),
  ("Are the prompts tied to one model?", "No. They are plain English descriptions. They were tuned on SDXL and Midjourney and read the same way in Flux and ComfyUI."),
  ("Do I need to know prompt syntax?", "No. Brackets mark exactly what to replace. Everything else is the shot description."),
 ],
 cta="160 prompts for the price of one stock image licence — and this one you can reuse on every SKU."
)

DESC["joFw8"] = page(
 hook="Three ComfyUI graphs that replace a reshoot, not a folder of screenshots.",
 lead="A product hero that is one click from your catalogue usually means booking a studio, a photographer and a day of retouching. These three graphs do the repeatable part: text to hero, keep-the-product scene swap, and a LoRA pass so the whole campaign keeps one look. Drop the JSON on the canvas, install the listed models, press Queue.",
 results=[
  "Workflow 01 renders a 1024 px product hero from text in about 9 seconds on a 4060 Ti — iterate on lighting before you pay for a shoot.",
  "Workflow 02 keeps your real product photo and regenerates the scene around it at depth-ControlNet strength 0.8, so the label stays true to the SKU.",
  "Workflow 03 loads your style LoRA at 0.85 straight after the checkpoint, which keeps the trigger word working at low weight.",
  "A 24-recipe CSV holds resolution, steps, CFG and sampler per scene — for a new SKU you edit the prompt cell, not the graph.",
 ],
 get_title="What you get",
 get_items=[
  ("01-sdxl-product-hero.json", "text to product hero, 1024 px, 30 steps, dpmpp_2m + karras"),
  ("02-controlnet-background-swap.json", "keep the product, rebuild the scene (depth ControlNet, strength 0.8)"),
  ("03-lora-style-variant.json", "your own LoRA at 0.85 for one campaign look"),
  ("prompt-library.csv", "24 tested scene recipes with resolution, steps, CFG, sampler"),
  ("shot-list.md", "the 7 images every SKU needs, in shooting order"),
  ("README", "model paths, wiring notes, speed settings per VRAM tier"),
 ],
 works="ComfyUI with SDXL base 1.0. Workflow 02 also needs control_v11f1p_sd15_depth; workflow 03 needs your own LoRA. Core nodes only — nothing to install from a custom-node repo. 12 GB VRAM recommended; 8 GB works at 768 px.",
 diff="Most ComfyUI packs are screenshots of a graph you then have to rebuild by hand. These are the JSON files: they open as the graph, wired, with the sampler and encoders already split so you can A/B a prompt without touching the sampler settings.",
 extra=[
  "<p><strong>The wiring, briefly</strong></p><ul><li>01 — the checkpoint feeds both sampler and VAE; prompt and negative are separate encoders.</li><li>02 — ControlNetApplyAdvanced sits between the encoders and the sampler; lower the strength to keep more of your original photo, raise it to re-imagine the set.</li><li>03 — LoraLoader sits directly after the checkpoint so it also reshapes the text encoder, which is what keeps the trigger word alive.</li></ul>",
  "<p><strong>Not sure yet?</strong> The 20-prompt sampler is free and needs no email: <a href=\"https://payhip.com/b/JzTcD\">check the format first</a>.</p>",
 ],
 faq=[
  ("Do I need custom nodes?", "No. All three graphs use core ComfyUI nodes and load with a plain drag-and-drop."),
  ("Can I use the images commercially?", "Yes — unlimited generated images for your own ads, product pages and client work. The workflow files themselves cannot be resold."),
  ("What if my hardware is smaller?", "The README lists the settings that keep a 12 GB card stable and the ones to change at 8 GB — resolution first, then batch size."),
 ],
 cta="One shoot costs more than this pack. The graphs keep working for every SKU you add."
)

DESC["ay7KG"] = page(
 hook="The training recipe behind a product LoRA — config, data rules and a test suite, with the reasoning written down.",
 lead="You can rent GPU hours in a minute; knowing which settings stop a LoRA from swallowing the product is the part that costs weeks. This pack is the recipe: a ready kohya_ss config, a dataset guide, four trigger words and a 40-prompt test suite to decide whether the result is shippable.",
 results=[
  "Train a usable product or mood LoRA from 30–60 images in about 2.5 hours on a 4060 Ti 16 GB, without guessing the hyperparameters.",
  "Every setting has a reason next to it — dim 32/alpha 16, min_snr_gamma 5, keep_tokens 1, noise_offset 0.02 — so you can change one when your products need it.",
  "A 10-minute eval checklist tells you ship or retrain before you waste another run on a bad dataset.",
  "40 test prompts across 4 styles and 10 product categories give you a comparable contact sheet after every training run.",
 ],
 get_title="What you get",
 get_items=[
  ("sdxl_product_mood.toml", "ready kohya_ss config: 2000 steps, dim 32, alpha 16, bf16"),
  ("dataset-guide.md", "how to curate 30–60 images and caption them in about 45 minutes"),
  ("trigger-words.csv", "4 triggers with recommended weights and prompt templates"),
  ("test-prompts.csv", "40 prompts, 4 styles × 10 product categories"),
  ("eval-checklist.md", "ship or retrain in 10 minutes"),
  ("sample_prompts.txt", "the prompts the trainer renders every 500 steps so you can watch progress"),
 ],
 works="kohya_ss sd-scripts with SDXL. 12 GB VRAM is enough with train_batch_size 2, gradient_checkpointing and cache_latents on. Runs on Linux or Windows; the README gives the exact accelerate launch line.",
 diff="Free Colab notebooks train something. This is the difference between a LoRA that renders your product and one that renders a cousin of your product: dataset rules, a trigger that survives shuffle_caption, and an eval step that is not your own eyes at 2 a.m.",
 extra=[
  "<p><strong>Why the weights are not included</strong><br>A LoRA trained on someone else's catalogue rarely fits another brand's products — the shapes, materials and colour grading are baked in. What transfers is the recipe, and that is what you get. Train it once on your own 40 images and it is yours for every campaign.</p>",
  "<p><strong>Not sure yet?</strong> The 20-prompt sampler is free and needs no email: <a href=\"https://payhip.com/b/JzTcD\">check the format first</a>.</p>",
 ],
 faq=[
  ("Do I get a .safetensors file?", "No, on purpose. You get the recipe and run it on your own images — that is the only way the result matches your product."),
  ("I have never trained a LoRA. Is this enough?", "The dataset guide and the config are written for a first run; you follow the four commands in the README. If a step fails on your machine, email me."),
  ("Can I sell what I generate?", "Yes, single-seat commercial use. The recipe files themselves stay with you."),
 ],
 cta="Two outsourced training runs cost more than this recipe, and you keep this one permanently."
)

DESC["oMmHk"] = page(
 hook="Four 4K loops that make a product clip look shot, not templated.",
 lead="A product video with a flat black background reads as a draft. These four loops drop under your footage and give it depth, colour and a move — no stock licence, no attribution, no watermarks. Put the loop on V1, your product on V2, add a headline, export.",
 results=[
  "Skip the stock-licence maths: four native 4K loops, royalty-free in your own ads and client work.",
  "Every clip is a 16-second palindrome loop, so the first and last frame are identical — no visible jump when it repeats under a 60-second cut.",
  "Four separate moods cover most categories: teal for skincare and tea, amber for coffee and leather, graphite for tech and apparel, light-sweep for reveals.",
  "The four stills are included, so your thumbnail and listing image match the video without an extra export.",
 ],
 get_title="What you get",
 get_items=[
  ("01-mesh-teal", "deep teal gradient mesh, slow drift — skincare, supplements, tea, jewellery"),
  ("02-mesh-amber", "warm amber mesh, copper tone — coffee, leather, chocolate, candles"),
  ("03-mesh-graphite", "neutral graphite mesh — tech, apparel, watches, anything"),
  ("04-light-sweep", "anamorphic sweep across black — reveals, unboxing, logo stings"),
  ("4 still previews", "matching JPGs for thumbnails and product listings"),
  ("README", "Premiere, Resolve and CapCut steps, plus 9:16 and 1:1 reframing numbers"),
 ],
 works="Any editor that reads H.264: Premiere Pro, DaVinci Resolve, Final Cut, CapCut, After Effects. 3840×2160, 30 fps, H.264 High, yuv420p, faststart, Rec.709.",
 diff="Stock sites charge per clip and still hand you a loop with a visible seam. These are seamless by construction and the licence is perpetual — the same file works on every product you launch next year.",
 extra=[
  "<p><strong>Use it in three minutes</strong></p><ol><li>Loop on V1, scale to frame.</li><li>Product clip on V2. For 04, set blend mode to Screen at 60–80 % over the product.</li><li>Headline: white, 6–8 % of frame height, 12 % margin from the edge.</li></ol><p>For 9:16 scale to 300 %, for 1:1 scale to 200 % — the README has both numbers.</p>",
 ],
 faq=[
  ("Can I use these in paid ads and client work?", "Yes, royalty-free and perpetual, including client deliverables. You cannot resell the raw clips or upload them to a stock library."),
  ("Will the loop show a seam in a long edit?", "No. Each clip is a palindrome: the last frame is the first frame, so repeats are invisible."),
  ("Do I need 4K?", "No. Scale down to 1080p and you get a sharper result than upscaling a 1080p asset; the 4K master is there for punch-ins."),
 ],
 cta="Four loops, one price, used on every product video you make from now on."
)

DESC["AXECD"] = page(
 hook="Three n8n workflows that already ran a real store — exported as clean JSON, credentials stripped.",
 lead="Most n8n templates are a screenshot and a paragraph. These are the actual workflows behind this shop: orders landing in a sheet with a Telegram ping, content going out from an RSS feed, and free-download leads followed up without a spreadsheet. Import, map your credentials, run once, activate.",
 results=[
  "Stop copying orders by hand: a Payhip webhook writes each sale to Google Sheets and pings Telegram within seconds.",
  "Publish without opening five tabs: one RSS item becomes a hook, three bullets and a CTA, posted to X and LinkedIn on a weekday cron.",
  "Recover the leads you already paid for: free downloads go to a sheet, wait a day, then get a follow-up email.",
  "Both webhook paths answer Payhip with HTTP 200 and dedupe, so the endpoint does not get disabled for retries.",
 ],
 get_title="What you get",
 get_items=[
  ("01-content-publishing.json", "RSS in, LLM rewrite, out to X and LinkedIn — cron, weekdays 08:00"),
  ("02-order-to-sheet.json", "Payhip webhook → normalise → Google Sheets row → Telegram alert → 200 response"),
  ("03-lead-follow-up.json", "free-checkout webhook → store lead → wait 1 day → follow-up email"),
  ("README", "credential mapping node by node, env var list, import steps"),
  ("Built-in hygiene", "dedupe and retry guards on both webhook paths"),
 ],
 works="n8n 1.60+ self-hosted (Docker) or n8n Cloud. Core nodes only — no paid community nodes. Needs an LLM key, Google Sheets OAuth2, a Telegram bot token and SMTP; the README lists each one.",
 diff="A freelancer quotes $150+ per workflow and hands you something undocumented. These come from a store that takes real orders, with the awkward parts already solved: the verification ping, the empty-body edge case, the retry that disables a webhook.",
 extra=[
  "<p><strong>Import in two minutes</strong></p><ol><li>n8n → Workflows → Import from File.</li><li>Open every node marked REPLACE_ and fill your own values.</li><li>Create the credentials listed in the README.</li><li>Execute once manually, confirm the output, then toggle Active.</li></ol>",
 ],
 faq=[
  ("Do I need to know JavaScript?", "No. The Code nodes are written and commented; you only change the REPLACE_ values."),
  ("Will it work with my shop, not just Payhip?", "Workflow 02 listens for a webhook payload. Payhip is pre-wired; any platform that posts JSON works after you remap three fields."),
  ("What if a node fails on my version?", "Email me with the node name and the error — I debug one workflow of yours free within 30 days of purchase."),
 ],
 cta="Two hours of n8n debugging is what this pack saves you on the first workflow."
)

DESC["JzTcD"] = page(
 hook="Twenty commercial prompts, no email required.",
 lead="This is a real slice of the 160-prompt Vertical Prompt Library — 12 e-commerce scenes, 4 portrait lighting set-ups, 4 architectural spaces — with the same lens, aperture and lighting notes as the paid version. Take it, render something this afternoon, and judge the format before you spend anything.",
 results=[
  "Copy a prompt, swap the bracketed product, render — all 20 work as written.",
  "Each line names the lens and aperture, so you can match the framing across a product range.",
  "Twelve categories covered: earbuds, perfume, watch, sneaker, skincare, mug, knitwear, leather, supplements, jewellery, travel flat lay, skincare flat lay.",
 ],
 get_title="What you get",
 get_items=[
  ("prompts-sampler.md", "20 prompts with lens, aperture and scene notes"),
  ("LICENSE.txt", "free for commercial work, no resale"),
 ],
 works="Midjourney, SDXL, Flux, ComfyUI — plain text, no account needed.",
 diff="No opt-in, no drip sequence, no 'check your inbox'. The file downloads immediately because the fastest way to prove a prompt pack is good is to let you use it.",
 extra=[
  "<p><strong>Want all 160?</strong> The full library adds 40 more e-commerce scenes, 46 more lighting set-ups and 46 more spaces, plus the universal negative pack and the PDF index: <a href=\"https://payhip.com/b/UxyYv\">Vertical Prompt Library</a>.</p>",
 ],
 faq=[
  ("Can I use these commercially?", "Yes — client work and paid projects included. Just do not resell or republish the files."),
  ("Why is it free?", "Because a prompt pack is hard to judge from a description. Use these 20, then decide about the other 140."),
 ],
 cta="Download it, render one frame, and see whether the format fits how you work."
)

# ---------- write ----------
os.makedirs(OUT, exist_ok=True)
for code, html in DESC.items():
    open(f"{OUT}/{code}.html", "w", encoding="utf-8").write(html)
json.dump(DESC, open(f"{OUT}/descriptions_v2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# combined preview page
cards = []
for code, html in DESC.items():
    cards.append(f"<section><h2>{code}</h2><div class='desc'>{html}</div></section>")
open(f"{OUT}/全部详情_预览.html", "w", encoding="utf-8").write(
"""<!doctype html><meta charset="utf-8"><title>Payhip 商品详情 v2</title>
<style>body{background:#0a0e13;color:#e8eef4;font:16px/1.7 -apple-system,Segoe UI,sans-serif;max-width:820px;margin:40px auto;padding:0 24px}
h2{color:#3ddc97;border-bottom:1px solid #24313d;padding-bottom:8px;margin-top:56px}
strong{color:#fff}a{color:#19c3b1}li{margin:6px 0}.desc{background:#121a22;padding:24px;border-radius:12px;border:1px solid #24313d}</style>
""" + "".join(cards))
print("ok", len(DESC), sum(len(v) for v in DESC.values()))
