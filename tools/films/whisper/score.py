"""Original 25½-second miniature for the portrait film The East Light.

Reuse the game's location-synthesis primitives at 48 kHz. No stems or
recordings are required. The held tones are a small modal canon: the
toll (D–A), Mara's answer (F–E–D), and an unresolved borrowed E-flat.
"""
import os
for key in ['OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS']:
    os.environ[key] = '1'
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "score"))
import synth as s
from synth import (chirp, fb, flutter, gate, hz, noise, ran, smooth, tline, unit,
                   wave, Track, TAU)
s.R = 48000
LENGTH = 25.5


def vowel(note, duration, opening, index):
    """Slowly open from a closed hum to a round vowel, with human drift."""
    t = tline(duration)
    f = hz(note) * 2 ** (ran(-8., 8.) / 1200)
    vibrato = wave(t, ran(4.48, 5.2), ran(0, TAU)) * smooth(t, .21, 1.03)
    # The long release has a little dip in pitch as the air runs out.
    frequency = f * (1 + .0021 * flutter(t, 3) + .0027 * vibrato
                     - .019 * np.exp(-13*t) - .008*smooth(t, duration-.5, duration))
    phase = np.cumsum(frequency) * TAU / s.R + ran(0, TAU)
    throat = (1.09 if note >= 60 else .93) * ran(.954, 1.046)
    closed = np.zeros_like(t)
    opened = np.zeros_like(t)
    for partial in range(1, min(29, int(3700/f)+1)):
        ratio = f*partial/throat
        def peak(center, spread):
            return np.exp(-.5*((ratio-center)/spread)**2)
        voice = np.sin(phase*partial + ran(-.09, .09)) / partial**1.25
        closed += voice * (.39 + 2.67*peak(330, 88) + .33*peak(900, 118))
        opened += voice * (.43 + 2.31*peak(587, 146) + .89*peak(1020, 130)
                           + .65*peak(2520, 224))
    amount = opening * smooth(t, .13, duration*.73) * (1-.3*smooth(t, duration-.8, duration))
    choir = unit(closed)*(1-amount) + unit(opened)*amount
    choir += .056*noise(len(t), 690, 3190)*(.62+.37*np.sin(phase))
    return choir * (1+.075*flutter(t, 4)+.04*vibrato) * gate(t, .54+index*.085, 1.03)


def viol(note, duration, attack=.8):
    t = tline(duration)
    pitch = hz(note)
    bend = (1+.0017*flutter(t, 3)+.0023*wave(t, 4.3, .7)*smooth(t, .44, 1.24))
    phase = np.cumsum(bend) * TAU * pitch/s.R
    bow = np.zeros_like(t)
    for n in range(1, 16):
        # A soft bow touching nearer the bridge as the note rises.
        gain = (1+.73*np.exp(-((n*pitch-465)/105)**2))/n**1.54
        bow += np.sin(phase*n+ran(-1, 1)+.00021*phase*n*n) * gain
    bow += noise(len(t), 380, 1490)*.023
    return unit(bow)*gate(t, attack, min(1.42, duration*.45))*(1+.064*flutter(t, 5.4))


def chain():
    """A restrained catch of buckles and the silk underneath the metal."""
    t = tline(.89)
    chime = noise(len(t), 560, 2200)*.13*gate(t, .187, .63)
    for start in [.074, .089, .149, .204, .219, .423]:
        d = np.maximum(0, t-start)
        r = ran(1385, 2830)
        ring = wave(d, r) + .75*wave(d, r*1.35) + .55*wave(d, r*2.35)
        chime += (ring*.32+noise(len(t), 740, 4100)*.2)*np.exp(-d*43)*smooth(d, 0, .002)
    return chime*gate(t)


def lap():
    """Only the tiny, close sounds remain as the Warden lowers his head."""
    t = tline(.37)
    a = chirp(t, ran(420, 670), ran(780, 1080), .023)
    return (a + noise(len(t), 400, 1900)*.52)*np.exp(-t*23)*gate(t, .002, .09)


