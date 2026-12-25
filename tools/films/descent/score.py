"""The Descent: a 96 BPM score cut to the frame, with the game's own effects.

The house phrase, D A F E-flat D, starts on a lone psaltery at the first stair.
It passes to low strings in the crypt, an anvil in the foundry and the choir in
the court. Everything is synthesized by tools/score.
"""
import json,re,sys,subprocess
from fractions import Fraction
from functools import lru_cache
from plan import REPO,WORK,CUT,SHOTS,FPS,LENGTH,when
sys.path.insert(0,str(REPO/'tools/score'))
import synth as s
from synth import np,signal,Track,R,seed,gate,tline,hz,smooth,rms,noise
from score import legato
from mix import load,repeat
BEAT,BAR=.625,2.5
seed(90210)

@lru_cache(None)
def bow(note,d):return legato(note,d,False,3,.9)
@lru_cache(None)
def choir(note,d):return legato(note,d,True,4,.8)
@lru_cache(None)
def spic(note):
    x=legato(note,.3,False,2,1);t=tline(len(x)/R)
    return x*np.exp(-t/.1)[:,None]*1.5
@lru_cache(None)
def pluck(note):return s.psaltery(note,2.4,1)
@lru_cache(None)
def skin(f,d=1.):return s.drum(f,d,.9)
def horn(note,d):
    t=tline(d);f=hz(note);bend=.05*s.wave(t,4.6)+.012*s.flutter(t,9)
    swell=.45+.55*smooth(t,0,min(.5,d*.6))
    line=sum(a*(swell**(k*.35))*s.wave(t,k*f,k*bend+.38*k) for k,a in enumerate((0,.93,.62,.42,.31,.2,.13,.08,.05)))
    return np.tanh(1.1*line)*gate(t,.05,min(.3,d*.4))*swell
def boom(f=41,d=2.6):
    t=tline(d)
    return np.tanh(1.6*(s.chirp(t,f*2.6,f,.06)*np.exp(-t/(d*.26))+.35*noise(len(t),60,420)*np.exp(-t/.12)))*gate(t,.002,.4)
def anvil(f=930,d=1.1):
    t=tline(d)
    return sum(a*s.wave(t,f*k,k)*np.exp(-t/(d*e)) for k,a,e in ((1,.5,.3),(1.51,.4,.22),(2.32,.34,.16),(3.17,.26,.1),(4.41,.2,.07)))*gate(t,.001,.2)+.2*noise(len(t),2400,11000)*np.exp(-t/.012)
def riser(d):
    t=tline(d);k=t/d
    x=noise(len(t),300,2600)*k**3*.6+noise(len(t),2600,9000)*k**5*.5
    x+=s.wave(t,0,2*np.pi*np.cumsum(70*2**(2*k))/R)*k**2*.4
    return x*gate(t,.02,.012)
def rumble(d):
    t=tline(d)
    return (noise(len(t),28,110)+.25*noise(len(t),110,500))*np.sin(np.pi*np.clip(t/d,0,1))**.7*gate(t,.1,.3)

