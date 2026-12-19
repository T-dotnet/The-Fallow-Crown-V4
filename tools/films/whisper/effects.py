"""Practical effects in the film. Water, mist, dry leaves and two tears."""
from math import cos,sin,pi,exp
from random import Random
from functools import lru_cache

import numpy as np
from PIL import Image,ImageDraw

from sun import rake,willow
from walls import W,H,light,century,coronation,portrait,dust,glimmer,glow,flare
from ink import smooth,mask_of,title,dialogue

# The surfaces of the cascade in first-light.webp. Each strand falls from
# the lip with its own speed and breaks up before it reaches the next pool.
LEDGES = [(636,680,338,330,373,-5),(622,657,382,376,440,-9),
          (714,731,376,366,444,-2),(750,803,361,353,465,-11),
          (935,992,362,352,460,-6),(887,957,490,480,572,-5),
          (743,779,480,490,537,9),(495,522,526,531,586,17)]
rng=Random(6311)
STREAMS=[]
for x1,x2,top,end,foot,slant in LEDGES:
    for _ in range(round((x2-x1)*.92)):
        x=rng.uniform(x1,x2)
        y=top+(end-top)*(x-x1)/(x2-x1)
        STREAMS.append((x,y,foot+rng.uniform(-6,7),slant,rng.random(),
                        rng.uniform(.86,1.56),rng.uniform(.074,.236),rng.randrange(37,118)))
SPRAY=[(rng.choice([(635,434,62),(789,470,52),(941,569,86),(969,460,51)]),
        rng.uniform(-1,1),rng.random(),rng.uniform(.61,1.4)) for i in range(248)]
SPARKS=[(rng.uniform(-39,31),rng.random(),rng.uniform(.63,1.22)) for _ in range(139)]
WAVE=[]
for _ in range(353):
    x=rng.choice([rng.gauss(955,65),rng.gauss(1149,31),rng.gauss(752,29)])
    WAVE.append((x,rng.uniform(615,720),rng.uniform(-pi,pi),rng.uniform(.7,1.48)))
TEARS=[
    [(529,274),(533,284),(529,302),(526,323),(527,337),(533,351),
     (536,376),(531,402),(528,422),(531,443),(536,460),(538,474)],
    [(767,274),(764,290),(768,302),(776,319),(775,344),(768,363),
     (764,382),(765,403),(769,423),(766,444),(763,472)]
]


@lru_cache(None)
def vapor():
    rng=np.random.default_rng(411)
    z=np.zeros((140,580),np.float32)
    for size,volume in [((12,8),.54),((25,16),.37),((54,37),.24),((117,69),.15),((232,137),.076)]:
        layer=Image.fromarray(np.float32(rng.normal(0,1,size[::-1])))
        z+=volume*np.asarray(layer.resize((580,140),Image.Resampling.BICUBIC))
    return z


def mist(pic,t,shot):
    # Two densities of drifting fog, fading below the subjects' faces.
    # Work in quarter resolution for the low-frequency light.
    a=(t%25)*8.66
    left=int(a)
    k=a-left
    v=vapor()
    def sample(i):
        return v[:,i:i+320]
    density=.52*((1-k)*sample(left)+k*sample(left+1))+.31*sample(232-left)[:,::-1]
    y,x=np.ogrid[0:140,0:320]
    if shot=='dawn':
        band = np.exp(-((y-77-.061*x)/11)**2)+.47*np.exp(-((y-127-.014*x)/8)**2)
        band *= smooth(12,104,x)*smooth(308,252,x)
        strength=35
    else:
        band = smooth(65,147,y)
        if shot=='child':
            band=band*smooth(317,75,x)
        else:
            band=band*smooth(0,226,x)
        strength=28
    alpha=mask_of(band*strength*np.clip(density+.84,0,2.4))
    alpha=alpha.resize((W,560),Image.Resampling.BILINEAR)
    pic.paste((175,200,209),(0,160,W,H),alpha)


def river(t):
    pic=light().copy()
    ink=ImageDraw.Draw(pic,'RGBA')
    for x,y,foot,slant,p,s,width,br in STREAMS:
        f=(p+t*s*1.83)%1
        segment=[]
        for j in range(4):
            progress=min(1.,f+j*width*.33)
            q=progress*(.46+.54*progress)
            segment.append((x+slant*progress+.7*sin(p*15+q*4+t*6),
                            y+q*(foot-y)))
        gain=sin(f*pi)**.64
        ink.line(segment,(244,243,235,round(br*gain)),width=1)
    for (x,y,w),r,p,s in SPRAY:
        k=(p+t*s*1.15)%1
        u=x+w*r+10*k*r
        v=y-4*23*s*k*(1-k)
        ink.point((u,v),(255,237,226,round(153*sin(pi*k))))
    for x,y,p,s in WAVE:
        q=p+t*5.93*s
        strength=max(0,sin(q))
        if strength>0:
            anchor=x+6*cos(q)
            h=y+1.75*sin(t*3+p)
            ink.line((anchor-6*strength,h,anchor+10*s*strength,h),
                     (255,223,142,round(182*strength*strength)),1)
    rake(pic,t,'dawn')
    glimmer(pic,'dawn',t)
    mist(pic,t,'dawn')
    # The brazier burns on the near parapet. Turbulent rising embers,
    # their reflection and the light cast on the arch share one envelope.
    w=.74+.13*sin(t*8.34)+.11*sin(t*17)+.052*sin(t*29)
    glow(pic,1171,374,207,172,(255,101,22),50*w)
    glow(pic,1169+5*sin(t*11),380,77,64,(255,154,32),175*w)
    glow(pic,1154,664,151,60,(255,118,26),31*w)
    pen=ImageDraw.Draw(pic,'RGBA')
    for x,p,s in SPARKS:
        u=(p+t*s*.75)%1
        xi=1171+x+38*u+11*sin(u*7+p*12)
        yi=395-u*(138*s)
        a=round(235*(1-u)**1.62)
        pen.line((xi,yi,xi+sin(u*6+p)*1.5,yi-3*s),(255,195,81,a),1)
    for x,y,at in [(895,58,.89),(952,620,1.35),(1058,204,2.21)]:
        flare(pic,x,y,.81*exp(-((t-at)/.19)**2))
    dust(pic,t,True)
    willow(pic,t)
    return pic


