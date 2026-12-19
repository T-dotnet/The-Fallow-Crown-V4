"""Original, sample-free sound design for The Drowned Bell.
Run 'python3 -B tools/score/bell.py' or pass individual cue names.
"""
import sys

from synth import (R, TAU, Track, bell, chirp, drum, flutter, gate, hz, noise, np,
                   ran, save, seed, smooth, stereo, tint, tline, wave)
from score import register
from effects import air, clink, drops, flame, friction, grit, lump, plate, snow

# The player and mixer align these nominal contact times to each animation.
# The audio files extend beyond the final frame to let the nave decay.
NOMINAL = dict(slam=1.86, incense=2.12, toll=2.24, judgment=2.36, ruin=3.4)
NOMINAL['break'] = 1.0


def voices(a, start, duration, lines, gain):
    """Independent breath, vibrato and portamento through the score's vowels."""
    t = tline(duration)
    for i, (low, high) in enumerate(lines):
        detune = ran(-.006, .006)
        closed, opened = register(high, True, 0), register(high, True, 1)
        glide = smooth(t, .08 * duration, (.51 + i * .041) * duration)
        f = hz(low + (high - low) * glide)
        pitch = f * (1 + detune + .004 * wave(t, ran(4.4, 5.3), i) + .0021 * flutter(t, 6))
        phase = np.cumsum(pitch) * (len(closed) / R) + ran(0, len(closed))
        lo = phase.astype(int)
        frac = phase - lo
        j, k = lo % len(closed), (lo + 1) % len(closed)
        vowel = .15 + .72 * smooth(t, 0, duration * .56)
        voice = ((closed[j] * (1-frac) + closed[k] * frac) * (1-vowel)
                 + (opened[j] * (1-frac) + opened[k] * frac) * vowel)
        breath = noise(len(t), 690, 4800) * (.02 + .055 * (1-glide))
        env = gate(t, duration * .45, duration * .41)
        pan = (i / max(1, len(lines)-1) - .5) * 1.21
        a.add(start + i * .015, (voice+breath) * env, gain / np.sqrt(len(lines)), pan)


def bronze(a, hit, pitch=50, gain=1, length=2.5):
    """Slightly split modes make the bronze breathe after the clapper hits."""
    f = hz(pitch)
    a.add(hit, bell(f, length, .32, 1.24), gain)
    a.add(hit + .011, bell(f * 2.003, length * .82, .15), .29 * gain, -.37)
    a.add(hit + .026, bell(f * 1.004, length * .89, .14), .34 * gain, .39)
    a.add(hit, plate(302, .51), .16 * gain, .09)


def pressure(a, hit, length, gain):
    # The first overtone remains audible on a small phone loudspeaker.
    t = tline(length)
    core = chirp(t, 105, 47, .061) + .46 * chirp(t, 202, 94, .069)
    core += noise(len(t), 42, 141) * .34
    a.add(hit, np.tanh(core) * gate(t, .007, length * .54) * np.exp(-2.2*t/length), gain)


def masonry(a, hit, strength, fall):
    """Crack, lateral fracture and successively smaller bouncing stones."""
    a.add(hit, friction(.135, 340, 8900, .0008, .023, .36), strength * .7)
    a.add(hit + .005, lump(.42, 78), strength * 1.10)
    a.add(hit + .019, plate(209, .391, True), strength * .55, .27)
    for i in range(13):
        offset = (i / 13) ** 1.34 * fall + ran(.016, .055)
        pan, f = ran(-.73, .73), ran(90, 195) + i*13
        level = strength * (.41 - i * .021)
        for k in range(3):
            at = hit + offset + (.074 + .031 * (13-i)/13) * (1-.6**k) / .4
            a.add(at, plate(f * 1.33, ran(.07, .165), True), level * .73**k, pan)
            a.add(at, friction(.096, f, f*7, .0011, .029, .48), level * .67**k, pan)
    grit(a, hit + .037, strength * .19, 34, fall)
    snow(a, hit + .033, strength * .086, fall * .85, 23)


def hammer():
    a = Track(2.42)
    hit = NOMINAL['slam'] * .46
    # Marble dragged across a bronze socket, then air displaced down the nave.
    a.add(.028, friction(.53, 78, 722, .104, .24, .69), .21, -.18)
    for i in range(4):
        a.add(.105 + .113 * i, plate(156 - i * 19, .232, True), .18 + .04 * i, -.22)
    clink(a, .23, .066, 4)
    air(a, hit - .492, .532, .39, -1)
    air(a, hit - .214, .215, .34)
    masonry(a, hit, 1.18, .85)
    a.add(hit + .009, drum(59, 1.07, .47), .89)
    pressure(a, hit, 1.15, .81)
    bronze(a, hit + .045, 45, .29, 1.41)
    return a, -17.1, .24, 1


