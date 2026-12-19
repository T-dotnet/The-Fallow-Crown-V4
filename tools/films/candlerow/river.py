"""Original 74-second score for Candle Row. All instruments are local synthesis."""
from pathlib import Path
import json
import re
import subprocess
import sys
from fractions import Fraction

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[1]/'score'))
import synth as s
import effects as fx
import bell
from mix import load,repeat,NOMINAL
from score import legato
from synth import np,signal,R,Track,hz,gate,smooth,tline,ran

CUTS=json.loads((HERE/'sequence.json').read_text(encoding='utf-8'))
AT={key:(CUTS[i-1][1] if i else 0)/24 for i,(key,*_) in enumerate(CUTS)}
L=CUTS[-1][1]/24
assert (L,AT['title'])==(74,69)


def hold(track,start,notes,duration,level,voice=False):
    for i,n in enumerate(notes):
        track.add(start+i*.027,legato(n,duration-i*.043,voice,2),level/np.sqrt(len(notes)))


def struck(track,start,pattern,beat,vol,pan=0):
    for i,note in enumerate(pattern):
        if not note: continue
        at=start+i*beat+ran(-.008,.008)
        track.add(at,s.psaltery(note,min(2.84,1.66+beat),.86),vol*ran(.77,1.08),pan+.14*np.sin(i*2.7))


