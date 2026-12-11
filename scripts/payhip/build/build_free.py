import os, re, zipfile

ROOT = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca"
SRC = os.path.join(ROOT, "output/payhip-kit/dist/prompt-lib_v1.0.zip")
STAGE = os.path.join(ROOT, "temp/free_pack")
os.makedirs(STAGE, exist_ok=True)

def rows(md):
    out = []
    for line in md.splitlines():
        if line.startswith("| ") and not line.startswith("| ID") and not set(line) <= set("|-: "):
            parts = [p.strip() for p in line.strip().strip("|").split("|")]
            if len(parts) >= 2 and re.match(r"^[PLA]\d{3}$", parts[0]):
                out.append((parts[0], parts[1], parts[2] if len(parts) > 2 else ""))
    return out

z = zipfile.ZipFile(SRC)
eco = rows(z.read("prompt-lib/prompts/ecommerce_photo.md").decode())
por = rows(z.read("prompt-lib/prompts/portrait_lighting.md").decode())
arc = rows(z.read("prompt-lib/prompts/architecture.md").decode())
neg = z.read("prompt-lib/prompts/negative_pack.md").decode()

pick = eco[:12] + por[:4] + arc[:4]

def table(items):
    s = "| ID | Prompt | Scene |\n|---|---|---|\n"
    for i, p, sc in items:
        s += f"| {i} | {p} | {sc} |\n"
    return s

files = {}
files["free-sampler/prompts-sampler.md"] = (
    "# 20 Free Commercial Prompts — Sampler\n\n"
    "Pulled from the full 160-prompt library: 12 e-commerce, 4 portrait lighting, 4 architecture.\n\n"
    "Copy the prompt, swap the bracketed subject or product name, keep the lens/aperture if you like the framing.\n\n"
    "## E-commerce (12 of 60)\n\n" + table(eco[:12]) +
    "\n## Portrait lighting (4 of 50)\n\n" + table(por[:4]) +
    "\n## Architecture (4 of 50)\n\n" + table(arc[:4]) +
    "\n## Negative pack (excerpt)\n\n" + "\n".join(neg.splitlines()[:12]) + "\n"
)
files["free-sampler/README.md"] = """# 20 Free Commercial Prompts

Thanks for grabbing the sampler. This is a slice of the paid Vertical Prompt Library (160 prompts: 60 e-commerce, 50 portrait lighting, 50 architecture).

## What is inside
- prompts-sampler.md — 20 ready-to-copy prompts with lens and aperture notes
- LICENSE.txt — free to use commercially, no resale

## Want the full set
Full library: https://payhip.com/b/UxyYv
Use code EARLY40 at checkout for 40% off while it lasts.

## Support
support@echow.cn — replies within 48 hours.
"""
files["free-sampler/LICENSE.txt"] = """Free sampler license
You may use these prompts in your own commercial work and client deliverables.
You may not resell, redistribute, bundle or upload them to public prompt/model sites.
"""
files["free-sampler/交付清单.txt"] = "prompts-sampler.md  20 条（12 电商 / 4 人像 / 4 建筑）\nREADME.md\nLICENSE.txt\n"

out = os.path.join(ROOT, "output/payhip-kit/dist/prompt-sampler-free_v1.0.zip")
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
    for name, content in files.items():
        zf.writestr(name, content)
print("WROTE", out, os.path.getsize(out), "bytes", "items", len(pick))