def score(target):
    s.seed(7229)
    music, near, distant = [Track(LENGTH) for _ in range(3)]
    def choir(at, duration, note, volume, opening=.75, pan=0):
        for i in range(3):
            music.add(at+ran(-.07, .07), vowel(note, duration, opening, i),
                      volume*.51, pan + (i-1)*.39)
    def chime(at, duration, note, volume, pan):
        # Multiple castings are slightly out of tune. Spread the lower
        # partials gently but preserve their weight in a phone downmix.
        bell = s.bell(hz(note), duration, .39)
        distant.add(at, bell, volume, pan)
        distant.add(at+.128, fb(bell, 125, 2500), volume*.29, -pan*1.36)
    def swell(end, duration, note, volume):
        overtones = s.bell(hz(note), duration+.15, .12)
        t = tline(duration+.15)
        distant.add(end-duration, fb(overtones[::-1], 510, 4800)*gate(t, .21, .29),
                    volume, -.15)
    def tread(at, note, volume):
        x = fb(s.drum(hz(note), 1.2, .13), 28, 380)
        music.add(at, x, volume)
        music.add(at+.075, x, .39*volume, -.24)

    # Shore, air in the cloister and two isolated drops.
    t = tline(LENGTH)
    for pan in [-.81, .81]:
        channel = (noise(len(t), 170, 415)*.0057 + noise(len(t), 1000, 5900)*.00265)
        channel *= (1+.19*flutter(t, 1.2)) * (1+.33*wave(t, .264, pan))
        near.add(0, channel, .94, pan)
        distant.add(0, noise(len(t), 54, 152) * (.8+.17*flutter(t, .87)), .012, pan*.46)
    for at, level, pan in [(.22,.038,-.32), (.49,.018,-.53), (2.43,.018,.59),
                           (10.91,.013,.6), (12.74,.026,.29), (14.19,.015,-.4)]:
        near.add(at, lap(), level, pan)
    # The order.
    chime(.23, 7.7, 50, .24, -.18)
    music.add(.04, viol(38, 6.89, 1.77), .034, -.13)
    choir(.24, 6.11, 57, .023, .16, .22)
    chime(1.41, 5.6, 69, .049, .47)
    swell(3.24, 2.32, 62, .087)
    tread(2.97, 34, .135)
    near.add(3.16, chain(), .034, .53)
    choir(2.82, 5.76, 50, .027, .31, -.31)
    choir(4.08, 3.82, 53, .021, .24, .26)
    music.add(5.43, viol(33, 6.4), .032, .05)
    music.add(5.58, s.psaltery(57, 2.76, .68), .054, -.47)
    # Her answer. The little plucked figure returns an octave lower
    # underneath the final bell.
    swell(8.13, 1.67, 69, .066)
    for i, note in enumerate((65, 64, 62)):
        at = (8.02, 9.16, 10.37)[i]
        music.add(at, s.psaltery(note, 3.24, .84), .102, -.43+.26*i)
    choir(7.7, 3.24, 65, .025, .67, -.23)
    choir(9.46, 3.1, 64, .019, .56, .26)
    choir(10.31, 2.4, 62, .028, .31, -.06)
    music.add(8.12, viol(46, 4.48), .023, .28)
    near.add(12.37, fb(chain(), 150, 2600), .026, .18)
    tread(12.53, 38, .074)
    tread(12.91, 36, .033)
    # The mosaic. E-flat leans against D until the word "morning".
    swell(15.27, 1.58, 61, .095)
    music.add(14.03, viol(38, 6.52, .97), .047, .052)
    chime(15.04, 5, 57, .101, .19)
    for at, d, note, level, pan in [
        (14.41, 5.98, 50, .033, -.18), (14.87, 5.3, 57, .025, .29),
        (15.31, 3.18, 63, .026, -.33), (17.18, 3.06, 62, .036, .17),
        (17.69, 2.43, 69, .014, -.17)]:
        choir(at, d, note, level, .88, pan)
    near.add(17.65, lap(), .046, .15)
    swell(20.24, 2.23, 74, .11)
    # Let the air collapse before the title, then one final open fifth.
    near.x *= (1-.74*smooth(t, 11.68, 12.62)*smooth(t, 14.57, 13.5))[:, None]
    music.x *= (1-.76*smooth(t, 19.75, 20.43)*smooth(t, 20.83, 20.69))[:, None]
    chime(20.86, 5.7, 50, .302, .11)
    tread(20.84, 34, .177)
    music.add(20.75, viol(38, 4.77, .23), .049, -.08)
    choir(20.69, 4.32, 57, .026, .54, .19)
    choir(21.04, 3.53, 62, .021, .38, -.2)
    for at, n, vol in [(21.42,57,.08),(22.19,53,.081),(22.96,50,.09)]:
        music.add(at, s.psaltery(n, 2.51, .92), vol, -.28)
    # Late stone reflections, then gentle peak control. A gentle high-pass
    # protects phone speakers from the lowest beat frequencies.
    mix = music.reverb(.56, 2) + near.reverb(.31, 1) + distant.reverb(.78, 2)
    mix = fb(mix, 41, 14300)
    mix *= (smooth(t, .001, .24) * smooth(t, LENGTH-.047, LENGTH-1.21))[:, None]
    weighted = fb(mix, 71, 0) + .38 * fb(mix, 1740, 0)
    mix *= 10**(-17.55/20) / s.rms(weighted)
    mix = .855*np.tanh(mix/.855)
    assert np.isfinite(mix).all()
    target.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(target, s.R, np.round(mix*32767).astype('<i2'))


if __name__ == '__main__':
    score(Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/whisper-ts/score.wav'))
