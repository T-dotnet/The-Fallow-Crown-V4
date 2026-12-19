"""Both Banks, an original 48-bar score and Foley pass for The Company.

Three dotted-quarter phrases answer one another in different registers.
The low strings keep the cadence of the oars. The last three seal breaks
interrupt that rhythm before the whole choir answers the opening chime.
All instruments and effects are local to the game, synthesized in Python.
"""
import json,sys
from fractions import Fraction
from functools import lru_cache
from plan import REPO,WORK,BELL,FPS,at,LENGTH,BELL_CLIPS,START,DURATION,event_clip
sys.path.insert(0,str(REPO/'tools/score'))
import synth as s
import effects as fx
from synth import np,signal,Track,R,seed,fb,gate,tline,stereo,hz,smooth,unit,rms
from score import legato
from mix import load,repeat,schedule,ALIAS,NOMINAL
from scipy.io.wavfile import write
BAR=1.5
seed(57209)

def trim(x,target):
    return x*(10**(target/20)/rms(x))

def weight(track,knots):
    times=np.arange(len(track))/R
    return track*np.interp(times,*zip(*knots))[:,None]

@lru_cache(maxsize=96)
def bow(note,d,voice=False):
    return legato(note,d,voice,2 if not voice else 3,.83)

@lru_cache(maxsize=40)
def pluck(note):
    return s.psaltery(note,1.76,.94)

@lru_cache(maxsize=15)
def skin(freq):
    return s.drum(freq,.91,.89)

def sub(note,d):
    t=tline(d)
    f=hz(note)
    return gate(t,.047,.263)*(s.wave(t,f)+.25*s.wave(t,2*f)+.079*s.wave(t,3*f))

def horn(note,d):
    t=tline(d)
    f=hz(note)
    bend=.054*s.wave(t,4.6)+.012*s.flutter(t,9)
    line=sum(a*s.wave(t,k*f,k*bend+.38*k) for k,a in enumerate((0,.93,.58,.32,.247,.13,.084,.032)))
    return np.tanh(.94*line+.023*s.noise(len(t),280,2320))*gate(t,.086,.2)

def score():
    body=Track(LENGTH)
    rhythm=Track(LENGTH)
    # D minor with E-flat in the bell/guard phrases. The upper parts use
    # contrary motion so the low repeated fifth stays clear on small speakers.
    roots=[38,38,38,34,41,36,38,38,34,36,38,33,
           38,34,41,36,38,36,34,33,38,39,38,38,
           34,36,38,39,38,38,38,39,38,36,34,33,
           38,39,34,36,38,39,33,33,38,38,34,38]
    voicing={38:[50,57,65],34:[46,53,62],41:[48,57,65],
             36:[48,55,64],33:[45,52,61],39:[51,58,67]}
    for bar,root in enumerate(roots):
        when=bar*BAR
        bass,middle,top=voicing[root]
        large=bar in range(24,28) or 32<=bar<44
        rest=bar in (0,1,7,21,22,28,29,30,31,44,47)
        if bar in (0,1,28,29,47):
            body.add(when,sub(root,1.88),.074)
            continue
        body.add(when,sub(root,1.656),.132 if large else .096)
        body.add(when-.06,bow(bass,1.84),.095 if large else .062)
        if not rest:
            body.add(when+.04,bow(middle,1.73),.061 if large else .039)
        if (bar%2==0 and 8<=bar<22) or large:
            body.add(when+.057,bow(top,1.76,True),.07 if large else .053)
        if 2<=bar<=27 and not rest:
            # Finger tremolo, with the answer coming from the other bank.
            motif=[bass+12,middle+12,top,None,middle+12,top+7] if bar%2==0 else [top,middle+12,None,top-5,bass+12,None]
            for j,note in enumerate(motif):
                if note is None or (j>3 and bar<5):continue
                rhythm.add(when+j*.25+s.ran(-.009,.008),pluck(note),(.218 if j in (0,3) else .107),(.41 if j%2 else -.37))
        if not rest and 6<=bar<44:
            pulses=(0,3) if not large else ((0,2,3,5) if bar%2==0 else (0,1,3,4,5))
            for j in pulses:
                pos=when+j*.25
                accent=j==0 or j==3
                g=(.319 if j==0 else .203 if j==3 else .097)*(.7 if bar<12 else 1)
                rhythm.add(pos,skin(60 if j==0 else 85 if accent else 142),g,.077 if j%2 else -.08)
                if large:
                    rhythm.add(pos+.018,horn(bass,.219),.087 if accent else .062,-.14)
                    rhythm.add(pos+.007,bow(middle,.314),.11 if accent else .061)
                    if j in (2,5):rhythm.add(pos,pluck(middle+12),.191,.32)
        if bar in (3,6,9,13,16,19,23,26,32,36,40):
            rhythm.add(when,s.bell(hz(top),2.72,.12),.078,.29 if bar%2 else -.29)
    # A new six-note refrain, passed from viol to wordless voices.
    for loc,chorus,vol in [(2.25,False,.079),(13.50,False,.105),(20.25,True,.088),(27,True,.102),
                          (36.75,True,.13),(48,False,.088),(54,True,.106),(60,True,.125)]:
        for i,(note,delta,d) in enumerate([(69,0,.91),(65,.75,.73),(62,1.25,1.18),(63,2.25,.78),(62,2.75,1.64),(57,4.25,1.37)]):
            if loc==36.75 and i>4:break
            body.add(loc+delta,bow(note,d,chorus),vol*(1 if i in (0,2,4) else .77))
    for pos,note,d,g in [(0,38,2.38,.13),(32.83,50,2.5,.14),(35.25,45,2.05,.121),
                         (38.13,38,3.54,.20),(42.44,50,2.43,.107),(45,39,3.24,.148),
                         (48,38,1.85,.135),(54,36,1.51,.132),(60,38,2.5,.151),
                         (63.0,33,2.99,.18)]:
        body.add(pos,horn(note,d),g,-.12)
        body.add(pos+.046,horn(note+7,d-.115),g*.61,.24)
    end=at('crown')
    for note in [38,45,50,57,62,65,69]:
        body.add(end+.035*(note-38)/6,bow(note,3.761,note>=50),.119 if note in [38,57,62] else .082)
    for i,note in enumerate([62,69,65,63,62]):
        rhythm.add(end+.22+i*.391,pluck(note+12),.23 if i in [0,4] else .12,(-.37 if i%2 else .37))
    music=s.space(body.x,.257,2)+s.space(rhythm.x,.131,1)
    return weight(trim(music,-19.1),[(0,.33),(1,.57),(2.3,.75),(5.5,.72),(9,1),(18,.85),
       (19.9,.92),(21,.85),(27.5,1.1),(32,.92),(33,.61),(34,.83),(36.6,1),(37.36,.74),
       (38.4,.85),(39.55,.98),(40.2,.78),(42.15,.85),(42.7,.45),(44.8,.59),
       (46.54,.96),(47.96,.68),(49.25,.83),(57.92,.88),(63.8,.94),(65.93,1.03),(66.47,.26),
       (66.86,1.13),(69.87,.82),(71.65,.18),(72,0)])

