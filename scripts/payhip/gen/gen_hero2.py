from PIL import Image, ImageDraw, ImageFilter
W,H=1920,900
im=Image.new("RGB",(W,H))
d=ImageDraw.Draw(im)
for y in range(H):
    t=y/H
    c=(int(10+12*t),int(7+10*t),int(20+26*t))
    d.line([(0,y),(W,y)],fill=c)
# glow blobs
glow=Image.new("RGB",(W,H),(0,0,0))
gd=ImageDraw.Draw(glow)
gd.ellipse([-200,-300,700,500],fill=(52,26,96))
gd.ellipse([W-700,300,W+250,1100],fill=(28,18,64))
glow=glow.filter(ImageFilter.GaussianBlur(180))
im=Image.blend(im,Image.blend(im,glow,0.55),0.85)
d=ImageDraw.Draw(im)
# grid
for x in range(0,W,80):
    d.line([(x,0),(x,H)],fill=(24,18,44),width=1)
for y in range(0,H,80):
    d.line([(0,y),(W,y)],fill=(24,18,44),width=1)
im.save("out_prev/hero_dark.png")
print("ok")
