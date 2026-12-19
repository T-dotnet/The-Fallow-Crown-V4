"""Original illumination and titles drawn at the film's 24 Hz clock.
The portraits, valley and mosaic are the same textures as the game.
"""
import math
from math import sin,cos,pi
from functools import lru_cache
import random
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops,ImageOps
import numpy as np
from plan import W,H,ART,VENDOR,WORK,OUT,FPS,DURATION

TAU=2*pi
R=Image.Resampling
FRAME=(W,H)
PALE=(255,238,178)
GILT=(229,170,75)
BRASS=(153,96,39)
INK=(7,16,24)
ROLES={
 'archer':('Ivo Ash','Ranger','Fen Arrow',(7,34,32)),
 'healer':('Ana Vale','Field surgeon','Field Dressing',(53,20,24)),
 'mage':('Sela Rill','Tidecaller','River Frost',(9,31,53)),
 'guard':('Tovin Reed','Ferryman','The Ferryman’s Oath',(17,31,42)),
}
def ease(x):
    s=max(0,min(1,x))
    return s*s*(3-2*s)
def gate(x,a,b,c,d):
    return ease((x-a)/(b-a))*ease((d-x)/(d-c))
def transparent(size=FRAME):
    return Image.new('RGBA',size)
def place(dst,layer,centre,alpha=1):
    if alpha<.003:return
    if alpha<.997:
        layer=layer.copy()
        layer.putalpha(layer.getchannel('A').point(lambda k:round(alpha*k)))
    xy=(round(centre[0]-layer.width/2),round(centre[1]-layer.height/2))
    if dst.mode=='RGBA':dst.alpha_composite(layer,xy)
    else:dst.paste(layer,xy,layer)
def polar(c,t,r):
    return c[0]+sin(t)*r,c[1]-cos(t)*r
def diamond(d,c,w,h,col):
    x,y=c
    d.polygon([(x,y-h),(x+w,y),(x,y+h),(x-w,y)],fill=col)
def circ(c,r):return (c[0]-r,c[1]-r,c[0]+r,c[1]+r)
def mosaic(d,c,a,b,r1,r2,col):
    d.polygon([polar(c,a,r1),polar(c,b,r1),polar(c,b,r2),polar(c,a,r2)],fill=col)
@lru_cache(maxsize=24)
def font(size,face):
    f=ImageFont.truetype(str(VENDOR/('cinzel.woff2' if face=='display' else 'source.woff2')),size)
    if face!='display':f.set_variation_by_axes([640 if face=='small' else 490])
    return f
@lru_cache(maxsize=110)
def letters(text,size=58,face='display',tracking=0,style='foil',limit=1220):
    # Lay type out before distressing it, so counters stay clean at phone size.
    f=font(size,face)
    run=f.getlength(text)+tracking*(len(text)-1)
    if run>limit:
        return letters(text,size-1,face,tracking,style,limit)
    raw=Image.new('L',(round(run+size*.7),round(size*1.9)))
    draw=ImageDraw.Draw(raw)
    if tracking:
        cursor=size*.32
        for char in text:
            draw.text((cursor,size*.24),char,fill=255,font=f)
            cursor+=f.getlength(char)+tracking
    else:draw.text((size*.32,size*.24),text,fill=255,font=f)
    raw=raw.crop(raw.getbbox())
    w,h=raw.size
    w+=24;h+=24
    mask=Image.new('L',(w,h));mask.paste(raw,(12,12))
    out=transparent((w,h))
    shadow=ImageChops.offset(mask,1,3).filter(ImageFilter.GaussianBlur(2.6))
    out.paste((0,5,11,205),(0,0,w,h),shadow)
    if style in ('foil','light'):
        dark=mask.filter(ImageFilter.MaxFilter(3))
        out.paste((54,30,18,249),(0,0,w,h),ImageChops.offset(dark,0,1))
        height=np.linspace(0,1,raw.height)
        stops=[0,.24,.46,.54,.69,.97,1]
        colors=[(224,167,72),(255,241,185),(253,220,137),(242,195,103),(226,159,62),(249,221,140),(171,111,43)]
        if style=='light':
            colors=[(244,212,143),(255,251,226),(255,243,203),(254,235,184),(254,222,140),(253,231,173),(223,178,83)]
        bg=np.stack([np.interp(height,stops,k) for k in zip(*colors)],axis=1)[:,None,:]
        tooth=np.random.default_rng(len(text)+size).normal(0,7,(raw.height,raw.width,1))
        wash=Image.fromarray(np.uint8(np.clip(bg+tooth,0,255)))
        out.paste(wash,(12,12),raw)
        seam=ImageChops.subtract(mask,ImageChops.offset(mask,0,1))
        out.paste((255,250,207,239),(0,0,w,h),seam)
    else:
        color={'gold':GILT,'paper':(255,244,214),'mist':(211,224,219),'ink':INK}[style]
        out.paste(color+(255,),(0,0,w,h),mask)
    return out

