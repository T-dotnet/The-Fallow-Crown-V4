"""The Little Red House • an original score for the prologue to The Fallow Crown.

Rebuild from the repository root with python3 -B tools/score/prologue.py.
The pulse is a dotted quarter in 6/8. Each page takes its tempo from Mara's
performance. Longer phrases cross the cuts between pages. The five descending
notes in the first two bars are the theme heard again in Glassfen.
"""

import json
from pathlib import Path
import subprocess

from prologue_orchestra import Ensemble, encode, hammer
from prologue_foley import record
from synth import R, fb, np, ran, seed, smooth, tline
from effects import friction, plate

ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT/'dist'/'prologue'


class Page:
    """Local pulse positions. Sustains and releases are never time stretched."""

    def __init__(self, ensemble, begin, end, beats):
        self.orch = ensemble
        self.start = begin
        self.dt = (end-begin)/beats
        if not .36 < self.dt < 1.97:
            raise ValueError((begin, end, beats))
        print(f'{begin:6.2f} – {end:6.2f}   {beats//2:2} bars   {60/self.dt:4.1f} bpm', flush=True)

    def __call__(self, pulse):
        return self.start+pulse*self.dt

    def bows(self, line, level, pan=0, size=2, bite=.83):
        for pulse, note, hold, *mark in line:
            strength = mark[0] if mark else 1
            self.orch.bow(self(pulse)+ran(-.018,.018), note, hold*self.dt,
                          level*strength, pan, size, bite)

    def sing(self, pulse, hold, line, level, pan, vowel=.76, size=3):
        self.orch.chant(self(pulse), hold*self.dt, [(b*self.dt,n) for b,n in line],
                        level, pan, vowel, size)

    def glints(self, line, level, pan=.33, long=False):
        for pulse, note, *mark in line:
            strength = mark[0] if mark else 1
            self.orch.struck(self(pulse)+ran(-.012,.013), note, level*strength, pan,
                             3.12 if long else 1.864, .963 if long else .79)

    def drum(self, pulse, level, high=False):
        self.orch.skin(self(pulse)+ran(-.009,.009), 43 if high else 33,
                       level, .213 if high else -.097, high)


def lesson(o, at):
    p = Page(o, 0, at('valley',1)-.74, 16)
    # The painted house. A single light hammer picks out the bell tune,
    # then tries it a second time with a natural E and an extra note.
    p.bows([(.22,38,5,.71), (4.98,34,3.37), (8,31,3.3,.87),
            (11.36,33,1.61,.61), (12.81,38,3.56,.86)], .098, .06)
    p.bows([(1.24,57,3.02), (4.02,53,1.24), (5.09,50,2.4),
            (9,46,1.94), (11.39,45,1.52), (13.18,53,2.6)], .048, -.29)
    p.glints([(.44,74),(1.54,69,.79),(2.48,65,.78),(3.46,63,.63),
              (4.58,62,.98),(7.1,70,.51),(8.06,67,.57),(10.67,64,.41),
              (12.95,62),(13.62,64,.56),(14.09,65,.84),(14.88,69,.71)], .193, .31, True)
    p.glints([(3.96,50),(6,53,.8),(6.63,58,.71),(9.29,55,.87),
              (12.09,57),(14.17,50)], .096, -.47)
    o.bell(p(.23), 38, 7.8, .116, -.257)
    p.sing(11.63, 4.28, [(0,45),(1.52,50)], .062, .08, .43)


