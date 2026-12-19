"""Glassfen • The Drowned Bell, an original 48-bar 6/8 score.
Pulses are measured in eighth notes. The dotted quarter moves at 64 BPM.
Modal theme D A F E-flat D with the final two steps echoed in the chant.
"""
from synth import *
from functools import lru_cache

T=.3125
BAR=T*6
L=48*BAR

@lru_cache(maxsize=384)
def register(note,voice,open_vowel):
    f=hz(note);n=4096
    x=np.arange(n)*TAU/n
    h=np.arange(1,min(108,int((10100 if voice else 12500)/f)))
    # Resonance clusters for the upper bout and bridge, or open and rounded vowels.
    if voice:
        peaks=[(610,108,3.8),(1100,110,3.1),(2440,310,1.53),(3260,260,.96)] if open_vowel else [
              (392,86,3.1),(819,89,2.4),(2240,331,.91),(3030,301,.72)]
    else:
        peaks=[(229,53,.81),(397,90,.93),(571,95,.62),(869,105,.43),(1221,186,.52),
               (2230,351,.57),(2960,431,.62),(4114,628,.36)]
    formant=sum(g*np.exp(-.5*((h*f-c)/s)**2) for c,s,g in peaks)
    if voice:
        spectrum=(.25+formant)/h**1.29
    else:
        spectrum=(.212+formant)*np.exp(-h*f/(7300 if open_vowel else 4600))/h**.87
    phase=(h*.724+.26*np.sin(h*2.37)) if voice else np.sin(h*74.41+note)*2.52
    a=sum(amp*np.sin(x*i+p) for i,amp,p in zip(h,spectrum,phase))
    return unit(a)

def legato(note,d,voice=False,spread=3,expression=1):
    t=tline(d)
    f=hz(note)
    y=np.zeros((len(t),2))
    one,two=register(note,voice,0),register(note,voice,1)
    # The different musicians breathe and bow independently.
    for i in range(spread):
        phase=ran(0,TAU)
        k=ran(4.44,5.75)
        off=ran(-.036,.039)
        vibrato=(.0028 if voice else .0045)*smooth(t,0,min(d*.51,.43))*wave(t,k,phase+.24*flutter(t,3.4))
        bend=(.0019 if voice else .0012)*flutter(t,3.5)+.00093*flutter(t,34)
        pitch=f*(1+(i-(spread-1)*.5)*.0032+ran(-.0018,.0018)+vibrato+bend+off*np.exp(-t/.053))
        index=(np.cumsum(pitch)*(len(one)/R)+ran(0,len(one)))
        ix=index.astype(int);frac=index-ix
        j=ix%len(one);k=(ix+1)%len(one)
        aperture=np.clip(.15+expression*(.62 if voice else .46)*np.sin(np.pi*t/d)+flutter(t,2.3)*.10,.04,.94)
        tone=(one[j]+(one[k]-one[j])*frac)*(1-aperture)+(two[j]+(two[k]-two[j])*frac)*aperture
        breath=ran(.17,.43) if voice else ran(.12,.29)
        tail=ran(.28,.59) if voice else ran(.14,.41)
        env=gate(t,min(breath,d*.37),min(tail,d*.45))*(.78+.21*np.sin(np.pi*t/d)+.063*flutter(t,3))
        if voice:tone+=noise(len(t),665,3200)*.034
        else:tone+=noise(len(t),910,6010)*(.042+.095*np.exp(-t/.107))+noise(len(t),149,682)*.05
        y+=stereo(tone*env,((i+.5)/spread-.5)*.94)
    return y/np.sqrt(spread)