@lru_cache(maxsize=28)
def ornament(width):
    # An eight-petal sun between two lozenges and tapered brass keys.
    w=width*2;h=62
    out=transparent((w,h));d=ImageDraw.Draw(out)
    x=w/2;y=h/2
    for side in (-1,1):
        a,b=x+side*42,x+side*(w/2-2)
        d.polygon([(a,y-2),(b,y),(a,y+2)],fill=(*GILT,226))
        diamond(d,(x+side*52,y),12,5,(*PALE,255))
        d.line([(x+side*84,y+5),(b-side*14,y+3)],fill=(*BRASS,170),width=1)
    for k in range(8):
        a=TAU*k/8
        d.polygon([polar((x,y),a-.47,5),polar((x,y),a,28 if k%2==0 else 17),polar((x,y),a+.47,5)],fill=PALE if k%2==0 else GILT)
    diamond(d,(x,y),9,9,BRASS);diamond(d,(x,y),5,5,(253,224,119))
    return out.resize((width,31),R.LANCZOS)

@lru_cache(maxsize=22)
def background(color=INK):
    sky=Image.open(ART/'valley.webp').convert('RGB').resize(FRAME,R.LANCZOS)
    tex=np.asarray(sky,dtype=np.float32)
    y,x=np.ogrid[0:H,0:W]
    radial=np.sqrt(((x-W*.5)/(W*.741))**2+((y-H*.54)/(H*.646))**2)
    grain=np.random.default_rng(411).normal(0,1.831,(H,W))
    base=np.array(color,dtype=np.float32)+.157*tex
    rgb=base*(1.033-.688*radial)[:,:,None]+grain[:,:,None]
    return Image.fromarray(np.uint8(np.clip(rgb,0,255)))

@lru_cache(maxsize=4)
def halo(rad):
    # A rotating wheel of gold tesserae over the fixed painted portrait.
    n=2*(rad+5);o=transparent((2*n,2*n));d=ImageDraw.Draw(o)
    c=(n,n);r=rad*2
    randoms=random.Random(2225)
    for offset,col,width in [(0,PALE,2),(-9,BRASS,3),(-34,PALE,2),(-48,GILT,4),(-60,PALE,1)]:
        d.ellipse(circ(c,r+offset),outline=(*col,230),width=width)
    for k in range(120):
        a=TAU*k/120
        tone=randoms.choice([PALE,GILT,BRASS,GILT])
        mosaic(d,c,a-.019,a+.019,r-33,r-16,(*tone,randoms.randrange(130,234)))
        if k%5==0:
            d.polygon([polar(c,a-.033,r-45),polar(c,a,r+6),polar(c,a+.033,r-45),polar(c,a,r-34)],fill=(*GILT,245))
            d.line([polar(c,a,r-23),polar(c,a,r+4)],fill=(*PALE,255),width=3)
    return o.resize((n,n),R.LANCZOS)