def score():
    # The five notes of the door. Their last downward step is left unresolved
    # until the very end. A second player answers on the other side of the boat.
    notes=Track(L)
    for at,pattern,pulse,gain,p in [
        (.42,[62,69,67,65,64],.623,.153,-.27),
        (4.39,[57,62,69],.61,.083,.32),
        (6.14,[62,69,67,65,64,0,62],.643,.163,-.28),
        (11.71,[50,57,62],.735,.081,.14),
        (14.03,[58,65,67,65],.588,.16,.29),
        (16.71,[57,61,64],.348,.121,-.23),
        (18.16,[62,69,67,65],.699,.137,.24),
        (22.24,[70,69,65,62],.863,.133,.13),
        (26.1,[62,69,67,65,64],.667,.159,-.24),
        (30.16,[61,57,52],.573,.126,.31),
        (39.14,[65,72,70,69,67],.593,.17,-.31),
        (43.21,[62,69,67,65,64],.491,.176,.3),
        (48.01,[74,81,79,77,76,0,74],.354,.203,-.19),
        (56.11,[62,69,67],.474,.136,.3),
        (59.22,[65,64,0,62],.625,.117,-.27),
        (62.81,[62,69,67],.65,.151,.22),
        (65.34,[65,64],.742,.135,-.11),
        (69.11,[62,69,67,65,64,0,62],.506,.224,-.31)]:
        struck(notes,at,pattern,pulse,gain,p)
    for at,chord in [(33,[50,57,62,65]),(35,[46,53,58,62]),(37,[45,52,57,61]),
                     (46,[43,50,55,58]),(48,[46,53,58,62]),(50,[48,55,60,63]),
                     (52,[50,57,62,65]),(54,[45,52,57,61])]:
        struck(notes,at,[chord[i] for i in [0,2,1,3,2,1,0,2]],.244,.122,-.2)
    notes.echo(.327,.167,2)
    out=notes.reverb(.34,1)
    del notes
    print('Door motif complete',flush=True)
    viols=Track(L)
    for at,d,n,g in [
        (0,5.34,[38],.032),(4.94,5.96,[34,41],.055),(9.42,3.98,[33,39],.054),
        (11.03,4.14,[38,45],.09),(14.79,3.61,[34,41],.087),(17.92,4.02,[31,38],.067),
        (21.34,4.97,[34,41,46],.076),(25.91,4.36,[38,45],.085),
        (29.74,2.95,[33,40],.087),(32.76,2.54,[38,45],.106),
        (34.87,2.45,[34,41],.096),(36.86,2.22,[33,40],.099),
        (38.97,4.11,[38,45],.061),(42.73,3.59,[39,46],.086),
        (45.94,2.41,[31,38],.111),(47.86,2.46,[34,41],.121),
        (49.92,2.41,[36,43],.127),(51.93,2.37,[38,45],.132),
        (53.72,1.88,[33,40],.118),(56.03,4.76,[38,45],.045),
        (60.13,3.32,[34],.041),(63.63,3.66,[33,40],.047),(68.73,4.96,[38,45],.092)]:
        hold(viols,at,n,d,g)
    for at,n,d in [(6,53,4.59),(11,50,3),(13.65,57,2.46),(15.94,55,1.71),
                   (17.59,53,2.6),(20,52,2.65),(25.9,57,2.18),(27.87,55,1.35),
                   (29.1,52,1.65),(33,62,1.8),(34.58,65,1.57),(36.08,64,1.24),
                   (37.21,61,1.83),(46,62,2.21),(48,69,1.08),(48.92,67,1.08),
                   (49.83,65,1.36),(51,64,1.76),(52.5,62,2.84),(56,62,1.98),
                   (58,57,2.41),(69.07,62,4.04)]:
        hold(viols,at,[n],d,.051 if 32<at<55 else .035)
    out+=viols.reverb(.35,2)
    del viols
    print('Viols complete',flush=True)
    chapel=Track(L)
    for at,d,chord,g in [
        (9.13,2.04,[45,52],.035),(11.09,4.618,[50,57],.063),(15.12,3.31,[46,53],.057),
        (21.42,4.81,[46,53,62],.066),(25.94,3.72,[50,57],.061),
        (30.43,2.19,[45,52],.048),(33.01,2.21,[50,57],.069),
        (34.93,2.26,[46,53],.078),(36.84,2.27,[45,52],.086),
        (44.82,1.44,[51,58],.044),(46,2.11,[43,50],.081),(47.86,2.37,[46,53],.097),
        (49.89,2.18,[48,55,63],.094),(51.92,2.19,[50,57,65],.109),(53.92,1.6,[45,52,61],.094),
        (57.21,3.92,[50,57],.033),(68.81,4.3,[50,57,62],.087)]:
        hold(chapel,at,chord,d,g,True)
    bell.voices(chapel,31.03,2.03,[(45,50),(52,57),(61,62)],.074)
    bell.voices(chapel,54.12,1.58,[(45,50),(52,57),(61,62)],.085)
    out+=chapel.reverb(.67,2)
    del chapel
    print('Chapel complete',flush=True)
    drums=Track(L)
    for begin,end,level in [(11,18,.124),(26,32,.097),(33,39,.154),(44,46,.097),(46,55.4,.175)]:
        for i,t in enumerate(np.arange(begin,end,1.)):
            if np.isclose(t,31): continue
            drums.add(t,s.drum(52 if i%2==0 else 69,1.16,.5),level*(.8 if i%2 else 1))
            if 33<=t<39 or t>=46:
                for j,u in enumerate([.339,.675,.837]):
                    if i%2 and j==0:continue
                    drums.add(t+u,s.drum(ran(103,117),.46,.51),level*(.57 if j==1 else .27),.25*(-1)**j)
                    drums.add(t+u,fx.friction(.116,2300,7600,.006,.09),.021,ran(-.33,.33))
    for at,pitch,vol,d in [(11,38,.198,5.1),(21.54,46,.167,4.41),(26,50,.133,2.89),
                            (32.91,38,.127,3.2),(39,50,.124,3.78),(48,46,.144,3.9),
                            (55.51,38,.214,5.46),(65,45,.083,2.82),(69,38,.255,5.64)]:
        bell.bronze(drums,at,pitch,vol,d)
        bell.pressure(drums,at,.94,vol*.69)
    for at in [11,33,39,46,48,55.5,69]:
        drums.add(at-.82,s.bell(hz(62),.817,.2)[::-1],.069,.17)
        fx.air(drums,at-.48,.55,.033,-1)
    return out+drums.reverb(.43,1)