def score():
    low,air,hits,small=Track(LENGTH),Track(LENGTH),Track(LENGTH),Track(LENGTH)
    pad=lambda t,notes,d,v,voice=False:[(air if voice else low).add(t,(choir if voice else bow)(n,d),v/len(notes)**.5) for n in notes]
    def phrase(t,step,notes,v,f=pluck,track=small,pan=.12):
        for i,n in enumerate(notes):
            if n:track.add(t+i*step,f(n),v,pan*(-1)**i)
    def brass(t,notes,d,v):
        for i,n in enumerate(notes):low.add(t,horn(n,d),v/len(notes)**.6,(-.3,.3,0)[i%3])
    def hit(t,v=1.):
        hits.add(t,boom(),.62*v);hits.add(t,skin(58,1.4),.5*v);hits.add(t,skin(83),.26*v,.3)
    # One bar of drums, in eighths. X is the great skin, x the smaller one.
    def drums(t,bars,text,v=1.,clang=None):
        for b in range(bars):
            for i,c in enumerate(text):
                at=t+b*BAR+i*BAR/len(text)
                if c=='X':hits.add(at,skin(56,1.2),.5*v,-.1);hits.add(at,boom(46,1.1),.22*v)
                if c in 'xo':hits.add(at,skin(98 if c=='x' else 134,.55),(.26 if c=='x' else .16)*v,.35 if i%4 else -.35)
                if clang and i in clang:hits.add(at,anvil(930 if i%3 else 760),.13*v,.45)
    def drive(t,bars,roots,v=.3):
        # Low strings in sixteenths, turning on the phrase's flat second.
        figure=(0,0,12,0,1,0,7,0,0,0,12,0,8,7,1,0)
        for b in range(bars):
            for i,k in enumerate(figure):
                r=roots[b%len(roots)]
                low.add(t+b*BAR+i*BAR/16,spic(r+k),v*(1.25 if i%4==0 else .85),-.25)
                if i%2==0:low.add(t+b*BAR+i*BAR/16,spic(r+k+12),v*.45,.3)

    # Stairs. A bell under the water, then the phrase alone.
    for t,v in ((.15,.34),(when('heroes'),.26),(when('crypt'),.34)):air.add(t,s.bell(73.4,7),v)
    pad(0,(26,38),10.4,.34)
    phrase(when('heroes')+BEAT,BEAT,(62,69,65,63,62),.24)
    pad(when('heroes',45),(50,57),4.4,.13,True)
    pad(when('crypt'),(50,57,62),4.,.24,True)
    phrase(when('crypt')+BEAT,BEAT/2,(74,81,77,75,74,69,65,63),.15)
    small.add(when('plough')-2.3,riser(2.3),.17)
    # Crypt
    t=when('plough');hit(t,1.1)
    drive(t,2,(38,38));drums(t,2,'X.x.X.xxX.x.Xxxx')
    for f in ('plough','heron','toll'):brass(when(f),(50,57),.9,.26)
    # Halls. A struck note on each new plan, climbing.
    ladder=(62,63,65,69,70,74,75,77,81,82,86,87)
    for i,n in enumerate(ladder):
        t=when(f'hall-{i+1}')
        small.add(t,pluck(n),.24+.008*i,.4*(-1)**i);hits.add(t,skin(92+5*i,.6),.3)
    pad(when('hall-1'),(38,45),5.,.24);pad(when('hall-5'),(62,69),2.6,.18,True)
    small.add(when('othrak')-2.4,riser(2.4),.24)
    # Othrak
    t=when('othrak');hit(t,1.2);hits.add(t,rumble(3.4),.2)
    brass(t,(38,45,50),1.8,.42);brass(t+BAR*.75,(39,46,51),1.8,.44)
    pad(t,(50,57,62,65),3.7,.3,True);drums(t+BAR/2,1,'X...X...X.x.Xxxx')
    t=when('gravefall');drive(t,1,(38,));drums(t,1,'X.xxX.xxX.xxXxxx',1.1);brass(t,(50,53,57),1.6,.34)
    drive(t+BAR,1,(38,));brass(when('burial'),(51,55,58),1.6,.36)
    drums(when('burial'),1,'X.xxX.xxXxxx....',1.1)
    # Foundry. The same phrase, beaten.
    t=when('foundry');hit(t,1);drive(t,2,(34,34));drums(t,2,'X..xX..xX..xX.xx',.95,(2,4,7,10,12,15))
    pad(t,(46,53,58),2.6,.24,True);brass(t,(46,53),1.6,.3)
    for f in ('slag','ember'):brass(when(f),(46,50,53),.8,.26)
    # Four puzzles, four plucks of the phrase
    for i,(f,n) in enumerate((('sigil',62),('brazier',69),('plate',65),('vault',63))):
        t=when(f);small.add(t,pluck(n),.34,.2*(-1)**i);small.add(t,pluck(n+12),.18,-.2*(-1)**i)
        small.add(t+.62,s.bell(hz(n+12),2.),.09)
        hits.add(t,skin(74,1.),.32);hits.add(t+BEAT,skin(98,.6),.2);pad(t,(n-24,n-12),1.4,.2)
    # Between floors
    t=when('gift');pad(t,(38,50),5.1,.2);pad(t,(57,62),4.8,.12,True)
    phrase(t+.3,BEAT,(62,69,65,63,62,None,57),.25)
    small.add(when('cindermane')-2.,riser(2.),.26)
    # Cindermane
    t=when('cindermane');hit(t,1.3);hits.add(t,rumble(3.),.18)
    brass(t,(34,46,53),1.5,.42);brass(t+BAR*.6,(36,48,55),1.5,.44);pad(t,(53,58,62,65),3.1,.3,True)
    drums(t+BEAT,1,'X.x.X.x.X.xxXxxx',1,(0,4,8,12))
    t=when('firebrand');drive(t,1,(38,));drums(t,1,'X.xxX.xxX.xxXxxx',1.1,(2,6,10,14));brass(t,(50,53,57),1.6,.34)
    t=when('wildfire');hit(t,.9);drive(t,1,(39,));drums(t,1,'X.xxX.xxXxxxXxxx',1.15,(2,6,10,14));brass(t,(51,55,58),2.1,.4)
    # Court. The choir takes the phrase.
    t=when('court');hit(t,1);pad(t,(38,45),5.,.28)
    for i,n in enumerate((74,81,77,75,74,77,75,74)):air.add(t+i*BEAT,choir(n,.95),.16)
    pad(t,(50,57,62),2.7,.22,True);pad(t+BAR,(51,58,63),2.5,.24,True)
    drums(t+BAR,1,'X.x.X.x.X.xxXxxx');drive(t+BAR,1,(39,))
    small.add(when('hush')-1.3,riser(1.3),.2)
    air.add(when('hush')+.04,s.bell(73.4,5),.42)
    # The Hollow King
    t=when('shroud');hit(t,1.3);hits.add(t,rumble(3.6),.22)
    brass(t,(26,38,45,50),1.8,.46);brass(t+BAR*.75,(27,39,46,51),1.8,.48);pad(t,(50,57,62,65,69),3.8,.38,True)
    drums(t+BAR/2,1,'X...X...X.x.Xxxx')
    t=when('tempest');roots=(38,39,34,36,38)
    drive(t,4,roots,.34);drums(t,4,'X.xxX.xxX.xxXxxx',1.15,(4,12))
    for f,c in (('tempest',(50,57,62)),('throne',(51,58,63)),('devour',(46,53,58)),('king',(48,55,60)),('decree',(50,57,62))):
        hit(when(f),.8);brass(when(f),c,1.5,.42);pad(when(f),tuple(n+12 for n in c),SHOTS[f]['n']/FPS+.1,.34,True)
    # Each new body rises on the second half of its own shot.
    for f in ('throne','king'):
        mid=when(f)+(.46-SHOTS[f]['lo'])/(SHOTS[f]['hi']-SHOTS[f]['lo'])*SHOTS[f]['n']/FPS
        hits.add(mid-.1,rumble(2.2),.22);hit(mid+.25,.9);brass(mid+.25,(38,50,57) if f=='throne' else (39,51,58,63),1.5,.42)
    small.add(when('title')-2.6,riser(2.6),.3)
    # Everything stops on the cut. Then the title.
    stop=when('title');fade=np.arange(len(low.x))/R
    for track in (low,air,hits,small):track.x*=(1-smooth(fade,stop-.02,stop+.02))[:,None]
    t=when('title',14);hit(t,1.4);air.add(t,s.bell(73.4,7),.6);air.add(t,s.bell(146.8,6),.24)
    pad(t,(26,38,45),5.8,.34);pad(t,(50,57,62),5.6,.2,True)
    phrase(t+BEAT*2,BEAT,(62,69,65,63,62),.24)
    low.reverb(.2,1);air.reverb(.42,2);hits.reverb(.17,2);small.reverb(.36,2)
    return low.x*.8+air.x*.9+hits.x+small.x

