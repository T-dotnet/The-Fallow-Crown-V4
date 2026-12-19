"""The Crossing · 25 bars for stone hall, hammered strings and antiphonal voices.

Run after capture.cjs has written events.json. The orchestra is synthesized with
the game's own instruments, in the same tuning (A = 436 Hz). The effects stem
comes from battle snapshots and the runtime sound scheduler. Nothing is written
to the game directory.
"""
import os
for name in ("OMP_NUM_THREADS","OPENBLAS_NUM_THREADS","MKL_NUM_THREADS"):
    os.environ[name]="1"
import json,sys,subprocess
from fractions import Fraction
from pathlib import Path
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src.parents[1]/"score"))
from synth import (R, Track,seed,tline,np,signal,fb,gate,noise,hz,chirp,ran,drum,
                   tint,smooth,bell,psaltery,rms,flutter)
from score import legato
from mix import schedule,load,repeat,NOMINAL,ALIAS,WALK,UI

folder=Path(os.environ.get("CROSSING","/tmp/films/crossing"))
folder.mkdir(exist_ok=True,parents=True)
cut=json.loads(subprocess.check_output(["node","-p",
    "JSON.stringify(require('./cut.cjs'))"],cwd=src))
duration=cut["frames"]/cut["fps"]
assert duration==62.5
seed(6270129)
B=2.5 # One bar at 96 bpm, exactly 60 frames
T=B/8
t=tline(duration)
db=lambda x:20*np.log10(x+1.e-10)