def tears(pic,t):
    # Water runs down the existing lapis inlay. The two paths, traced in
    # image coordinates, differ just enough to avoid reflected movement.
    pen=ImageDraw.Draw(pic,'RGBA')
    for path,start in zip(TEARS,[15.63,16.79]):
        k=(t-start)/2.69
        if not 0<k<1:
            continue
        def p(q):
            q=max(0,q)
            y=274+196*q*(.33+.67*q)
            for (u,v),(w,h) in zip(path,path[1:]):
                if y<=h:
                    return (u+(y-v)/(h-v)*(w-u),y)
            return path[-1]
        alpha=smooth(0,.15,k)*smooth(1,.73,k)
        for i in reversed(range(1,21)):
            u=p(k-i*.012)
            v=p(k-i*.012+.016)
            strength=alpha*(1-i/21)**1.3
            pen.line((u,v),(85,169,221,int(152*strength)),5)
            pen.line(((u[0]-1.5,u[1]),(v[0]-1.5,v[1])),(220,242,241,int(190*strength)),1)
        x,y=p(k)
        pen.ellipse([x-3,y-5,x+3,y+3],fill=(135,186,223,round(alpha*180)))
        glow(pic,x,y-1,33,49,(111,185,253),74*alpha)
        flare(pic,x-1,y,alpha*(.27+.54*exp(-((k-.53)/.074)**2)))


def mosaic(t):
    pic=century().copy()
    rake(pic,t,'queen')
    glimmer(pic,'queen',t)
    amt=smooth(16.31,18.55,t)
    glow(pic,1028,114,329,264,(255,173,68),round(49*amt))
    glow(pic,221,92,303,213,(255,162,63),round(31*amt))
    for x,y,at in [(214,125,16.42),(354,305,17.07),(1055,187,18.34),(773,71,19.65)]:
        flare(pic,x,y,.78*exp(-((t-at)/.25)**2))
    tears(pic,t)
    dust(pic,t)
    return pic


def credits(t):
    pic=coronation().copy()
    glimmer(pic,'title',t)
    glow(pic,1158,114,346,204,(255,180,69),32+13*sin(t*1.83))
    dust(pic,t,True)
    title(pic,t)
    for x,y,at in [(350,119,21.52),(1140,145,22.17),(829,227,22.68),
                   (559,299,23.19),(351,557,23.79)]:
        flare(pic,x,y,.88*exp(-((t-at)/.219)**2))
    return pic


def exposure(pic,value):
    if value>=1: return pic
    lut=[round(i*value) for i in range(256)]
    return pic.point(lut*3)


def frame(n,shot,source=None):
    """One exact 24 Hz sample. The four photographic cuts have different
    envelopes: a cold open, two eyeline matches, an eclipse, then gold."""
    t=n/24
    if shot=='dawn':
        pic=river(t)
        return exposure(pic,smooth(.01,.87,t)*(.18+.82*smooth(3.08,2.63,t)))
    if shot=='title':
        pic=credits(t)
        return exposure(pic,smooth(20.81,21.45,t)*smooth(25.46,24.51,t))
    if shot=='queen':
        pic=mosaic(t)
        dialogue(pic,t)
        return exposure(pic,smooth(14.98,15.77,t)*smooth(20.65,19.99,t))
    pic=portrait(shot,source)
    mist(pic,t,shot)
    # A distant moving fire is reflected in the actor's armour.
    light=.73+.073*sin(t*4.4)+.083*sin(t*8.35)
    if shot=='vow':
        value=(.255+.745*smooth(2.98,3.39,t))*(.41+.59*smooth(8.02,7.77,t))
        glow(pic,739,432,201,333,(255,119,42),24*light)
    elif shot=='child':
        value=(.46+.54*smooth(7.98,8.25,t))*(.35+.65*smooth(12.54,12.19,t))
        glow(pic,408,325,261,288,(255,157,76),17*light)
    else:
        value=(.36+.64*smooth(12.48,12.76,t))*smooth(14.99,14.48,t)
        glow(pic,883,308,318,252,(255,141,55),16*light)
    dust(pic,t)
    dialogue(pic,t)
    return exposure(pic,value)
