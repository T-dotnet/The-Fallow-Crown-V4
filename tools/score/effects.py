"""Location, foley and timing for Glassfen, generated without prerecorded samples."""
from synth import *
from score import legato

# All the transients in a performance begin relative to the same contact frame.
# wave() is reserved for physical resonance modes and short, pitched membrane hits.
def friction(length=.25,lo=380,hi=5600,attack=.03,decay=None,grain=.0):
    t=tline(length)
    env=gate(t,attack,max(.015,length*.28))*np.exp(-np.maximum(t-attack,0)/(decay or length*.24))
    return noise(len(t),lo,hi)*env*np.maximum(.04,1+grain*flutter(t,80))

def lump(d=.26,f=69):
    t=tline(d)
    x=chirp(t,f*2.7,f,.017)*np.exp(-t/(.21*d))
    x+=.36*chirp(t,4.1*f,1.48*f,.023)*np.exp(-t/(.19*d))
    x+=noise(len(t),f,f*4)*np.exp(-t/(.15*d))*.89
    return np.tanh(1.43*x)*gate(t,.0013,d*.38)

def plate(f=613,d=.6,wood=False):
    # Flexural partials excited by a blunt or glancing strike.
    t=tline(d)
    scale=[(1,1,.24),(1.72,.47,.21),(2.47,.38,.16),(2.89,.29,.12),(3.74,.19,.1),(5.16,.11,.08),(5.77,.13,.073),(7.81,.08,.063)]
    if not wood:scale=[(1,.48,.29),(1.72,.39,.33),(2.35,.61,.24),(3.02,.37,.31),(4.63,.37,.18),(5.42,.25,.13),(6.77,.21,.17),(7.42,.17,.22),(8.77,.12,.17)]
    x=np.zeros_like(t)
    for k,g,tau in scale:
        if f*k>13200:break
        x+=g*wave(t,f*k*ran(.983,1.025),ran(-.25,.25))*np.exp(-t/(tau*d))
    x+=noise(len(t),300 if wood else 2100,6600 if wood else 10100)*np.exp(-t/.014)*1.08
    return x*gate(t,.0009,.123*d)
def clink(track,at,level,count=4,pan=0):
    for i in range(count):
        track.add(at+i*.016+ran(0,.009),plate(ran(1038,2192),ran(.089,.243)),level*ran(.42,.91),pan+ran(-.13,.13))
def air(track,start,length,level,direction=1):
    t=tline(length)
    front=smooth(t,0,.62*length)*gate(t,.12*length,.35*length)
    hi=noise(len(t),1400,7800)*smooth(t,.34*length,.73*length)
    lo=noise(len(t),78,372)*1.14+noise(len(t),363,1312)*.49
    mid=noise(len(t),538,855)*smooth(t,.2*length,.58*length)
    y=(lo+.39*hi+.25*mid)*front*(1+.1*flutter(t,100))
    track.add(start,stereo(y,direction*np.linspace(-.75,.71,len(t))),level)

def grit(track,at,level,count,dur,pan=0,wood=True):
    for i in range(count):
        off=ran()**1.7*dur
        track.add(at+off,plate(ran(310,2680),ran(.056,.179),wood),level*ran(.12,1)*(1-off/dur*.84),pan+ran(-.41,.4))

def rush(track,hit,level=1,direction=1):
    track.add(hit-.44,friction(.31,170,1350,.048,grain=.23),.14*level,-.29*direction)
    clink(track,hit-.42,.068*level,3,-.17*direction)
    air(track,hit-.236,.284,.53*level,direction)
    air(track,hit-.165,.165,.29*level,direction)

def strike(track,hit,level=1,pan=.19,weight=1):
    track.add(hit,plate(710*weight,.57),.48*level,pan)
    track.add(hit+.008,plate(331*weight,.28,True),.67*level,pan)
    track.add(hit+.015,drum(62*weight,.78),1.49*level,pan)
    track.add(hit+.001,friction(.15,470,11320,.0008,.029,.42),.74*level,pan)
    track.add(hit+.037,friction(.39,87,823,.007,.084,.53),.48*level,-pan)
    grit(track,hit+.054,.099*level,8,.27)
    clink(track,hit+.219,.085*level,3,pan)

