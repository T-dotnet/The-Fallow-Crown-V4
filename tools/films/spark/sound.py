"""A single continuous 6/8 score across two maps, original location cues and a new coda."""
from fractions import Fraction
from pathlib import Path
import re
import subprocess
import sys

sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'score'))
import synth as s
import mix
import bell
from score import BAR, legato
from effects import air, chime
from synth import np, signal, R, smooth, Track


# Source markers from the two battle recordings, in 24 fps frames. Keeping
# only the audible markers makes the film rebuildable from the committed MP4s.
# The score tool and Web Audio use identical movement, defense and break layers.
MARKS = {
    ('bell',63): [('counter',56,54,.85,dict(attack='slam',attacker='hammer'))],
    ('fen',0): [
        ('select',.96,0,.62),('confirm',25.2,0,.73),
        ('move',28,30,.76,dict(path=['B6','C6','D6','E6'])),
        ('select',58.96,0,.54),('confirm',74.32,0,.66),
        ('lightning',77,54,.72)],
    ('fen',230): [('ember',230,42,.69)],
    ('fen',133): [('parry',131,41,.79),('strike',172,58,.81)],
    ('fen',276): [('frost',272,47,.70)],
    ('fen',321): [('charge',319,36,.69)],
    ('bell',188): [('incense',186,52,.70)],
    ('bell',240): [('strike',238,46,.65,dict(defeated=['hammer']))],
    ('bell',338): [('strike',337,49,.62,dict(defeated=['halo']))],
    ('bell',451): [('judgment',445,57,.56)],
    ('bell',502): [('strike',502,52,.49)]
}


def expand(shots,fps):
    plan = []
    dest = 0
    for scene,first,last in shots:
        for key,source,duration,level,*event in MARKS.get((scene,first),()):
            # A few samples of wind-up lead the cut. Unrelated tails are gently
            # damped, keeping the next scene clear without clipping the hit.
            plan.append(dict(kind=key,time=(dest+source-first)/fps,boss=scene=='bell',
                             duration=duration/fps,gain=level,cut=(dest+last-first)/fps,
                             **(event[0] if event else {})))
        dest+=last-first
    return mix.schedule(plan)


def foley(shots,fps,length):
    track=Track(length)
    step=0
    for cue in expand(shots,fps):
        key=cue.get('key',cue['kind'])
        data=mix.load(key)[round(R*cue.get('offset',0)):]
        nominal=mix.NOMINAL.get(key,1)
        rate=cue.get('rate',np.clip(nominal/(cue['duration'] or nominal),.74,1.43))
        if key in mix.WALK:
            rate=(.965,1.03,.993)[step%3]
            step+=1
        if abs(rate-1)>.0005:
            ratio=Fraction(1/float(rate)).limit_denominator(250)
            data=signal.resample_poly(data,ratio.numerator,ratio.denominator,axis=0)
        # A long cinematic wind-up can exceed the game's playback-rate limits.
        # Offset the sword sound so its transient still coincides with contact.
        shift=.46*(cue['duration']-nominal/rate) if key=='strike' else 0
        at=cue['time']+shift
        t=s.tline(len(data)/R)
        end=cue['cut']-at
        fade=.86 if cue['cut']==sum(b-a for _,a,b in shots)/fps else .39
        env=smooth(t,end+fade,end-.02)*smooth(t,0,.004)
        track.add(at,data*env[:,None],cue['gain'])
    return track.x


def punctuation(fps,length,end):
    """Use the game orchestra and its stone nave response for the film edit."""
    a=Track(length)
    bell.bronze(a,.004,50,.176,2.25)
    bell.pressure(a,.009,.88,.13)
    # Bell's hammer, lightning, spear, advancing beast. Keep the low end central.
    for f,level,pitch in [(32,.12,59),(145,.087,68),(221,.094,81),(270,.115,60),
                          (346,.11,65),(360,.127,52),(432,.097,68),(473,.094,73)]:
        a.add(f/fps,s.drum(pitch,.91,.52),level)
    for f,direction in [(44,-1),(164,1),(291,-1),(360,1),(451,-1)]:
        air(a,(f-6)/fps,.28,.024,direction)
    # A bronze inhale over the last wind-up. The final strike lands at precisely
    # 12 bars, before any sound or image revealing the Bell's fate.
    a.add(end-.9,s.bell(s.hz(62),.82,.094)[::-1],.088,-.13)
    air(a,end-.41,.385,.026)
    a.add(end,s.drum(54,1.8,.47),.19)
    bell.pressure(a,end,.94,.13)
    bell.bronze(a,end+.005,38,.226,3.8)
    chime(a,end+.032,.079,s.hz(62),2.52,.23)
    # Answer the D–A–F phrase with a held open fifth in the choir.
    for i,note in enumerate([38,45,50,57]):
        a.add(end+i*.045,legato(note,2.77-i*.12,i>=2,2),.052 if i>=2 else .035)
    for i,note in enumerate([74,69,65,62]):
        a.add(end+.16+i*BAR/6,s.psaltery(note,1.67),.076,-.26+.17*i)
    return a.reverb(.34,2)


def lufs(samples):
    result=subprocess.run(['ffmpeg','-hide_banner','-nostdin','-f','f32le','-ar',str(R),'-ac','2',
                           '-i','pipe:0','-filter_threads','1','-af','ebur128=framelog=verbose',
                           '-f','null','-'],input=samples.astype('<f4').tobytes(),
                          stderr=subprocess.PIPE,check=True)
    return float(re.findall(rb'I:\s+(-?[\d.]+) LUFS',result.stderr)[-1])


def score(shots,fps,count,path):
    s.seed(27348)
    length=count/fps
    end=sum(b-a for _,a,b in shots)/fps
    t=s.tline(length)
    music=mix.repeat(mix.load('music'),len(t),20*BAR)
    bed=mix.repeat(mix.load('ambient'),len(t),11)
    # The movement selection gets breathing space, then a building ostinato.
    change=np.interp(t*fps,[0,32,45,76,108,136,260,307,360,450,485,509,526],
                     [.58,.56,.78,.85,.82,1,.95,1.02,1.1,1.05,1,.57,0])
    music=music*(change*.88)[:,None]+bed*(.135*smooth(t,end,end-.86))[:,None]
    fx=foley(shots,fps,length)
    stems=punctuation(fps,length,end)
    # Shared 60 ms gain reduction under the loudest hits, retaining stereo imaging.
    power=signal.oaconvolve(np.mean(fx*fx,axis=1),np.ones(1920)/1920,mode='same')
    gain=1-.22*smooth(power,.004,.025)
    master=s.fb(music*gain[:,None]+fx+stems,32,13900)
    master*=s.gate(t,.004,.76)[:,None]
    # Two measurements retain the dynamics while controlling true peaks on AAC.
    measured=lufs(master)
    scale=10**((-15-measured)/20)
    for _ in range(2):
        result=.773*np.tanh(master*scale/.773)
        measured=lufs(result)
        if abs(measured+15)<.1:break
        scale*=10**((-15-measured)/20)
    print(f'Integrated {measured:.1f} LUFS, sample peak {20*np.log10(abs(result).max()):.1f} dBFS',flush=True)
    subprocess.run(['ffmpeg','-loglevel','error','-nostdin','-y','-f','f32le','-ar',str(R),'-ac','2',
                    '-i','pipe:0','-filter_threads','1','-af','aresample=48000:resampler=soxr',
                    '-c:a','pcm_s24le',str(path)],check=True,input=result.astype('<f4').tobytes())
