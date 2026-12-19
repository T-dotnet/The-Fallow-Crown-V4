"""The East Light • a 25.5 s story teaser for The Fallow Crown.

From this directory, in the Playwright/Chromium environment for
tools/capture.cjs with WebGL enabled:

    nice -n 8 node watchman.cjs /tmp/whisper-ts
    nice -n 8 python3 -B teaser.py

The second command requires FFmpeg with libx264, Pillow (FreeType with WOFF2
support), NumPy and SciPy. It composes 612 original frames, renders the
score, then writes story-teaser.mp4, .jpg and .vtt in /tmp/films. Source
portraits stay local in the work folder and are reused on subsequent cuts.
For a lighting check, run watchman.cjs with --proof after the work folder,
then run teaser.py --proof. The final encode requires each real rig sample.
"""
import os
for key in ('OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','OMP_NUM_THREADS'):
    os.environ[key]='1'

import argparse
import json
from pathlib import Path
import subprocess as sp
from PIL import Image
from effects import frame
from walls import SIZE

FPS=24
CUTS={'dawn':(0,72),'vow':(72,192),'child':(192,300),'truth':(300,360),
      'queen':(360,500),'title':(500,612)}
SHOTS={'vow','child','truth'}
CAPTIONS="""WEBVTT

00:00:00.180 --> 00:00:02.880
[A bell tolls over running water.]

00:00:03.200 --> 00:00:07.850
Fen Warden: By order of the Queen,
the east light stays dark.

00:00:08.200 --> 00:00:12.280
Mara: My mother has been
dead six years.

00:00:12.840 --> 00:00:14.690
Fen Warden: I know.

00:00:15.170 --> 00:00:17.530 line:3%
Fen Warden: I heard her give the order

00:00:17.550 --> 00:00:20.390 line:3%
this morning.

00:00:20.840 --> 00:00:24.950
[The bell sounds again.]
The Fallow Crown
"""


def image_at(work,shot,n,proof=False):
    first,_=CUTS[shot]
    source=work/f'{shot}-{n-first:03}.jpg'
    if shot in SHOTS and not source.exists():
        if proof:
            source=work/('proof-'+source.name)
        if not source.exists():
            raise FileNotFoundError(f'Missing rig sample {source}. Run watchman.cjs first.')
    return frame(n,shot,source)


def check(work):
    # A phone-scale contact sheet containing the cold open, both
    # eyelines, a nod, the icon and the final crest.
    proof=Image.new('RGB',(1280,1080))
    for index,(shot,n) in enumerate(zip(CUTS,[36,132,246,330,439,564])):
        photo=image_at(work,shot,n,proof=True)
        photo.save(work/f'proof-{shot}.jpg',quality=95,subsampling=0)
        proof.paste(photo.resize((640,360),Image.Resampling.LANCZOS),
                    (640*(index%2),360*(index//2)))
    proof.save(work/'proof.jpg',quality=94)


def cover(work,out):
    # Use the same composed frame in the film and on the player.
    image_at(work,'title',564).save(out/'story-teaser.jpg',quality=93,subsampling=0,optimize=True)
    (out/'story-teaser.vtt').write_text(CAPTIONS,encoding='utf-8')


def shoot(work,shot):
    first,last=CUTS[shot]
    print('Exposing',shot,last-first,'frames',flush=True)
    target=work/f'{shot}.mp4'
    temp=work/f'{shot}-in-progress.mp4'
    ffmpeg=['ffmpeg','-hide_banner','-v','error','-y','-threads','1',
            '-filter_threads','1','-f','rawvideo','-pix_fmt','rgb24',
            '-s',f'{SIZE[0]}x{SIZE[1]}','-r',str(FPS),'-i','pipe:0',
            '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
            '-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
            '-c:v','libx264','-preset','veryfast','-threads','1','-crf','16',
            '-maxrate','3900k','-bufsize','5200k','-g','72','-bf','3',
            '-profile:v','high','-level','3.1','-an',str(temp)]
    with sp.Popen(ffmpeg,stdin=sp.PIPE) as encoder:
        for i in range(first,last):
            pic=image_at(work,shot,i)
            encoder.stdin.write(pic.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError(f'Encoding {shot} failed')
    temp.replace(target)


def join(work,out):
    cue=work/'score.wav'
    sources=(Path(__file__).with_name('score.py'),Path(__file__).resolve().parents[2]/'score'/'synth.py')
    if not cue.exists() or any(p.stat().st_mtime>cue.stat().st_mtime for p in sources):
        from score import score
        score(cue)
    listing=work/'edit.ffconcat'
    listing.write_text('ffconcat version 1.0\n'+''.join(
        f'file {shot}.mp4\nduration {(b-a)/FPS:.9f}\n' for shot,(a,b) in CUTS.items()))
    target=out/'story-teaser.mp4'
    temp=work/'finished.mp4'
    sp.run(['ffmpeg','-v','error','-hide_banner','-y','-threads','1',
            '-f','concat','-safe','1','-i',str(listing),'-i',str(cue),
            '-map','0:v:0','-map','1:a:0','-c:v','copy','-aspect','16:9','-c:a','aac',
            '-b:a','192k','-ac','2','-ar','48000','-movflags','+faststart',
            '-metadata','title=The Fallow Crown • The East Light',
            '-metadata','comment=Story teaser',str(temp)],check=True)
    result=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams',
                                      '-show_format','-of','json',str(temp)]))
    video,sound=result['streams']
    assert video['codec_name']=='h264' and video['nb_frames']=='612'
    assert video['avg_frame_rate']=='24/1' and tuple(video[k] for k in ('width','height'))==SIZE
    assert sound['codec_name']=='aac' and sound['channels']==2
    assert abs(float(result['format']['duration'])-25.5)<.004
    payload=temp.read_bytes()
    assert len(payload)<15_000_000 and 0<payload.index(b'moov')<payload.index(b'mdat')
    target.write_bytes(payload)
    print(target,len(payload),'bytes')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--work',type=Path,default=Path('/tmp/whisper-ts'))
    parser.add_argument('--out',type=Path,default=Path('/tmp/films'))
    actions=parser.add_mutually_exclusive_group()
    actions.add_argument('--proof',action='store_true')
    actions.add_argument('--cover',action='store_true')
    actions.add_argument('--shoot',nargs='+',choices=list(CUTS))
    actions.add_argument('--join',action='store_true')
    args=parser.parse_args()
    args.work.mkdir(exist_ok=True,parents=True)
    args.out.mkdir(exist_ok=True,parents=True)
    if args.proof:
        return check(args.work)
    if args.cover:
        return cover(args.work,args.out)
    if args.shoot:
        for node in args.shoot:
            shoot(args.work,node)
        return
    if not args.join:
        for node in CUTS:
            shoot(args.work,node)
    cover(args.work,args.out)
    join(args.work,args.out)


if __name__=='__main__':
    main()
