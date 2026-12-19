"""Frame compositor, edit, caption writer and browser-ready encoder."""
import os
for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'):
    os.environ[key]='1'
import sys,json,time,subprocess
from functools import lru_cache
from pathlib import Path
from PIL import Image,ImageDraw,ImageOps
import numpy as np
from plan import W,H,END,FPS,OUT,WORK,BELL,CUTS,DURATION,BELL_CLIPS,source_frame
import illumination as art

OUT.mkdir(parents=True,exist_ok=True)
WORK.mkdir(parents=True,exist_ok=True)
PAPER=[*art.ROLES,'home','basilica','crown']
MOTION=['advance','advance-sela','arrow','mend','ambush','frost','oath','quay']
BLACK=Image.new('RGB',(W,H),(1,4,9))

@lru_cache(maxsize=24)
def still(name):
    return load(WORK/'hud'/(name+'.jpg'))

def load(file):
    with Image.open(file) as original:
        im=original.convert('RGB') if original.mode!='RGB' else original.copy()
    if im.size!=(W,H):
        im=ImageOps.fit(im,(W,H),method=Image.Resampling.LANCZOS)
    return im

def artframe(name,t):
    if name in art.ROLES:return art.card(name,t)
    if name=='home':return art.home(t)
    if name=='basilica':return art.basilica(t)
    return art.endcard(t)

def artwork():
    for name in PAPER:
        print('Illuminating',name,flush=True)
        dst=WORK/'cards'/name;dst.mkdir(parents=True,exist_ok=True)
        for t in range(DURATION[name]):
            target=dst/(str(t).zfill(4)+'.jpg')
            if target.is_file() and target.stat().st_size>5000:continue
            artframe(name,t).save(target,quality=97,subsampling=0)
    art.endcard(43,True).save(OUT/'gameplay-2.jpg',quality=96,subsampling=0,optimize=True)

@lru_cache(maxsize=16)
def click(name):
    path=WORK/'hud'/(name+'.json') if name.endswith('-forecast') else WORK/'hud/taps.json'
    if not path.exists():return None
    data=json.loads(path.read_text())
    if isinstance(data,dict):
        if name=='ana-joined':return None
        return data.get(name)
    return data

def hud(name,t):
    im=still(name).copy();n=DURATION[name]
    point=click(name)
    if point and n-t<=10:
        k=(10-n+t)/10
        x,y=point
        draw=ImageDraw.Draw(im,'RGBA')
        draw.ellipse(art.circ((x,y),11+33*k),outline=(*art.PALE,int(205*(1-k))),width=2)
        draw.ellipse(art.circ((x,y),6+27*k),outline=(*art.GILT,int(143*(1-k))),width=1)
        art.place(im,art.shine(22),(x,y),.86*art.gate(k,0,.32,.49,1))
    return im

def shot(name,t):
    if name in PAPER:
        paper=WORK/'cards'/name/(str(t).zfill(4)+'.jpg')
        return load(paper) if paper.exists() else artframe(name,t)
    if name in MOTION:
        im=load(WORK/name/(str(t).zfill(4)+'.jpg'))
        if name=='quay':art.inntitle(im,t)
        return im
    if name in BELL_CLIPS:
        i=source_frame(name,t)
        im=load(BELL/(str(i).zfill(6)+'.jpg'))
        if name in ('fist','halo','censer'):art.seal(im,name,t)
        return im
    return hud(name,t)

@lru_cache(maxsize=3)
def radial(x):
    y,u=np.ogrid[0:H,0:W]
    a=np.arctan2(y-357,u-x)
    d=np.sqrt((u-x)**2+(y-357)**2)
    edge=d+9*np.sin(12*a)+3*np.cos(31*a)
    return Image.fromarray(np.uint8(np.clip(edge*.235,0,254)))

def open_icon(im,prior,k,name):
    x=322 if name in ('archer','healer','basilica') else W-322
    z=art.ease(k)*285-10
    mask=radial(x)
    body=mask.point(lambda n:max(0,min(255,(z-n+2)*17)))
    beam=mask.point(lambda n:round(139*max(0,1-abs(n-z)/2)**2))
    out=Image.composite(im,prior,body)
    out.paste((255,211,113),(0,0,W,H),beam)
    return out

