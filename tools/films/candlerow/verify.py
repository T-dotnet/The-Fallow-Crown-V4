"""Check the delivery files, every decoded frame, captions, and the AAC master."""
import json
import os
from pathlib import Path
import re
import subprocess
import numpy as np

HERE = Path(__file__).resolve().parent
TEMP = Path(os.getenv('CAPTURE_ROOT','/tmp'))
DEST = Path(os.getenv('FILM_DEST',TEMP/'films'))/'story-trailer'
WORK = Path(os.getenv('CANDLE_WORK',TEMP/'row-look'))
SEQUENCE = json.loads((HERE/'sequence.json').read_text(encoding='utf-8'))
FPS, COUNT = 24, SEQUENCE[-1][1]
FILM = DEST.with_suffix('.mp4')
POSTER = DEST.with_suffix('.jpg')


def run(*args):
    return subprocess.run(['ffmpeg','-hide_banner','-nostats','-nostdin',
        '-threads','2','-filter_threads','1','-filter_complex_threads','1',*map(str,args)],
        stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True)


def metadata():
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format',
        '-show_streams','-of','json',FILM]))
    video,audio=meta['streams']
    assert video['codec_name']=='h264' and video['level']==31 and video['pix_fmt']=='yuv420p'
    assert (video['width'],video['height'])==(1280,720)
    assert video['color_space']==video['color_transfer']==video['color_primaries']=='bt709'
    assert float(video['duration'])==COUNT/FPS and int(video['nb_frames'])==COUNT
    assert video['avg_frame_rate']==video['r_frame_rate']==str(FPS)+'/1'
    assert audio['codec_name']=='aac' and int(audio['sample_rate'])==48000
    assert audio['channel_layout']=='stereo' and abs(float(audio['duration'])-COUNT/FPS)<.023
    assert FILM.stat().st_size<42_000_000
    with FILM.open('rb') as film:
        header=film.read(1_000_000)
        assert 0<header.find(b'moov')<header.find(b'mdat')
    dimensions=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
        '-show_entries','stream=width,height','-of','csv=p=0',POSTER]).strip()
    assert dimensions==b'1280,720'
    print(f'{COUNT} frames at {FPS} fps / {COUNT/FPS:.3f}s / {FILM.stat().st_size:,} bytes / fast start')


def stamp(frame):
    ms=round(1000*frame/FPS)
    return f'00:{ms//60000:02d}:{(ms//1000)%60:02d}.{ms%1000:03d}'


def captions():
    header,*cues=DEST.with_suffix('.vtt').read_text(encoding='utf-8').strip().split('\n\n')
    assert header=='WEBVTT' and len(cues)==len(SEQUENCE)
    start=0
    for cue,(tag,stop,*lines) in zip(cues,SEQUENCE):
        timing,*body=cue.splitlines()
        assert timing.startswith(stamp(start)+' --> '+stamp(stop))
        assert body[-1].startswith('[') and body[-1].endswith(']')
        if lines:
            who,quote=lines
            assert who in body[0] and all(line in body[0] for line in quote.split('|'))
        start=stop
    assert start==COUNT
    print(len(cues),'timed captions, all speakers, on-screen lines and sounds accounted for')


def decode(filename):
    data=run('-v','error','-xerror','-i',filename,'-an','-vf','scale=224:126:flags=area,format=gray',
        '-threads','1','-f','rawvideo','-').stdout
    return np.frombuffer(data,dtype=np.uint8).reshape((-1,126,224))


def frames():
    # A single decode supplies both the full time series and the contact sheet.
    proofs=[]
    start=0
    for tag,end,*_ in SEQUENCE:
        proofs.append(1724 if tag=='title' else round(start+(end-start-1)*.577))
        start=end
    select='select='+ '+'.join(f'eq(n\\,{n})' for n in proofs)
    graph='[0:v]split[l][c];[l]scale=224:126:flags=area,format=gray[d];[c]'+select
    graph+=',scale=384:216:flags=lanczos,tile=3x9:nb_frames=25:padding=3:margin=3:color=0x07121a[s]'
    WORK.mkdir(exist_ok=True,parents=True)
    data=run('-v','error','-xerror','-y','-i',FILM,'-an','-filter_complex',graph,
        '-map','[d]','-threads','1','-f','rawvideo','-','-map','[s]','-q:v','2',
        '-frames:v','1','-threads','1',WORK/'master-contact.jpg').stdout
    result=np.frombuffer(data,dtype=np.uint8).reshape((-1,126,224))
    assert len(result)==COUNT
    start=0
    for tag,end,*_ in SEQUENCE:
        mids=result[start+9:end-(19 if tag=='title' else 12)].astype(np.float32)
        assert mids.mean(axis=(1,2)).min()>10, f'Black frame inside {tag}'
        assert mids.std(axis=(1,2)).min()>9, f'Flat frame inside {tag}'
        change=np.abs(np.diff(mids,axis=0)).mean(axis=(1,2))
        assert np.mean(change>.04)>.72, f'Little motion in {tag}'
        start=end
    poster=decode(POSTER)
    assert len(poster)==1
    image_error=np.abs(poster[0].astype(float)-result[1724]).mean()
    assert image_error<9, f'Mismatched poster, mean luma difference {image_error}'
    print(f'Decoded all {COUNT} frames, motion in every shot, mean poster error {image_error:.2f}')


def audio():
    log=run('-xerror','-i',FILM,'-vn','-af','ebur128=peak=true:framelog=verbose','-f','null','-').stderr
    level=float(re.findall(rb'I:\s+(-?[\d.]+) LUFS',log)[-1])
    peak=float(re.findall(rb'Peak:\s+(-?[\d.]+) dBFS',log)[-1])
    assert -16.3<=level<=-14.7 and peak<=-1., (level,peak)
    print(f'Integrated loudness {level:.1f} LUFS, true peak {peak:.1f} dBTP')


if __name__=='__main__':
    metadata()
    captions()
    audio()
    frames()