def write_score():
    seed(12354)
    notes=Track(L,True);bow=Track(L,True);choir=Track(L,True);pulses=Track(L,True);bronze=Track(L,True)
    # Long D and A pedal tones in the undercroft.
    for k,(b,d,n,v) in enumerate([
        (0,4.22,38,.148),(3.86,3.88,38,.142),(7.81,2.33,38,.207),(9.93,2.12,34,.194),
        (11.91,2.29,31,.202),(13.99,1.06,39,.152),(14.91,1.03,33,.167),
        (15.91,2.24,38,.229),(17.96,2.18,34,.205),(19.92,2.18,31,.22),(21.89,1.17,39,.183),(23,1.06,33,.212),
        (23.93,2.2,38,.245),(25.93,2.24,41,.213),(27.92,2.24,36,.227),(30,1.02,39,.241),(30.93,1.09,33,.237),
        (32,2.19,34,.19),(34,2.07,36,.16),(36,2.14,31,.17),(38,1.87,33,.17),
        (40,2.26,38,.166),(42.12,1.8,34,.137),(44.05,1.23,39,.125),(45.22,2.42,38,.14)]):
        bow.add(b*BAR,legato(n,d*BAR),v)
    print('Pedal complete',flush=True)
    # Cantus, written as (bar, eighth, pitch, held eighths). Different voicings
    # trade the same figure as the procession climbs through the four terraces.
    chant=[
       (3,1,45,7),(4,2,50,5),(5,2,48,3),(6,0,46,5.5),(7,.5,45,5),
       (8,0,50,8.5),(9,2,53,3.9),(10,0,50,7.3),(11,2,46,4.3),(12,0,43,5.8),
       (13,0,46,4.4),(13,4,50,2.4),(14,0,51,5.6),(15,0,49,5.8),
       (16,0,50,5.4),(17,0,57,4.5),(17,4,53,2.6),(18,0,50,7.6),
       (19,3,53,2.7),(20,0,55,5.2),(21,0,53,3.5),(21,3,50,3.3),(22,0,51,4.8),(23,0,49,5.6),
       (24,0,57,6.8),(25,1,62,3.2),(25,4,60,2.3),(26,0,57,4.4),(26,4,53,3.4),
       (27,1,55,2.8),(27,3,57,3.2),(28,0,55,4.7),(28,4,51,2.3),(29,0,48,6.6),
       (30,.4,51,4.9),(31,0,52,5.3),(32,0,53,7.9),(33,2,50,3.6),(34,0,48,5.3),
       (35,0,55,5.7),(36,0,50,5.6),(37,0,46,4.3),(38,0,45,8.9),
       (40,0,50,9.3),(42,0,46,5.1),(43,0,45,4.3),(44,0,39,4.9),(45,0,38,10.6)]
    for b,i,n,d in chant:
        g=.105 if b<8 else .148 if b<16 else .186 if b<32 else .13 if b<40 else .091
        choir.add(b*BAR+i*T,legato(n,d*T,True,4),g)
    print('Choir complete',flush=True)
    # Countermelody in the viols. Slow changes in bow pressure are overtly audible
    # in the silences between the plucked notes.
    counter=[
       (0,3,57,9),(2,0,53,5.9),(3,0,51,4.8),(4,0,50,6.4),(5,2,55,4.6),
       (6,0,58,5.3),(7,0,57,5),(9,1,57,3.6),(10,0,58,7.9),(11,2,62,3.6),
       (12,0,58,4.9),(13,0,55,5.7),(14,0,58,4.8),(15,0,57,4.8),
       (16,0,62,5.2),(17,0,65,3.4),(17,3,64,3.3),(18,0,62,5.3),(19,0,58,4.3),
       (20,0,62,5.9),(21,0,58,4.3),(22,0,55,4.8),(23,0,52,3.8),
       (24,0,50,8.3),(25,3,53,3.2),(26,0,60,6.9),(27,1,57,5),(28,0,51,5.7),(29,0,55,5.6),
       (30,0,58,5.4),(31,0,57,4.8),(32,1,62,9.4),(34,0,63,5.4),(35,1,60,4.2),
       (36,0,58,6.8),(37,1,55,4.4),(38,0,52,5.8),(39,0,49,4.4),(40,0,50,7.0),(42,0,53,5.4),
       (43,0,50,5.1),(44,0,51,5.3),(45,0,50,9.5)]
    for b,i,n,d in counter:
        v=.046 if b<8 else .081 if b<16 else .099 if b<32 else .055
        bow.add(b*BAR+i*T,legato(n,d*T,spread=2),v)
    # Muted measured timpani, hand drum and an occasional suspended cymbal.
    for b in range(8,40):
        level=.27 if b<16 else .48 if b<24 else .59 if b<32 else .3
        pattern=([0,4.5],[0,3],[0,2.5,4],[0,3.5,5])[b%4]
        if b in [11,14,22,32,34,36,38]:pattern=[0]
        if b in [15,39]:pattern=[]
        for i in pattern:
            g=1 if i==0 else .44
            pulses.add(b*BAR+i*T+ran(-.014,.014),drum(ran(49,56) if i==0 else ran(88,111),1.27 if i==0 else .83,.54),level*g)
            if i==0 and b>=16:
                pulses.add(b*BAR+.024,drum(80,.94,.4),level*.44)
        if 16<=b<32:
            for i in ([0,1.5,3,4,5] if b%2==0 else [0,2,3.5,5]):
                t=tline(.16);swish=noise(len(t),3430,9600)*np.exp(-t/.052)*gate(t,.005,.06)
                pulses.add(b*BAR+i*T+ran(-.018,.021),swish,(.046 if i==0 else .019),ran(-.47,.47))
    for b in [8,16,24,32,40]:
        t=tline(2.4)
        brush=tint(len(t),[(310,908,.25),(2400,8300,.36),(1300,3400,.13)])
        pulses.add(b*BAR-.82,brush*gate(t,.83,1.62),.095 if b<32 else .058,-.12)
    print('Strings and drums complete',flush=True)
    # Hammered string pairs, voice leading rather than a repeating arpeggiator.
    arp=[(50,57,62,65),(46,53,58,62),(43,50,55,58),(51,55,58,63),
         (50,53,57,62),(48,55,60,63),(51,55,58,63),(45,52,57,61)]
    arps=[(0,1,2,3,4,5,6,7),(0,0,1,1,2,2,3,7),(4,0,1,1,2,2,3,7),(0,0,4,4,5,5,6,7),
          (1,1,5,5,2,2,7,7),(0,0,1,1,3,4,0,0)]
    for b in range(48):
        chord=arp[arps[b//8][b%8]]
        if b<8 or b>=40:fig=([(0,2),(4,1)],[(1,0)],[(0,1),(3,2)],[(1,2)])[b%4]
        elif b<16 or b>=32:fig=([(0,0),(2,1),(3,2)],[(0,1),(3.5,3)],[(0,0),(3,2),(5,1)],[(2,2)])[b%4]
        else:fig=([(0,0),(1,1),(2,2),(4,3),(5,1)],[(0,0),(1,2),(3,1),(4,3)],[(0,1),(1,2),(3,3),(4,2),(5,1)],[(0,0),(2,1),(3,2)])[b%4]
        if b in (7,15,23,31,39,46,47):fig=[]
        for i,s in fig:
            amp=.27 if b<8 else .23 if b<16 else .34 if b<32 else .24
            notes.add(b*BAR+i*T+ran(-.013,.018),psaltery(chord[s]),amp*ran(.77,1.13),-.32)
    for b,i,n,d,v in [
        (0,0,74,3.85,.29),(0,3,69,2.7,.22),(1,0,65,1.63,.24),(1,3,63,1.3,.19),(2,0,62,3.4,.32),
        (4,0,69,3.8,.26),(4,4,65,2.1,.19),(5,2,67,2,.19),(6,0,63,2.8,.26),(7,0,61,2,.25),
        (10,3,70,2.9,.215),(11,1,69,1.7,.2),(12,0,67,1.8,.218),(14,2,63,1.88,.21),
        (16,0,74,2.5,.28),(17,3,69,1.8,.24),(18,0,65,2,.22),(20,0,67,2.3,.25),
        (24,0,74,2.9,.33),(25,1,77,2.76,.27),(26,0,72,2.48,.29),(28,0,75,2.2,.23),
        (30,0,70,2.4,.24),(31,1,69,2.3,.24),(32,1,65,2.72,.23),(34,0,67,2,.22),
        (35,2,63,2.32,.19),(36,0,62,3.04,.23),(40,0,74,2.93,.19),(42,0,69,3.1,.17),(43,3,65,1.48,.17),(44,1,63,1.92,.17),(45,0,62,3.44,.22)]:
        notes.add(b*BAR+i*T,psaltery(n,d),v,.26)
    for b,f,amp,pan in [(0,38,.24,.14),(8,50,.083,-.42),(16,38,.17,.24),(24,38,.19,-.25),(32,46,.13,-.42),(40,38,.19,.33),(45,50,.092,-.28)]:
        bronze.add(b*BAR,bell(hz(f),8.8,.28),amp,pan)
    notes.echo(.47,.208,3)
    mix=bow.reverb(.41,2)+choir.reverb(.74,2)+pulses.reverb(.29,1)+bronze.reverb(.61,2)+notes.reverb(.39,1)
    save('music',mix,-20.3,-1.7,True,128)
if __name__=='__main__':write_score()