def transition(name,t,im,prior):
    if name=='toll':
        a=art.gate(t,0,7,44,54)
        return Image.blend(BLACK,im,a) if a<1 else im
    if name=='quay' and t<8:return Image.blend(BLACK,im,art.ease(t/8))
    if name=='crown':
        if t<10:return Image.blend(prior,im,art.ease((t+1)/10))
        if t>=103:return Image.blend(im,BLACK,art.ease((t-103)/23))
    if name=='home' and t<7:return Image.blend(prior,im,art.ease((t+1)/7))
    if name in (*art.ROLES,'basilica') and t<10:return open_icon(im,prior,(t+1)/10,name)
    if name in ('market','march-forecast','advance-sela','ward-forecast','arena') and t<5:
        return Image.blend(prior,im,art.ease((t+1)/5))
    return im

def caption_file():
    # Keep caption timing on the shot boundaries. Descriptive captions
    # distinguish the written vow from the non-verbal sound design.
    script=[
     (0,53,'[A bell tolls. The nave shakes.]'),
     (55,126,'The Fallow Crown\nThe Company'),
     (127,188,'[Water laps at Reedmarket’s Dry Boot.]'),
     (190,277,'[Coins clink. Ivo and Ana join Mara.]'),
     (281,339,'[Ivo crosses the stone landing.]'),
     (343,401,'Ivo Ash · Ranger\nFen Arrow'),
     (404,467,'[Ivo’s arrow hits the ridge sentry.]'),
     (468,498,'[Venom strikes Ivo.]'),
     (499,557,'Ana Vale · Field surgeon\nField Dressing'),
     (561,622,'[Chimes. Ana restores five HP to Ivo.]'),
     (625,654,'[Boots on wood.]'),
     (655,712,'Sela Rill · Tidecaller\nRiver Frost'),
     (715,791,'[A rush of ice strikes the ridge sentry.]'),
     (793,867,'Tovin Reed · Ferryman\n“I count heads at both banks.”'),
     (870,911,'The Ferryman’s Oath'),
     (912,953,'[An oar hits. A boat rises.]'),
     (954,1016,'[Nine lamps chime. Gold shields Mara.]'),
     (1018,1079,'“Everyone who leaves with me comes home.”'),
     (1081,1151,'The Drowned Bell\nBreak the three seals.'),
     (1153,1207,'[Mara crosses the flooded nave.]'),
     (1209,1261,'[The fist slams down. Mara counters.]'),
     (1264,1337,'[Thunder cracks between the arms.]'),
     (1339,1389,'[The censer sweeps the nave in fire.]'),
     (1391,1435,'[The Stone Fist shatters.]'),
     (1437,1484,'[The Bell Halo breaks apart.]'),
     (1486,1543,'[Lightning splits the Censer.]'),
     (1545,1599,'[A choir rises over a final blast.]'),
     (1602,1726,'The Fallow Crown · The Company\n[The last bell fades.]'),
    ]
    def ts(i):
        ms=round(i*1000/FPS)
        return f'00:{ms//60000:02d}:{ms//1000%60:02d}.{ms%1000:03d}'
    chunks=['WEBVTT','NOTE\nThe Fallow Crown · The Company\nEnglish descriptive captions. The party changes between plays.']
    upper={55,127,190,281,343,404,499,561,655,715,793,870,1081,1153,1264,1602}
    seals={1391,1437,1486}
    prev=-1
    for a,b,line in script:
        assert prev<=a<b<=END
        prev=b
        assert len(line)*FPS/(b-a)<18 and max(len(r) for r in line.splitlines())<=42,line
        location=' line:12%' if a in upper else ' line:70%' if a in seals else ''
        chunks.append(ts(a)+' --> '+ts(b)+location+'\n'+line)
    (OUT/'gameplay-2.vtt').write_text('\n\n'.join(chunks)+'\n')

def verify_sources():
    missing=[]
    for name,length in CUTS:
        if name in PAPER:continue
        if name in MOTION:paths=[WORK/name/(str(i).zfill(4)+'.jpg') for i in range(length)]
        elif name in BELL_CLIPS:paths=[BELL/(str(source_frame(name,i)).zfill(6)+'.jpg') for i in range(length)]
        else:paths=[WORK/'hud'/(name+'.jpg')]
        errs=[p for p in paths if not p.exists() or p.stat().st_size<5000]
        if errs:missing.append((name,len(errs),str(errs[0])))
    if missing:raise RuntimeError('Missing footage '+str(missing))
    if not (WORK/'both-banks.wav').exists():raise RuntimeError('Score missing')