def score():
    viols,voices,hammers,skins=(Track(duration) for _ in range(4))
    # The first blow belongs to the spear. Its ringing shield sets off the
    # low bell, an octave of dulcimers and a descending cantor's response.
    form=[
      (0,38,45,50),(1,38,45,53),(2,34,41,50),(3,38,45,53),
      (4,34,41,50),(5,31,38,46),(6,38,45,53),(7,36,43,52),
      (8,39,46,55),(9,38,45,50),(10,38,45,53),(11,36,43,52),
      (12,34,41,50),(13,33,40,49),(14,39,46,55),(15,33,40,49),
      (16,38,45,53),(17,34,41,50),(18,41,48,57),(19,36,43,52),
      (20,31,38,46),(21,34,41,50),(22,33,40,49),(23,38,45,54)]
    # The low string section holds while the orchestra above it climbs.
    for b,root,fifth,third in form:
        first=.74 if b==0 else .19 if b==9 else -.072
        length=4.97 if b==23 else B-.57 if b in (8,15) else B+.07
        vol=.102 if b==9 else .17 if b<3 else .198 if b<16 else .217
        viols.add(b*B+first,legato(root,length,spread=3),vol)
        if b not in (0,9):
            viols.add(b*B+.045,legato(fifth,length-.18,spread=2),vol*.44)
        if b>=10 and b!=15:
            n=third if b<=15 else third+12
            viols.add(b*B+.21,legato(n,length-.23,spread=2),vol*(.26 if n>60 else .35))
    # A solo line breaks into antiphony on the job changes. The two voices
    # finally meet on the open fifth under the beacon.
    chant=[
       (0,5.55,50,5.3),(1,2.2,57,3.8),(1,5.6,53,3.2),
       (2,.5,51,2.5),(2,2.65,50,5.8),
       (3,.15,45,5.9),(3,6,50,2.6),(4,.3,53,4.2),(4,4,50,4),
       (5,.1,46,4.3),(5,4,43,4.3),(6,0,50,8),
       (7,0,48,4.2),(7,4,52,4.3),(8,0,51,6.8),
       (10,.1,50,4.3),(10,4,57,4.3),(11,.02,55,5.1),(11,5,52,3.2),
       (12,0,50,4.6),(12,4.1,46,4.2),(13,0,45,4.45),(13,4,49,4.4),
       (14,0,51,4.1),(14,4,55,4.1),(15,.1,52,3.9),
       (16,0,50,6.3),(16,6,53,2.25),(17,0,58,4.2),(17,3.9,53,4.5),
       (18,0,57,7.9),(19,.1,55,4.4),(19,4,60,4.4),(20,0,58,7.2),
       (21,0,53,3.4),(21,3,58,5.4),(22,0,57,4.1),(22,4,49,4),
       (23,.06,50,12.7)]
    upper=[
       (2,1.9,58,6.15),(3,0,57,7.5),(4,0,62,7.4),(5,.1,55,8.05),
       (6,0,57,8.1),(7,0,60,8.3),(8,.12,58,5.8),(9,5.3,57,3.2),
       (10,.1,62,6.3),(10,6,65,2.1),(11,0,64,5.7),(11,5,60,3.7),
       (12,0,62,5.25),(12,5,58,3.1),(13,.05,57,6.1),(13,6,61,2.2),
       (14,.07,63,7.7),(15,0,61,4.6),
       (16,0,62,4),(16,3.7,69,4.5),(17,0,65,4.2),(17,4,62,4.6),
       (18,.2,65,7.4),(19,0,64,4.1),(19,4.1,67,4.05),(20,0,62,8),
       (21,0,65,7.9),(22,0,64,4.6),(22,4,61,4.35),(23,0,62,11.7)]
    for line,top in ((chant,False),(upper,True)):
        for b,i,n,d in line:
            base=.104 if b<3 else .125 if b<9 else .144 if b<16 else .175
            sing=not top or b>=16
            target=voices if sing else viols
            target.add(b*B+(i-.13)*T,legato(n,(d+.15)*T,sing,3 if sing else 2),
                       base*(.51 if top else 1))
    print("Bows and choir",flush=True)
    # The psaltery begins alone. As the bridge floods it becomes a ticking
    # clock, alternating the hands to leave space for the actual game sounds.
    for b,i,p,g in [(0,5.57,62,.42),(1,.08,69,.31),(1,3.03,65,.32),
                    (1,5,63,.29),(2,0,62,.49),(2,3.5,53,.28),
                    (2,5.9,58,.21),(9,6.15,57,.22),(23,0,62,.4),
                    (23,.22,69,.26),(23,.47,74,.24),(24,.09,62,.22)]:
        hammers.add(b*B+i*T,psaltery(p,2.6),g,ran(-.28,.28))
    for b,root,fifth,third in form[3:23]:
        if b==9:continue
        tonic=root+12
        notes=[tonic,fifth+12,third+12,tonic+12,fifth+12,third+12,tonic+12,fifth+12]
        if b%2==0:notes[1],notes[5]=notes[5],notes[1]
        pattern=[0,3,5,6.5] if b<6 else [0,2,3,4,6,7] if b<9 else [0,1.5,3,4,5,6,7]
        if b in (8,15):pattern=[0,2,3,4]
        if b in (12,17,19,21):pattern=[0,1,2,3,4,5,6,6.5,7,7.5]
        for j,i in enumerate(pattern):
            at=b*B+i*T+ran(-.011,.011)
            n=notes[int(i)]
            g=(.193 if b<10 else .247)*(.91 if i in (0,3,6) else .58)
            hammers.add(at,psaltery(n,.87 if b>=10 else 1.53,.81),g,(-.29,.34)[j%2])
            if i==0 and b>=12:
                hammers.add(at+.023,psaltery(n+12,1.9),g*.54,.19)
        # A low pair of staccato bows drives the second half.
        if b>=10:
            pattern=[0,3,6] if b<16 else [0,1,3,4.5,6,7]
            for i in pattern:
                if b==15 and i>3:continue
                n=tonic if i in (0,3,6) else fifth+12
                a=legato(n,.327,spread=2)
                viols.add(b*B+i*T-.055,a,.108 if i in (0,3,6) else .069)
    for at,n,d,g in [(.775,38,4.74,.243),(1.72,62,2.8,.121),
                     (7.5,50,3.14,.186),(15,38,3.65,.17),(22.5,38,4.05,.161),
                     (30,50,2.3,.157),(39.84,50,4.2,.191),(42,58,2.41,.138),
                     (46,53,2.6,.126),(50,43,4,.146),(54.08,50,3.53,.12),
                     (57.5,38,4.87,.292),(57.65,57,4.12,.154),(60.02,62,2.27,.083)]:
        hammers.add(at,bell(hz(n),d),g,ran(-.22,.22))
    # Tuned frame drums give way to a cadence after the last blow.
    for b,root,fifth,third in form[3:]:
        if b==9:continue
        pattern=[0,3,6] if b<8 else [0,3] if b==8 else [0,1.5,3,4.5,6]
        if b in (6,12,16,19,21):pattern=[0,2,3,5,6,7,7.5]
        if b==15:pattern=[0,2]
        if b==22:pattern=[0,1,2,3,4,4.75,5.5,6,6.5,7,7.5]
        if b==23:pattern=[0]
        for i in pattern:
            power=(.39 if b<6 else .517 if b<10 else .58 if b<16 else .663)
            weight=1 if i==0 else .56 if i in (3,6) else .24
            if b==22 and i>3:weight=.39+.057*(i-3)
            at=b*B+i*T+ran(-.013,.012)
            pitch=hz(root)/1.382 if i==0 else ran(72,89) if weight>=.5 else ran(101,121)
            skins.add(at,drum(pitch,1.43 if i==0 else .746,.76),power*weight,ran(-.18,.18))
            if i==0:
                skins.add(at+.026,drum(pitch*1.52,1.013,.48),power*.36,-.35)
            if b>=10 and b<23:
                u=tline(.16)
                skins.add(at+.013,noise(len(u),3600,10700)*np.exp(-u/.043)*gate(u,.006,.02),
                          .025+weight*.014,ran(-.7,.7))
    for peak,d,g in [(1.74,1.56,.078),(7.5,2,.079),(15,2.5,.126),
                     (22.36,2.14,.129),(27.1,2.1,.084),(32.5,1.95,.104),
                     (39.82,2.73,.112),(44,1,.082),(48,1.41,.087),(50,1.84,.097),
                     (54.18,2.76,.141),(57.5,5,.173)]:
        u=tline(d)
        for side in (-.68,.68):
            metal=tint(len(u),[(1050,7600,.46),(3100,10300,.26),(520,1680,.19)])
            skins.add(peak-d*.44,metal*gate(u,d*.44,d*.56),g*.62,side)
    print("Dulcimers and drums",flush=True)
    hammers.echo(.3125,.163,3)
    mix=viols.reverb(.265,1)+voices.reverb(.487,2)+hammers.reverb(.45,2)+skins.reverb(.251,1)
    return fb(mix,36,13230)