def valley(o, at):
    p = Page(o, at('valley',1)-.74, at('vesna',1)-.63, 24)
    p.bows([(0,38,4.33),(4,34,4.31),(8,31,4.25),(12,36,2.27),
            (14,39,2.35),(16,33,2.29),(18,38,3.43,1.15),(21.14,38,3.24)], .14, .074, 3)
    p.bows([(0,50,2.3),(2,53,2.14),(4,58,3.11),(7,57,1.22),
            (8,55,3.33),(11,50,1.26),(12,51,2.38),(14,55,2.3),(16,57,2.18),
            (18,53,2.27),(20,57,2.22),(22,62,2.28)], .071, -.34)
    p.bows([(3.71,65,2.7),(6.06,62,2.25),(8,58,3.11),(11.27,60,1.47),
            (14,63,2.21),(16,61,2.3),(18,62,4.39),(22,69,2.35,.8)], .051, .41)
    p.sing(.19, 7.66, [(0,50),(2.87,53),(4.42,50),(6.51,46)], .112, -.073, .65, 4)
    p.sing(8, 5.37, [(0,43),(1.99,46),(3.91,48)], .087, -.147)
    p.sing(13.82, 4.22, [(0,46),(2.18,45)], .112, .08)
    # Earth in the queen's hair. Hold D below widening thirds and fifths.
    p.sing(17.88, 6.08, [(0,50)], .153, -.1, .93, 4)
    p.sing(17.95, 6.16, [(0,57),(2.12,58),(3,57),(4.51,53)], .097, .36)
    p.sing(19.39, 4.68, [(0,62),(1.97,65),(2.79,64),(3.4,62)], .061, -.34, .84)
    p.glints([(0,50),(1,57,.75),(3.66,62),(4,58),(5.31,62,.66),(7,65),
              (8,55),(9.66,58),(12,48),(13,55),(14,51),(15,58),
              (16,45),(17.33,61,.8),(18,50),(18.32,57,.69),(19.21,62),
              (21.02,65),(22.81,69,.61)], .145, -.324)
    p.glints([(2.02,69,.82),(6.38,70),(10.96,67),(15.38,63),(18.11,74),
              (19.2,77,.55),(22.04,74,.74)], .15, .4, True)
    for beat, vol in [(0,.123),(4,.136),(8,.153),(12,.151),(14,.139),
                      (16,.176),(17,.071),(18,.241),(20,.142),(22,.124)]:
        p.drum(beat,vol)
    o.bell(p(.18), 50, 6.51, .136, .43)
    o.bell(p(17.91), 38, 9.31, .251, -.23)
    o.bell(p(20.08), 57, 4.4, .096, .43)


def promise(o, at):
    p = Page(o, at('vesna',1)-.63, at('engineer',1)-.87, 20)
    p.bows([(0,34,4.1), (4,38,3.37,.87), (7.32,31,3.16,.7), (10.28,39,2.83),
            (13,34,2.23), (15,33,2.11), (17,38,3.48)], .112, .102)
    p.bows([(0,62,1.8),(1.75,58,2.25),(4,57,3.22),(7,53,1.37),
            (8.31,50,1.94),(10.05,51,2.39),(12.21,55,2.18),
            (14.25,58,1.22),(15.27,57,1.86),(17,53,1.74),(18.5,50,1.97)], .053, -.37)
    p.sing(.14, 4.38, [(0,50),(2,46)], .073, .23, .51)
    p.sing(8.89, 5.17, [(0,43),(1.45,46),(3.95,50)], .103, -.27, .67)
    p.sing(12.74, 4.34, [(0,58),(2.14,57)], .061, .34)
    p.sing(14.78, 5.6, [(0,45),(2.27,50)], .117, -.062, .81, 4)
    p.glints([(1,65), (3.36,62,.82), (4.64,57,.68), (7.8,58,.44), (9.09,55,.61),
              (13.93,62), (16.3,61), (17.15,62), (18.88,69,.61)], .143, .27, True)
    p.glints([(0,46),(2,53),(6.76,50),(10.23,51),(13.09,53),(17,50)], .11, -.42)
    o.bell(p(17.08), 50, 5.68, .136, .21)