@lru_cache(maxsize=8)
def portrait(person):
    im=Image.open(ART/('ally-'+person+'.jpg')).convert('RGB')
    im=ImageOps.fit(im,(604,604),method=R.LANCZOS)
    mask=Image.new('L',(1208,1208));d=ImageDraw.Draw(mask)
    d.ellipse((1,1,1207,1207),fill=255)
    im.putalpha(mask.resize(im.size,R.LANCZOS))
    return im

@lru_cache(maxsize=5)
def cardbase(person):
    left=person in ('archer','healer')
    c=(322 if left else W-322,356)
    color=ROLES[person][-1]
    out=background(color).copy()
    d=ImageDraw.Draw(out,'RGBA')
    for j in range(90):
        theta=TAU*j/90
        a,b=polar(c,theta,327),polar(c,theta,1810)
        d.line([a,b],fill=(229,153,49,32 if j%3==0 else 16),width=1)
    d.ellipse(circ(c,336),fill=(13,25,29,235),outline=(*GILT,171),width=2)
    for k in range(24):
        a=TAU*k/24
        d.polygon([polar(c,a-.024,339),polar(c,a,371),polar(c,a+.024,339),polar(c,a,347)],fill=(*GILT,131))
    place(out,portrait(person),c)
    d.ellipse(circ(c,300),outline=(*PALE,230),width=1)
    for sy in [39,H-39]:
        start,end=(694,W-52) if left else (52,W-694)
        d.line((start,sy,end,sy),fill=(*GILT,79))
        diamond(d,(start if left else end,sy),5,3,(*GILT,144))
    return out

@lru_cache(maxsize=12)
def shine(radius):
    r=radius
    y,x=np.ogrid[-r:r+1,-r:r+1]
    d=np.sqrt(x*x+y*y)/r
    fire=np.exp(-5.3*d)*.521+np.exp(-27*d)*.92
    axis=np.maximum(np.exp(-abs(x)*1.24)*(1-d),np.exp(-abs(y)*1.6)*(1-d))
    fire+=axis*1.192
    colors=np.empty((2*r+1,2*r+1,4),dtype='uint8')
    colors[:,:,0]=255;colors[:,:,1]=np.minimum(255,165+fire*94)
    colors[:,:,2]=np.minimum(245,56+fire*137);colors[:,:,3]=np.clip(255*fire,0,255)
    return Image.fromarray(colors)

def dust(im,f,n=88,bright=1):
    # Paired embers below and glints among the lamps.
    d=ImageDraw.Draw(im,'RGBA')
    for j in range(n):
        k=(.618033988*j+f*(.00048+.0019*(j%23)/23))%1
        x=(j*397.157+43*sin(.017*f+j*10.332)+.171*f)%W
        y=(1-k)*H
        v=sin(k*pi)*(.6+.4*sin(j+f*.092)**2)*bright
        if j%17==0:place(im,shine(8),(x,y),.6*v)
        else:diamond(d,(x,y),.68 if j%4 else 1.28,1 if j%3 else 2,(*PALE,int(v*168)))
    return im

def card(person,t):
    n=DURATION[person]
    name,role,action,color=ROLES[person]
    left=person in ('archer','healer')
    side=1 if left else -1
    c=(322 if left else W-322,356);x=927 if left else W-927
    out=cardbase(person).copy()
    place(out,halo(330).rotate(side*(t*.106-3),resample=R.BICUBIC),c)
    for i in [0,1,2]:
        angle=side*(.4+i*TAU/3+.00192*t)
        place(out,shine(44),polar(c,angle,323),.781+.218*sin(i+t*.145))
    dust(out,t+144)
    a=ease((t+1)/9)
    place(out,letters(role.upper(),25,'small',6,'gold'),(x,231-5*a),a)
    place(out,letters(name,82,'display',1.8,'light',511),(x,321+12*(1-a)),a)
    k=ease((t-2)/11)
    place(out,ornament(342),(x,411),k)
    place(out,shine(27),(x,411),.9*k)
    k=ease((t-5)/10)
    place(out,letters(action,34,'display',.55,'foil',562),(x,486+9*(1-k)),k)
    if person=='guard':
        q=ease((t-12)/9)
        place(out,letters('“I count heads at both banks.”',31,'copy',0,'paper',566),(x,574),q)
    return out