def native(timeline):
    out=Track(LENGTH)
    for item in schedule(timeline):
        key=item.get('key',item.get('kind'))
        key=ALIAS.get(key,key)
        a=load(key)
        nominal=NOMINAL.get(key,1)
        duration=item.get('duration') or nominal
        rate=item.get('rate',nominal/duration if duration>.45 else 1)
        a=a[round(R*item.get('offset',0)):]
        if abs(rate-1)>.001:
            fraction=Fraction(1/float(rate)).limit_denominator(120)
            a=signal.resample_poly(a,fraction.numerator,fraction.denominator,axis=0)
        if item.get('offset'):
            a=a.copy();a[:512]*=np.linspace(0,1,512)[:,None]
        out.add(item['time'],a,item.get('gain',1))
    return out.x

def foley():
    stage=Track(LENGTH)
    cues=[]
    def cue(key,when,gain=1,**kwargs):
        cues.append(dict(key=key,time=when,gain=gain,**kwargs))
    # Native resolver attack/defence and break cues track the uncut source frames.
    if (BELL/'events.json').exists():
        for item in json.loads((BELL/'events.json').read_text()):
            frame=round(item['time']*FPS)
            name=event_clip(frame)
            if name:
                adjusted=item['time']+(START[name]-BELL_CLIPS[name])/FPS
                cues.append({**item,'time':adjusted,'gain':.957})
    else:
        for name,key in [('toll','toll'),('counter','slam'),('bolt','lightning'),('incense','incense'),('fist','strike'),('halo','strike'),('censer','lightning'),('judgment','judgment')]:
            cue(key,at(name))
        cue('counter',at('counter'))
        for name in ['fist','halo','censer']:cue('break',at(name,DURATION[name]/FPS*.46))
    # The Dry Boot, contract coin and tile choices.
    for name in ['market','ivo','ivo-joined','ana','march-forecast','arrow-forecast','mend-forecast','frost-forecast','ward-forecast']:
        pos=at(name,DURATION[name]/FPS-.16)
        hire=name in ('ivo','ana')
        cue('confirm' if hire or 'forecast' in name else 'select',pos,.82)
        if hire:fx.clink(stage,pos+.094,.067,6,.35)
    # C6 is stone. Only Sela reaches the planks on D6.
    for name,steps in [('advance',('move','move')),('advance-sela',('move','move','plank'))]:
        for i,surface in enumerate(steps):
            cue(surface,at(name,.126+.34*i),.71,rate=1-.042*i)
    cue('arrow',at('arrow'),1.03,duration=1.75)
    cue('arrow',at('ambush',-.099),1.02,rate=1.035)
    cue('poison',at('ambush',.754),.54)
    cue('lantern',at('mend',.20),1.17,rate=.784)
    cue('frost',at('frost'),1.15,duration=2.25)
    for i,name in enumerate(['archer','healer','mage','guard','basilica','crown']):
        t=at(name)
        fx.air(stage,t-.351,.447,.033 if i<4 else .06,(-1)**i)
        note=[69,65,63,62,50,62][i]
        stage.add(t+.014,s.bell(hz(note),2.351,.18),.061 if i<4 else .092,-.34 if i%2 else .34)
    # Tovin's oar, a bow wave, nine lamps lighting in order, then the
    # submerged blade, wake, and final glint at the apex of Mara's ward.
    o=at('oath');p=lambda pct:o+pct*5.1
    cue('guard',p(.068),.78)
    fx.air(stage,p(.093),.381,.044)
    t=p(.16)
    stage.add(t,fx.plate(282,.382,True),.18)
    stage.add(t+.006,skin(60),.493)
    stage.add(t+.011,s.bell(hz(45),3.7),.155,-.15)
    fx.drops(stage,t,.654,53,.067)
    for j in (0,1):
        q=tline(2.07)
        wave=(s.noise(len(q),78,421)+.52*s.noise(len(q),513,1615)+.19*s.noise(len(q),1750,7621))*gate(q,.456,.778)
        stage.add(p(.193)+j*.086,stereo(wave,(q/q[-1]-.5)*1.02+(j-.5)*.51),.019)
    fx.drops(stage,p(.222),1.47,90,.042)
    for i,note in enumerate([74,77,81,84,86,84,81,77,74]):
        fx.chime(stage,p(.315+.026*i),.028 if i!=4 else .047,hz(note),1.469,(i-4)*.17)
    fx.air(stage,p(.491),.494,.052,-1)
    t=p(.58)
    cue('wade',t,.83,rate=.797)
    stage.add(t,skin(85),.307,.09)
    fx.drops(stage,t,.691,91,.066)
    fx.air(stage,t+.05,.655,.038,-1)
    for i in range(7):
        stage.add(p(.623+.016*i),pluck([62,69,74,77,81,86,89][i]),.075,.62-i*.18)
    cue('beacon',p(.602),.66)
    fx.snow(stage,p(.716),.037,.73,34)
    fx.chime(stage,p(.817),.089,hz(74),1.529)
    # The three seals interrupt the march. Their identities carry into the
    # outro as a low–middle–high toll over the last chord.
    for i,name in enumerate(['fist','halo','censer']):
        pos=at(name,DURATION[name]/FPS*.46)
        stage.add(pos,s.bell(hz([38,50,57][i]),1.421),.088,(i-1)*.34)
    for pos in [at('quay'),at('basilica'),at('crown')]:
        stage.add(pos,skin(60),.374)
        th=tline(1.81)
        stage.add(pos,s.chirp(th,115,41,.108)*gate(th,.007,.77)*np.exp(-th*2.52),.134)
    stage.add(at('crown',.052),s.bell(hz(50),4.61,.511),.165)
    stage.add(at('crown',.732),s.bell(hz(69),2.945,.08),.043,.29)
    cue('wade',2.55,.61,rate=.764)
    fx.drops(stage,2.35,2.57,126,.037)
    live=native(cues)
    custom=s.space(stage.x,.16,1)
    return live+custom