def native():
    """Interpret live game events, including weapon impacts and terrain steps."""
    ev=json.loads((folder/"events.json").read_text())
    cuts=cut["reel"]
    byname={s["name"]:s for s in cuts}
    special=dict(clash=1.38,venom=1.16,bolt=1.14,footfall=1.24,return_=1.29,
                 bridge=1.18,charge=1.24,sidestep=1.17,lunge=1.21,beacon=1.05,reach=1.26)
    special["return"]=special.pop("return_")
    timeline=[]
    for s in cuts:
        if s["framing"] not in ("live","close","track","tide"):continue
        kind,_,to=s["key"].partition(".")
        e=next(e for e in ev[s["route"]] if e["kind"]==kind and (not to or e["to"]==to))
        timeline.append(dict(e,time=s["start"]/24,duration=s["n"]/24,gain=special.get(s["name"],1)))
    for key,at,offset,level in [
       ("select","grid",.04,.59),("select","preview",0,.85),
       ("confirm","footfall",-.074,.89),("select","magic",.015,.73),
       ("select","mark",.015,.92),("confirm","bolt",-.078,.75),
       ("select","conduit",0,.77),("confirm","current",-.08,.75),
       ("select","guard",0,.86),("select","riposte",0,.88),("guard","return",-.25,.71),
       ("select","warden",.02,.64),("select","cantor",0,.95),("confirm","sun",-.15,.67),
       ("select","duelist",.002,.95),("confirm","lunge",-.15,.67),
       ("select","last",.022,.88),("confirm","beacon",-.116,.8)]:
        timeline.append(dict(key=key,time=byname[at]["start"]/24+offset,gain=level))
    action=Track(duration)
    duck=np.ones(len(t))
    step=0
    cues=[]
    for cue in schedule(timeline):
        key=cue.get("key",cue.get("kind"))
        key=ALIAS.get(key,key)
        at=cue["time"]
        nominal=NOMINAL.get(key,1)
        d=cue.get("duration") or nominal
        walk=key in WALK
        rate=cue.get("rate",1 if walk or d<.45 or key in UI else np.clip(nominal/d,.74,1.43))
        if walk:
            rate=(.966,1.036,.993,1.062,.975,1.012)[step%6]
            step+=1
        g=cue.get("gain",1)
        src=load(key)[round(cue.get("offset",0)*R):]
        if abs(rate-1)>.0005:
            ratio=Fraction(1/float(rate)).limit_denominator(250)
            src=signal.resample_poly(src,ratio.numerator,ratio.denominator,axis=0)
        if cue.get("offset",0):
            j=min(len(src),round(.016*R));src[:j]*=np.linspace(0,1,j)[:,None]
        action.add(at,src,g)
        if key not in UI and not walk and not cue.get("linked"):
            start=max(0,round((at-.15)*R));stop=min(len(t),round((at+d+1.5)*R))
            u=t[start:stop]-at
            env=smooth(u,-.12,.15)*(1-smooth(u,d*.59,d+.63))
            duck[start:stop]=np.minimum(duck[start:stop],1-(.39 if key in ("counter","parry") else .28)*env)
        cues.append(dict(time=round(at,4),sound=key,gain=round(g,3),rate=round(rate,4)))
    (folder/"cues.json").write_text(json.dumps(sorted(cues,key=lambda x:x["time"]),indent=2))
    print(len(cues),"gameplay cues",flush=True)
    return action.x,duck

