"""Physical details under Mara's narration. All transients follow the spoken lines."""

from synth import (TAU, chirp, flutter, gate, hz, noise, np, ran, seed, smooth,
                   stereo, tint, tline, wave)
from effects import clink, drops, flame, friction, lump, plate
from bell import masonry, pressure


def nib(bus, at, level, pan=-.25):
    """Uneven little strokes on paper, the last one turning back on itself."""
    for i, (wait, length) in enumerate([(0,.29), (.34,.093), (.466,.182), (.71,.373)]):
        t = tline(length)
        line = tint(len(t), [(480, 1600, .22), (1204, 3740, .62), (4800, 9940, .34)])
        rough = .75+.3*flutter(t, 86)+.23*flutter(t, 12)
        point = chirp(t, 1550, 1770 if i == 2 else 1320, .09)
        bus.add(at+wait, (line+.12*point)*rough*gate(t,.017,.057),
                level*ran(.6,1.13), pan+.074*i)


def scraper(bus, at):
    bus.add(at-.34, plate(844,.33), .023, -.19)
    for dt, duration, gain in [(0,.448,.066), (.55,.263,.04)]:
        t = tline(duration)
        chatter = np.maximum(0, .71+.24*flutter(t,82)+.49*wave(t,48,flutter(t,32)))
        file = tint(len(t),[(261,771,.41),(1420,6730,.75),(3200,10410,.33)])
        bus.add(at+dt, (file*chatter+.13*chirp(t,910,582,.19))*gate(t,.027,.107), gain, -.11)
        bus.add(at+dt+.023, plate(169,.213,True), .047, -.15)


def wind(bus, start, end, amount):
    # Independent reeds on either side of the frame.
    for pan in [-.86,.86]:
        t = tline(end-start)
        x = tint(len(t), [(49,144,.49),(162,351,.267),(378,777,.16),(1080,1790,.072)])
        swell = np.maximum(.13, .7+.29*flutter(t,.391)+.087*flutter(t,2))
        bus.add(start, x*swell*gate(t,1.81,2.37), amount, pan)


def bird(bus, at, note, pos):
    for i, (offset, length, leap) in enumerate([(0,.172,4.1), (.14,.223,6.3), (.415,.15,1.)]):
        t = tline(length)
        n = note+leap*smooth(t,0,.079)-6.3*smooth(t,.063,length)+.32*wave(t,32)
        phase = np.cumsum(TAU*hz(n))*(t[1]-t[0])
        x = np.sin(phase)+.13*np.sin(phase*2.05)
        bus.add(at+offset, x*gate(t,.032,.076), [.017,.022,.013][i], pos)


def wash(bus, at, length, level, pan, deep=False):
    """Broken foam above a lower water front. The two reach the ear separately."""
    t = tline(length)
    core = tint(len(t),[(48 if deep else 162,321,.71),(211,740,.39),(653,1703,.24)])
    foam = tint(len(t),[(625,2318,.44),(1611,5410,.355),(4810,9122,.125)])
    front = core*gate(t,length*.351,length*.634) * (.79+.145*flutter(t,3.11))
    spray = foam*gate(t,length*.474,length*.509) * (.73+.201*flutter(t,7.2))
    water = (front+spray) * (.89+.089*flutter(t,57))
    bus.add(at, stereo(water, pan*(1-1.57*t/length)), level)


def plank(bus, at, length, strength, pan):
    """A wet timber flexing in its joint."""
    t = tline(length)
    grain = np.maximum(.13, .6+flutter(t,85)*.26+.38*wave(t,32,flutter(t,12)))
    sound = chirp(t,128,89,.31)+.42*chirp(t,381,272,.17)+.32*noise(len(t),211,1400)
    bus.add(at, sound*grain*gate(t,.09,.38*length), strength, pan)
    bus.add(at+length*.638, plate(198,.29,True), strength*.55, pan)


def lock(bus, at):
    # The bolt drags, then the sprung pin returns a fraction late.
    clink(bus, at-.65, .043, 3, .19)
    bus.add(at-.403, friction(.421,184,1872,.102,.377,.74), .049, .203)
    bus.add(at-.085, plate(277,.346), .092, .22)
    bus.add(at, lump(.327,111), .168, .18)
    bus.add(at+.018, plate(487,.405), .087, .25)
    bus.add(at+.105, plate(1043,.238), .053, .23)


