"""Decode the shipped film, check its mobile container, sync and visible plates."""
from pathlib import Path
import json,re,subprocess
from PIL import Image,ImageStat
from plan import OUT,WORK,FPS,W,H,END,CUTS,START,DURATION,BELL,event_clip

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

def choreography():
    # Check the capture manifest as well as the film. A valid 24 fps file can
    # still contain a shot from the wrong turn or a stale companion loadout.
    checks={
        'advance':('archer','move','C6'),
        'arrow':('archer','arrow','D3'),
        'ambush':('extra','arrow','C6'),
        'mend':('healer','rally','C6'),
        'advance-sela':('mage','move','D6'),
        'frost':('mage','frost','D3'),
        'oath':('guard','sanctuary','B6')}
    subprocess.run(['node',Path(__file__).with_name('orders.mjs'),
                    *[WORK/name/'shots.json' for name in checks]],check=True)
    for name,expected in checks.items():
        path=WORK/name
        take=json.loads((path/'shots.json').read_text())
        event=take['events'][take['index']]
        assert take['name']==name and take['count']==DURATION[name]
        assert tuple(event[key] for key in ('actor','kind','to'))==expected,(name,event)
        assert event['actor']=='extra' or event['actor'] in take['party']
        frames=[path/f'{i:04d}.jpg' for i in range(DURATION[name])]
        for frame in frames:
            with Image.open(frame) as im:assert im.size==(W,H),frame
        assert len({frame.read_bytes() for frame in [frames[0],frames[len(frames)//2],frames[-1]]})==3,name
    if (BELL/'events.json').exists():
        seals=[]
        for event in json.loads((BELL/'events.json').read_text()):
            clip=event_clip(round(event['time']*FPS))
            if clip:
                assert event.get('kind')!='ruin'
                seals.extend((clip,part) for part in event.get('defeated',[]))
        assert seals==[('fist','hammer'),('halo','halo'),('censer','censer')],seals
    print('All seven recorded actions and the three seal breaks match the cut.')

def movie(web=False):
    raw=OUT/('gameplay-2-web.mp4' if web else 'gameplay-2.mp4')
    video,audio=probe(raw,END)
    if web:assert 22000000<=raw.stat().st_size<=25*1024*1024
    else:assert 30000000<=raw.stat().st_size<=38000000
    assert all(video.get(key)=='bt709' for key in ('color_space','color_transfer','color_primaries'))
    assert video.get('color_range')=='tv'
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
    contact.save(WORK/('web-scenes.jpg' if web else 'exported-scenes.jpg'),quality=94)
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
    if 'web' in sys.argv:movie(web=True)
    elif 'footage' in sys.argv:choreography()
    else:
        oath()
        if 'oath' not in sys.argv:movie()
