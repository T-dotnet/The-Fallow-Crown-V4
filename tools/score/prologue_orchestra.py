"""The upper valley ensemble. Instruments share the game's 436 Hz A and stone hall."""

from functools import lru_cache
import subprocess

from synth import (R, TAU, bell, drum, fb, flutter, gate, hz, noise, np, psaltery,
                   ran, room, signal, smooth, stereo, tline, wave)
from score import legato, register


class Send:
    """One stereo seating position and its send to an acoustic space."""

    def __init__(self, dry, room_send, amount):
        self.dry, self.send, self.amount = dry, room_send, amount

    def add(self, time, sound, vol=1, pan=0):
        start = round(R*time)
        a, b = max(0, start), min(len(self.dry), start+len(sound))
        if b <= a:
            return
        x = sound[a-start:b-start]
        if x.ndim == 1:
            x = stereo(x, pan)
        elif pan:
            x = x * np.sqrt([1-pan, 1+pan])
        x = np.asarray(x * vol, dtype=np.float32)
        self.dry[a:b] += x
        self.send[a:b] += x * self.amount


class Ensemble:
    """Two reverberation sends serve the whole film. No intermediate audio files."""

    def __init__(self, length):
        self.dry = np.zeros((round(R*length), 2), dtype=np.float32)
        self.near = np.zeros_like(self.dry)
        self.far = np.zeros_like(self.dry)
        self.bows = Send(self.dry, self.far, .404)
        self.voices = Send(self.dry, self.far, .81)
        self.bronze = Send(self.dry, self.far, .684)
        self.strings = Send(self.dry, self.near, .432)
        self.hides = Send(self.dry, self.near, .283)
        self.foley = Send(self.dry, self.near, .267)
        self.air = Send(self.dry, self.far, .093)

    def sum(self):
        for bus, size in [(self.near, 1), (self.far, 2)]:
            impulse = room(size).astype(np.float32)
            for side in (0, 1):
                source = bus[:, side]*.72 + bus[:, 1-side]*.28
                wet = signal.oaconvolve(source, impulse[:, side])
                self.dry[:, side] += wet[:len(self.dry)]
        self.near = self.far = None
        for section in vars(self).values():
            if isinstance(section, Send):
                section.send = None
        return self.dry

    def bow(self, at, note, duration, level, pan=0, players=2, bite=.85):
        self.bows.add(at, legato(note, duration, spread=players, expression=bite), level, pan)

    def chant(self, at, seconds, notes, level, pan=0, open_vowel=.78, singers=3):
        """Carry a strand of chant on one breath. Notes are (second, MIDI pitch)."""
        t = tline(seconds)
        mid = round(sum(n for _, n in notes)/len(notes))
        for i in range(singers):
            # An individual glottal onset, resonant cavity and legato between pitches.
            drift = ran(-.0043, .0043)
            knots, pitches = [0], [notes[0][1]]
            accents, shape = [0], [.21]
            for boundary, pitch in notes[1:]:
                b = boundary + ran(-.029, .03)
                knots.extend([b-.069, b+.045])
                pitches.extend([pitches[-1], pitch])
                accents.extend([b-.102, b-.021, b+.128])
                shape.extend([1., ran(.69, .87), .982])
            accents.append(seconds)
            shape.append(.77)
            vibrato = ran(.00185, .0033)*wave(t, ran(4.29, 5.63), ran(0, TAU)+.31*flutter(t, 2.4))
            pitch = hz(np.interp(t, knots, pitches)) * (
                1+drift+vibrato*smooth(t, .15, .6)+.0014*flutter(t, 3.5)+.00042*flutter(t, 33)
                -ran(.005, .022)*np.exp(-t/.082))
            vowel = np.clip(.103+open_vowel*np.sin(np.pi*t/seconds)**.93+.057*flutter(t, 2.6), .06, .973)
            voice = mid + (i % 3 - 1) + (1 if mid < 47 else -1)
            closed, opened = register(voice, True, 0), register(voice, True, 1)
            phase = np.cumsum(pitch)*(len(closed)/R) + ran(0, len(closed))
            index = phase.astype(np.int32)
            fraction = phase-index
            j = index % len(closed)
            k = (j+1) % len(closed)
            oo = closed[j]+(closed[k]-closed[j])*fraction
            ah = opened[j]+(opened[k]-opened[j])*fraction
            breath = noise(len(t), 630, 3940)*(.019+.085*np.exp(-t/.108))
            amplitude = gate(t, min(.39*seconds, ran(.15,.33)), min(.37*seconds, ran(.26,.51)))
            amplitude *= np.interp(t, accents, shape) * (.94+.054*flutter(t, 3.74))
            sound = (oo+(ah-oo)*vowel+breath)*amplitude
            self.voices.add(at+ran(-.027,.036), sound, level/np.sqrt(singers),
                            pan+.58*((i+.5)/singers-.5))

    def struck(self, at, note, level, pan=.21, length=2.15, bright=1., delay=.427):
        x = hammer(note, length, bright)
        self.strings.add(at, x, level, pan)
        if delay:
            self.strings.add(at+delay, x, level*.18, -pan)
            self.strings.add(at+delay*2.03, x, level*.053, pan)

    def skin(self, at, note, level, pan=0, short=False):
        self.hides.add(at, drum(hz(note)*ran(.974,1.023), .54 if short else 1.18,
                              .38 if short else .71), level, pan)

    def bell(self, at, note, length, level, pan=0):
        # Beat a slightly stretched second bell against the bronze fundamental.
        self.bronze.add(at, bell(hz(note), length, .34, 1.08), level, pan)
        self.bronze.add(at+.048, bell(hz(note)*2.005, length*.713, .17), level*.203, -pan)


@lru_cache(maxsize=100)
def hammer(note, length, bright):
    return psaltery(note, length, bright).astype(np.float32)


def encode(path, x, target=-22):
    """Hold the centre clear for spoken words, retaining air at the sides."""
    for side in range(2):
        x[:, side] = fb(x[:, side], 34, 13800)
    centre = (x[:, 0]+x[:, 1])*.5
    x -= (.253*fb(centre, 530, 3740))[:, None]
    del centre
    # An integrated two-channel proxy with most of the sub-bass deweighted.
    power = 0
    for side in range(2):
        c = x[:, side]
        weight = fb(c, 71, 0) + .37*fb(c, 1730, 0)
        power += np.mean(weight**2)
    x *= 10**(target/20)/np.sqrt(.5*power)
    x[:R] *= smooth(tline(1), 0, .21)[:, None]
    x[-2*R:] *= smooth(tline(2), 2, .43)[:, None]
    # Preserve low-level texture. Only the loudest transients approach the knee.
    x /= .771
    np.tanh(x, out=x)
    x *= .771
    if not np.isfinite(x).all():
        raise ValueError('Non-finite sample')
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-y',
                    '-f','f32le','-ar',str(R),'-ac','2','-i','pipe:0','-codec:a','libmp3lame',
                    '-b:a','96k','-write_xing','1','-map_metadata','-1',str(path)],
                   input=memoryview(x).cast('B'), check=True)
    print(f'{len(x)/R:.3f} s, peak {20*np.log10(abs(x).max()):.1f} dBFS, {path.stat().st_size} bytes')
