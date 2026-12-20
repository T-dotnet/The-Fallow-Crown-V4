"""Lay dialogue into one mono MP3 per film, or per selectable Lantern line."""
import os, math
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, lfilter
import subprocess as sp
import json

root = Path(__file__).resolve().parents[2]
work = Path(os.environ.get("KOKORO_DIR", ".")) / "takes"
heroic = bool(os.environ.get('HEROIC_VOICE'))
lantern = heroic or bool(os.environ.get('LANTERN_VOICE'))
if heroic:
    work = work.parent/'heroic-takes'
prologue = bool(os.environ.get('PROLOGUE_VOICE'))
dest = root / ('dist/v3/heroic/voices' if heroic else 'dist/prologue' if prologue else 'dist/lantern/voices' if lantern else 'dist/shrine/sound/dialogue')
dest.mkdir(exist_ok=True, parents=True)
script = root/'tools/voices'/('heroic.mjs' if heroic else 'lantern.mjs' if lantern else 'script.mjs')
scripts = json.loads(sp.check_output(['node',script]))
rate = 24000
if lantern:
    # Each tap advances a complete performance. Leave a little air either
    # side, including the full stone reflection, without speeding up a take.
    def one_line(p):
        sr, data = wavfile.read(work / (p['id']+'.wav'), mmap=True)
        assert sr == rate and data.ndim == 1
        seconds = math.ceil((len(data)/sr + .66)*100)/100
        return dict(id=p['id'].removeprefix('lantern-'), duration=seconds,
                    lines=[dict(p, start=0, duration=seconds)])
    scripts = [one_line(p) for scene in scripts for p in scene['lines']]
base = ['ffmpeg','-hide_banner','-loglevel','error','-y','-threads','1']
pcm = ['-f','f32le','-ar',str(rate),'-ac','1']
def ffmpeg(x,args):
    return sp.check_output(base+pcm+['-i','pipe:0']+args,input=x.astype('<f4').tobytes())

def rms(x):
    return float(np.sqrt(np.mean(np.square(x))))
def db(x):
    return round(20*np.log10(max(1e-8,x)),2)
def line(phrase):
    sr, data = wavfile.read(work / (phrase['id']+'.wav'))
    assert sr==rate and data.ndim==1 and np.isfinite(data).all()
    # Fit the whole line with time to see the expression before and after.
    # Never clip syllables at a cut. atempo preserves the speaker's pitch.
    window = phrase['duration']-.46
    tempo = max(1,len(data)/(rate*window))
    assert tempo < 1.18
    if tempo>1:
        data = np.frombuffer(ffmpeg(data,['-af','atempo='+str(tempo)]+pcm+['pipe:1']),'<f4')
    assert len(data)/sr<=window+.03
    start = min(.38, (.18+max(0,window-len(data)/sr)*.16))
    # Take out subsonics and gently compress strong sibilants and close breaths.
    x = sosfilt(butter(2,[75,10100],btype='bandpass',output='sos',fs=rate),data)
    bright = sosfilt(butter(1,5700,btype='highpass',output='sos',fs=rate),x)
    smooth = lambda y: np.sqrt(np.maximum(0,lfilter([.005],[1,-.995],y*y)))
    x -= bright*.38*np.clip((smooth(bright)/(smooth(x)+1e-6)-.42)*2.1,0,1)
    x *= .132 / rms(x)
    envelope = smooth(x)
    x /= np.maximum(1,envelope/.21)**.47
    if heroic and phrase['id']=='lantern-daybreak-in-7':
        # A quieter, lower register keeps Dask's human consonants clear
        # in the one line he speaks through the wolf's jaws.
        echo = np.frombuffer(ffmpeg(x,['-af','asetrate=16200,aresample=24000,atempo=1.48148']+pcm+['pipe:1']),'<f4')
        echo = sosfilt(butter(2,1800,btype='lowpass',output='sos',fs=rate),echo)
        echo = np.pad(echo,(round(rate*.028),len(x)))[:len(x)]
        x += echo*.53
    # Short stone reflections. The trapped queen's voice returns through glass.
    is_queen = phrase['speaker']=='Vesna'
    echoes = [(.027,.058),(.056,-.041),(.099,.029),(.142,.017)]
    if is_queen and not prologue: echoes += [(.112,.128),(.154,.071),(.21,-.055),(.275,.055),(.36,.028)]
    original=x.copy()
    x=np.pad(x,(0,round(rate*echoes[-1][0])))
    for t,v in echoes:
        a=round(rate*t)
        x[a:a+len(original)]+=original*v
    x=.755*np.tanh(x*(.151/rms(original))/.755)
    n=round(.011*rate)
    x[:n]*=np.linspace(0,1,n)
    x[-n:]*=np.linspace(1,0,n)
    return start,x,tempo

total=0
for film in scripts:
    main=np.zeros(round(rate*film['duration']),dtype=np.float64)
    prev=0
    for p in film['lines']:
        start,x,tempo=line(p)
        t0=round((p['start']+start)*rate)
        t1=t0+len(x)
        assert prev<=t0<t1<=len(main) and t1 < round((p['start']+p['duration'])*rate)
        main[t0:t1]=x
        prev=t1
        total+=1
        if tempo>1: print('pace',p['id'],round(tempo,3))
    target=dest / (film['id']+'.mp3')
    # Mono 24 kHz dialogue. Keep both acts' original encodes unchanged.
    quality=['-b:a','48k'] if os.environ.get('WINTER_VOICE') or os.environ.get('AFTERMATH_VOICE') or film['id'].startswith('varda-') else ['-q:a','2']
    if lantern or prologue: quality=['-b:a','64k']
    # Replace atomically so a mix never modifies any linked release copies.
    output = target.with_suffix('.mix.mp3')
    ffmpeg(main,['-c:a','libmp3lame',*quality,'-map_metadata','-1','-write_xing','1',str(output)])
    if target.exists() and output.read_bytes()==target.read_bytes():
        output.unlink()
    else:
        output.replace(target)
    # Check what actually ships, including the final caption in each film.
    out=np.frombuffer(sp.check_output(base+['-i',str(target)]+pcm+['pipe:1']),'<f4')
    assert abs(len(out)-len(main))<rate*.02 and np.max(np.abs(out)) < .98
    for p in film['lines']:
        lo=round(p['start']*rate)
        hi=round((p['start']+p['duration'])*rate)
        assert db(rms(out[lo:hi])) > -27 and db(rms(out[lo:lo+2000])) < -49
    print(film['id'],len(film['lines']),'lines',len(out)/rate,'s',db(np.max(np.abs(out))),'dBFS',flush=True)
if lantern:
    durations = {clip['id']:clip['duration'] for clip in scripts}
    api = sp.check_output(['node',script,'--api'],input=json.dumps(durations).encode())
    (dest/'index.mjs').write_bytes(api)
    print('Lantern dialogue index ready.',total,'verified clips.')
else:
    print('Verified',total,'lines across',len(scripts),'films.')
