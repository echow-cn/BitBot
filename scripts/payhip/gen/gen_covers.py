from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
W,H=1600,1200
FB="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FM="/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
OUT="output/payhip-kit/assets"
os.makedirs(OUT,exist_ok=True)
def grad(c1,c2):
    img=Image.new("RGB",(W,H))
    d=ImageDraw.Draw(img)
    for y in range(H):
        t=y/(H-1)
        d.line([(0,y),(W,y)],fill=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3)))
    return img
def glow(img,pos,r,color,a=90):
    l=Image.new("RGBA",(W,H),(0,0,0,0))
    d=ImageDraw.Draw(l); d.ellipse([pos[0]-r,pos[1]-r,pos[0]+r,pos[1]+r],fill=color+(a,))
    l=l.filter(ImageFilter.GaussianBlur(180))
    return Image.alpha_composite(img.convert("RGBA"),l)
def wrap(d,s,font,maxw):
    words=s.split(); lines=[]; cur=""
    for w in words:
        t=(cur+" "+w).strip()
        if d.textlength(t,font=font)<=maxw: cur=t
        else: lines.append(cur); cur=w
    if cur: lines.append(cur)
    return lines
COVERS={
"cover_n8n":dict(label="N8N · AUTOMATION",big="3",title="n8n\nAutomation\nTemplates",chips=["3 workflows","importable JSON","no paid nodes"],c1=(9,20,22),c2=(20,52,52),acc=(0,217,155)),
"cover_comfy":dict(label="COMFYUI · SDXL",big="3",title="E-commerce\nImage\nWorkflows",chips=["3 graphs","24 recipes","drop-in JSON"],c1=(17,14,26),c2=(44,30,62),acc=(168,120,255)),
"cover_lora":dict(label="SDXL · LORA RECIPE",big="4",title="LoRA\nRecipe\nPack",chips=["4 triggers","40 test prompts","kohya config"],c1=(26,16,12),c2=(62,38,22),acc=(255,170,90)),
"cover_video":dict(label="4K · VIDEO LOOPS",big="4",title="4K Loop\nBackgrounds",chips=["3840x2160","16s seamless","H.264"],c1=(10,18,26),c2=(14,42,66),acc=(96,190,255)),
}
for name,s in COVERS.items():
    img=grad(s["c1"],s["c2"])
    img=glow(img,(1250,180),520,s["acc"],70)
    img=glow(img,(200,1050),440,(255,255,255),26)
    d=ImageDraw.Draw(img)
    # fine grid
    g=Image.new("RGBA",(W,H),(0,0,0,0)); dg=ImageDraw.Draw(g)
    for x in range(0,W,80): dg.line([(x,0),(x,H)],fill=(255,255,255,10))
    for y in range(0,H,80): dg.line([(0,y),(W,y)],fill=(255,255,255,10))
    img=Image.alpha_composite(img.convert("RGBA"),g); d=ImageDraw.Draw(img)
    # accent bar
    d.rectangle([96,96,96+96,96+8],fill=s["acc"])
    f_lab=ImageFont.truetype(FM,32); d.text((96,132),s["label"],font=f_lab,fill=(214,222,232))
    f_title=ImageFont.truetype(FB,132)
    y=300
    for line in s["title"].split("\n"):
        d.text((96,y),line,font=f_title,fill=(247,249,252)); y+=158
    # big number right
    f_num=ImageFont.truetype(FB,420)
    d.text((W-420,H-560),s["big"],font=f_num,fill=s["acc"]+(120,) if False else tuple(min(255,c+40) for c in s["acc"]))
    f_ch=ImageFont.truetype(FM,28)
    x=96; cy=H-190
    acc_chip=tuple(s["acc"])
    for c in s["chips"]:
        tw=d.textlength(c,font=f_ch)+56
        d.rounded_rectangle([x,cy,x+tw,cy+64],radius=32,outline=acc_chip,width=3,fill=(16,22,30))
        d.text((x+28,cy+18),c,font=f_ch,fill=(255,255,255)); x+=tw+18
    f_ft=ImageFont.truetype(FB,30); d.text((96,H-92),"WEE STORE",font=f_ft,fill=(255,255,255,))
    p=os.path.join(OUT,name+".png"); img.convert("RGB").save(p,quality=95); print(p, img.size)
