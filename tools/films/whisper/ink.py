"""Engraved titles and dialogue. All measurements are final-film pixels."""
from functools import lru_cache
from math import cos, sin, pi
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

SHRINE = Path(__file__).resolve().parents[3] / 'dist' / 'shrine'
FONT = SHRINE / 'vendor' / 'cinzel.woff2'
SAMPLES = 3


def smooth(a, b, x):
    if isinstance(x, np.ndarray):
        v = np.clip((x-a)/(b-a), 0, 1)
    else:
        v = max(0, min(1, (x-a)/(b-a)))
    return v*v*(3-2*v)


def mask_of(values):
    return Image.fromarray(np.uint8(np.clip(values, 0, 255)))


def tracked(draw, x, y, text, size, spacing):
    """Centre the ink, including the overshoot of the Q in Queen."""
    f = ImageFont.truetype(str(FONT), round(size*SAMPLES))
    w = f.getlength(text)+(len(text)-1)*spacing*SAMPLES
    left = x*SAMPLES-w*.5
    _, top, _, bottom = f.getbbox('H')
    baseline = round(y*SAMPLES-(top+bottom)*.5)
    if not spacing:
        draw.text((left, baseline), text, font=f, fill=255)
        return w/SAMPLES
    for i,c in enumerate(text):
        advance = f.getlength(text[:i+1])-f.getlength(c)
        draw.text((round(left+advance+i*spacing*SAMPLES), baseline), c, font=f, fill=255)
    return w/SAMPLES