def foley():
    track=Track(LENGTH);duck=np.ones(len(track.x))
    cues=json.loads((WORK/'cues.json').read_text())
    t=np.arange(len(track.x))/R
    for shot in CUT['shots']:
        c=cues.get(shot['key'])
        if not c:continue
        lo,hi=shot.get('lo',0),shot.get('hi',1);span=shot['n']/FPS
        pace=(hi-lo)*c['length']/span
        for q in c['cues']:
            at=(q['at']/c['length']-lo)/(hi-lo)*span;rate=q.get('rate',1)
            x=load(q['key'])
            if abs(rate-1)>.01:
                f=Fraction(1/rate).limit_denominator(60);x=signal.resample_poly(x,f.numerator,f.denominator,axis=0)
            if at<0:x=x[round(-at*R):].copy();n=min(len(x),500);x[:n]*=np.linspace(0,1,n)[:,None];at=0
            # Let the ring of each blow pass lightly under the next cut.
            tail=np.arange(len(x))/R;x=x*(1-.85*smooth(tail,span-at,span-at+.35))[:,None]
            track.add(when(shot['key'])+at,x,1.05*q['level'])
        contact=when(shot['key'])+(.46-lo)/(hi-lo)*span
        duck=np.minimum(duck,1-.3*smooth(t,contact-.08,contact+.03)*(1-smooth(t,contact+.15,contact+.8)))
    for f in ('othrak','cindermane','shroud'):
        track.add(when(f)+.05,load('ruin'),.8);track.add(when(f)+1.1,load({'othrak':'toll','cindermane':'ember','shroud':'lightning'}[f]),.7)
    track.add(when('gift',72),load('select'),1.);track.add(when('gift',96),load('confirm'),1.)
    bed=repeat(load('ambient'),len(track.x))
    level=np.interp(t,(0,1.5,9,10.5,when('title'),when('title')+.1,LENGTH-2,LENGTH),(0,.55,.55,.16,.16,.45,.45,0))
    return track.x+bed*level[:,None],duck

