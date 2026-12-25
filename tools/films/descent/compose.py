"""Grades the frames, sets the cards and encodes the film.

python3 compose.py            master and web editions with sound
python3 compose.py --proof    a sheet of one frame from every shot
python3 compose.py --stills 118 700 ...
"""
import json,os,subprocess,sys
from multiprocessing import Pool
import cv2,numpy as np
from plan import CUT,SHOTS,FRAMES,FPS,HERE,WORK,LENGTH
cv2.setNumThreads(1)
W,H=1920,1080
PROOF='--proof' in sys.argv
WORDS=json.loads((HERE/'words.json').read_text())
ORDER=CUT['shots']
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
radius=np.sqrt(((xx-W/2)/(W*.62))**2+((yy-H*.52)/(H*.66))**2)
VIGNETTE=np.clip(1.06-.62*np.clip(radius-.28,0,None)**1.5,.14,1.06)[...,None]
FOOT=np.clip((yy-H*.56)/(H*.44),0,1)[...,None]**1.3
rng=np.random.default_rng(7)
GRAIN=[rng.normal(0,1.5,(H,W,1)).astype(np.float32) for _ in range(6)]
# Shadow and light tints, blue-green-red: silt, embers, dusk.
TINT={0:((1.10,1.02,.90),(1.02,1.02,.98)),1:((.90,.94,1.10),(.94,1.0,1.06)),2:((1.14,.95,1.02),(1.05,.99,1.01))}
TONES=[(205,216,127),(92,179,255),(255,170,201)]
smooth=lambda a,b,x:(lambda k:k*k*(3-2*k))(min(1,max(0,(x-a)/(b-a))))

def floor(shot):return int(shot['hall'].split(':')[1]) if shot.get('hall') else 0
def blows(shot):
    """Frames of contact, with the strength of the jolt."""
    if shot.get('entrance'):return [(6,5),(int(shot['n']*.52),9)]
    if not shot.get('event') or shot['key'] in ('sigil','brazier','plate','vault'):return []
    lo,hi=shot['lo'],shot['hi'];big=floor(shot)%5==0
    if shot['key'] in ('throne','king'):return [(int((.60-lo)/(hi-lo)*shot['n']),13)]
    return [(round((.46-lo)/(hi-lo)*shot['n']),15 if big else 8)]