class Block:
    """Gilt set into a dark, broken bole. A narrow light catches raised edges."""
    def __init__(self, x, y, alpha, paper=False):
        w,h = alpha.size
        bounds = alpha.getbbox()
        assert bounds and bounds[0]>0 and bounds[2]<w and bounds[1]>0 and bounds[3]<h
        self.pos = (round(x-w/SAMPLES*.5), round(y-h/SAMPLES*.5))
        self.alpha = alpha.resize((w//SAMPLES, h//SAMPLES), Image.Resampling.LANCZOS)
        w,h = self.alpha.size
        self.shade = self.alpha.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(6))
        self.shade = self.shade.point(lambda v:min(211,v*1.35))
        rng = np.random.default_rng(44+w+int(y))
        a = np.asarray(self.alpha, dtype=np.float32)/255
        row,col = np.mgrid[0:h,0:w].astype(np.float32)
        top = bounds[1]/SAMPLES
        y = (row-top)/((bounds[3]-bounds[1])/SAMPLES)
        bevel = np.roll(a,-1,0) - np.roll(a,1,0)
        paper_noise = rng.normal(0,1,(h,w)).astype(np.float32)
        stains = rng.normal(0,1,(max(3,h//7),max(3,w//7))).astype(np.float32)
        grain = np.asarray(Image.fromarray(stains).resize((w,h),Image.Resampling.BICUBIC))
        if paper:
            colormap = np.array([[255,237,196],[255,245,219],[240,214,177]])
            tint = np.clip(.06+y*.86+paper_noise*.045+grain*.022,0,1)
        else:
            # Fine engraved breaks, reflected bands and more open gold in the
            # counterforms distinguish the end title from the spoken text.
            colormap = np.array([[141,71,26],[210,138,55],[248,197,108],
                                [255,227,153],[255,247,205]])
            tint = (.55+.17*np.cos(y*7-1.6)+.164*np.sin(col*.032+y*1.67)
                    + .09*np.cos(row*.25+col*.011)+grain*.08+paper_noise*.095)
        color = np.stack([np.interp(tint, np.linspace(0,1,len(c)), c) for c in colormap.T], -1)
        color += bevel[:,:,None] * np.array([43,54,68])
        self.color = Image.fromarray(np.uint8(color.clip(0,255)))
        self.reflection = Image.blend(self.color,Image.new('RGB',(w,h),(255,253,216)),.82)

    def put(self, screen, amount, shine=-1):
        if amount<=0:
            return
        alpha = self.alpha
        shade = self.shade
        w,h = alpha.size
        color = self.color
        if amount < 1:
            # Reveal soft black to light across the line in reading order.
            front = 2.15*amount - np.linspace(0, 1, w, dtype=np.float32)
            opacity = mask_of(255*smooth(0,1.15,front)[None,:]).resize((w,h))
            alpha = ImageChops.multiply(alpha,opacity)
            shade = ImageChops.multiply(shade,opacity)
        if -.35 < shine < 1.35:
            line = np.exp(-((np.linspace(0,1,w)-shine)/.147)**2)
            flash = mask_of(255*line[None,:]).resize((w,h))
            color = Image.composite(self.reflection,color,flash)
        x,y=self.pos
        screen.paste((1,5,10),(x,y+3,x+w,y+3+h),shade)
        screen.paste(color,self.pos,alpha)


def tablet(w, h):
    alpha = Image.new('L',(int(w*SAMPLES),int(h*SAMPLES)))
    draw = ImageDraw.Draw(alpha)
    def pt(x,y):
        return (round((x+w/2)*SAMPLES),round((y+h/2)*SAMPLES))
    def path(vertices,width=1,fill=255):
        draw.line([pt(x,y) for x,y in vertices], fill=fill, width=round(width*SAMPLES), joint='curve')
    def plate(vertices,fill=255):
        draw.polygon([pt(x,y) for x,y in vertices], fill=fill)
    def drop(x,y,r,fill=255):
        draw.ellipse([pt(x-r,y-r),pt(x+r,y+r)],fill=fill)
    return alpha,draw,path,plate,drop


@lru_cache(None)
def label(x,y,name):
    a,d,path,plate,dot = tablet(516,80)
    text = tracked(d,258,40,name,23,5)
    inside = text*.5+24
    for sign in (-1,1):
        begin = sign*inside
        plate([(begin-4,-.33),(begin,4),(begin+4,0),(begin,-4)])
        path([(begin+sign*7,-.1),(begin+sign*66,-.1)],.85,209)
        dot(begin+sign*72,0,1.7)
    return Block(x,y,a)


@lru_cache(None)
def line(x,y,text,size,spacing=0,paper=True):
    width = int(ImageFont.truetype(str(FONT),size).getlength(text)+len(text)*spacing)+64
    height = round(size*1.74)+24
    a,d,*_ = tablet(width,height)
    tracked(d,width/2,height/2,text,size,spacing)
    return Block(x,y,a,paper)


@lru_cache(None)
def crown(x,y):
    # A coronal in the language of the game's split diadem. The outer
    # aureole is punched by hand and notched above each of the five points.
    a,d,path,plate,dot = tablet(234,146)
    def polar(theta,radius):
        return (radius*sin(theta), 15-radius*cos(theta))
    def band(start,end,radius,w):
        k=122
        path([polar(start+(end-start)*i/k,radius) for i in range(k+1)],w)
    band(-1.77,1.77,65,1.07)
    band(-1.62,1.62,60,1.27)
    for i in range(-23,24):
        angle=i*pi/44
        dot(*polar(angle,62.66),.75)
        if abs(i)<20:
            path([polar(angle,57),polar(angle,46 if i%4==0 else 52)],1 if i%4 else 1.6)
    for sign in [-1,1]:
        def side(points):
            return [(sign*u,v) for u,v in points]
        plate(side([(0,-24),(19,8),(31,-6),(46,-14),(34,21),
                    (7,20),(0,15)]))
        plate(side([(2,-17),(17,11),(12,17),(2,6)]),84)
        plate(side([(44,-10),(34,15),(28,13)]),104)
        path(side([(0,23),(34,25)]),2.8)
        path(side([(0,29),(30,31)]),1.35)
        plate(side([(45,-23),(51,-18),(47,-11),(40,-16)]))
        path(side([(39,26),(52,38),(77,45),(93,44)]),1.28)
        for u,v,j in [(48,34,-8),(60,40,-9),(74,44,-10),(47,35,7),(61,41,9),(77,44,7)]:
            plate(side([(u,v),(u+3,v+j*.74),(u+12,v+j),(u+8,v+j*.3)]))
    plate([(0,-35),(-5,-28),(0,-20),(5,-28)])
    plate([(-12,5),(0,-11),(12,5),(0,21)],0)
    plate([(-8,5),(0,-6),(8,5),(0,16)])
    plate([(-6,5),(0,13),(6,5)],110)
    return Block(x,y,a)


@lru_cache(None)
def seal(x,y):
    a,d,path,plate,dot = tablet(426,65)
    for sign in [-1,1]:
        def side(points):
            return [(sign*u,v) for u,v in points]
        plate(side([(13,0),(23,3),(31,0),(23,-3)]))
        plate(side([(33,0),(49,1.16),(163,0),(49,-1.16)]))
        dot(sign*169,0,1.33)
    plate([(0,-15),(3,-3),(12,0),(3,3),(0,15),(-3,3),(-12,0),(-3,-3)])
    return Block(x,y,a)


def title(target,t):
    # The title is the last four seconds of the film, also its poster.
    x=351
    shine=(t-21.63)/2.04
    for block,offset in [
      (crown(x,148),20.80), (line(x,245,'THE',35,13,False),20.91),
      (line(x,343,'FALLOW',120,5,False),20.99),
      (line(x,462,'CROWN',120,8,False),21.13), (seal(x,557),21.35)]:
        block.put(target, (t-offset)/.83, shine-(offset-20.95)*.38)


def dialogue(target,t):
    if 3 <= t < 8:
        x=334
        label(x,255,'FEN WARDEN').put(target,(t-3.04)/.5,(t-3.33)/1.07)
        line(x,345,'By order of the Queen,',40).put(target,(t-3.23)/.67)
        line(x,407,'the east light stays dark.',40).put(target,(t-4.68)/.86)
    elif 8 <= t < 12.5:
        x=951
        label(x,254,'MARA').put(target,(t-8.01)/.55,(t-8.53)/.95)
        line(x,345,'My mother has been',45).put(target,(t-8.23)/.69)
        line(x,411,'dead six years.',45).put(target,(t-9.78)/.71)
    elif 12.5 <= t < 15:
        x=321
        label(x,278,'FEN WARDEN').put(target,(t-12.5)/.43)
        line(x,377,'I know.',65).put(target,(t-12.87)/.54)
    elif 15 <= t < 20.8333333:
        line(640,531,'I heard her give the order',45).put(target,(t-15.15)/.87)
        line(640,619,'this morning.',62,1.8,False).put(target,(t-17.56)/.89,(t-18.04)/1.31)
