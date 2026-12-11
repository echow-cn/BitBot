#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""由上架物料 md 生成「Payhip 上架操作台」单文件 HTML（含一键复制 + 勾选进度）。"""
import re, json, html, pathlib

BASE = pathlib.Path("/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-kit")
SRC = BASE / "Payhip上架物料_2026-12-01.md"
OUT = BASE / "上架操作台.html"

SLUGS = ["comfyui-pack", "sdxl-lora", "prompt-lib", "video-assets", "n8n-templates"]
FILES = {
    "comfyui-pack": "（待补）workflows/*.json 打包为 comfyui-pack_v1.0.zip",
    "sdxl-lora": "（待补）4 个 .safetensors + 指南打包 sdxl-lora_v1.0.zip",
    "prompt-lib": "dist/prompt-lib_v1.0.zip（已就绪，112 KB）",
    "video-assets": "（预售）首批交付前上传，或用外链交付",
    "n8n-templates": "（待补）workflows JSON + 安装 PDF 打包 n8n-templates_v1.0.zip",
}
STATUS = {
    "comfyui-pack": "待补货",
    "sdxl-lora": "待补货",
    "prompt-lib": "可立即上架",
    "video-assets": "预售",
    "n8n-templates": "预售",
}

def strip_md(s: str) -> str:
    s = s.replace("`", "")
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    return s.strip()

def parse(md: str):
    blocks = re.split(r"\n##\s+", md)[1:]
    items = []
    for b in blocks:
        if b.startswith("上架操作清单"):
            continue
        lines = b.splitlines()
        head = lines[0].strip()
        body = "\n".join(lines[1:])
        def grab(label, stop_labels):
            m = re.search(r"\*\*" + label + r"\*\*[^\n]*\n(.*?)(?=\n\*\*(?:" + "|".join(stop_labels) + r")\*\*)", body, re.S)
            return m.group(1).strip() if m else ""
        title = ""
        m = re.search(r"\*\*Product title\*\*\s*\n`(.+?)`", body)
        if m:
            title = m.group(1).strip()
        sub = ""
        m = re.search(r"\*\*(?:Subtitle[^*]*|Subtitle / short description)\*\*\s*\n(.+?)\n", body)
        if m:
            sub = strip_md(m.group(1))
        price = ""
        m = re.search(r"\*\*Price\*\*[：:]\s*(.+)", body)
        if m:
            price = strip_md(m.group(1))
        tags = ""
        m = re.search(r"\*\*Tags\*\*[：:]\s*(.+)", body)
        if m:
            tags = strip_md(m.group(1))
        desc = ""
        m = re.search(r"\*\*Description\*\*\s*\n(.*?)(?=\n\*\*(?:Requirements|Delivery|Note|Status|Works with|Use as a lead magnet)\*\*|\n---|\n##)", body, re.S)
        if m:
            desc = m.group(1).strip()
        if not desc:
            m = re.search(r"\*\*Description\*\*\s*\n(.*)$", body, re.S)
            desc = m.group(1).strip() if m else ""
        items.append({"head": head, "title": title, "subtitle": sub, "price": price,
                      "tags": tags, "desc": strip_md(desc)})
    return items

md = SRC.read_text(encoding="utf-8")
rows = parse(md)
assert len(rows) == 5, len(rows)
for r, slug in zip(rows, SLUGS):
    r["slug"] = slug
    r["status"] = STATUS[slug]
    r["file"] = FILES[slug]
    r["cover"] = f"covers/{slug}_cover.png"

CHECKS = ["粘贴标题", "粘贴副标题", "粘贴描述", "填价格", "填标签", "上传封面", "上传交付文件", "设为公开/预售"]