def render():
    print('Composing the string and choral parts',flush=True)
    music=score()
    print('Placing the game cues and Foley',flush=True)
    action=foley()
    ambient=repeat(load('ambient'),len(music),7.2)
    ambient=weight(ambient,[(0,.11),(2.53,.61),(5.28,.37),(12,.25),(38,.18),(42,.31),(47,.12),(65,.056),(72,0)])
    mixed=music+.914*action+ambient
    print('RMS',*[round(rms(x),4) for x in (music,action,ambient,mixed)],flush=True)
    # Linked stereo gain reduction, leaving space for AAC intersample peaks.
    mixed=fb(mixed,31,0)
    env=signal.sosfilt(signal.butter(1,8,fs=R,output='sos'),np.max(abs(mixed),axis=1))
    gain=np.maximum(1,env/.157)**-.47
    mixed*=gain[:,None]
    mixed=.838*np.tanh(trim(mixed,-16.22)/.838)
    mixed=weight(mixed,[(0,0),(.061,1),(71.35,1),(71.996,0)])
    snd=signal.resample_poly(mixed,3,2,axis=0)
    print('Peak',round(abs(snd).max(),3),'level',round(20*np.log10(rms(snd)),2),flush=True)
    write(WORK/'both-banks.wav',48000,np.int16(np.clip(snd,-.98,.98)*32767))
if __name__=='__main__':render()
