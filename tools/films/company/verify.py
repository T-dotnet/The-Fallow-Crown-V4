"""Decode the shipped film, check its mobile container, sync and visible plates."""
from pathlib import Path
import json,re,subprocess
from PIL import Image,ImageStat
from plan import OUT,WORK,FPS,W,H,END,CUTS,START

def command(*args):
    return subprocess.check_output(args)

def probe(path,count):
    info=json.loads(command('ffprobe','-v','error','-show_streams','-of','json',path))
    v=info['streams'][0]
    assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p'
    assert int(v['nb_frames'])==count and v['avg_frame_rate']=='24/1'
    assert (v['width'],v['height'])==(W,H)
    with path.open('rb') as f:assert b'moov' in f.read(256)
    print(path.name,count,'frames',round(path.stat().st_size/1e6,2),'MB')
    return info['streams']

def oath():
    raw=OUT/'oath-raw.mp4'
    assert len(probe(raw,123))==1
    command('ffmpeg','-hide_banner','-v','error','-threads','1','-xerror','-i',raw,'-f','null','-')
    print('Silent Oath master decoded cleanly.')

def movie():
    raw=OUT/'gameplay-2.mp4'
    video,audio=probe(raw,END)
    assert 30000000<=raw.stat().st_size<=38000000
    assert audio['codec_name']=='aac' and int(audio['sample_rate'])==48000
    assert audio['channels']==2 and abs(float(audio['duration'])-END/FPS)<.023
    with Image.open(OUT/'gameplay-2.jpg') as poster:
        assert poster.size==(W,H);poster.verify()
    cues=(OUT/'gameplay-2.vtt').read_text()
    assert cues.startswith('WEBVTT') and cues.count('-->')>=25
    # Decode every single frame. A per-shot contact sheet makes the export
    # independently inspectable after all transitions and the final encode.
    sample={START[name]+int(length*.46):i for i,(name,length) in enumerate(CUTS)}
    w,h=320,180
    contact=Image.new('RGB',(4*w,9*h))
    cmd=['ffmpeg','-hide_banner','-v','error','-xerror','-threads','1','-filter_threads','1',
         '-i',str(raw),'-an','-vf','scale=320:180','-pix_fmt','rgb24','-f','rawvideo','pipe:1']
    p=subprocess.Popen(cmd,stdout=subprocess.PIPE)
    for i in range(END):
        a=p.stdout.read(3*w*h)
        assert len(a)==3*w*h
        image=Image.frombytes('RGB',(w,h),a)
        if i in sample:
            index=sample[i]
            contact.paste(image,(index%4*w,index//4*h))
        if i>5 and i<END-16 and not 47<=i<=61:
            assert ImageStat.Stat(image.convert('L')).stddev[0]>7,('Empty frame',i)
    assert not p.stdout.read(1) and p.wait()==0
    contact.save(WORK/'exported-scenes.jpg',quality=94)
    level=subprocess.run(['ffmpeg','-threads','1','-filter_threads','1','-hide_banner','-i',str(raw),'-vn',
        '-af','ebur128=peak=true','-f','null','-'],capture_output=True,check=True,text=True).stderr
    result=level.split('Summary:')[-1]
    print(result)
    peak=float(re.search(r'Peak:\s+(-?[0-9.]+) dBFS',result).group(1))
    integrated=float(re.search(r'I:\s+(-?[0-9.]+) LUFS',result).group(1))
    assert -18<integrated<-12 and peak<-.6
    print('Playback checks passed.')

if __name__=='__main__':
    import sys
    oath()
    if 'oath' not in sys.argv:movie()
