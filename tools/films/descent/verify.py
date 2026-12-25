"""Check both encodes: format, every decoded frame, flashes, loudness and captions."""
import json,re,subprocess
import numpy as np
from plan import REPO,WORK,FRAMES,FPS,LENGTH
def probe(f):return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(f)]))
for name,size,limit in (('descent.mp4',(1280,720),25e6),('descent-1080.mp4',(1920,1080),6e7)):
    f=WORK/name;v,a=probe(f)['streams']
    assert (v['codec_name'],v['pix_fmt'],v['color_space'])==('h264','yuv420p','bt709')
    assert (v['width'],v['height'])==size and int(v['nb_frames'])==FRAMES and v['avg_frame_rate']==f'{FPS}/1'
    assert a['codec_name']=='aac' and a['sample_rate']=='48000' and a['channels']==2 and abs(float(a['duration'])-LENGTH)<.05
    head=f.open('rb').read(10**6);assert 0<head.find(b'moov')<head.find(b'mdat')
    assert f.stat().st_size<limit
    print(name,size,f"level {v['level']}",f"{f.stat().st_size/1e6:.1f} MB")
raw=subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(WORK/'descent.mp4'),'-an','-vf','scale=32:18:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,check=True).stdout
x=np.frombuffer(raw,np.uint8).reshape(-1,18,32,3)/255.
assert len(x)==FRAMES
light=np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)@np.array((.2126,.7152,.0722))
# WCAG 2.3.1: at most three flashes in a second. A flash is a rise and a fall of
# at least a tenth of full luminance over a quarter of the picture.
step=np.diff(light,axis=0);turn=[];last=0
span=2
for i in range(FRAMES-span):
    d=light[i+span]-light[i]
    for sign in (1,-1):
        if (d*sign>=.1).mean()>=.25 and sign!=last:turn.append(i);last=sign
worst=max((sum(t<=u<t+FPS for u in turn) for t in turn),default=0)
print('opposing changes in the busiest second',worst,'at',[round(t/FPS,2) for t in turn])
assert worst<=6
out=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(WORK/'descent.mp4'),'-vn','-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,text=True).stderr
tail=out[out.rfind('Summary'):]
loud=float(re.search(r'I:\s+(-[\d.]+)',tail)[1]);peak=float(re.search(r'Peak:\s+(-?[\d.]+)',tail)[1])
print('loudness',loud,'LUFS, true peak',peak,'dBFS');assert -17<loud<-13 and peak<-.8
sec=lambda s:sum(float(p)*k for p,k in zip(s.split(':'),(3600,60,1)))
at=0
cues=(REPO/'dist/screens/dungeon-trailer.vtt').read_text().strip().split('\n\n')[1:]
for c in cues:
    a,b=map(sec,c.split('\n')[0].split(' --> '));assert at<=a<b<=LENGTH,c;at=b
print(len(cues),'captions')