def engineer(o, at):
    # Turn the five-note phrase upside down. Two little alternating hammers
    # and their irregular wood taps are the apprentices at their benches.
    key = at('engineer',6,.90)
    p = Page(o, at('engineer',1)-.87, key, 30)
    p.bows([(0,38,4.21),(4,36,2.21),(6,41,4.16),(10,34,3.91),(14,31,2.36),
            (16,33,2.15),(18,38,1.77),(20,41,2.13),(22,36,2.21),
            (24,34,2.23),(26,33,2.04),(28,38,1.75)], .137, .043)
    p.bows([(0,57,2.34),(2,53,2.16),(4,52,1.97),(6,53,2.09),(8.11,57,1.89),
            (10,58,3.26),(13.18,62,1.21),(14.34,58,1.8),(16,57,1.91),
            (20,60,1.62),(21.61,65,2.36),(24,62,2.23),(26,61,2.16),(28,62,1.62)],
           .072,-.32,2,1.06)
    p.glints([(0,62),(1.32,63,.72),(2.12,65),(3,69),(5.63,72,.73),
              (6,74,1.1),(8.66,69),(9,65,.68),(10,62),(12.7,65),
              (14,67),(15.33,70,.71),(16,69),(18,74,1.08),(19.34,69,.7),
              (20,65),(22.33,67),(24,70),(25.03,74,.74),(26,76),
              (27.66,73,.74),(28,74,1.16)], .206, .384)
    chords = [
        (50,53,57,62), (50,57,62,65), (48,55,60,64), (53,57,60,65),
        (53,60,65,69), (46,53,58,62), (46,58,62,65), (43,50,55,58),
        (45,52,57,61), (50,57,62,65), (53,57,60,65), (48,55,60,64),
        (46,53,58,62), (45,52,57,61), (50,57,62,65)
    ]
    for i, chord in enumerate(chords):
        pattern = [[(0,0),(1,1)],[(0,0),(2,1),(3,2)],[(0,0),(1,2),(4,3)],
                   [(0,0),(1,1),(3,3),(5,2)]][i%4]
        if i in (4,8,12):
            pattern = [(0,0),(1,1),(2,2),(4,3),(5,1)]
        if i == 14:
            pattern = [(0,0),(.45,1),(.91,2)]
        p.glints([(2*i+tick/3,chord[n],ran(.78,1.12)) for tick,n in pattern],
                 .15 if i<3 else .19, -.351)
        if 2 < i < 14:
            p.drum(i*2, .143 if i<10 else .195)
            p.drum(i*2+1.34,.075,True)
            for tick in [1.,1.68] if i%2 else [.67,1.]:
                o.foley.add(p(i*2+tick),plate(ran(283,359),.123,True),.041,ran(-.55,.56))
    p.sing(22,5.94,[(0,55),(2,58),(4,57)],.079,.27,.64)
    p.sing(25.95,3.91,[(0,45),(2,50)],.097,-.126,.69)
    # The mechanism is alone for the space of a breath.
    o.foley.add(key-.8,friction(.573,117,517,.15,.37,.34), .068, .32)


