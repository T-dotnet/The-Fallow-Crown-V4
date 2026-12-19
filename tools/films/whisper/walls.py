"""Fixed illuminated paintings, photographic mattes and airborne leaf."""
from functools import lru_cache
from math import sin, cos, pi
from random import Random

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageOps

from ink import SHRINE, smooth, mask_of

W,H = SIZE = (1280,720)
Y,X = np.ogrid[:H,:W]
X,Y = X.astype(np.float32),Y.astype(np.float32)
ART = SHRINE / 'art'
rng = Random(1977)
clouds = np.random.default_rng(2160)


def wash(photo, exposure, shadows=(4,9,14), gain=(1.,1.,1.), saturation=1):
    ink = np.asarray(photo, dtype=np.float32)
    if saturation != 1:
        lum = np.asarray(photo.convert('L'),dtype=np.float32)[:,:,None]
        ink = lum + saturation*(ink-lum)
    ink = ink*(np.float32(exposure)[:,:,None]*np.float32(gain)) + np.float32(shadows)
    return Image.fromarray(np.uint8(np.clip(ink,0,255)))


def texture(size, strength):
    """Fixed tooth at several scales, in the darks as well as the highlights."""
    width,height = size
    field = np.zeros((height,width),np.float32)
    for step,weight in [(1,.31),(5,.21),(12,.27),(44,.42),(130,.63)]:
        seed = clouds.normal(0,1,(height//step,width//step)).astype('f')
        scaled = Image.fromarray(seed).resize(size,Image.Resampling.BICUBIC)
        field += np.asarray(scaled)*weight
    return field*strength


def painting(name):
    return Image.open(ART/(name+'.webp')).convert('RGB')


def at_size(name, side):
    return painting(name).resize((side,side), Image.Resampling.LANCZOS)


def color(three):
    return np.float32(three)[None,None,:]


@lru_cache(None)
def night():
    # Navy ground. Fragments of the queen's halo are still visible in the
    # valley when the oblique light hits them.
    noise = texture(SIZE,2.4)
    lit = np.exp(-((X-383)/427)**2-((Y-362)/387)**2)
    ground = color([4,8,15])+lit[:,:,None]*color([7,17,20])+noise[:,:,None]
    glass = at_size('queen',1360).crop((0,0,W,H)).convert('L')
    tiles = np.float32(glass)*(.045*(1-smooth(5,524,X))+.025*(1-smooth(0,242,Y)))
    ground += tiles[:,:,None]*color([1.13,.94,.46])
    return Image.fromarray(np.uint8(ground.clip(0,255)))


@lru_cache(None)
def century():
    # The painted seal is never displaced. Moving specular light travels
    # independently across its tesserae.
    picture = at_size('queen',1392).crop((56,241,1336,961))
    lit = np.exp(-((X-640)/553)**2-((Y-192)/503)**2)
    exposure = (.27+.75*lit)*(1-.9*smooth(322,596,Y))
    plate = wash(picture,exposure,(3,8,14),(1.,.992,1.05),.87)
    return plate


@lru_cache(None)
def coronation():
    plate = night().copy()
    # Reserve the blood-red folds and the full scar. The painter's gaze
    # lands to the right of frame, past the last letter of the title.
    side = 911
    art = at_size('mara',side).crop((0,13,side,733))
    x = X[:,:side]
    focus = np.exp(-((x-548)/471)**2-((Y-282)/493)**2)
    falloff = (.37+.64*focus)*(1-.34*smooth(494,763,Y))
    art = wash(art,falloff,(3,8,12),(.991,.984,1.081),.915)
    matte = smooth(3,386,x)*(1-.16*smooth(493,740,Y))
    plate.paste(art,(W-side,0),mask_of(matte*255))
    return plate


@lru_cache(None)
def light():
    photo=painting('first-light').resize(SIZE,Image.Resampling.LANCZOS)
    r = ((X-667)/888)**2+((Y-364)/595)**2
    exposure = 1.02 - .33*smooth(.16,1.2,r)
    return wash(photo,exposure,(2,6,9),(.972,.996,1.124),.89)


@lru_cache(None)
def wall(shot):
    child = shot=='child'
    ground = night().copy()
    if child:
        ground = ImageOps.mirror(ground)
    x=X[:,:832]
    u=832-x if child else x
    # Full detail on the eyes. Let a little veil collect at the hem.
    fade = smooth(0,332 if not child else 285,u)
    if not child:
        fade = fade * (.62+.38*smooth(88,317,u))
    fade = fade*(1-.45*smooth(497,785,Y))
    if shot=='vow':
        # The shield rim is most visible at the end of the pan.
        # Fall into shadow just where it passes beneath the last words.
        fade *= 1-.53*np.exp(-((x-96)/136)**2-((Y-377)/107)**2)
    if shot=='truth':
        fade = fade*(1-.18*smooth(250,710,Y))
    mask=mask_of(255*fade)
    table=[]
    for shadow, gain in [(2,1.109),(6,1.095),(10,1.11)]:
        table += [max(0,min(255,round(shadow+gain*((v/255.)**1.16)*255))) for v in range(256)]
    return ground,mask,table


def portrait(shot,source):
    plate,mask,curve=wall(shot)
    actor=Image.open(source).convert('RGB')
    if actor.size!=(832,H):
        raise ValueError(f'Unexpected film gate at {source}')
    picture=plate.copy()
    picture.paste(actor.point(curve), (0 if shot=='child' else 448,0), mask)
    return picture


@lru_cache(40)
def radial(rx,ry,level):
    y,x=np.ogrid[-ry:ry,-rx:rx]
    return mask_of(level*np.exp(-4.44*((x/rx)**2+(y/ry)**2)))


def glow(pic,x,y,rx,ry,rgb,level):
    if level<1:
        return
    x,y=round(x),round(y)
    bounds=(x-rx,y-ry,x+rx,y+ry)
    patch=pic.crop(bounds)
    aura=Image.new('RGB',(rx*2,ry*2),0)
    aura.paste(rgb,(0,0,2*rx,2*ry),radial(rx,ry,round(level)))
    pic.paste(ImageChops.screen(patch,aura),bounds)


def flare(pic,x,y,energy=1):
    glow(pic,x,y,66,33,(255,116,29),56*energy)
    glow(pic,x,y,62,3,(255,206,117),123*energy)
    glow(pic,x,y,4,36,(255,187,115),165*energy)
    glow(pic,x,y,10,9,(255,249,203),251*energy)


@lru_cache(None)
def glints(scene):
    base = {'dawn':light,'queen':century,'title':coronation}[scene]()
    search = Random({'dawn':43,'queen':56,'title':72}[scene])
    dots=[]
    for i in range(7300):
        x,y=search.randrange(W), search.randrange(H)
        r,g,b=base.getpixel((x,y))
        if r<114 or r-b<48 or g<90:
            continue
        if scene=='title' and (x<622 or ((x-925)/170)**2+((y-280)/205)**2<1):
            continue
        if scene=='queen' and (411<x<878 or y>440):
            continue
        dots.append((x,y,search.uniform(0,pi*2),search.uniform(.41,1.32),
                     search.choice([.85,1.1,1.25,1.91])))
    return dots


def glimmer(pic,scene,t):
    # A raking specular band, broken into tiny individual mirrors.
    ink=ImageDraw.Draw(pic,'RGBA')
    for x,y,phase,speed,s in glints(scene):
        angle=phase+t*speed*1.89
        a=sin(angle)
        if a<.82:
            continue
        b=sin(x*.0041+y*.0033-t*.95)
        amount=(a-.82)*(.77+b*.52)
        if amount<.024:
            continue
        size=round(s*1.68)
        ink.polygon([(x-size,y+1),(x-1,y-size),(x+size,y-1),(x+1,y+size)],
                    fill=(255,238,156,min(225,round(amount*786))))


DUST=[(rng.uniform(-30,W+30),rng.uniform(-50,H+50),rng.uniform(.24,1.93),
       rng.uniform(-pi,pi),rng.uniform(.69,1.8)) for _ in range(118)]
LEAVES=[(rng.uniform(-240,1360),rng.uniform(-100,890),rng.uniform(.48,2.15),
         rng.uniform(0,2*pi)) for _ in range(14)]


def dust(pic,t,fall=False):
    ink=ImageDraw.Draw(pic,'RGBA')
    for x,y,z,p,s in DUST:
        xi=(x+z*(31*t+19*sin(.85*t+p)))%(W+60)-30
        yi=(y+z*(-19*t+17*cos(.91*t+p)))%(H+100)-50
        power=(.48+.48*sin(p+t*s*2.4))**1.6
        if power<.03: continue
        r=min(3.,.54*z+.33)
        gold=(255,211,140)
        if z>1.3 and power>.45:
            ink.ellipse((xi-r*4,yi-r*4,xi+r*4,yi+r*4),fill=(*gold,int(17*power)))
            ink.ellipse((xi-r*2,yi-r*2,xi+r*2,yi+r*2),fill=(*gold,int(34*power)))
        ink.ellipse((xi-r,yi-r,xi+r,yi+r),fill=(*gold,int((81+39*z)*power)))
    if not fall:
        return
    # Tapered, two-sided willow leaves rotate about their stems as they
    # travel from the copper tree to the river.
    for x,y,z,p in LEAVES:
        xi=(x+z*(81*t+43*sin(1.54*t+p)))%1570-145
        yi=(y+z*(38*t+21*sin(1.89*t+p)))%970-125
        spin=p+2.17*t
        roll=sin(spin*.89)*.86+.25
        co,si=cos(roll),sin(roll)
        def local(a,b):
            q=a*z
            h=(b*cos(spin)+.27*sin(spin))*z
            return xi+q*co-h*si,yi+q*si+h*co
        spine=[local(-10,0),local(-3,1),local(5,0),local(12,-2)]
        tone=round(132+74*sin(spin))
        ink.polygon(spine+[local(4,3),local(-4,3)],fill=(tone,36,13,198))
        ink.polygon(spine+[local(4,-2),local(-3,-2)],fill=(151,43,17,181))
        ink.line(spine,fill=(238,115,43,145),width=1)