def field():
    # Rope flexes against the gunwale; close knife strokes retrace the marks
    # on the upright of Sima's door. They return, unanswered, before the title.
    a=Track(L)
    for at in [.02,6.11,14,47.23,65.03]:
        fx.drops(a,at,1.82,44,.043)
        a.add(at+.34,fx.plate(129,1.2,True),.051,-.41)
        for side in [-.54,.59]:
            a.add(at+.075,fx.friction(1.64,127,831,.397,.607,.24),.036,side)
    for i,at in enumerate([.43,1.07,1.67,2.28,2.91,6.23,7.44,8.72,65.32,66.09]):
        a.add(at,fx.friction(.244,434,4480,.036,.088,.713),.044,.28)
        a.add(at+.029,fx.plate(266+20*i,.18,True),.042,.26)
    for at,pan in [(2.87,-.39),(9.19,.44),(66.37,-.35)]:
        t=tline(.67)
        f=174+31*np.sin(8*t)+9*s.flutter(t,9)
        phase=np.cumsum(f)*(2*np.pi/R)
        a.add(at,(np.sin(phase)+.19*np.sin(2.22*phase))*gate(t,.21,.362),.021,pan)
    for at,amp in [(10.94,.127),(14.56,.071),(48.91,.068)]:
        t=tline(2.64)
        sky=s.tint(len(t),[(40,153,.74),(178,324,.33),(510,1984,.15)])
        a.add(at,sky*gate(t,.023,2.42)*np.exp(-.4*t),amp)
        a.add(at+.154,s.drum(47,2,.6),amp*1.22)
        fx.drops(a,at,3.22,126,amp*.63)
    for at in [17.71,21.39,29.94,40.31,42.97,55.48,62.43]:
        fx.air(a,at-.228,.33,.028)
    for j in range(18):
        at=57.78+j*.127
        a.add(at,fx.friction(.104,595,4890,.012,.06,.36),.022,-.36+j*.041)
        if j%3==0:fx.chime(a,at,.017,hz([74,69,65,62,64,62][j//3]),.771,-.36+j*.041)
    a.add(67.31,fx.plate(213,.72,True),.061,.014)
    out=a.reverb(.224,1)
    del a
    # Native combat samples, matched to the physical impacts on the source
    # capture rather than the beginning of each camera cut.
    foley=Track(L)
    for who,fromFrame,cue,eventFrame,duration,gain in [
        ('parry',132,'parry',131,41,.51),('bolt',79,'lightning',77,54,.43),
        ('beacon',419,'beacon',409,56,.412),('charge',321,'charge',319,36,.382),
        ('incense',188,'incense',186,52,.35),('ice',280,'frost',272,47,.424)
    ]:
        at=AT[who]+(eventFrame-fromFrame)/24
        rate=Fraction(duration/(24*NOMINAL[cue])).limit_denominator(144)
        data=signal.resample_poly(load(cue),rate.numerator,rate.denominator,axis=0)
        foley.add(at,data,gain)
    for i in range(3): foley.add(33+.284*i,load('move'),.32)
    return out+foley.x


def loudness(x):
    p=subprocess.run(['ffmpeg','-hide_banner','-nostdin','-f','f32le','-ar',str(R),'-ac','2',
                      '-i','pipe:0','-filter_threads','1','-af','ebur128=framelog=verbose',
                      '-f','null','-'],input=x.astype('<f4').tobytes(),stderr=subprocess.PIPE,check=True)
    return float(re.findall(rb'I:\s+(-?[\d.]+) LUFS',p.stderr)[-1])


def main(dest):
    s.seed(807210)
    t=tline(L)
    water=repeat(load('ambient'),len(t),2.71)
    level=np.interp(t,[0,9,11,15,20,45,46,50,55,60,64,67,68,69,74],
                    [.34,.32,.49,.32,.15,.166,.34,.24,.14,.12,.17,.22,.036,.11,.08])
    master=water*level[:,None]
    del water
    master+=score()
    master+=field()
    print('Location and action complete',flush=True)
    master=s.fb(master,33,14300)
    master*=gate(t,.06,.817)[:,None]
    scale=10**((-15.5-loudness(master))/20)
    for _ in range(2):
        result=.782*np.tanh(master*scale/.782)
        measured=loudness(result)
        if abs(measured+15.5)<.1:break
        scale*=10**((-15.5-measured)/20)
    print(f'{L:.3f}s  {measured:.1f} LUFS  peak {20*np.log10(abs(result).max()):.1f} dBFS',flush=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','2',
                    '-i','pipe:0','-filter_threads','1','-af','aresample=48000:resampler=soxr',
                    '-c:a','pcm_s24le',str(dest)],input=result.astype('<f4').tobytes(),check=True)


if __name__=='__main__':
    main(Path(sys.argv[1]))
