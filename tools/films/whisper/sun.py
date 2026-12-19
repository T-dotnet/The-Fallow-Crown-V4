"""Moving light through a clerestory and the near willow leaves."""
from functools import lru_cache
from math import sin,cos,pi

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from ink import mask_of,smooth
from walls import W,H,SIZE,light,century


@lru_cache(2)
def leaves_of_gold(scene):
    plate=light() if scene=='dawn' else century()
    # Gleam along warm tesserae and around the striations in the foil.
    red,green,blue=plate.split()
    gold=ImageChops.subtract(red,blue)
    diffuse=gold.point(lambda v:min(236,39+v*1.6))
    return ImageChops.add(diffuse,green.filter(ImageFilter.FIND_EDGES),scale=1.1)


def rake(pic,t,scene):
    # Three slender secondary shafts run through holes in the high windows,
    # separate from the broad light on the icon. Work out the incident light
    # at quarter resolution, then apply at the true resolution of the marble.
    y,x=np.ogrid[0:H:4,0:W:4]
    if scene=='dawn':
        k=smooth(.03,3.04,t)
        p=x-311+474*y/H-763*k
        intensity=(.64+.36*sin(pi*k))*(1-.61*y/H)
    else:
        k=smooth(15.06,20.33,t)
        p=x-375+321*y/H-824*k
        intensity=(.92+.19*sin(pi*k))*(1-.8*smooth(195,472,y))
    broad=111*np.exp(-(p/159)**2)
    bands=59*np.exp(-((p+111)/41)**2)+61*np.exp(-((p-221)/27)**2)+32*np.exp(-((p-291)/18)**2)
    alpha=mask_of((broad+bands)*intensity).resize(SIZE,Image.Resampling.BILINEAR)
    alpha=ImageChops.multiply(alpha,leaves_of_gold(scene))
    sun=Image.new('RGB',SIZE,0)
    sun.paste((255,176,81),(0,0,W,H),alpha)
    pic.paste(ImageChops.screen(pic,sun))


def willow(pic,t):
    # Three broad leaves are near enough to see the painted veins. Rotation
    # about the stem changes both the silhouette and which face catches sun.
    for birth,x0,y0,s,angle in [(.14,-68,192,1.31,-.82),(-.21,196,61,.64,1.1),
                                (1.13,-46,245,.87,.61)]:
        k=(t-birth)/2.79
        if not 0<k<1:
            continue
        x=x0+(423*k+111*sin(3.43*k))*s
        y=y0+(288*k+129*k*k+31*sin(9*k))*s
        roll=angle+4.8*k+1.23*sin(5.3*k)
        pitch=-.57+.89*sin(9*k+angle)
        spin=angle+pi*3.7*k
        tile=Image.new('RGBA',(232,232))
        pen=ImageDraw.Draw(tile,'RGBA')
        def vertex(i,edge):
            # A lightly cupped, tapered surface with an off-axis tip.
            a=35*(2*i-1)
            b=(edge*8.34*(sin(pi*i)**.9)+6*i*i)
            z=4*sin(3.14*i)+3.6*edge*edge*sin(3.14*i)
            v=b*cos(spin)+z*sin(spin)
            u=a*cos(pitch)-(z*cos(spin)-b*sin(spin))*sin(pitch)
            return (116+2*s*(u*cos(roll)-v*sin(roll)),
                    116+2*s*(u*sin(roll)+v*cos(roll)))
        for j in range(10):
            l,r=j/10,(j+1)/10
            for edge in (-1,1):
                tone=.47+.35*cos(spin+edge*.71)+.11*sin(l*5.2+pitch)
                pen.polygon([vertex(l,0),vertex(l,edge),vertex(r,edge),vertex(r,0)],
                            fill=(int(100+141*tone),int(15+43*tone),12,245))
                if j%2==0:
                    pen.line([vertex(l,0),vertex(r,.65*edge)],fill=(220,71,24,198),width=1)
        pen.line([vertex(j/10,0) for j in range(11)],fill=(239,112,38,190),width=2)
        leaf=tile.resize((116,116),Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(s*.68))
        life=smooth(0,.08,k)*smooth(1,.84,k)
        mask=leaf.getchannel('A').point(lambda v:v*life)
        pic.paste(leaf,(round(x)-58,round(y)-58),mask)