def location():
    world=Track(duration)
    world.add(0,repeat(load("ambient"),len(t),4.15),.41)
    # A rush of air into the establishing shot, rain over the crossing and
    # a second lighter wash of water under the retreating footfalls.
    for at,d,v in [(1.26,2.1,.033),(7.13,.73,.027),(14.54,.8,.034),(22.03,1.68,.041),
                   (39.14,1.26,.033),(43.73,.61,.038),(47.67,.66,.036),
                   (51.66,.58,.033),(56.48,2.24,.048)]:
        u=tline(d)
        sw=tint(len(u),[(146,580,.39),(513,1620,.42),(1300,4690,.34),(65,152,.24)])
        world.add(at,sw*gate(u,d*.44,d*.56),v,.84*np.cos(np.pi*u/d))
    for at,d in [(20.02,2.59),(54.68,3.98)]:
        u=tline(d)
        roar=tint(len(u),[(117,249,.42),(551,1037,.32),(1330,4170,.21)])
        world.add(at,roar*gate(u,.53,.42)*(.91+.15*flutter(u,6)),.041,.19)
        for _ in range(26):
            start=ran(.02,d-.22);p=tline(.112)
            pop=noise(len(p),630,ran(1800,6800))*gate(p,.0008,.042)*np.exp(-p/.007)
            world.add(at+start,pop,ran(.014,.079),ran(-.4,.51))
    u=tline(12.49)
    for pan in (.8,-.8):
        showers=tint(len(u),[(513,1630,.31),(2630,7700,.24),(4710,9710,.125)])
        world.add(22.28,showers*gate(u,.73,1.63)*(.94+.082*flutter(u,2)),.037,pan)
    for at,d,g in [(22.44,4.35,.105),(27.87,2.2,.073),(32.86,1.3,.102),(57.46,3.3,.079)]:
        u=tline(d)
        r=tint(len(u),[(36,89,.54),(120,230,.16),(475,1100,.14)])
        thunder=r*(.79+.2*flutter(u,4))+chirp(u,112,39,.117)*np.exp(-u/.71)
        world.add(at,thunder*gate(u,.058,d*.85),g,.05)
    return world.x

def master():
    cache=folder/"orchestra.npy"
    if "--reuse" in sys.argv and cache.exists():
        orchestra=np.load(cache)
    else:
        orchestra=score().astype(np.float32)
        np.save(cache,orchestra)
    action,duck=native()
    world=location()
    # Leave acoustic space around the flood and let the tonic carry the title.
    air=1-.28*smooth(t,22,22.64)*(1-smooth(t,23.72,24.94))
    orchestra*=((.110/rms(orchestra))*duck*air*gate(t,.01,2.84))[:,None]
    world*=((.021/rms(world))*gate(t,.08,4.2))[:,None]
    action*=.995
    for label,x in [("orchestra",orchestra),("battle",action),("location",world)]:
        print("%-14s RMS %5.2f   peak %5.2f"%(label,db(rms(x)),db(abs(x).max())),flush=True)
    mix=fb(orchestra+action+world,31,14100)*gate(t,.003,.48)[:,None]
    # Linked look-ahead gain only on sharp transients. The music keeps
    # its dynamics. The stereo pair always shares the same gain envelope.
    from scipy.ndimage import maximum_filter1d
    peak=maximum_filter1d(abs(mix).max(axis=1),int(R*.02))
    ceiling=.76
    gain=np.minimum(1,ceiling/(1.e-10+peak))
    gain=signal.lfilter([1-np.exp(-1/(.002*R))],[1,-np.exp(-1/(.002*R))],gain)
    gain=1-maximum_filter1d(1-gain,int(R*.009))
    result=mix*gain[:,None]
    assert np.isfinite(result).all()
    ff=["ffmpeg","-v","error","-nostdin","-y","-f","f32le","-ar",str(R),"-ac","2","-i","pipe:0",
        "-af","aresample=48000:resampler=soxr","-c:a","pcm_s24le",str(folder/"score.wav")]
    subprocess.run(ff,input=result.astype("<f4").tobytes(),check=True)
    print("Master %.3f seconds, RMS %.2f and peak %.2f"%(duration,db(rms(result)),db(abs(result).max())))

if __name__=="__main__":
    master()