def censer():
    a = Track(2.69)
    hit = NOMINAL['incense'] * .46
    # A tightening chain accelerates through the listener's field.
    for i in range(21):
        u = i/20
        at = .04 + .84 * (1 - (1-u)**1.54)
        pan = -.71 + 1.28*u
        a.add(at, plate(817 + ran(-164, 330), ran(.119, .276)), .074+.083*u, pan)
        a.add(at+.006, plate(1842+ran(-227, 355), .155), .066*u, pan)
    flame(a, .258, .618, .19)
    air(a, hit-.47, .62, .55)
    a.add(hit, plate(367, .81), .54, .24)
    a.add(hit+.012, lump(.413, 81), 1.11)
    a.add(hit, friction(.244, 139, 6490, .002, .048, .36), .65)
    t = tline(1.34)
    blaze = tint(len(t), [(61, 218, .54), (239, 996, .29), (623, 3430, .21)])
    a.add(hit, stereo(blaze * gate(t, .014, 1.19), .76 - 1.48*smooth(t, .03, .59)), .74)
    flame(a, hit, 1.492, .59)
    for j in range(3):
        clink(a, hit+.11+j*.194, .083/(j+1), 4, .447-j*.43)
    return a, -17.9, .234, 1


def toll():
    a = Track(3.43)
    hit = NOMINAL['toll'] * .46
    voices(a, .006, hit*.97, [(45, 50), (57, 62), (63, 69)], .192)
    a.add(.064, bell(hz(50), hit-.108, .17)[::-1], .243, -.13)
    drops(a, .07, .75, 38, .099)
    bronze(a, hit, 50, 1.04, 2.75)
    pressure(a, hit+.022, 1.15, .59)
    # The two banks answer the wave, each farther and quieter.
    for i, pan in enumerate([-.69, .66, -.36]):
        at = hit+.084+.165*i
        a.add(at, bell(hz(62)*(.998+i*.003), 1.72, .07), .126/(i+1), pan)
        a.add(at, friction(.46, 89, 1343, .021, .18, .25), .18/(i+1), pan)
        drops(a, at, .46, 43, .14/(i+1))
    return a, -18.3, .39, 2


def judgment():
    a = Track(3.06)
    hit = NOMINAL['judgment'] * .46
    # A minor second opens into the choir's D/A fifths at the ray's release.
    voices(a, .018, hit * 1.08, [(50, 57), (51, 62), (57, 69), (62, 74)], .244)
    for i, note in enumerate((50, 57, 65, 69, 74)):
        a.add(.127 + .132*i, bell(hz(note), 1.136, .07), .106, -.61 + .29*i)
    air(a, hit-.24, .284, .309)
    a.add(hit, friction(.23, 520, 9900, .0014, .059, .19), .71)
    pressure(a, hit, .73, .78)
    bronze(a, hit, 62, .65, 1.66)
    a.add(hit+.051, drum(72, 1.11, .33), .51)
    voices(a, hit-.109, 1.64, [(69, 69), (74, 74), (62, 62)], .173)
    for i in [-1, 1]:
        t = tline(.71)
        beam = noise(len(t), 189, 1137) + .53 * noise(len(t), 1867, 7410)
        a.add(hit+.013, beam * gate(t, .015, .62) * (.71+.17*flutter(t, 23)), .35, i*.69)
    snow(a, hit+.01, .137, .65, 35)
    return a, -17.9, .335, 2


def fracture():
    a = Track(1.51)
    # Fired directly at the damaging contact. This is the seal splitting,
    # distinct from the slower full-body collapse after the heart is gone.
    masonry(a, .003, .89, .72)
    a.add(.039, bell(hz(74), .887, .11), .351, -.22)
    a.add(.097, plate(412, .66), .296, .13)
    a.add(.208, lump(.397, 59), .57)
    snow(a, .164, .137, .825, 39)
    return a, -19.1, .249, 1


def ruin():
    a = Track(4.28)
    hit = NOMINAL['ruin']*.46
    # The old processional motif D, A, F, Eb, D falls through the masonry.
    for i, note in enumerate((62, 57, 53, 51, 50)):
        a.add(.032+.368*i, bell(hz(note), 1.91, .21), .212 + .037*i, -.37+.177*i)
    voices(a, .013, 1.725, [(65, 53), (69, 57), (74, 62)], .132)
    for p in [-.78, .68]:
        a.add(.279, friction(2.14, 53, 596, 1.138, .62, .51), .26, p)
    grit(a, .088, .141, 45, 1.471)
    bronze(a, hit, 38, .654, 2.68)
    masonry(a, hit, .912, 1.41)
    pressure(a, hit+.044, 1.721, .757)
    for i in range(3):
        at = hit + (i+1)*.201 + ran(-.061, .043)
        a.add(at, lump(.84, 55+i*7), .81/(1+.38*i), (-1)**i * .53)
        drops(a, at+.06, .82, 77, .12)
    voices(a, hit+.421, 1.967, [(57, 57), (62, 62), (65, 65)], .114)
    return a, -18, .346, 2


def render(name):
    seed(114085 + sum((i+1)*ord(c) for i,c in enumerate(name)))
    synth = {'slam': hammer, 'incense': censer, 'toll': toll, 'judgment': judgment,
             'break': fracture, 'ruin': ruin}[name]
    track, level, wet, hall = synth()
    save(name, track.reverb(wet, hall), level, -2.9, rate=80)


if __name__ == '__main__':
    for key in sys.argv[1:] or NOMINAL:
        render(key)
