from PIL import Image, ImageDraw, ImageFont
import os
W,H=1200,900
def font(sz,bold=True):
    p="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(p,sz)
def grad(w,h,top,bot):
    im=Image.new("RGB",(w,h));d=ImageDraw.Draw(im)
    for y in range(h):
        t=y/h
        c=tuple(int(top[i]+(bot[i]-top[i])*t) for i in range(3))
        d.line([(0,y),(w,y)],fill=c)
    return im
cards=[
 ("PROMPT CARD 01","E-COMMERCE HERO","matte black skincare bottle, hard key light from top left, deep shadow falloff, glossy cap reflection, seamless charcoal backdrop, 85mm macro, commercial product photography"),
 ("PROMPT CARD 02","PORTRAIT LIGHTING","split lighting on female model, single softbox 45 degrees camera left, warm rim light camera right, shallow depth of field, neutral grey studio, editorial beauty retouch"),
 ("PROMPT CARD 03","ARCHITECTURAL SPACE","brutalist concrete atrium, dusk, cool ambient light, warm interior pools from recessed fixtures, wide angle, one point perspective, architectural digest style"),
]
os.makedirs("out_prev",exist_ok=True)
for i,(tag,title,body) in enumerate(cards,1):
    im=grad(W,H,(14,10,26),(40,22,70))
    d=ImageDraw.Draw(im)
    # frame
    d.rounded_rectangle([70,90,W-70,H-90],radius=28,fill=(20,14,38),outline=(126,88,255),width=2)
    d.text((110,140),tag,font=font(30),fill=(168,140,255))
    d.text((110,205),title,font=font(62),fill=(255,255,255))
    # body wrap
    words=body.split();lines=[];cur=""
    f=font(34,False)
    for w in words:
        test=(cur+" "+w).strip()
        if d.textlength(test,font=f)>W-260: lines.append(cur);cur=w
        else: cur=test
    lines.append(cur)
    y=310
    for ln in lines:
        d.text((110,y),ln,font=f,fill=(214,206,236));y+=52
    d.line([(110,y+40),(W-110,y+40)],fill=(70,52,120),width=2)
    for k,row in enumerate(["USE CASE  " + title,"MODEL  SDXL / FLUX / MJ","LICENSE  COMMERCIAL"]):
        d.text((110,y+80+k*46),row,font=font(28,False),fill=(150,138,180))
    d.text((W-260,H-150),f"0{i} / 03",font=font(30),fill=(120,104,160))
    im.save(f"out_prev/preview_{i}.png")
print("ok")