def flood(orchestra, at):
    wet, air = orchestra.foley, orchestra.air
    split = at('flood',1,.61)
    rope = at('flood',3,.314)
    mute = at('flood',4,.54)
    length = mute-split
    # Pressure builds well before the bolt gives. A moving wall of water
    # crosses a much wider, stationary roar, then slips beneath the surface.
    wash(air, split-3.8, 5.49, .047, -.8, True)
    plank(wet, split-1.271, 1.15, .067, -.4)
    pressure(wet, split, 2.04, .39)
    masonry(wet, split+.047, .131, 1.23)
    for side in [-.79,.79]:
        t = tline(length+1.38)
        env = gate(t,1.84,3.65)*np.maximum(.21, .77+.127*flutter(t,1.59))
        roar = tint(len(t), [(41,114,.67),(148,363,.57),(404,1349,.25),
                             (1700,3820,.154),(3600,8300,.093)])
        air.add(split-.743, env*roar, .068, side)
    for pos, duration, gain, side in [
        (split-.71, 3.48,.118,-.93), (split+.64,4.8,.068,.84),
        (at('flood',2,.235),3.25,.065,-.72), (rope-1.27,4.32,.099,.78)
    ]:
        wash(air, pos, duration, gain, side, True)
        drops(wet, pos+duration*.432, duration*.434, 94, gain*.71)
    plank(wet, at('flood',2,.356), 1.62, .103, .381)
    for i in [0,1]:
        wet.add(rope+i*.761, friction(.41,139,1730,.071,.291,.68), .088, -.21)
        wet.add(rope+.338+i*.761, lump(.314,114), .084, -.19)
    wet.add(at('flood',3,.82), plate(926,.86), .054, .16)


def record(orchestra, at, end):
    seed(84271)
    paper, air = orchestra.foley, orchestra.air
    wind(air, 0, at('valley',1,.39), .021)
    nib(paper, at('lesson',2,.12), .046)
    scraper(paper, at('lesson',3,.738))
    nib(paper, at('lesson',4,.215), .039, .06)
    wind(air, at('valley',1)-1.74, at('engineer',1)+1.63, .043)
    bird(air, at('valley',1,.06), 98, .693)
    bird(air, at('valley',1,.57), 96, -.57)
    wash(air, at('valley',2,.08), 4.34, .043, .71)
    drops(paper, at('valley',2,.33), 2.19, 96, .031)
    paper.add(at('valley',5,.49), friction(.913,270,2620,.177,.538,.36), .037, -.36)
    clink(paper, at('valley',5,.83), .024, 3, .17)
    wash(air, at('vesna',1,.68), 3.48, .031, -.63)
    bird(air, at('vesna',3,.821), 95, .67)
    flame(paper, at('engineer',3), at('engineer',5)-at('engineer',3), .018)
    nib(paper, at('engineer',5,.67), .048)
    lock(paper, at('engineer',6,.9))
    flood(orchestra, at)
    # Quiet cloth at Ana's hands. The winter drawing uses the same nib as
    # the red house in the first scene, this time slower between strokes.
    for n, off in enumerate([.03,.54,.91]):
        paper.add(at('exile',1,off), friction(.41,650,3100,.079,.18,.29),
                  .021+.005*n, -.19)
    wind(air, at('exile',2), at('home',2), .044)
    paper.add(at('exile',2,.3), friction(.63,430,4710,.119,.34,.49), .028, .29)
    nib(paper, at('exile',5,.426), .037)
    nib(paper, at('exile',6,.14), .024)
    wind(air, at('home',1)-1.85, end, .041)
    for i, line in enumerate([1,2,4,5,6,7]):
        when = at('home',line,[.04,.32,.14,.28,.37,.24][i])
        pan = -.735 if i % 2 else .751
        wash(air, when-.34, 2.67, .032 if i < 5 else .044, pan)
        drops(paper, when+.28, 1.34, 38, .036)
        if i != 5:
            plank(paper, when-.13, .846, .041, -pan*.57)