def grade(img,region):
    x=img.astype(np.float32)/255
    glow=cv2.GaussianBlur(cv2.resize(np.clip(x-.62,0,None),(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),9)
    x=x+.6*cv2.resize(glow,(W,H))
    x=np.clip(x*.84,0,1.4);x=x*x*(3-2*np.clip(x,0,1))*.55+x*.45-.012
    light=x.mean(2,keepdims=True);dark,bright=TINT[region]
    k=np.clip(light*1.5,0,1)
    x=x*(np.array(dark,np.float32)*(1-k)+np.array(bright,np.float32)*k)
    x*=VIGNETTE
    return np.clip(x,0,1)*255

_cards={}
def card(name):
    if name not in _cards:
        im=cv2.imread(str(WORK/'cards'/(name+'.png')),cv2.IMREAD_UNCHANGED).astype(np.float32)
        im[...,:3]*=im[...,3:]/255
        _cards[name]=im
    return _cards[name]
def lay(x,im,alpha,scale=1.,dx=0.,anchor=(W/2,H/2)):
    if scale!=1 or dx:
        m=np.float32([[scale,0,anchor[0]*(1-scale)+dx],[0,scale,anchor[1]*(1-scale)]])
        im=cv2.warpAffine(im,m,(W,H),flags=cv2.INTER_LINEAR)
    return x*(1-im[...,3:]/255*alpha)+im[...,:3]*alpha

def track(x,shot,i,alpha):
    """Fifteen steps down the right edge. The film sinks a step at a time."""
    n=floor(shot);over=np.zeros((H,W,4),np.uint8);X=W-84
    for f in range(1,16):
        y=250+(f-1)*41;tone=TONES[(f-1)//5];boss=f%5==0;r=9 if boss else 6
        def dot(rad,color,a,thick=-1):
            c=tuple(int(v*a/255) for v in color)+(a,)
            if boss:
                p=np.array([[X,y-rad-1],[X+rad+1,y],[X,y+rad+1],[X-rad-1,y]],np.int32)
                if thick<0:cv2.fillPoly(over,[p],c,cv2.LINE_AA)
                else:cv2.polylines(over,[p],True,c,thick,cv2.LINE_AA)
            else:cv2.circle(over,(X,y),rad,c,thick,cv2.LINE_AA)
        dot(r+4,(14,8,4),120)
        if f<n:dot(r,tone,200)
        elif f==n:dot(r+2,(235,246,255),255);dot(r+8,tone,255,2)
        else:dot(r,tone,150,2)
    text=str(n);cv2.putText(over,text,(X-44-13*len(text),250+(n-1)*41+10),cv2.FONT_HERSHEY_DUPLEX,.86,(203,236,255,255),1,cv2.LINE_AA)
    return lay(x,over.astype(np.float32),alpha)

def gift(i):
    """The page between floors. The light moves along the gifts, then settles."""
    step=0 if i<48 else 1 if i<60 else 2 if i<72 else 3
    im=cv2.imread(str(WORK/'cards'/f'gift-{step}.png'))
    k=i/119;z=.75*(1+.05*k);h,w=im.shape[:2]
    m=np.float32([[z,0,W/2-w/2*z],[0,z,H/2-h/2*z-6]])
    x=cv2.warpAffine(im,m,(W,H),flags=cv2.INTER_AREA).astype(np.float32)
    if i>=96:x*=1+.5*np.exp(-(i-96)/5)
    return np.clip(x*(.35+.65*VIGNETTE),0,255)

def locate(f):
    for s in ORDER:
        if f<s['start']+s['n']:return s,f-s['start']
def frame(f):
    s,i=locate(f);key=s['key']
    if s.get('still'):x=gift(i)*smooth(-1,10,i)*(1-smooth(112,120,i))
    elif s.get('black'):
        x=np.zeros((H,W,3),np.float32)
        if key=='title':
            # The last blow burns out before the name arrives.
            if i<14:x+=np.array((150,190,255),np.float32)*np.exp(-i/2.2)*.75
            glow=np.exp(-(((xx-W/2)/760)**2+((yy-500)/330)**2))[...,None]
            x+=glow*np.array((20,34,82),np.float32)*smooth(14,34,i)*(1-smooth(150,178,i))
    else:
        folder=WORK/('proof' if PROOF else 'frames')/key
        j=i
        if PROOF:j=min((0,int(s['n']*.5+.5),s['n']-1),key=lambda q:abs(q-i))
        im=cv2.imread(str(folder/f'{j:04d}.jpg'))
        if im is None:raise FileNotFoundError(f'{key} {j}')
        if im.shape[1]!=W:im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC)
        jolt=[(a,i-at) for at,a in blows(s) if 0<=i-at<12]
        if jolt:
            a,q=jolt[-1];d=a*np.exp(-q/3.2);z=1+2.4*a/W
            m=np.float32([[z,0,W/2*(1-z)+d*np.cos(q*2.4)],[0,z,H/2*(1-z)+d*np.sin(q*2.9+1)]])
            im=cv2.warpAffine(im,m,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        x=grade(im,(floor(s)-1)//5)
        if jolt and jolt[-1][1]<4:x=x*(1+.16*np.exp(-jolt[-1][1]/1.5))
        if key=='heroes':x*=smooth(-2,26,i)
        if key=='shroud':x*=smooth(-3,16,i)
        if key.startswith('hall-') and i<3:x=x*(1+.22*(1-i/3))
        a=1. if key!='heroes' else smooth(34,60,i)
        words=[w for w in WORDS if w['shot']==key]
        if any(w['kind']!='line' for w in words):x*=1-.52*FOOT
        elif key.startswith('hall-'):x*=.80-.24*np.exp(-((yy-520)/120)**2)[...,None]
        x=track(x,s,i,.95*a)
    for w in WORDS:
        begin=SHOTS[w['shot']]['start'];q=f-begin
        if not w['from']<=q<w['to']:continue
        t=q-w['from'];left=w['to']-q;quick=w['to']-w['from']<=30
        a=smooth(-1,3 if quick else 11,t)*smooth(0,3 if quick else 9,left)
        k=t/(w['to']-w['from'])
        if w['kind'] in ('region','boss'):x=lay(x,card(w['id']),a,1,-34*(1-smooth(0,16,t))+10*k)
        elif w['kind']=='title':x=lay(x,card(w['id']),smooth(-1,7,t)*smooth(0,22,left),1.05-.05*smooth(0,9,t)+.022*k)
        else:x=lay(x,card(w['id']),a,1+.022*k,anchor=(W/2,H/2 if w['kind']=='line' else H-130))
    return np.clip(x+GRAIN[f%6],0,255).astype(np.uint8)

def encode():
    WORK.mkdir(parents=True,exist_ok=True)
    source=['-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','pipe:0','-i',str(WORK/'score.wav')]
    video=['-c:v','libx264','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-c:a','aac','-shortest']
    bt='scale=out_color_matrix=bt709:out_range=tv'
    p=subprocess.Popen(['ffmpeg','-v','error','-y',*source,
        '-map','0:v','-map','1:a','-vf',bt,*video,'-preset','slow','-crf','19','-maxrate','14M','-bufsize','24M','-b:a','256k',str(WORK/'descent-master.mp4')],stdin=subprocess.PIPE)
    with Pool(int(os.environ.get('JOBS',4))) as pool:
        for i,x in enumerate(pool.imap(frame,range(FRAMES),chunksize=4)):
            p.stdin.write(x.tobytes())
            if i%240==0:print(i,FRAMES,flush=True)
    p.stdin.close()
    if p.wait():raise SystemExit('Encoder failed')
    releases()
    print('COMPLETE',LENGTH)

def release(name,width,rate,level):
    """Two passes from the master, so that the size is known in advance."""
    base=['ffmpeg','-v','error','-y','-i',str(WORK/'descent-master.mp4'),'-i',str(WORK/'score.wav'),'-map','0:v',
        '-vf',f'scale={width}:-2:flags=lanczos,hqdn3d=1:1:2:2','-c:v','libx264','-preset','slow','-profile:v','high','-level',level,
        '-b:v',f'{rate}k','-maxrate',f'{rate*2}k','-bufsize',f'{rate*4}k','-pix_fmt','yuv420p',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-passlogfile',str(WORK/name)]
    subprocess.run([*base,'-pass','1','-an','-f','null','-'],check=True)
    subprocess.run([*base,'-pass','2','-map','1:a','-c:a','aac','-b:a','160k' if width<1920 else '256k','-shortest','-movflags','+faststart',str(WORK/f'{name}.mp4')],check=True)

def releases():
    release('descent',1280,2200,'3.1')
    release('descent-1080',1920,5200,'4.0')

if __name__=='__main__':
    if PROOF or '--stills' in sys.argv:
        picks=[int(a) for a in sys.argv[1:] if a.isdigit()] or [s['start']+min(s['n']-1,round(s['n']*.62)) for s in ORDER]
        with Pool(4) as pool:out=pool.map(frame,picks)
        if PROOF:
            tiles=[cv2.resize(x,(480,270),interpolation=cv2.INTER_AREA) for x in out]
            while len(tiles)%5:tiles.append(np.zeros((270,480,3),np.uint8))
            cv2.imwrite(str(WORK/'proof.jpg'),np.vstack([np.hstack(tiles[i:i+5]) for i in range(0,len(tiles),5)]))
        else:
            for f,x in zip(picks,out):cv2.imwrite(str(WORK/f'still-{f:04d}.jpg'),x,[cv2.IMWRITE_JPEG_QUALITY,94])
    elif '--release' in sys.argv:releases()
    else:encode()
