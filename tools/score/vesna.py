"""Original cues for Vesna’s Reprieve. Run python3 -B tools/score/vesna.py."""
from synth import Track, bell, drum, hz, psaltery, ran, save, seed
from effects import air, clink, drops, friction
from bell import voices, bronze, pressure


def reprieve(duration, name):
    """Perform at both tempi so the bell keeps its pitch in fast battles."""
    seed(21397)
    a = Track(duration)
    d = duration
    hit = .46 * d
    # The kneeling bellfounder calls in D. The choir answers in open fifths.
    a.add(.028 * d, psaltery(57, .227 * d), .58, -.337)
    clink(a, .076 * d, .044, 4)
    a.add(.093 * d, bell(hz(62), .358 * d), .311, .116)
    voices(a, .019 * d, .491 * d, [(50, 57), (57, 62), (62, 65)], .253)
    drops(a, .144 * d, .134 * d, 19, .112)
    for i, note in enumerate((62, 63, 65, 69, 74)):
        q = .172 + .047 * i
        a.add(d * q, bell(hz(note), .27 * d, .138), .112 + i * .013, -.71 + .351 * i)
    a.add(.131 * d, friction(.315 * d, 69, 673, .253 * d, .19 * d, .39), .158)
    air(a, .343 * d, .137 * d, .189, -1)
    # Bronze and the wave crossing the board share a single contact.
    bronze(a, hit, 50, .886, .514 * d)
    pressure(a, hit, .241 * d, .644)
    a.add(hit, drum(72, .192 * d, .369), .922)
    for pan in (-.653, .58):
        a.add(hit + ran(0, .027), friction(.154 * d, 139, 2361, .007, .057 * d), .129, pan)
    # Surround each allied figure with the high glass harmonics of the ward.
    voices(a, .51 * d, .396 * d, [(57, 50), (63, 62), (69, 69)], .141)
    air(a, .574 * d, .169 * d, .088)
    drops(a, .579 * d, .217 * d, 36, .141)
    for i, note in enumerate((69, 74, 77, 81, 86)):
        at = .628 + .043 * i
        a.add(d * at, bell(hz(note), (.957 - at) * d, .158), .146 - i * .013, .47 - .23 * i)
    a.add(.826 * d, psaltery(62, .165 * d), .321)
    save(name, a.reverb(.379, 2), -18.2, -2.9, rate=112)


if __name__ == '__main__':
    reprieve(5.8, 'vesna')
    reprieve(2.9, 'vesna-fast')
