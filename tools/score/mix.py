"""Reconstruct the native sound mix against actual battle capture timestamps.

python3 tools/score/mix.py events.json LENGTH_IN_SECONDS output.wav [--offset MUSIC_SECONDS]
events.json is a list of {time: seconds, key: cue name, duration: optional seconds}
or a dict containing that list under 'events'. Use a separate 'defeat' event when
a unit falls, or include the event's defeated array for automatic synchronization. The optional offset selects a starting point in the continuous score.
"""
import argparse,json,subprocess
from fractions import Fraction
from functools import lru_cache
from synth import np,signal,OUT,R,smooth
from bell import NOMINAL as BELL

NOMINAL=dict(move=.37,jump=1.26,strike=1.45,bash=1.51,lightning=2.08,frost=1.86,
             ember=1.73,beacon=2.28,charge=1.52,spear=1.59,arrow=1.58,parry=1.62,
             dodge=1.35,counter=1.88,defeat=1)
WALK=('move','enemy-move','plank','skate','wade','hoof','earth','powder')
NOMINAL.update(dict.fromkeys(WALK,.37))
NOMINAL.update(BELL)
NOMINAL.update({'vesna':5.8, 'vesna-fast':2.9, 'arrow-fast':.79, 'counter-fast':.94})
ALIAS={'spit':'arrow','death':'defeat','enemy-burn':'burn','enemy-strike':'spear',
       'lunge':'strike','rally':'lantern','renew':'lantern','tempest':'lightning',
       'sunburst':'ember','sanctuary':'beacon'}
UI=('select','confirm','cancel')
@lru_cache(maxsize=40)
def load(key):
    if not key.replace('-','').isalpha():raise ValueError('Invalid cue '+key)
    file=OUT/(key+'.mp3')
    if not file.exists():raise ValueError('Unrecognized cue '+key)
    raw=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(file),'-ac','2','-ar',str(R),'-f','f32le','pipe:1'])
    return np.frombuffer(raw,'<f4').reshape(-1,2)
def repeat(x,n,offset=0):
    p=round(R*offset)%len(x)
    return np.tile(x,((n+p+len(x)-1)//len(x),1))[p:p+n]
def schedule(timeline):
    """Expand game events with the same timing and terrain as live playback.
    Separate module contexts allow one video to cover several campaign maps.
    Raw key-only sound lists continue to work without Node.
    """
    plans = [[{}] for cue in timeline]
    groups = {}
    for i, cue in enumerate(timeline):
        key = cue.get('key', cue.get('kind'))
        if cue.get('linked') or not (cue.get('path') or cue.get('defeated') or
            cue.get('attack') or key == 'vesna' or key in BELL or cue.get('kind')):
            continue
        frame = cue.get('frame') or {}
        boss = frame.get('boss') or cue.get('boss')
        thresher = frame.get('thresher') or cue.get('thresher')
        board = 'thresh' if thresher else 'bell' if boss else frame.get('road') or cue.get('road') or 'glassfen'
        groups.setdefault(board, []).append(i)
    script="""import {readFileSync} from 'node:fs';
const {board,events}=JSON.parse(readFileSync(0,'utf8'));
globalThis.location={search:'?battle='+encodeURIComponent(board)};
const {eventCues}=await import('./audio.mjs');
console.log(JSON.stringify(events.map(e=>eventCues(e,e.duration))));"""
    for board, indices in groups.items():
        data = dict(board=board, events=[timeline[i] for i in indices])
        result = json.loads(subprocess.check_output(
            ['node','--input-type=module','-e',script],cwd=OUT.parent,
            input=json.dumps(data).encode()))
        for i, layers in zip(indices, result):
            plans[i] = layers
    for cue, layers in zip(timeline, plans):
        at = cue.get('time',cue.get('start',cue.get('at')))
        if not isinstance(at,(float,int)):
            raise ValueError('Missing cue time '+str(cue))
        for layer in layers:
            entry = {**cue, **layer}
            entry['time'] = at + layer.get('delay',0)
            entry['gain'] = cue.get('gain',1) * layer.get('gain',1)
            yield entry


def mix(timeline,seconds,file,offset):
    n=round(R*seconds)
    t=np.arange(n,dtype=np.float64)/R
    music=repeat(load('music'),n,offset)*.55+repeat(load('ambient'),n)*.245
    action=np.zeros_like(music)
    duck=np.ones(n,np.float32)
    step=0
    work=list(schedule(timeline))
    for cue in work:
        key=cue.get('key',cue.get('kind'))
        if not key:raise ValueError(str(cue))
        key=ALIAS.get(key,key)
        at=cue['time']
        nominal=NOMINAL.get(key,1)
        duration=cue.get('duration') or nominal
        walk=key in WALK
        count=min(16,max(1,int(duration/.37+.5))) if walk else 1
        rate=1 if walk or duration<.45 or key in UI+('win','loss') else np.clip(nominal/duration,.74,1.43)
        rate=cue.get('rate',rate)
        for i in range(count):
            src=load(key)
            trim=cue.get('offset',0)
            if trim>0:
                src=src[round(trim*R):]
            t0=at+i*duration/count
            if walk and 'rate' in cue:
                level=.74
            elif walk:
                rate=(.966,1.036,.993,1.062,.975,1.012)[step%6]
                step+=1
                level=.79 if step%2 else .68
            else: level=.88
            if abs(rate-1)>.0005:
                ratio=Fraction(1/float(rate)).limit_denominator(250)
                a=signal.resample_poly(src,ratio.numerator,ratio.denominator,axis=0)
            else:a=src
            if trim>.002:
                # Match Web Audio's click-free onset when entering partway
                # through the wind-up of a blocked or evaded boss attack.
                a=a.copy()
                count_in=min(len(a),round(.016*R))
                a[:count_in]*=np.linspace(0,1,count_in)[:,None]
            q=round(t0*R); start=max(q,0); stop=min(n,q+len(a))
            if stop>start:action[start:stop]+=a[start-q:stop-q]*(level*cue.get('gain',1))
        if key not in UI and not walk and not cue.get('linked'):
            begin=max(0,round((at-.12)*R));stop=min(n,round((at+duration+1.4)*R))
            if stop>begin:
                u=t[begin:stop]-at
                k=.54 if key in ['win','loss'] else .26
                env=smooth(u,-.10,.118)*(1-smooth(u,duration*.54,duration+1.03))
                duck[begin:stop]=np.minimum(duck[begin:stop],1-k*env)
    head=smooth(t,0,min(.32,seconds*.11));tail=smooth(t,seconds,seconds-min(1.11,seconds*.15))
    output=music*(duck*head*tail)[:,None]+action*smooth(t,seconds,seconds-min(.21,seconds*.12))[:,None]
    output=.902*np.tanh(output*1.41)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0',
      '-af','aresample=48000:resampler=soxr','-c:a','pcm_s16le',file],input=output.astype('<f4').tobytes(),check=True)
    print(f'{len(work)} cues mixed into {file}, duration {seconds:.3f}s, peak {np.max(np.abs(output)):.3f}')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('events')
    p.add_argument('seconds',type=float)
    p.add_argument('output')
    p.add_argument('--offset',type=float,default=0)
    args=p.parse_args()
    with open(args.events,encoding='utf8') as f:data=json.load(f)
    mix(data.get('events',[]) if isinstance(data,dict) else data,args.seconds,args.output,args.offset)
