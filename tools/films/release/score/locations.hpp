#pragma once
#include "percussion.hpp"

namespace bell {
void weight(double at,float g,float f=49,float d=1.25f,float pan=0) {
    mode(field,at,d,g,pan,f,d*.249f,1.66f,.042f,.004f);
    mode(field,at+.013,d*.77f,.47f*g,pan*.64f,f*2.013f,d*.178f,1.14f,.041f,.003f);
    breath(field,at+.01,d,g*.21f,116,.85f,.038f,d*.97f,pan,-.18f*pan,.284f);
    knock(close,at+.003,.31f*g,193,pan,.194f);
}
void arc(double hit,float g,float d,float from,float to) {
    breath(field,hit-d,d*1.14f,g*.57f,232,.88f,d,.16f*d,from,to,.215f);
    breath(close,hit-.7*d,d*.77f,g*.31f,816,.82f,d*.69f,.12f*d,from,to,.247f);
    breath(close,hit-.29*d,d*.343f,g*.118f,3840,.77f,d*.29f,.086f*d,from,to,.239f);
}
void spray(double at,float d,float g,int count,float pan=0) {
    for(int i=0;i<count;++i) {
        float u=rnd(),h=rnd(.018f,.077f);
        float p=pan+rnd(-.68f,.68f), f=rnd(491,2764);
        float v=g*rnd(.2f,1)*edge(u,1,.084f,.51f);
        // The first sound is a rush of air over the surface.
        // A very short bubble resonance dies away under the spray.
        mode(close,at+d*u,h,.58f*v,p,f,h*.214f,rnd(-.154f,-.029f),.006f,.001f);
        breath(close,at+d*u+.002,h*1.14f,.38f*v,f*1.365f,1.08f,.003f,h,p,p,.287f);
    }
}
void water(double at,float d,float g) {
    for(float side:{-.69f,.69f}) {
        breath(field,at,d,g*.49f,212,.81f,d*.179f,d*.29f,side,side*.77f,.267f);
        breath(field,at,d,g*.36f,716,.94f,d*.218f,d*.39f,side*.71f,side,.21f);
        breath(field,at,d,g*.23f,2769,.79f,d*.11f,d*.29f,side,side,.186f);
        breath(field,at,d,g*.116f,6312,.94f,d*.19f,d*.31f,side,side*.87f,.089f);
    }
}
void hinge(double at,float d,float g,float pan) {
    float base=rnd(128,169),p=rnd();
    for(int i=0;i<17;++i) {
        float u=i/17.f;
        float f=base*(.67f+.48f*sin1(u*.413f)+.078f*sin1(u*5.47f+p));
        knock(close,at+d*u*(.213f+.73f*u),g*edge(u,1,.31f,.52f)*rnd(.64f,1.12f),
              f,pan,min(.154f,d*.264f));
    }
    breath(close,at,d,g*.43f,413,3.8f,d*.33f,d*.673f,pan,pan,.55f);
}
void sparks(double t,float d,float g,int n,float pan=0) {
    for(int i=0;i<n;++i) {
        float u=rnd();
        knock(close,t+d*u*u,g*rnd(.26f,1)*(1-.69f*u),rnd(963,2992),
              pan+rnd(-.64f,.64f),rnd(.038f,.201f),true);
    }
}
void flame(double at,float d,float g,float pan) {
    breath(field,at,d,g*.64f,118,.853f,.092f,d*.78f,pan-.37f,pan+.39f,.313f);
    breath(close,at+.02,d*.79f,g*.38f,491,.87f,.054f,d*.53f,pan-.41f,pan+.47f,.46f);
    breath(close,at+.03,d*.68f,g*.156f,2790,.92f,.057f,d*.51f,pan+.29f,pan-.29f,.41f);
    for(int i=0;i<int(41*d);++i) {
        float u=rnd(),p=pan+rnd(-.57f,.57f);
        double t=at+u*d;
        breath(close,t,.036f,g*rnd(.093f,.49f)*(1-u*.638f),rnd(810,4110),.88f,.0014f,.035f,p,p,.29f);
        if(i%4==0)knock(close,t+.003,g*.174f,rnd(316,881),p,.084f);
    }
}
void parchment(double t,float d,float g) {
    breath(close,t,d,g,1183,1.61f,d*.391f,d*.48f,-.52f,.45f,.376f);
    breath(close,t+d*.23,d*.76f,g*.71f,3661,1.18f,d*.29f,d*.43f,-.61f,.24f,.38f);
    knock(close,t+d*.77,g*1.33f,189,.23f,.23f);
}
void ink(Track& bus,double at,float d,float g,float p) {
    // The nib flexes when a curve turns and catches briefly on the grain.
    breath(bus,at,d,g*.75f,2210,1.81f,d*.137f,d*.47f,p-.127f,p+.074f,.47f);
    breath(bus,at+d*.031,d*.82f,g*.37f,4470,2.44f,d*.153f,d*.31f,p-.131f,p+.133f,.6f);
    Band paper(823,3.8f);
    float v=rnd(15.7f,25.4f);
    bus.mono(at,d,g*.62f,p,[&](float x) {
        float pressure=.78f+.28f*sin1(x*v)+.141f*sin1(x*v*3.721f);
        return pressure*paper(noise())*edge(x,d,d*.133f,d*.41f);
    });
    knock(bus,at+.011,g*.83f,748,p,.074f);
    knock(bus,at+d*.741,g*.511f,1182,p,.042f);
}
void openingSounds() {
    seed=42379;
    // The title of the film hangs on one bell. No other pitched metal
    // intrudes on the water at the beginning or on the quill near the end.
    water(-.71,8.64f,.0152f);
    spray(.08,4.76f,.026f,119);
    game(.127,"wade",.134f,.764f,0,.91f,-.59f);
    hinge(3.49,.76f,.016f,.37f);
    breath(field,3.871,7.66f,.0093f,162,.89f,2.33f,2.91f,-.68f,.64f);
    for(double t:{7.43,8.712,10.177}) {
        weight(t,.064f,63,.31f);
        weight(t+.263,.036f,73,.247f);
    }
    breath(close,8.516,1.51f,.0062f,1032,1.08f,.52f,.94f,-.11f,-.084f);
    arc(12,.054f,.763f,.29f,-.31f);
    weight(12,.159f,54);
    parchment(12.258,.911f,.026f);
    knock(field,13.994,.076f,277,.119f,.33f);
    water(14.316,5.86f,.028f);
    weight(14.759,.168f,42,1.99f);
    spray(14.818,3.75f,.043f,392);
    for(float s:{-.71f,.64f}) {
        breath(field,14.689,3.41f,.026f,101,1.41f,.427f,2.31f,s,-s,.4f);
        breath(field,15.137,2.79f,.016f,2381,.92f,.44f,2.18f,s,s*.8f,.38f);
    }
    game(18.14,"plank",.278f,.974f);
    game(18.817,"move",.312f,1.079f);
    game(19.456,"wade",.229f);
    knock(field,20.24,.082f,183,-.29f,.42f,true);
    sparks(20.31,.221f,.032f,6,-.19f);
    arc(22.976,.081f,.67f,-.65f,.68f);
    parchment(22.872,1.29f,.032f);
    for(int j=0;j<7;++j) {
        float p=(j-3)*.204f;
        knock(close,24.618+.264*j,.026f,491+37*j,p,.132f,true);
    }
    game(27.506,"select",.393f);
    game(28.069,"select",.35f,1.066f);
    game(28.677,"confirm",.381f);
    contact(29.5,"parry",1.62f,.613f);
    weight(29.508,.197f,58,.714f);
    sparks(29.539,.366f,.047f,12,.09f);
    arc(30.974,.076f,.617f,.76f,-.64f);
    water(30.749,10.77f,.0116f);
    for(int j=0;j<4;++j)
        game(31.241+j*.276,j%2?"plank":"move",.31f,rnd(.93f,1.079f),0,1,-.38f+.21f*j);
    contact(33.477,"lightning",2.08f,.339f);
    game(34.605,"wade",.337f,.911f);
    contact(35.81,"arrow",1.58f,.497f);
    chime(36.823,79,.036f,-.41f,1.716f);
    chime(37.32,74,.042f,.32f,2.17f);
    chime(37.803,70,.067f,-.12f,2.04f);
    contact(38.213,"beacon",2.28f,.297f);
    game(40.089,"skate",.311f);
    sparks(40.677,.71f,.043f,21);
    flame(42.279,2.417f,.076f,-.139f);
    contact(43.83,"ember",1.73f,.314f);
    water(44.747,3.87f,.022f);
    for(int j=0;j<4;++j) {
        double at=45.09+j*.618;
        hinge(at,.577f,.046f,.35f-.16f*j);
        knock(close,at+.079,.068f,157,.1f,.27f);
    }
}

void boatAndQueen() {
    seed=38063;
    // The oak staff, the lanterns and the full height of the canopy.
    game(47.901,"guard",.306f);
    arc(48.461,.089f,.414f,.43f,-.27f);
    knock(close,48.461,.172f,171,-.17f,.361f);
    weight(48.463,.193f,58,.823f);
    water(48.077,7.757f,.021f);
    hinge(48.514,.79f,.038f,.33f);
    spray(48.549,.93f,.049f,91);
    toll(gallery,48.749,53,.081f,3.54f,-.15f);
    for(int i=0;i<9;++i) {
        const int notes[]={70,74,77,82,86,84,81,77,72};
        glass(gallery,49.074+.181*i,notes[i],i==4?.046f:.031f,-.71f+.177f*i,1.53f);
    }
    arc(51.977,.112f,.847f,-.76f,.52f);
    game(51.848,"wade",.513f,.81f);
    weight(52,.113f,72,.72f);
    spray(52.016,.87f,.047f,113,.12f);
    for(int j=0;j<7;++j) {
        const int pitches[]={62,67,70,74,79,82,86};
        psalter(52.596+j*.144,pitches[j],.051f,.69f-.23f*j,1.143f);
    }
    contact(54.2,"beacon",2.28f,.422f);
    arc(54.2,.135f,.692f,.71f,-.61f);
    weight(54.2,.231f,53,.881f);
    toll(gallery,54.2,62,.122f,2.1f,.14f,true);
    sparks(54.249,.761f,.039f,21);
    // The game's own bronze, fist, censer and shattering seal. Begin their
    // wind-ups early so the impact, rather than the file start, meets the cut.
    contact(56,"toll",2.24f,.43f);
    weight(56.017,.257f,43,1.88f);
    for(int i=0;i<19;++i) {
        double t=56.21+.182*i+rnd(-.039f,.028f);
        float pan=rnd(-.57f,.57f);
        knock(close,t,rnd(.021f,.064f),rnd(131,259),pan,.362f,i%3);
        sparks(t+.019,.14f,.023f,3,pan);
    }
    hinge(59.161,.981f,.056f,-.3f);
    contact(61,"slam",1.86f,.622f);
    weight(61,.253f,41,1.467f);
    spray(61.057,.817f,.056f,107);
    contact(63,"incense",2.12f,.58f);
    flame(63,1.91f,.094f,.12f);
    weight(63,.173f,52,.971f);
    arc(65.987,.143f,.441f,.69f,-.64f);
    game(66,"break",.674f);
    sparks(66.016,.653f,.063f,25);
    knock(close,66.012,.133f,791,.071f,.54f,true);
    // The queen can breathe. A small drop of glass and the first white wind.
    breath(close,67.092,1.281f,.011f,799,1.1f,.39f,.781f,-.052f,.061f);
    breath(close,67.618,1.793f,.0067f,1491,.72f,.24f,1.48f,.032f,-.079f);
    water(66.61,4.417f,.0077f);
    glass(field,70.453,82,.049f,-.27f,2.39f);
    glass(field,70.683,86,.019f,.23f,1.713f);
    for(int j=0;j<2;++j) {
        float s=j?.71f:-.71f;
        breath(field,71.104,6.771f,.0081f,318,1.27f,3.7f,2.71f,s,s*.8f,.17f);
        breath(field,72.518,4.72f,.0047f,2714,1.14f,1.38f,2.27f,s,-s,.12f);
    }
}

void winterSounds() {
    seed=812792;
    // The Crooked Loaf. Two separate advances, hammer and ice hook.
    knock(close,76.283,.067f,164,-.21f,.31f);
    hinge(76.391,.731f,.024f,-.41f);
    for(double t:{78.278,80.239}) {
        game(t,"confirm",.42f,1);
        for(int i=0;i<6;++i) {
            double at=t+.091+.077*i+rnd(-.039f,.046f);
            float f=rnd(927,1463),pan=rnd(-.34f,.39f);
            knock(close,at,.036f,f,pan,.284f,true);
            knock(close,at+.086,.019f,f*1.14f,pan+.03f,.169f,true);
        }
    }
    game(81.818,"select",.31f);
    knock(close,82.314,.103f,221,-.29f,.387f,true);
    weight(82.322,.114f,72,.364f);
    breath(close,83.081,.747f,.037f,2470,1.71f,.242f,.239f,-.44f,.414f,.377f);
    mode(field,83.19,1.227f,.032f,.181f,1387,.63f,-.387f,.348f,.14f);
    knock(close,83.746,.079f,721,.31f,.627f,true);
    sparks(83.881,.367f,.032f,8,.27f);
    for(int j=0;j<7;++j) {
        double t=85.341+.435*j;
        game(t,j%3?"move":"skate",.279f,rnd(.916f,1.083f),0,.711f,-.47f+j*.14f);
        knock(close,t+.143,.054f,148,.33f-j*.09f,.173f);
    }
    arc(88.999,.063f,.738f,-.76f,.61f);

    // Every field has a signature. A scale, irrigation gate, leaves,
    // a sheet of ice, the vermilion wheel, letters and the bell-post rope.
    for(float side:{-.64f,.64f}) {
        breath(field,88.329,22.083f,.0093f,311,.94f,1.37f,1.67f,side,side*.77f,.33f);
        breath(field,88.638,21.387f,.0047f,2910,.84f,1.37f,1.67f,side,-side,.24f);
    }
    knock(close,89.329,.087f,294,-.33f,.814f,true);
    sparks(89.602,.318f,.041f,9,-.34f);
    hinge(90.629,.764f,.036f,-.211f);
    water(91.737,3.737f,.023f);
    hinge(92.117,.834f,.041f,.341f);
    spray(92.713,1.37f,.037f,93);
    for(int k=0;k<41;++k) {
        double t=95.17+rnd(0,2.38f);
        float pan=rnd(-.78f,.73f);
        breath(close,t,rnd(.068f,.237f),rnd(.004f,.014f),rnd(1710,6320),1.71f,
              .037f,.14f,pan,pan-.094f,.51f);
    }
    arc(97.977,.062f,.69f,-.53f,.7f);
    game(98.303,"skate",.377f,.959f);
    game(98.933,"skate",.232f,1.03f);
    glass(field,98.367,74,.048f,.31f,1.651f);
    glass(field,98.754,82,.027f,-.38f,1.437f);
    sparks(99.077,.796f,.038f,13);
    water(100.339,4.23f,.028f);
    for(int j=0;j<6;++j) {
        double t=101.137+j*.418;
        knock(field,t,.082f,j%2?124:187,j%2?.37f:.29f,.27f);
        spray(t+.017,.322f,.042f,27,.21f);
        if(j%2==0)hinge(t+.057,.577f,.033f,.36f);
    }
    parchment(104.477,.741f,.039f);
    knock(close,105.678,.092f,271,-.227f,.369f);
    hinge(107.418,.891f,.033f,-.196f);
    knock(field,108.171,.081f,417,.24f,.84f,true);
    arc(109.871,.074f,.683f,.69f,-.67f);

    // A cold pass, the cart and the two signal fires.
    for(float side:{-.71f,.71f}) {
        breath(field,109.573,10.87f,.016f,324,2.24f,1.291f,2.579f,side,side*.34f,.329f);
        breath(field,110.231,9.37f,.009f,2613,1.59f,2.231f,1.98f,side,-side,.213f);
    }
    for(int i=0;i<5;++i) {
        double at=113.416+i*.497;
        knock(close,at,.051f,153,.46f-i*.11f,.27f);
        if(i%2==0)hinge(at+.116,.444f,.027f,.396f-i*.074f);
    }
    flame(116.998,1.367f,.041f,-.418f);
    flame(118.129,1.488f,.051f,.41f);

    // The archer's voice is carried by the unaccompanied viol. The broken
    // rope whips out to the left. A fragment of bronze reaches her cheek.
    parchment(120.063,.532f,.011f);
    breath(close,120.43,4.87f,.0043f,482,.837f,.713f,.878f,-.24f,.19f,.17f);
    ink(close,122.284,.173f,.017f,.071f);
    ink(close,122.592,.229f,.014f,.093f);
    hinge(124.519,.941f,.023f,.27f);
    contact(126,"arrow",1.58f,.384f);
    arc(126,.063f,.39f,.48f,-.43f);
    for(int i=0;i<9;++i) {
        double t=125.992+.0067*i;
        knock(close,t,.058f,rnd(264,671),.17f-i*.063f,.084f);
    }
    breath(close,126.007,.143f,.053f,3820,.71f,.001f,.139f,-.17f,-.64f,.37f);
    knock(close,126.038,.086f,1039,-.137f,.38f,true);
    mode(field,126.047,.424f,.052f,-.168f,183,.084f,1.67f,.041f,.002f);
    breath(close,126.693,.769f,.0062f,1141,1.25f,.31f,.43f,-.063f,.081f);
}

// A wooden feed wheel, two bronze gears and intermittent dry grain.
// Stop a tooth short. The missing click opens space for the weapon.
void gears(double t,float period,float g,bool skip) {
    for(int k=0;k<11;++k) {
        if(skip && k>=9)break;
        float u=k/11.f;
        double at=t+period*u+rnd(-.009f,.009f);
        float pan=.58f*sin1(u+.32f);
        float level=g*rnd(.72f,1.08f)*(1-u*.31f);
        knock(close,at,level,k%3==0?127:183,pan,.227f);
        knock(field,at+.039,.417f*level,k%3==0?389:617,pan-.141f,.344f,true);
        breath(close,at+.019,.157f,.348f*level,1560,1.19f,.021f,.139f,pan,-.1f*pan,.417f);
    }
    hinge(t+.047,period*.641f,.54f*g,-.46f);
    for(int j=0;j<52;++j) {
        double at=t+period*rnd(.03f,skip?.84f:.99f);
        float pan=rnd(-.67f,.67f);
        knock(close,at,.117f*g,rnd(517,2691),pan,.083f);
    }
}
void millStrike(double at,float level) {
    arc(at,.149f*level,.746f,.612f,-.41f);
    weight(at,.282f*level,44,1.384f);
    knock(close,at,.161f*level,157,-.071f,.417f);
    knock(field,at+.013,.133f*level,316,.272f,.934f,true);
    knock(close,at+.061,.078f*level,86,.193f,.371f);
    sparks(at+.089,.671f,.059f*level,19);
    for(int j=0;j<21;++j) {
        float u=rnd(),pan=rnd(-.61f,.63f);
        double t=at+.021+.713*u*u;
        float f=rnd(107,367),g=level*.053f*(1-u*.7f);
        knock(close,t,g,f,pan,.193f);
        knock(close,t+.136,g*.573f,f*1.073f,pan,.156f);
    }
    breath(field,at+.13,1.273f,.044f*level,133,.91f,.14f,1.11f,-.41f,.59f,.48f);
}
void secondSummon() {
    seed=570102;
    arc(128,.067f,.617f,-.49f,.31f);
    weight(128,.112f,62,.694f);
    // Cold metal gathers. The glowing particles rise in a five-note helix.
    for(int i=0;i<5;++i) {
        int n[]={62,63,65,69,74};
        double t=128.211+.477*i;
        float pan=.61f*sin1(i*.37f-.19f);
        glass(gallery,t,n[i]+12,.031f,pan,2.184f);
        sparks(t,.236f,.021f,5,pan);
    }
    for(int j=0;j<3;++j) {
        double at=130.731+j*.811;
        knock(field,at,.064f+j*.013f,364+j*93,-.31f+j*.27f,.87f,true);
        sparks(at+.013,.47f,.032f,11,-.21f+j*.17f);
    }
    arc(133.997,.113f,.926f,.67f,-.419f);
    weight(134,.194f,57,1.318f);
    knock(close,134,.131f,291,.067f,.249f);
    toll(gallery,134,46,.144f,4.817f,-.064f);
    sparks(134.047,.973f,.034f,23);
    for(int j=0;j<6;++j) {
        int note[]={65,70,74,77,79,82};
        glass(field,134.154+j*.163,note[j],.041f,-.66f+.241f*j,2.016f);
    }
    breath(field,134.19,2.67f,.014f,1197,1.14f,.476f,2.04f,-.614f,.71f,.143f);
}
void bossAndBattle() {
    seed=89117;
    arc(137.974,.111f,1.128f,-.713f,.523f);
    weight(138,.274f,39,2.11f);
    knock(field,138,.167f,194,.129f,1.62f,true);
    for(int j=0;j<3;++j)gears(138.064+3*j,2.916f,.083f+j*.011f,j>0);
    breath(field,138.057,10.631f,.024f,83,1.483f,.617f,1.711f,.317f,-.173f,.376f);
    breath(field,138.421,5.179f,.019f,821,1.18f,.54f,.871f,.61f,-.39f,.219f);
    game(140.061,"enemy-move",.339f,.704f);
    game(141.163,"enemy-move",.361f,.772f);
    millStrike(144,1);
    contact(144,"bash",1.51f,.361f,.841f);
    millStrike(147,1.041f);
    contact(147,"strike",1.45f,.331f,.798f);
    // The last ten cuts. They deliberately carry the native game's actual
    // leads and returns, e.g. the counter's second blow comes 282 ms later.
    contact(149.75,"lightning",2.08f,.484f);
    contact(151.25,"charge",1.52f,.431f);
    contact(152.75,"slam",1.86f,.48f);
    weight(152.757,.167f,48,.838f);
    contact(154.25,"spear",1.59f,.516f);
    millStrike(155.75,.761f);
    contact(155.75,"bash",1.51f,.292f,.932f);
    contact(157.25,"frost",1.86f,.456f);
    sparks(157.268,.53f,.041f,18);
    contact(158.75,"strike",1.45f,.507f);
    game(160.25-.687,"dodge",.561f);
    arc(160.241,.074f,.387f,-.61f,.51f);
    contact(161.7,"counter",1.88f,.565f);
    contact(163.5,"judgment",2.36f,.51f);
    weight(163.5,.267f,49,1.031f);
    toll(gallery,163.5,50,.148f,2.144f,.017f,true);
    arc(170,.116f,.931f,.48f,-.47f);
    weight(170,.234f,48,1.771f);
    sparks(170.073,.711f,.029f,19,-.07f);
}
} // namespace bell