def night(o, at):
    p = Page(o, at('engineer',6,.90)+.37, at('flood',4,.46), 20)
    p.bows([(0,38,5.22,.89),(5,39,3.22),(8,38,3.26),
            (11,31,2.19),(13,33,2.11),(15,38,4.59)], .176, .092, 3, 1.11)
    p.bows([(1,45,2.63),(3.31,50,2.04),(5.14,51,1.21),(6.19,55,1.01),
            (7.14,58,1.11),(8,57,2.28),(10,53,1.23),(11,51,2.37),
            (13,52,2.14),(15,50,4.72)], .091, -.29, 3, 1.26)
    # E-flat returns above the D pedal. The current shortens the refrain.
    p.bows([(3.12,74,1.82),(5,70,1.17),(6,67,1.16),(7,63,1.3),
            (8,62,2.33),(10,69,1.28),(11,65,1.12),(12,63,1.1),(13,61,2.1),
            (15,62,1.8),(16.68,63,1.21),(17.56,62,2.17)], .066, .22, 3, 1.22)
    for i in range(4,17):
        pitch = [50,51,55,58,50,53,57,50,51,52,49,50,50][i-4]
        p.bows([(i,pitch,.65),(i+.59,pitch-12,.456,.82)],.074,.312,2,1.25)
        p.drum(i, .201 if i%2 else .284)
        if i in (4,7,9,10,13,14,15):
            p.drum(i+.68, .119, True)
    p.sing(4.12,5.82,[(0,46),(2.89,43),(4,45)],.098,-.09,.93,4)
    p.sing(10.21,7.68,[(0,57),(1.31,55),(2.84,52),(4.77,50)],.132,.154,.95,4)
    # She sees the sleeper's blankets. One high, exposed string.
    p.glints([(7.55,74),(8.33,69),(10.53,65),(11.23,63),(12.01,62)], .151, -.18)
    toll = at('flood',3,.415)
    o.bell(toll, 38, 6.48, .469, -.24)
    o.bronze.add(toll+.009, plate(301,.628), .135, -.14)
    o.bell(toll+.018, 50, 4.02, .132, .19)
    o.bell(at('flood',3,.69), 45, 4.98, .165, .33)


def exile(o, at):
    # First sound back is the cloth over the cut. One cello remains after
    # sentence, and the upper voice drops out before the word “mother”.
    p = Page(o, at('exile',1)+1.12, at('home',1)-1.31, 20)
    p.bows([(0,38,3.22),(3,34,2.13,.83),(5.97,31,3.45),
            (9.16,39,2.93),(12,34,2.2),(14,33,2.36),(16,38,4.21)], .093, .09, 1, .42)
    p.bows([(.32,57,1.77), (2,53,1.77),(3.68,51,1.53),
            (6.13,50,2.47),(8.5,46,1.43),(9.76,43,2.23),
            (12,50,1.72),(13.52,53,.84),(14.26,52,2.1),(16.24,50,3.8)], .077, -.24, 1, .56)
    p.sing(2.03,3.42,[(0,50),(1.82,46)],.053,.3,.4,2)
    p.sing(10,5.71,[(0,55),(2.02,53),(4.01,52)],.063,.27,.57,2)
    p.sing(15.86,4.51,[(0,45),(1.58,50)],.077,-.13,.39,3)
    # The high D from the map, one octave down.
    p.glints([(8.2,62),(10.25,57,.67),(11.93,53,.78),(13.52,51,.61),
              (16.33,50,.77),(18,57,.51)], .145, .387, True)
    p.glints([(13.93,45),(16,38),(17.02,50),(19.28,57,.81)],.074,-.34)
    o.bell(at('exile',4,.72), 50, 7.26, .094, .47)