@lru_cache(maxsize=3)
def shade(top):
    a=Image.new('RGBA',FRAME,(2,9,17,0))
    y=np.arange(H)
    strength=np.clip((y-top)/(H-top),0,1)
    a.putalpha(Image.fromarray(np.uint8(240*strength[:,None]**.678)).resize(FRAME))
    return a

@lru_cache(maxsize=1)
def regalia():
    # The in-game crown insignia sits within a celestial disc.
    src=Image.open(ART/'touch.png').convert('RGBA')
    m=Image.new('L',src.size)
    ImageDraw.Draw(m).ellipse((7,7,src.width-7,src.height-7),fill=255)
    src.putalpha(m)
    return src.resize((126,126),R.LANCZOS)

@lru_cache(maxsize=3)
def panel(poster):
    # The quartet is an original four-panel icon screen. The illustrated
    # profiles are the same paintings that serve as the hiring choices.
    out=background((15,23,29)).copy()
    d=ImageDraw.Draw(out,'RGBA')
    for i,person in enumerate(['archer','healer','mage','guard']):
        x=41+i*304;y=23+(15 if i in (0,3) else 0);w=286;h=454
        rect=(x,y,x+w,y+h)
        im=Image.open(ART/('ally-'+person+'.jpg')).convert('RGB')
        im=ImageOps.fit(im,(w,h),method=R.LANCZOS,centering=(.69 if i<2 else .31,.5))
        mask=Image.new('L',(w*2,h*2))
        md=ImageDraw.Draw(mask)
        md.rounded_rectangle((0,0,w*2,h*2),radius=w,fill=255)
        md.rectangle((0,w,2*w,2*h),fill=255)
        arch=mask.resize(im.size,R.LANCZOS)
        out.paste(im,(x,y),arch)
        for e,col,width in [(7,(158,93,33),2),(3,GILT,2),(0,PALE,1)]:
            d.arc((x-e,y-e,x+w+e,y+w+e),180,360,fill=col,width=width)
            for x1 in [x-e,x+w+e]:d.line([(x1,y+w//2),(x1,y+h)],fill=col,width=width)
        if i<3:
            cx=x+w+9
            diamond(d,(cx,86),8,42,BRASS)
            diamond(d,(cx,86),4,22,PALE)
            for p in (33,139):diamond(d,(cx,p),3,5,GILT)
    wash=Image.new('RGBA',FRAME,(6,15,23,0))
    wash.putalpha(Image.fromarray(np.uint8(np.interp(np.arange(H),[0,272,348,418,460,482,719],[0,0,68,185,253,255,255]))[:,None]).resize(FRAME))
    out.paste(wash,(0,0),wash)
    for i in range(2):
        a,b=(36,563) if not i else (717,W-36)
        d.line([(a,431),(b,431)],fill=(*GILT,202),width=1)
        d.line([(a+25,437),(b-25,437)],fill=(*BRASS,139),width=1)
        diamond(d,((b-35 if not i else a+35),431),16,5,(*PALE,244))
    place(out,regalia(),(640,427))
    d.ellipse(circ((640,427),60),outline=GILT,width=2)
    return out

def endcard(t,poster=False):
    im=panel(poster).copy();dust(im,t+317,96,.86)
    a=ease((t+1)/15)
    large='The Company' if poster else 'The Fallow Crown'
    small='THE FALLOW CROWN' if poster else 'THE COMPANY'
    place(im,letters(large,96,'display',3.24,'light',1180),(640,555+12*(1-a)),a)
    b=ease((t-7)/19)
    place(im,letters(small,29,'display',7.1,'foil'),(640,652),b)
    for side in [-1,1]:
        place(im,ornament(176),(640+side*(405 if poster else 337),652),b)
    place(im,shine(64),(640,383),.33+.271*sin(t*.097))
    if not poster:
        for i,(x,y) in enumerate([(93,64),(406,44),(640,36),(874,44),(1189,64)]):
            pulse=gate(t,8+i*12,15+i*12,17+i*12,31+i*12)
            place(im,shine(37),(x,y),.86*pulse)
        place(im,shine(41),(640,411),gate(t,72,81,83,100))
    return im

def inntitle(im,t):
    k=gate(t,0,14,57,72)
    y=594+13*(1-k)
    place(im,shade(370),(W/2,H/2),.9*k)
    place(im,letters('THE FALLOW CROWN',22,'display',6,'foil'),(640,y-87),k)
    place(im,letters('The Company',88,'display',2,'light'),(640,y),k)
    for dx in [-442,442]:place(im,ornament(167),(640+dx,y),k)
    return im

@lru_cache(maxsize=1)
def basilica_base():
    im=background((13,22,32)).copy()
    mosaic=Image.open(ART/'queen.webp').convert('RGB').resize((770,770),R.LANCZOS)
    ramp=Image.fromarray(np.uint8(np.interp(np.arange(770),[0,260,512,659,760,769],[255,255,203,75,0,0]))[None,:]).resize((770,770))
    im.paste(mosaic,(-48,-24),ramp)
    return im

def basilica(t):
    im=basilica_base().copy()
    k=ease((t+2)/11);j=ease((t-5)/15)
    dust(im,t+230,84)
    x=900
    place(im,letters('THE ROYAL BASILICA',23,'small',5,'gold'),(x,195),k)
    place(im,letters('The Drowned Bell',68,'display',1.8,'light',654),(x,321+11*(1-k)),k)
    place(im,ornament(346),(x,413),j)
    place(im,letters('Break the three seals.',34,'display',.6,'foil'),(x,492),j)
    place(im,shine(40),(x,413),.9*j)
    return im

def home(t):
    im=background((7,23,35)).copy()
    dust(im,480+t,101)
    k=ease((t+2)/9)
    place(im,ornament(421),(640,211),k)
    place(im,letters('“Everyone who leaves with me',46,'display',.48,'light'),(640,309),k)
    place(im,letters('comes home.”',52,'display',.49,'light'),(640,392),k)
    place(im,letters('TOVIN REED',24,'small',5,'gold'),(640,504),k)
    place(im,shine(54),(640,211),k)
    return im

def seal(im,name,t):
    # A small luminous caption in the lower margin identifies each seal
    # while leaving its hit, recoil and debris fully visible.
    label={'fist':'Stone Fist','halo':'Bell Halo','censer':'Censer'}[name]
    k=gate(t,-1,6,DURATION[name]-10,DURATION[name])
    place(im,shade(506),(640,360),k*.86)
    place(im,letters(label,38,'display',1.2,'light'),(640,632),k)
    place(im,ornament(143),(640,680),k)
    place(im,shine(21),(640,680),k)
    return im

if __name__=='__main__':
    WORK.mkdir(exist_ok=True,parents=True)
    for p in ROLES:card(p,33).save(WORK/(p+'-proof.jpg'),quality=92)
    for p,im in [('basilica',basilica(30)),('home',home(30)),('crown',endcard(32))]:
        im.save(WORK/(p+'-proof.jpg'),quality=92)
    endcard(43,True).save(OUT/'gameplay-2.jpg',quality=96,subsampling=0,optimize=True)