def shelf(x,amount,corner=1900):
    """Open the top of the drums and bows without touching their weight."""
    return x+amount*signal.sosfilt(signal.butter(1,corner,btype='highpass',fs=R,output='sos'),x,axis=0)

music=score();effects,duck=foley()
music=shelf(music*(10**(-19/20)/rms(music)),1.1)
t=np.arange(len(music))/R
# The stair, the page between floors and the last landing stay quiet, so the
# drums have somewhere to arrive from.
g=.02
levels=[(0,.40),(when('crypt'),.44),(when('plough')-g,.62),(when('plough'),1.),(when('hall-1')-g,1.),(when('hall-1'),.7),
 (when('othrak')-g,.95),(when('othrak'),1.08),(when('sigil')-g,1.),(when('sigil'),.8),(when('gift')-g,.8),(when('gift'),.5),
 (when('cindermane')-g,.62),(when('cindermane'),1.1),(when('court')-g,1.),(when('court'),.85),(when('hush')-g,1.),(when('hush'),.55),
 (when('shroud')-g,.55),(when('shroud'),1.12),(when('title')-g,1.2),(when('title'),1.25),(LENGTH,.7)]
music*=np.interp(t,*zip(*levels))[:,None]
x=music*duck[:,None]+effects*.8
x*=smooth(t,LENGTH,LENGTH-1.6)[:,None]
x=signal.sosfilt(signal.butter(2,28,btype='highpass',fs=R,output='sos'),x,axis=0)
WORK.mkdir(parents=True,exist_ok=True)
raw=np.ascontiguousarray(x,'<f4').tobytes()
source=['-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0']
glue='acompressor=threshold=-12dB:ratio=1.8:attack=18:release=160'
def loud(extra):
    out=subprocess.run(['ffmpeg','-hide_banner','-nostats',*source,'-af',glue+extra+',ebur128','-f','null','-'],input=raw,stderr=subprocess.PIPE,check=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',out)[-1])
# One fixed gain and a limiter. A loudness rider would level the quiet scenes.
gain=-15.2-loud('')
subprocess.run(['ffmpeg','-v','error','-y',*source,'-af',f'{glue},volume={gain:.2f}dB,aresample=48000,alimiter=limit=.80:attack=4:release=70:level=0',
 '-ar','48000','-c:a','pcm_s16le',str(WORK/'score.wav')],input=raw,check=True)
print('score.wav',round(LENGTH,3),f'gain {gain:.1f} dB')