def crossing(o, at):
    p = Page(o, at('home',1)-1.31, at('home',7,.29), 26)
    # Restore the register of the red house. E natural in the child's answer
    # becomes E-flat when Mara turns from the boatman to the shrine.
    p.bows([(0,38,4.3),(4,34,4.27),(8,31,2.38),(10,33,2.18),(12,38,4.25,1.19),
            (16,34,2.17,1.18),(18,31,2.18),(20,39,2.13),(22,33,2.77,.89)], .142,.086,3)
    p.bows([(0,50,2.13),(2,53,2.23),(4,58,2.21),(6,57,2.05),
            (8,55,2.01),(10,52,1.96),(12,53,2.22),(14,57,2.09),
            (16,62,1.83),(17.7,58,1.32),(19,55,1.42),(20.22,51,2.09),
            (22,45,2.84)],.081,-.301)
    p.bows([(9.76,57,2.29),(12,62,3.11),(15,65,1.23),
            (16,70,2.17),(18.03,67,2.09),(20,63,2.77)],.066,.34,3,1.07)
    p.sing(1.28,5.83,[(0,45),(2.69,46),(4.33,50)],.086,.12,.58)
    p.sing(8.03,5.36,[(0,43),(1.97,45),(4,50)],.132,-.21,.83)
    p.sing(12.02,6.28,[(0,50),(3.94,46)],.147,-.07,.92,4)
    p.sing(12.08,7.78,[(0,57),(2.01,62),(3.94,58),(6.01,55)],.108,.238,.79,3)
    p.sing(13.92,6.61,[(0,62),(2.1,65),(3.15,62),(4.27,58)],.076,-.44,.9)
    p.sing(18.79,5.47,[(0,46),(3.26,45)],.081,-.05,.44)
    p.glints([(0,74),(1,69,.76),(2,65),(3,63,.71),(4,62,.83),
              (8.06,62,.75),(8.73,64,.82),(9.13,65,.84),(10,69),
              (12,74),(14,77,.78),(16,74),(18.13,69),
              (20,65,.71),(22.43,63,.63)],.197,.297,True)
    p.glints([(0,50),(1,57),(2.66,62),(4,46),(5,53),(6.66,58),(8,43),(9,50),
              (10,45),(11,52),(12,50),(12.66,57),(13,62),(14,53),(15,57),
              (16,46),(17,53),(18,43),(19.33,55),(20.01,51)],.143,-.372)
    for beat, level in [(4,.076),(8,.093),(10,.118),(12,.201),(14,.185),
                        (16,.232),(17.35,.076),(18,.178),(20,.104)]:
        p.drum(beat,level)
    o.bell(p(12.02),38,7.86,.182,-.23)
    # No answering D. The attack belongs to Glassfen's own opening bar.


def dialogue(x, lines, at):
    """Reserve a little more room at each onset. Leave the gaps to the band."""
    for start, duration in lines.values():
        a = max(0, round((start-.21)*R))
        b = min(len(x), round((start+duration+.48)*R))
        t = (np.arange(a,b)/R)-start
        envelope = smooth(t,-.21,.01)*smooth(t,duration+.48,duration-.036)
        x[a:b] *= (1-.202*envelope)[:,None]

    # The iron taste. High frequencies vanish, stereo collapses and the
    # last resonance dies before she admits she never heard the bell.
    a = round(at('flood',3,.72)*R)
    b = round(at('exile',1)*R)
    t = np.arange(a,b)/R
    depth = smooth(t, at('flood',3,.79), at('flood',4,.12))
    quiet = smooth(t, at('flood',5)-.21, at('flood',4,.27))
    low = fb(np.mean(x[a:b],axis=1),51,273)
    x[a:b] *= (1-depth)[:,None]
    x[a:b] += (.63*depth*low)[:,None]
    x[a:b] *= quiet[:,None]


def write(length, lines):
    def at(section, number, fraction=0):
        start, duration = lines[section, number]
        return start+duration*fraction

    seed(92903)
    hammer.cache_clear()
    orchestra = Ensemble(length)
    for scene in [lesson,valley,promise,engineer,night,exile,crossing]:
        scene(orchestra, at)
    print('Recording the crossing and Candle Row', flush=True)
    record(orchestra, at, length)
    print('Mixing for the spoken performance', flush=True)
    x = orchestra.sum()
    dialogue(x, lines, at)
    encode(DIST/'music.mp3', x, -29.55)


if __name__ == '__main__':
    # The film's cue sheet is authoritative. Only start and the dry vocal
    # duration belong to dialogue. The following pause is part of the music.
    program = """
      import {cues,duration} from './dist/prologue/cues.mjs';
      console.log(JSON.stringify([duration,cues.map(c=>[c.id,c.start,c.voice])]));
    """
    duration, cues = json.loads(subprocess.check_output(
        ['node','--input-type=module','-e',program], cwd=ROOT))
    timeline = {}
    for identifier, start, voice in cues:
        _, section, number = identifier.split('-')
        timeline[section, int(number)] = (start, voice)
    write(duration, timeline)