def encode_pass(number,partial,bitrate):
    # The panels and score cards barely move. The wake, frost and explosions
    # need most of the available bits, so measure the entire edit first.
    command=['ffmpeg','-hide_banner','-nostdin','-v','error','-y','-threads','1','-filter_threads','1',
       '-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0']
    if number==2:command.extend(['-i',str(WORK/'both-banks.wav'),'-map','0:v:0','-map','1:a:0'])
    command.extend([
       '-vf',f'scale={W}:{H}:out_color_matrix=bt709:out_range=tv,format=yuv420p,'
             'setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
       '-c:v','libx264','-b:v',bitrate,'-maxrate','10400k','-bufsize','14200k',
       '-preset','medium','-profile:v','high','-level','3.1','-threads','2','-g',str(2*FPS),
       '-x264-params','aq-mode=3:aq-strength=0.82:qcomp=0.68:rc-lookahead=48',
       '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
       '-pass',str(number),'-passlogfile',str(WORK/'rate')])
    if number==1:command.extend(['-an','-f','null',os.devnull])
    else:command.extend([
       '-af','volume=-1.1dB','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-movflags','+faststart',
       '-metadata','title=The Fallow Crown — The Company','-metadata','artist=The Fallow Crown',
       '-metadata','comment=Gameplay film II. Original score: Both Banks.',str(partial)])
    output=subprocess.Popen(command,stdin=subprocess.PIPE)
    count=0
    try:
        prior=BLACK
        for name,n in CUTS:
            print(f'Pass {number}   {count/FPS:6.2f}s   {name:16s}  {time.strftime("%H:%M:%S")}',flush=True)
            for i in range(n):
                im=transition(name,i,shot(name,i),prior)
                assert im.mode=='RGB' and im.size==(W,H)
                output.stdin.write(im.tobytes());count+=1
            prior=im
        output.stdin.close()
        if output.wait()!=0:raise RuntimeError('Video encoding failed')
    except BaseException:
        output.kill();output.wait()
        raise
    assert count==END

def finish(partial,target):
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(partial)]))
    video,sound=info['streams']
    assert video['codec_name']=='h264' and video['nb_frames']==str(END)
    assert video['avg_frame_rate']=='24/1' and (video['width'],video['height'])==(W,H)
    assert sound['codec_name']=='aac' and sound['channels']==2 and abs(float(sound['duration'])-END/FPS)<.023
    with open(partial,'rb') as f:header=f.read(256)
    assert b'moov' in header
    print(END,'frames,',partial.stat().st_size,'bytes',flush=True)
    partial.replace(target)

def master():
    verify_sources()
    caption_file()
    target=OUT/'gameplay-2.mp4'
    partial=WORK/'company-cut.mp4'
    for number in [1,2]:encode_pass(number,partial,os.environ.get('VIDEO_RATE','3780k'))
    finish(partial,target)

def web():
    # Use the same motion analysis and original frames, never a compressed
    # delivery file as an intermediate. The hosted version has a 25 MiB cap.
    original=OUT/'gameplay-2.mp4'
    if original.stat().st_size<=25*1024*1024:
        print('The original fits the host limit.')
        return
    verify_sources()
    stats=WORK/'rate-0.log'
    assert sum(line.startswith('in:') for line in stats.read_text().splitlines())==END
    assert (WORK/'rate-0.log.mbtree').stat().st_size>0
    partial=WORK/'company-web.mp4'
    encode_pass(2,partial,'2470k')
    assert partial.stat().st_size<=25*1024*1024
    finish(partial,OUT/'gameplay-2-web.mp4')

def overview():
    contact=Image.new('RGB',(4*320,9*180))
    for k,(name,length) in enumerate(CUTS):
        try:im=shot(name,round(length*.46))
        except FileNotFoundError:continue
        contact.paste(im.resize((320,180),Image.Resampling.LANCZOS),((k%4)*320,(k//4)*180))
    contact.save(WORK/'overview.jpg',quality=92)

if __name__=='__main__':
    command=sys.argv[1] if len(sys.argv)>1 else 'encode'
    {'encode':master,'web':web,'check':verify_sources,'captions':caption_file,'artwork':artwork,'overview':overview}[command]()