cards = []
tabs = []
for i, r in enumerate(rows):
    tabs.append(f'<button class="tab{" active" if i==0 else ""}" data-i="{i}">{html.escape(r["slug"])}<span class="dot {r["status"]}"></span></button>')
    fields = [("Product title", r["title"], "t"), ("Subtitle", r["subtitle"], "s"),
              ("Price", r["price"], "p"), ("Tags", r["tags"], "g"), ("Description", r["desc"], "d")]
    fhtml = []
    for label, val, key in fields:
        area = "textarea" if key == "d" else "input"
        if key == "d":
            f = f'<textarea readonly rows="12">{html.escape(val)}</textarea>'
        else:
            f = f'<input readonly value="{html.escape(val)}">'
        fhtml.append(f'<div class="field"><div class="flabel">{label}<button class="copy" data-copy="{i}-{key}">复制</button></div>{f}</div>')
    chk = "".join(f'<label class="chk"><input type="checkbox" data-k="{r["slug"]}-{j}">{c}</label>' for j, c in enumerate(CHECKS))
    cards.append(f'''
<section class="panel{' active' if i==0 else ''}" data-i="{i}">
  <div class="phead">
    <div><h2>{html.escape(r["head"])}</h2><div class="sub">{html.escape(r["subtitle"][:90])}</div></div>
    <span class="badge {r["status"]}">{r["status"]}</span>
  </div>
  <div class="grid">
    <div class="fields">{''.join(fhtml)}
      <div class="field"><div class="flabel">交付文件（上传到 Payhip Product file）</div><div class="hint">{html.escape(r["file"])}</div></div>
      <div class="field"><div class="flabel">封面图</div><div class="hint">{r["cover"]}（1200×630）</div></div>
    </div>
    <aside>
      <img src="{r["cover"]}" alt="cover">
      <div class="checks"><div class="ctitle">上架勾选（本机保存）</div>{chk}</div>
    </aside>
  </div>
</section>''')

data_json = json.dumps([{k: r[k] for k in ("title", "subtitle", "price", "tags", "desc")} for r in rows], ensure_ascii=False)

