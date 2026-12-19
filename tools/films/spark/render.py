"""Build the 24 fps gameplay teaser using only The Fallow Crown's own assets.

From the repo root: nice -n 8 python3 -B tools/films/spark/render.py
Dependencies: Node with @napi-rs/canvas, ffmpeg, Python 3, NumPy and SciPy.
Capture JPEGs take priority. If absent, the matching dist/screens cuts suffice.
"""
import argparse
import itertools
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FPS, END_CARD = 24, 75
NAME = 'gameplay-teaser'
SOURCES = {'fen': ('glassfen-film','combat'), 'bell': ('fg-bell-film','bell')}

# The capture timebase is 24/1. All endpoints are exclusive. Time remains
# unaltered so footsteps, parries, cloth and particle motion are frame-accurate.
SHOTS = [
    ('bell',286,300),    # cold open, eyes igniting
    ('bell',63,94),      # the block
    ('fen',0,119),       # both selections, move across the causeway, lightning
    ('fen',230,271),     # ember
    ('fen',133,220),     # a parry becomes a riposte
    ('fen',276,316),     # ice spreading across the water
    ('fen',321,349),     # Thornback
    ('bell',171,186),    # establish the scale of the Bell
    ('bell',188,226),    # censer attack
    ('bell',240,278),    # the fist
    ('bell',338,378),    # the halo
    ('bell',451,476),    # the heart charges
    ('bell',502,526),    # cut at contact, no reveal of the outcome
]
TITLE = sum(stop-start for _,start,stop in SHOTS)
COUNT = TITLE+END_CARD
assert TITLE == 12*45, 'Title must land on the downbeat after twelve bars'


def ffmpeg(*args):
    subprocess.run(['ffmpeg','-hide_banner','-nostdin','-y','-loglevel','error',
                    '-filter_threads','1','-filter_complex_threads','1',*map(str,args)], check=True)


def source_dir(key, captures, work):
    name, movie = SOURCES[key]
    folder = captures/name
    frames = (i for k,a,b in SHOTS if k==key for i in range(a,b))
    if all((folder/f'{i:06}.jpg').exists() for i in frames):
        return folder
    dest = work/movie
    dest.mkdir()
    print('Using committed capture',movie,flush=True)
    ffmpeg('-threads',2,'-i',ROOT/'dist'/'screens'/(movie+'.mp4'),'-an','-q:v',1,
           '-threads',1,'-start_number',0,dest/'%06d.jpg')
    return dest


def picture(captures,work):
    """Assemble native frame sequences, converting full-range JPEG to TV Rec.709 once."""
    material = {k:source_dir(k,captures,work) for k in SOURCES}
    reels = []
    for key, group in itertools.groupby(SHOTS,lambda shot: shot[0]):
        dest = work/('reel'+str(len(reels)))
        dest.mkdir()
        reels.append(dest)
        idx = 0
        for _,start,stop in group:
            for src in range(start,stop):
                (dest/f'{idx:06}.jpg').symlink_to(material[key]/f'{src:06}.jpg')
                idx+=1
    print('Encoding',TITLE,'gameplay frames',flush=True)
    encode(reels,work/'action.mp4')
    # Keep the gilding sharp independently of the preceding high-motion cut.
    # Wait for the complete sequence before the image demuxer counts its frames.
    card = work/'title'
    subprocess.run(['node',HERE/'endcard.cjs',card,str(END_CARD)],check=True)
    if not all((card/f'{i:06}.jpg').exists() for i in range(END_CARD)):
        raise ValueError('Incomplete end card')
    encode([card],work/'title.mp4',end_card=True)
    join(work)
    shutil.copyfile(card/'000048.jpg',work/'poster.jpg')


