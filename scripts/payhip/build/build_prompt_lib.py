import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from prompt_data import ECOMMERCE, PORTRAIT, ARCH

BASE = "/vol2/@appshare/marvis-app/data/workspace/oAN1i2RrDtAiWt9WH_aS-wfOOp8E/conv_1a22b75bbc7_4435ddfac5ca/output/payhip-kit/delivery/prompt-lib"
P = os.path.join(BASE, "prompts")
os.makedirs(P, exist_ok=True)

FIX = [("mountain背景", "mountain background")]


def clean(t):
    for a, b in FIX:
        t = t.replace(a, b)
    return t


SETS = [
    ("ecommerce_photo.md", "电商摄影提示词 · 60 条", ECOMMERCE,
     "适用：主图、平铺、细节、场景图。每条含光位、镜头、光圈，可直接替换产品描述。"),
    ("portrait_lighting.md", "人像布光提示词 · 50 条", PORTRAIT,
     "适用：商业人像、头像、情绪片。每条标明布光方式，便于复现。"),
    ("architecture.md", "建筑空间提示词 · 50 条", ARCH,
     "适用：室内、外立面、细节材质。含焦段与透视控制建议。"),
]

for fn, title, data, intro in SETS:
    lines = [f"# {title}\n", f"{intro}\n",
             "> 用法：复制 Prompt 全文，替换方括号内或产品名部分；参数（f/、mm）可直接改。\n",
             "| ID | Prompt | 场景 |", "|---|---|---|"]
    for pid, prompt, tag in data:
        lines.append(f"| {pid} | {clean(prompt)} | {tag} |")
    open(os.path.join(P, fn), "w").write("\n".join(lines) + "\n")

NEG = """# 通用负面词包

## 通用（所有模型）
blurry, lowres, jpeg artifacts, watermark, text overlay, signature, logo, extra fingers, deformed hands,
mutated limbs, bad anatomy, disfigured, oversaturated, harsh HDR, plastic skin, waxy texture, duplicate subject,
cluttered composition, tilted horizon, chromatic aberration, banding, moire

## 电商/产品
warped product, wrong proportions, floating shadow without contact, mismatched reflection,
label typos, inconsistent lighting direction, double highlight, dust on product, scratched surface,
cluttered background, visible studio equipment, hands holding product incorrectly

## 人像
asymmetric eyes, dead eyes, unnaturally smooth skin, over-retouched, blown highlights on forehead,
orange skin cast, smeared hair edges, extra earrings, painted-on eyebrows, plastic lips

## 建筑/室内
converging verticals, distorted walls, fisheye stretch, impossible geometry, floating furniture,
mismatched scale, blown windows with no detail, muddy shadows, colour cast on white walls,
duplicate light fixtures, warped straight lines
"""
open(os.path.join(P, "negative_pack.md"), "w").write(NEG)


def make_pdf():
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.units import mm
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib import colors

    fp = "/usr/local/apps/@appcenter/trim.seek/static/assets/NotoSansSC-Regular-Pj8q44XL.ttf"
    pdfmetrics.registerFont(TTFont("NotoSC", fp))
    h1 = ParagraphStyle("h1", fontName="NotoSC", fontSize=20, leading=26, spaceAfter=10)
    h2 = ParagraphStyle("h2", fontName="NotoSC", fontSize=13, leading=18, spaceBefore=12, spaceAfter=6,
                        textColor=colors.HexColor("#4338ca"))
    body = ParagraphStyle("body", fontName="NotoSC", fontSize=8.4, leading=12)
    small = ParagraphStyle("small", fontName="NotoSC", fontSize=7.6, leading=10,
                           textColor=colors.HexColor("#555555"))

    out = os.path.join(BASE, "exports", "提示词库.pdf")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    doc = SimpleDocTemplate(out, pagesize=A4, leftMargin=16 * mm, rightMargin=14 * mm,
                            topMargin=16 * mm, bottomMargin=14 * mm,
                            title="Vertical Prompt Library — 160 Prompts")
    story = [Paragraph("Vertical Prompt Library", h1),
             Paragraph("160 tested prompts · E-commerce / Portrait / Architecture", small),
             Paragraph("版本 v1.0 · 2026-12-01 · 单用户商用授权，禁止转售", small), Spacer(1, 8)]
    for fn, title, data, intro in SETS:
        story.append(Paragraph(title, h2))
        story.append(Paragraph(intro, small))
        rows = [[Paragraph("<b>ID</b>", body), Paragraph("<b>Prompt</b>", body),
                 Paragraph("<b>场景</b>", body)]]
        for pid, prompt, tag in data:
            rows.append([Paragraph(pid, body), Paragraph(clean(prompt), body), Paragraph(tag, body)])
        t = Table(rows, colWidths=[16 * mm, 122 * mm, 30 * mm], repeatRows=1)
        t.setStyle(TableStyle([
            ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#d4d4d8")),
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eef2ff")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 3), ("RIGHTPADDING", (0, 0), (-1, -1), 3),
            ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))
        story.append(t)
    doc.build(story)
    return out


pdf = make_pdf()
print("pdf:", pdf, os.path.getsize(pdf))
print("files:", sorted(os.listdir(P)))
