# -*- coding: utf-8 -*-
"""Patch delivery zips: add missing docs, drop retired coupon codes."""
import os, re, shutil, zipfile

W = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca"
SRC = f"{W}/temp/insp"
OUT = f"{W}/output/payhip-detail-v2/dist_update"
os.makedirs(OUT, exist_ok=True)

# ---- prompt-lib: add docs/, refresh README ----
pl = f"{SRC}/prompt-lib_v1.0"
docs = f"{pl}/prompt-lib/docs"
os.makedirs(docs, exist_ok=True)
open(f"{docs}/使用说明.md", "w", encoding="utf-8").write("""# 使用说明（中英双语）

## 1. 文件在哪
解压后你会看到：

- `prompts/ecommerce_photo.md` — 电商摄影 60 条
- `prompts/portrait_lighting.md` — 人像布光 50 条
- `prompts/architecture.md` — 建筑空间 50 条
- `prompts/negative_pack.md` — 通用负面词包
- `exports/提示词库.pdf` — 同一份内容的排版版

## 2. 怎么用
1. 打开对应分类的 md 文件。
2. 复制一条提示词，把方括号里的主体替换成你的产品/人物。
3. 在正面提示词下面追加 `negative_pack.md` 的整段负面词。
4. 只调光位修饰词；镜头与光圈保持不变，同一组产品才能保持统一观感。

## 3. 导入 Notion（可选）
新建一个页面，把 `prompts/*.md` 拖进 Notion，选 "Import → Text & Markdown"，
每个文件会变成一页带表格的数据库视图，可按场景筛选、加自己的标签。
没有额外的模板链接，也不需要授权。

## 4. 支持的模型
Midjourney、SDXL、Flux、ComfyUI、Leonardo、Firefly。全部是描述性英文，
不依赖某个工具的专用语法。SDXL 本地出图建议 8 GB 显存、1024 px。

## 5. 常见问题
- **出图偏塑料感**：先确认负面词包整段粘贴了，再降低 "soft light" 类修饰。
- **产品形状被改**：改用图生图或在提示词里明确 "keep original silhouette"。
- **风格不统一**：同一组产品固定同一个种子与同一段光位描述。

## 6. 授权
单用户商用授权：可用于自己的项目与客户交付；禁止转售、二次分发、
上传到公开提示词/模型站，或打包进同类产品。详见 `LICENSE.txt`。

## 7. 支持
support@echow.cn，48 小时内回复。同一邮箱终身获取后续小版本更新。
""")
open(f"{docs}/常见报错.md", "w", encoding="utf-8").write("""# 常见报错与处理

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 出图整体发灰、对比低 | 负面词把 "contrast" 也排除了 | 从负面词包删掉该行，或把 "dramatic lighting" 加回正面 |
| 人像手部畸形 | 分辨率过低 + 手部占比过大 | 提到 1024 px 以上，加 "hands out of frame" 或裁切构图 |
| 产品 logo 变形 | 文生图无法保真文字 | 用图生图/ControlNet，或后期贴回真实 logo |
| 换成 Flux 后风格漂移 | Flux 对镜头参数不敏感 | 保留光位与材质描述，删掉焦距与光圈参数 |
| ComfyUI 出图纯黑 | VAE 与模型不匹配 | 换回 checkpoint 自带 VAE，或单独加载对应 VAE |
| Midjourney 忽略负面词 | 不支持独立 negative 参数 | 改为 `--no 关键词1, 关键词2` 写法 |

处理不了就把截图和提示词发到 support@echow.cn。
""")

readme = open(f"{pl}/prompt-lib/README.md", encoding="utf-8").read()
readme = readme.replace("- docs/使用说明.md               中英双语，附 Notion 复制链接",
                        "- docs/使用说明.md               中英双语使用说明\n- docs/常见报错.md               六个高频问题的排查表")
open(f"{pl}/prompt-lib/README.md", "w", encoding="utf-8").write(readme)

# ---- sampler: drop retired coupon ----
sp = f"{SRC}/prompt-sampler-free_v1.0/free-sampler/README.md"
s = open(sp, encoding="utf-8").read()
s = re.sub(r"Use code EARLY40.*?while it lasts\.\n?", "", s, flags=re.S)
open(sp, "w", encoding="utf-8").write(s)

def rezip(src_dir, root, out_name):
    path = os.path.join(OUT, out_name)
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for dp, _, fs in os.walk(os.path.join(src_dir, root)):
            for fn in fs:
                full = os.path.join(dp, fn)
                z.write(full, os.path.relpath(full, src_dir))
    return path

print(rezip(pl, "prompt-lib", "prompt-lib_v1.1.zip"))
print(rezip(f"{SRC}/prompt-sampler-free_v1.0", "free-sampler", "prompt-sampler-free_v1.1.zip"))

# verify no retired codes remain anywhere in all packs
bad = []
for dp, _, fs in os.walk(SRC):
    for fn in fs:
        if fn.endswith((".md", ".txt")):
            t = open(os.path.join(dp, fn), encoding="utf-8", errors="ignore").read()
            if "EARLY40" in t or "EARLY25" in t:
                bad.append(os.path.join(dp, fn))
print("codes_left", bad)
