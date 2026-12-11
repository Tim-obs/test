from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, random
D='/tmp/claude-0/s/025389632190/scratchpad/redo/'
def font(name,size,w):
    f=ImageFont.truetype(D+'fonts/'+name,size)
    axes=f.get_variation_axes(); vals=[w if a['name']==b'Weight' else a['default'] for a in axes]
    f.set_variation_by_axes(vals); return f
def erase(im,box,pad=4,texture=False):
    a=np.asarray(im).astype(float); x0,y0,x1,y1=box
    L=a[y0:y1,x0-pad:x0].mean(axis=1); R=a[y0:y1,x1:x1+pad].mean(axis=1)
    # also vertical: top/bottom rows
    T=a[y0-pad:y0,x0:x1].mean(axis=0); B=a[y1:y1+pad,x0:x1].mean(axis=0)
    w=x1-x0;h=y1-y0
    tx=np.linspace(0,1,w)[None,:,None]; ty=np.linspace(0,1,h)[:,None,None]
    horiz=L[:,None,:]*(1-tx)+R[:,None,:]*tx
    vert=T[None,:,:]*(1-ty)+B[None,:,:]*ty
    fill=(horiz+vert)/2 if texture else horiz
    # texture: borrow high-frequency noise from area above
    src=a[y0-h-pad:y0-pad,x0:x1]
    if texture and src.shape==fill.shape:
        blur=np.asarray(Image.fromarray(src.astype('uint8')).filter(ImageFilter.GaussianBlur(6))).astype(float)
        fill=fill+(src-blur)
    a[y0:y1,x0:x1]=np.clip(fill,0,255)
    return Image.fromarray(a.astype('uint8'))
def usflag(d,x,y,w,h):
    sh=h/13
    for i in range(13):
        d.rectangle([x,y+i*sh,x+w,y+(i+1)*sh],fill=(178,34,52) if i%2==0 else (255,255,255))
    d.rectangle([x,y,x+w*0.42,y+sh*7],fill=(60,59,110))
    d.rectangle([x,y,x+w,y+h],outline=(200,200,200),width=1)
def slanted_flag(d,x,y,w,h):
    # three slanted bars like original style but US colours
    cols=[(60,59,110),(255,255,255),(178,34,52)]
    bw=w/3
    for i,c in enumerate(cols):
        bx=x+i*bw; d.polygon([(bx+h*0.35,y),(bx+bw+h*0.35-2,y),(bx+bw-2,y+h),(bx,y+h)],fill=c,outline=(30,30,30) if c==(255,255,255) else None)

# 1 & 2: light hero images
def hero_badge(im,box,color=(17,17,17)):
    im=erase(im,box)
    d=ImageDraw.Draw(im); x0,y0=box[0]+8,box[1]+8
    f1=font('Oswald.ttf',33,600); f2=font('Oswald.ttf',56,600)
    t1='BASED IN THE'
    d.text((x0,y0),t1,font=f1,fill=color)
    tw=d.textlength(t1,font=f1)
    usflag(d,x0+tw+8,y0+8,30,20)
    d.text((x0-2,y0+30),'USA',font=f2,fill=color)
    return im
im=Image.open(D+'orig/Product_Hero_Image_2.jpg').convert('RGB')
im=hero_badge(im,(64,740,314,852))
im.save(D+'out/Product_Hero_Image_2.jpg',quality=86,optimize=True,progressive=True)

im=Image.open(D+'orig/HeroImage.png').convert('RGB')
im=hero_badge(im,(60,740,296,866))
im=erase(im,(300,752,508,858))
d=ImageDraw.Draw(im)
blue=(23,76,156)
fF=font('Oswald.ttf',60,700); fR=font('Oswald.ttf',24,600)
cx=403
d.text((cx,790),'FDA',font=fF,fill=blue,anchor='ms')
d.text((cx,824),'REGISTERED',font=fR,fill=blue,anchor='ms')
im.quantize(colors=256,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.FLOYDSTEINBERG).save(D+'out/HeroImage.png',optimize=True)

def tech_badge(im,box,fill,size1,size2):
    im=erase(im,box,texture=fill==(255,255,255))
    d=ImageDraw.Draw(im); x0,y0=box[0]+6,box[1]+6
    f1=font('Roboto.ttf',size1,700); f2=font('Roboto.ttf',size2,500)
    t='U.S.-BASED'
    d.text((x0,y0),t,font=f1,fill=fill)
    tw=d.textlength(t,font=f1)
    usflag(d,x0+tw+7,y0+int(size1*0.2),int(size1*1.25),int(size1*0.8))
    d.text((x0+16,y0+size1+4),'Company',font=f2,fill=fill)
    return im
im=Image.open(D+'orig/Fire_Guard_96c7bbc3-7579-4a20-b96e-daac46607d7a.jpg').convert('RGB')
im=tech_badge(im,(54,762,218,832),(30,30,30),22,24)
im.save(D+'out/Fire_Guard_96c7bbc3-7579-4a20-b96e-daac46607d7a.jpg',quality=86,optimize=True,progressive=True)
im=Image.open(D+'orig/08.jpg').convert('RGB')
im=tech_badge(im,(46,1020,230,1094),(255,255,255),24,26)
im.save(D+'out/08.jpg',quality=86,optimize=True,progressive=True)