doc = f'''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Payhip 上架操作台</title>
<style>
*{{box-sizing:border-box}}
body{{margin:0;background:#0c0f14;color:#e6e9ef;font:14px/1.6 -apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}}
header{{padding:20px 28px;border-bottom:1px solid #1e2530;display:flex;align-items:center;gap:16px;flex-wrap:wrap}}
h1{{font-size:17px;margin:0;font-weight:600}}
.meta{{color:#8b95a6;font-size:12px}}
.progress{{margin-left:auto;display:flex;align-items:center;gap:10px;font-size:12px;color:#8b95a6}}
.bar{{width:160px;height:6px;background:#1e2530;border-radius:3px;overflow:hidden}}
.bar>i{{display:block;height:100%;width:0;background:linear-gradient(90deg,#2f81f7,#39c5bb);transition:width .3s}}
nav{{display:flex;gap:6px;padding:12px 28px;border-bottom:1px solid #1e2530;overflow-x:auto}}
.tab{{background:#131922;border:1px solid #1e2530;color:#9aa4b2;padding:7px 12px;border-radius:8px;cursor:pointer;font-size:13px;display:flex;align-items:center;gap:7px;white-space:nowrap}}
.tab.active{{background:#1b2431;color:#e6e9ef;border-color:#2f81f7}}
.dot{{width:6px;height:6px;border-radius:50%;display:inline-block}}
.dot.可立即上架{{background:#3fb950}}.dot.待补货{{background:#d29922}}.dot.预售{{background:#8b5cf6}}
main{{padding:22px 28px 60px;max-width:1180px;margin:0 auto}}
.panel{{display:none}}.panel.active{{display:block}}
.phead{{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:16px}}
h2{{font-size:16px;margin:0 0 4px}}
.sub{{color:#8b95a6;font-size:12px}}
.badge{{font-size:11px;padding:3px 9px;border-radius:99px;border:1px solid;white-space:nowrap}}
.badge.可立即上架{{color:#3fb950;border-color:#1f6f36}}.badge.待补货{{color:#d29922;border-color:#6b4c12}}.badge.预售{{color:#a78bfa;border-color:#4c3a86}}
.grid{{display:grid;grid-template-columns:1fr 300px;gap:22px}}
@media(max-width:860px){{.grid{{grid-template-columns:1fr}}}}
.field{{margin-bottom:14px}}
.flabel{{display:flex;align-items:center;gap:10px;font-size:12px;color:#8b95a6;margin-bottom:5px}}
.copy{{background:#1b2431;border:1px solid #2a3441;color:#7fb3ff;font-size:11px;padding:2px 9px;border-radius:6px;cursor:pointer}}
.copy:hover{{background:#22303f}}.copy.ok{{color:#3fb950;border-color:#1f6f36}}
input,textarea{{width:100%;background:#11161e;border:1px solid #1e2530;color:#dfe4ec;border-radius:8px;padding:9px 11px;font:13px/1.55 inherit;resize:vertical}}
.hint{{background:#11161e;border:1px dashed #263040;color:#9aa4b2;border-radius:8px;padding:8px 11px;font-size:12px;word-break:break-all}}
aside img{{width:100%;border-radius:10px;border:1px solid #1e2530;display:block;margin-bottom:14px}}
.checks{{background:#11161e;border:1px solid #1e2530;border-radius:10px;padding:12px}}
.ctitle{{font-size:12px;color:#8b95a6;margin-bottom:8px}}
.chk{{display:flex;align-items:center;gap:8px;font-size:12.5px;color:#c3cbd8;padding:3px 0;cursor:pointer}}
.chk input{{width:auto;accent-color:#2f81f7}}
footer{{border-top:1px solid #1e2530;padding:16px 28px;color:#6d7686;font-size:12px}}
footer code{{color:#8b95a6}}
</style></head><body>
<header>
  <h1>Payhip 上架操作台</h1>
  <span class="meta">5 个 SKU · 逐字段复制 · 勾选存本地</span>
  <div class="progress"><div class="bar"><i id="bar"></i></div><span id="ptxt">0 / 40</span></div>
</header>
<nav>{''.join(tabs)}</nav>
<main>{''.join(cards)}</main>
<footer>顺序建议：prompt-lib（9 USD 引流）→ ComfyUI 包 → SDXL LoRA → 两个预售。每上架 1 个，去 <code>https://app.echow.cn/</code> 确认商品出现在对应项目下。Webhook 已指向 <code>https://app.echow.cn/webhook/payhip</code>，首单自动记单。</footer>
<script>
const D={data_json};
const boxes=[...document.querySelectorAll('.chk input')];
const KEY='payhip-console-v1';
function load(){{const s=JSON.parse(localStorage.getItem(KEY)||'{{}}');boxes.forEach(b=>b.checked=!!s[b.dataset.k]);tick();}}
function save(){{const s={{}};boxes.forEach(b=>s[b.dataset.k]=b.checked);localStorage.setItem(KEY,JSON.stringify(s));tick();}}
function tick(){{const n=boxes.filter(b=>b.checked).length;document.getElementById('ptxt').textContent=n+' / '+boxes.length;document.getElementById('bar').style.width=(n/boxes.length*100)+'%';}}
boxes.forEach(b=>b.addEventListener('change',save));
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{{
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));
  t.classList.add('active');
  document.querySelector('.panel[data-i="'+t.dataset.i+'"]').classList.add('active');
}});
document.querySelectorAll('.copy').forEach(btn=>btn.onclick=async()=>{{
  const [i,k]=btn.dataset.copy.split('-');
  const map={{t:'title',s:'subtitle',p:'price',g:'tags',d:'desc'}};
  const txt=D[+i][map[k]];
  try{{await navigator.clipboard.writeText(txt);}}catch(e){{
    const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();
  }}
  const old=btn.textContent;btn.textContent='已复制';btn.classList.add('ok');
  setTimeout(()=>{{btn.textContent=old;btn.classList.remove('ok');}},1200);
}});
load();
</script></body></html>'''
OUT.write_text(doc, encoding="utf-8")
print("written", OUT, len(doc))
for r in rows:
    print(r["slug"], "|", r["title"][:60], "|", r["price"], "| desc", len(r["desc"]))