def foot(track,at,level=1,f=82,pan=.06,heavy=False):
    track.add(at-.072,friction(.136,121,1123,.028,grain=.51),.21*level,pan)
    track.add(at,lump(.21,f),level,pan)
    track.add(at+.018,plate(f*2.82,.149,True),.34*level,pan)
    track.add(at+.021,friction(.107,460,2960,.002,.033,.69),.38*level,pan)
    track.add(at+.06,friction(.096,320,7390,.007,.015,.71),.27*level,pan)
    grit(track,at+.054,.065*level,6,.119,pan)
    clink(track,at+.02,.076*level,4 if heavy else 2,pan)

def chime(track,at,level,f,d=1,pan=0):
    track.add(at,bell(f,d,.11),level,pan)
    track.add(at+.02,psaltery(69+12*np.log2(f/436),d),level*.46,pan)

def snow(track,at,level,d=1,count=38):
    for i in range(count):
        off=ran()**1.9*d
        track.add(at+off,plate(ran(1660,3800),ran(.037,.175),i%4==0),level*ran(.2,1.12)*(1-.73*off/d),ran(-.78,.78))

def flame(track,start,d,level):
    t=tline(d)
    rough=(.68+.21*flutter(t,11)+.16*flutter(t,38))
    body=tint(len(t),[(63,214,.88),(282,680,.26),(720,4300,.2),(6700,11600,.067)])
    track.add(start,body*rough*gate(t,.041,d*.45),level)
    grit(track,start,.24*level,int(49*d),d*.9)
    for i in range(int(46*d)):
        off=ran(.02,.85*d)
        track.add(start+off,friction(ran(.014,.055),1469,8230,.0007,.009),level*ran(.12,.49),ran(-.65,.65))

def drops(track,start,d,count,level):
    for i in range(count):
        offset=ran(0,d);pitch=ran(420,2850);dur=ran(.009,.058)
        t=tline(dur)
        x=chirp(t,pitch,pitch*ran(1.07,1.29),dur*.27)*np.exp(-t/(dur*.28))*gate(t,.0006,dur*.4)
        gain=level*ran(.12,1.)*np.sin(np.pi*offset/d)**.65
        track.add(start+offset,x,gain,ran(-.84,.84))

def ambience():
    seed(750139)
    a=Track(30,True);t=tline(30)
    for pan in [-.76,.76]:
        wind=tint(len(t),[(47,152,.38),(178,334,.185),(375,805,.095),(900,1780,.044)])
        wavewash=tint(len(t),[(243,559,.31),(512,1810,.29),(1430,4960,.14),(4900,9000,.056)])
        env=.54+.17*flutter(t,.36)+.11*flutter(t,1.4)
        # Interleaved shore wash with time to hear each retreat.
        a.add(ran(0,20),(wind*env+wavewash*(.42+.2*flutter(t,1.3)))*gate(t,.9,.93),.36,pan)
        for i in range(10):
            ring=tline(ran(1.2,3.8))
            wash=tint(len(ring),[(164,740,.18),(670,2540,.15),(1900,4050,.059)])
            a.add(ran(0,30),wash*gate(ring,.39,.84),.67,pan)
    for i in range(18):
        at=ran(0,30); d=ran(.35,2.1)
        drops(a,at,d,int(d*124),.17)
        a.add(at,friction(d,672,3164,.17,.39,.41),.066,ran(-.77,.77))
    for at,f in [(3.9,221),(18.5,327),(26.42,219)]:
        a.add(at,plate(f,.82,True),.093,ran(-.54,.48))
        drops(a,at-.14,.75,72,.19)
    for at in [1.32,6.1,13.3,17.42,22.7,28.22]:
        a.add(at,friction(1.7,2280,5880,.28,.37,.66),.039,ran(-.8,.8))
    # A distant pennant moves the tiny votive bells on the opposite bank.
    for at,f in [(6.142,436),(6.36,653),(20.55,490)]:
        a.add(at,bell(f,2.3,.24),.036,-.48)
    save('ambient',a.reverb(.17,1),-20.4,-3,True,96)