def encode(reels,dest,end_card=False):
    source,filters = [],[]
    for i, folder in enumerate(reels):
        source += ['-threads',1,'-framerate',FPS,'-start_number',0,'-i',folder/'%06d.jpg']
        # The raw captures already contain the game lighting, camera and effects.
        # Apply only a little spatial cleanup and detail recovery on the upsample.
        upscale = '' if end_card else 'hqdn3d=1.1:0.9:0:0,'
        filters.append(f'[{i}:v]{upscale}scale=1280:720:flags=lanczos+accurate_rnd:'
                       f'in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,'
                       f'format=yuv420p,setsar=1[v{i}]')
    cut = ''.join(f'[v{i}]' for i in range(len(reels)))
    filters.append(cut+f'concat=n={len(reels)}:v=1:a=0[cut]')
    ffmpeg(*source,'-filter_complex',';'.join(filters),'-map','[cut]','-c:v','libx264',
           '-profile:v','high','-level','3.1','-pix_fmt','yuv420p','-colorspace','bt709',
           '-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
           '-r',FPS,'-threads',2,'-preset','medium','-crf',17,
           '-maxrate','3470k' if end_card else '3650k',
           '-bufsize','2700k' if end_card else '4300k',
           '-g',72,'-x264-params','aq-mode=3:aq-strength=0.78','-an',dest)


def join(work):
    edit=work/'split.ffconcat'
    edit.write_text('file action.mp4\nfile title.mp4\n',encoding='utf-8')
    ffmpeg('-f','concat','-safe',1,'-i',edit,'-an','-c:v','copy',work/'picture.mp4')


def captions(path):
    def stamp(frame):
        ms=round(frame*1000/FPS)
        return f'00:{ms//60000:02d}:{ms//1000%60:02d}.{ms%1000:03d}'
    cues = [
        (0,45,'[A bell tolls. A shield clangs.]'),
        (45,122,'[Strings rise under soft chimes.]'),
        (122,164,'[Lightning crackles.]'),
        (164,205,'[Flames roar.]'),
        (205,256,'[A spear rings against a shield.]'),
        (256,292,'[A sword slashes.]'),
        (292,332,'[Ice cracks and spreads.]'),
        (332,360,'[A beast charges.]'),
        (375,413,'[Chains rattle. Fire roars.]'),
        (413,491,'[Two sword strikes shatter stone and gold.]'),
        (491,540,'[A low hum rises. Drums fall away.]'),
        (540,COUNT,'THE FALLOW CROWN\n[A bell and choir fade into silence.]')
    ]
    text = 'WEBVTT\n\n'
    for a,b,line in cues:
        # Leave the route and chosen ability visible in the lower HUD.
        position = ' line:2%' if a==45 else ''
        text += f'{stamp(a)} --> {stamp(b)}{position}\n{line}\n\n'
    path.write_text(text,encoding='utf-8')


def finish(work, output):
    mux = work/(NAME+'.mp4')
    ffmpeg('-i',work/'picture.mp4','-i',work/'mix.wav','-map','0:v:0','-map','1:a:0',
           '-c:v','copy','-c:a','aac','-b:a','192k','-ac',2,'-ar',48000,
           '-metadata','title=The Fallow Crown – Gameplay Teaser','-metadata:s:a:0','language=eng',
           '-movflags','+faststart',mux)
    status = json.loads(subprocess.check_output(
        ['ffprobe','-v','error','-show_streams','-of','json',mux]))['streams']
    video,audio = status
    assert (video['codec_name'],video['width'],video['height'],video['nb_frames'],video['r_frame_rate']) == (
        'h264',1280,720,str(COUNT),f'{FPS}/1')
    assert (audio['codec_name'],audio['channels'],audio['sample_rate'])==('aac',2,'48000')
    assert abs(float(audio['duration'])-COUNT/FPS)<.01
    assert mux.stat().st_size < 13_000_000
    header = mux.read_bytes()
    assert 0<header.find(b'moov')<header.find(b'mdat')
    output.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(work/'poster.jpg',output/(NAME+'.jpg'))
    captions(output/(NAME+'.vtt'))
    shutil.copyfile(mux,output/mux.name)
    print(f'{output/mux.name}  {COUNT/FPS:.3f}s  {mux.stat().st_size/1e6:.2f} MB',flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',type=Path,default=Path('/tmp/films'))
    parser.add_argument('--captures',type=Path,default=Path('/tmp'))
    args = parser.parse_args()
    with TemporaryDirectory(prefix='spark-') as name:
        work = Path(name)
        picture(args.captures.resolve(),work)
        from sound import score
        score(SHOTS,FPS,COUNT,work/'mix.wav')
        finish(work,args.output)

if __name__=='__main__':
    main()