def render(name):
    seed(sum((i+1)*ord(c) for i,c in enumerate(name)))
    def finish(level=-17,peak=-2.3,wet=.18,hall=0):
        save(name,a.reverb(wet,hall),level,peak,False,112 if name not in ['move','enemy-move','select','cancel'] else 96)
    if name in ['move','enemy-move']:
        a=Track(.55)
        heavy=name=='enemy-move'
        foot(a,.117,.92,71 if heavy else 88,.153 if heavy else -.12,heavy)
        if heavy:a.add(.188,plate(350,.21,True),.28)
        a.add(.249,friction(.149,540,2360,.016,.047,.31),.21)
        finish(-23,-6,.12)
    elif name=='hoof':
        # A diagonal pair carries the weight together. The near split hoof
        # strikes a fraction before the far one, with a second, harder edge.
        a=Track(.424)
        for at,f,level,pan in [(.117,59,1.14,-.27),(.144,81,.69,.32)]:
            a.add(at,lump(.211,f),level,pan)
            a.add(at,plate(5.36*f,.166,True),.68*level,pan)
            a.add(at+.009,plate(9.27*f,.132,True),.42*level,pan)
            a.add(at+.014,friction(.109,397,3290,.002,.025,.51),.31*level,pan)
        grit(a,.148,.089,7,.121)
        save(name,a.reverb(.113,0),-22.7,-5.7,rate=96)
    elif name in ['earth','powder']:
        # Soil gives under the heel. Powder includes a layer of fine
        # compression fractures that close up as the ball takes the load.
        ice=name=='powder'
        a=Track(.473)
        a.add(.043,friction(.134,194,872,.042,.054,.46),.134,-.08)
        a.add(.117,lump(.189,76 if ice else 63),.871,.07)
        a.add(.118,friction(.146,116,1187,.004,.046,.73),.46,.06)
        a.add(.148,friction(.18,1567,7017 if ice else 4143,.012,.067,.65),.176 if ice else .097,-.26)
        for i in range(24 if ice else 12):
            at=.117+.163*ran()**1.8
            a.add(at,friction(ran(.018,.056),1110,8820 if ice else 3420,.001,.009,.32),
                  ran(.028,.122),ran(-.39,.39))
        if ice:a.add(.161,plate(481,.147,True),.135,.19)
        else:grit(a,.162,.076,7,.156,0,True)
        save(name,a.reverb(.074,0),-23.8,-6.8,rate=96)
    elif name=='plank':
        # A hollow heel, flexing boards, then a short rope strain under the toe.
        a=Track(.58)
        foot(a,.117,.59,91)
        a.add(.114,plate(122,.35,True),.86,-.14)
        a.add(.134,plate(181,.29,True),.34,.17)
        a.add(.175,friction(.218,381,744,.025,.076,.64),.134,-.16)
        a.add(.245,lump(.128,115),.24)
        finish(-23,-6,.104)
    elif name=='wade':
        # Heel through water, cloth drag and a scattering of fine spray.
        a=Track(.71)
        a.add(.052,friction(.15,187,721,.039,.037,.27),.11)
        a.add(.117,lump(.243,67),.77)
        a.add(.115,noiseburst(.233,230,1100),.57,-.19)
        for pan in (-.36,.41):
            a.add(.121,friction(.27,700,4790,.026,.067,.41),.24,pan)
            a.add(.218,friction(.227,1670,7210,.041,.067,.66),.063,pan)
        drops(a,.077,.29,138,.254)
        drops(a,.19,.34,31,.134)
        clink(a,.154,.064,3)
        finish(-23.3,-6,.14)
    elif name=='skate':
        # Surface crunch above a longer, low flexural resonance from the ice.
        a=Track(.66)
        foot(a,.117,.54,98)
        a.add(.114,plate(388,.412),.26,-.12)
        a.add(.129,plate(208,.335,True),.4,.15)
        a.add(.096,friction(.26,2400,8600,.019,.058,.8),.169,.14)
        a.add(.17,friction(.205,480,1240,.021,.081,.67),.11,-.21)
        snow(a,.113,.124,.139,19)
        snow(a,.232,.057,.124,7)
        finish(-23.7,-6,.127)
    elif name in ['select','confirm','cancel']:
        a=Track(.52 if name=='confirm' else .31)
        a.add(.002,plate({'select':676,'confirm':496,'cancel':375}[name],.09,True),.38)
        a.add(.004,friction(.074,810,9630,.001,.012,.39),.28)
        if name=='select':
            a.add(.009,plate(1746,.14),.12)
        elif name=='confirm':
            a.add(.007,plate(936,.27),.21)
            a.add(.061,plate(1533,.32),.125)
            a.add(.048,lump(.128,134),.49)
        else:
            a.add(.021,friction(.133,240,2900,.019,.035,.57),.22)
        finish(-24 if name=='confirm' else -26,-10 if name=='confirm' else -12,.164)
    elif name=='jump':
        a=Track(1.69)
        foot(a,.088,.73)
        air(a,.061,.469,.32)
        clink(a,.274,.087,3,.12)
        air(a,.51,.49,.19,-1)
        foot(a,1.26*.76,1.44,67)
        foot(a,1.26*.76+.064,.94,86,-.18)
        grit(a,1.03,.161,9,.39)
        finish(-19,-3,.18)
    elif name=='strike':
        a=Track(1.69)
        hit=1.45*.46
        foot(a,.106,.61)
        rush(a,hit)
        strike(a,hit)
        air(a,.986,.37,.11,-1)
        finish(-16.5)
    elif name=='bash':
        a=Track(1.84)
        hit=1.51*.46
        foot(a,.144,.49)
        clink(a,.272,.07,4)
        rush(a,hit,.76)
        strike(a,hit,.74,.07,.69)
        a.add(hit+.012,lump(.49,52),1.31)
        a.add(hit+.006,plate(178,.75),.7)
        a.add(hit+.259,drum(62,.75),.64,.32)
        grit(a,hit+.318,.110,12,.49)
        finish(-16.7,-2.2)
    elif name=='spear':
        a=Track(1.78)
        hit=1.59*.46
        foot(a,.161,.66,68,.19,True)
        a.add(.301,friction(.214,348,4844,.054,grain=.59),.24,.23)
        clink(a,.376,.064,3,.32)
        air(a,hit-.247,.263,.5,-1)
        strike(a,hit,.92,-.19,1.24)
        a.add(hit+.014,plate(248,.33,True),.47,-.18)
        a.add(hit+.313,friction(.24,651,3735,.056,.067,.4),.15,-.06)
        finish(-17.4)
    elif name=='charge':
        a=Track(1.8)
        hit=1.52*.46
        for i,k in enumerate([.078,.151,.323,.387,.52,.57]):
            foot(a,k,.37+.084*i,62+i,.32-i*.084,True)
            a.add(k-.01,plate(148,.32,True),.21)
        t=tline(.614)
        f=72+np.sin(t*5.22)*23
        throat=fb(np.tanh(np.sin(TAU*np.cumsum(f)/R)*2.1+noise(len(t),50,250)*.34),66,981)
        a.add(.183,throat*gate(t,.14,.15),.53)
        air(a,.413,.303,.326,-1)
        strike(a,hit,1.06,-.21,.69)
        a.add(hit,lump(.74,58),1.33,-.1)
        grit(a,hit,.181,23,.81)
        finish(-16.3,-2.2)
    elif name in ['arrow','arrow-fast']:
        # The visible nock leaves the string at .345 and arrives at .46.
        # Retain the pitch of the string in both performances.
        duration=.79 if name=='arrow-fast' else 1.58
        release=duration*.345
        hit=duration*.46
        a=Track(hit+.8432)
        a.add(.015,friction(release-.014,192,1323,.148,.106,.45),.12,.33)
        t=tline(.313)
        twang=(chirp(t,433,165,.026)+.33*chirp(t,644,349,.029))*np.exp(-t/.053)*gate(t,.001,.054)
        a.add(release,twang,.51,.32)
        a.add(release+.002,plate(349,.24,True),.75,.28)
        a.add(release+.005,friction(.147,711,6994,.001,.019,.77),.44)
        air(a,release+.012,hit-release+.021,.249,-1)
        a.add(hit,plate(461,.14,True),1.22,-.23)
        a.add(hit,lump(.28,109),1.11,-.16)
        a.add(hit+.019,friction(.22,440,5211,.002,.048,.61),.38)
        clink(a,hit+.061,.123,5,-.22)
        finish(-18.5)
    elif name in ['parry','counter','counter-fast']:
        counter=name.startswith('counter')
        fast=name=='counter-fast'
        duration=.94 if fast else 1.88 if counter else 1.62
        a=Track(1.54 if fast else 2.28 if counter else 1.96)
        hit=duration*.46
        foot(a,.082 if fast else .133,.62,85)
        rush(a,hit,.8,-1)
        a.add(hit,lump(.24,100),1.63)
        a.add(hit,friction(.17,432,9870,.0007,.017,.41),.97)
        for f,l,pan in [(591,.69,-.27),(878,.62,.34),(393,.45,.06)]:
            a.add(hit+ran(.0,.009),plate(f,1.06),l,pan)
        a.add(hit+.022,bell(1086,1.14,.093,.65),.23,-.17)
        snow(a,hit+.022,.093,.32,12)
        if counter:
            second=duration*.61
            air(a,second-(.108 if fast else .214),.14 if fast else .247,.46)
            strike(a,second,1.39,.24,.89)
            a.add(second+.12,plate(281,.28,True),.44)
        else:
            a.add(hit+.172,friction(.33,610,3560,.036,.11,.41),.18)
            clink(a,hit+.439,.087,3,-.17)
        finish(-16.9,-2.4,.258,1)
    elif name=='dodge':
        a=Track(1.61)
        foot(a,.149,.56,89)
        air(a,.096,.477,.4)
        clink(a,.3,.083,3)
        air(a,.393,.388,.79,-1)
        foot(a,.865,.98,84,-.23)
        foot(a,.952,.49,78,.23)
        a.add(1.031,friction(.24,179,1640,.027,.059,.76),.2)
        finish(-19,-3)
    elif name=='guard':
        a=Track(1.11)
        clink(a,.022,.094,3,-.1)
        a.add(.017,friction(.3,246,1170,.082,.084,.45),.21)
        a.add(.218,plate(394,.439),.46)
        a.add(.23,lump(.26,96),1.22)
        clink(a,.304,.14,4)
        finish(-20,-4.7)
    elif name=='defeat':
        # The cue begins on the fatal hit. First the weapon falls, then a knee,
        # then the shoulder catches the full weight at 78.5% of the collapse.
        a=Track(1.63)
        a.add(.016,friction(.348,133,1321,.076,.152,.55),.14)
        clink(a,.093,.092,6,-.15)
        a.add(.292,plate(474,.83),.54,-.22)
        a.add(.425,plate(681,.47),.21,-.37)
        foot(a,.506,.74,71,.13,True)
        a.add(.401,friction(.41,95,1562,.194,.17,.58),.25)
        a.add(.785,lump(.576,61),1.81)
        a.add(.79,drum(64,.9),.77)
        a.add(.809,plate(193,.56,True),.67,-.17)
        a.add(.808,friction(.41,99,4192,.008,.084,.52),.61)
        grit(a,.871,.173,26,.58)
        clink(a,.854,.167,8,-.25)
        finish(-18,-2.8,.29,1)
    elif name in ['lightning','frost','ember']:
        bright=name=='lightning'; ice=name=='frost'
        hit={'lightning':2.08,'frost':1.86,'ember':1.73}[name]*.46
        a=Track(hit+1.83)
        rush(a,hit,.37)
        for i,n in enumerate([62,69,74]):
            chime(a,.023+i*.138,.115 if not ice else .194,hz(n+12 if ice else n),.894,-.33+i*.17)
        t=tline(hit)
        a.add(.0,noise(len(t),117,1386)*smooth(t,0,hit)**2*gate(t,.18,.107),.53)
        a.add(.0,drum(72,hit),.26,-.26)
        if bright:
            snow(a,.113,.063,.844,49)
            t=tline(.682)
            a.add(hit-.729,noise(len(t),2500,10300)*gate(t,.549,.127)*(.7+.4*flutter(t,63)),.148)
            a.add(hit,lump(.508,49),1.89)
            a.add(hit+.034,drum(59,1.39),1.62)
            for i,dt in enumerate([0,.017,.046,.138,.311]):
                a.add(hit+dt,friction(.31,170,13400,.0004,.026,.81),.81/(1+.24*i),ran(-.47,.47))
                a.add(hit+dt,plate(ran(136,546),.258,True),.39)
                a.add(hit+dt,noiseburst(.38,49,781),1.17/(1+.3*i),ran(-.55,.5))
            for pan in [-.76,.76]:
                t=tline(1.724)
                a.add(hit+.018,tint(len(t),[(32,107,.9),(85,248,.51),(320,2110,.137)])*
                      np.exp(-t/.58)*gate(t,.12,.43)*(.87+flutter(t,8)*.21),.84,pan)
            snow(a,hit+.048,.14,.659,59)
        elif ice:
            snow(a,.126,.055,.72,29)
            a.add(hit,plate(839,.46),.71)
            a.add(hit,friction(.22,378,10880,.001,.039,.41),.73)
            a.add(hit+.013,drum(82,.96),1.07)
            a.add(hit+.054,lump(.486,69),.76)
            for off in [0,.084,.115,.213,.38]:
                a.add(hit+off,plate(ran(341,903),.56,True),.61*(1-off),ran(-.57,.57))
                a.add(hit+off,friction(.21,864,9360,.003,.049,.46),.34*(1-off))
            snow(a,hit,.229,1.26,152)
            for i,n in enumerate([74,81,86,89]):
                chime(a,hit+.041+i*.142,.103,hz(n),1.32,-.47+i*.31)
        else:
            flame(a,.067,.722,.21)
            air(a,hit-.32,.38,.55)
            a.add(hit,lump(.359,59),1.84)
            a.add(hit,drum(60,1.1),1.43)
            a.add(hit,friction(.394,87,5658,.005,.089,.42),.72)
            flame(a,hit,1.71,.89)
        finish(-16.4 if bright else -17.7,-2,.26,1)
    elif name=='burn':
        a=Track(1.13)
        flame(a,.021,1.09,.87)
        a.add(.055,lump(.28,92),.79)
        finish(-21,-4.6)
    elif name=='poison':
        a=Track(1.24)
        t=tline(.83)
        a.add(.001,noise(len(t),169,488)*(.76+.26*flutter(t,27))*gate(t,.114,.34),.29)
        drops(a,.022,.527,70,.51)
        a.add(.053,lump(.18,81),.58)
        a.add(.388,lump(.21,67),.39)
        finish(-21.7,-5.7)
    elif name=='weather':
        a=Track(2.39)
        for p in [-.81,.81]:
            t=tline(2.345)
            a.add(.009,tint(len(t),[(36,192,.65),(293,1195,.21),(2038,9011,.16)])*gate(t,.65,1.37),.37,p)
        drops(a,.141,1.78,143,.18)
        a.add(.513,drum(49,1.49),.59,-.34)
        finish(-22,-4.6,.24,1)
    elif name in ['lantern','beacon']:
        big=name=='beacon'
        a=Track(3.28 if big else 1.64)
        hit=2.28*.46 if big else .46
        air(a,.036,hit*.97,.32)
        clink(a,.041,.164,4,-.17)
        for n,i in enumerate([50,57,62]):
            chime(a,hit*(.126+n*.255),.213,hz(i+12),1.17,.23-n*.24)
        flame(a,hit-.045,1.41 if big else .81,.47)
        a.add(hit,lump(.272,74),.81)
        a.add(hit,bell(hz(50 if big else 62),2.21 if big else 1.04),.61)
        if big:
            a.add(hit+.018,drum(53,1.6),.82)
            a.add(hit+.081,legato(57,1.55,True,3),.19)
            a.add(hit+.023,legato(50,1.84,True,3),.19)
        finish(-18 if big else -20,-3,.31,1)
    elif name in ['win','loss']:
        win=name=='win'
        a=Track(4.5)
        chord=(38,45,50,53,57,62) if win else (34,41,46,50,53,58)
        a.add(0,drum(52,1.43),.67)
        a.add(.023,bell(hz(chord[0]),4.41),.45)
        for i,n in enumerate(chord):
            a.add(.036+i*.063,legato(n,3.8-.17*i,i>=2,2),.098)
        for i,n in enumerate([62,69,74] if win else [58,53,46]):
            a.add(.075+.41*i,psaltery(n,2.77),.35,-.19+i*.17)
        finish(-19.1,-3,.41,2)
    else:raise KeyError(name)
def noiseburst(d,lo,hi):
    t=tline(d)
    return noise(len(t),lo,hi)*np.exp(-t/(d*.245))*gate(t,.0019,d*.29)

KEYS='select confirm cancel move enemy-move hoof earth powder plank wade skate strike lightning spear parry dodge bash jump counter counter-fast frost ember charge arrow arrow-fast guard burn poison weather defeat lantern beacon win loss'.split()
if __name__=='__main__':
    import sys
    for name in sys.argv[1:] or KEYS+['ambient']:
        if name=='ambient':ambience()
        else:render(name)
