#pragma once
#include "march.hpp"
#include "locations.hpp"

namespace bell {
void loafbridge() {
    seed=418734;
    // The Company tune, played quietly above coins on a wooden counter.
    // Two pairs of 6/8 bars. The stick and the brush change hands.
    const int market[][6]={{50,57,62,65,69,65},{46,53,58,62,65,62},
                            {55,62,67,70,69,67},{50,57,62,65,62,57}};
    int roots[]={38,34,31,38};
    for(int j=0;j<4;++j) {
        double at=76+j*1.5;
        note(Viol,at,roots[j]+12,1.173f,.026f,.23f,3,.43f);
        for(int i=0;i<6;++i) {
            double t=at+i*.25+rnd(-.012f,.012f);
            float level=i%3?.054f:.087f;
            if((i+j)%7!=5)psalter(t,market[j][i],level,i%2?-.31f:.34f,1.177f);
            if(i%3==0)knock(skins,t+.017,.052f,i?227:163,i?.47f:-.39f,.187f);
            else jingles(t+.007,.012f,i%2?.54f:-.48f);
        }
        beat(at,.079f,104,.14f);
    }
    line(Flute,76.113,.25f,{{69,3},{65,2,.81f},{62,4},{63,2,.84f},{62,6},{57,5}},
         .024f,-.187f,1,.554f);
    line(Viol,78.236,.25f,{{51,2.1f},{50,5.9f},{45,5.42f}},
         .026f,.097f,3,.673f);

    // From the stove to the armorer and the road. Four seven-beat bars.
    Harmony road[]={Bb,C,Eb,A};
    for(int j=0;j<4;++j) {
        double at=82+j*1.75;
        march(at,.25f,road[j],j%2?Notes{2,2,3}:Notes{3,2,2},.64f+j*.124f,j,j>=2?1:0);
        bass(at,low(road[j]),1.625f,.033f+j*.006f);
    }
    line(Reed,82,.25f,{{58,3},{60,2,.8f},{62,2},{64,3},{67,4},
        {0,.36f},{67,2.64f},{70,2},{67,2},{64,3},{61,3}},
        .033f,.091f,1,.647f);
    line(Viol,82.04,.25f,{{70,3},{72,2},{74,2},{76,3},{79,3.8f}},
         .027f,-.34f,4,.566f);
    note(Horn,85.457,51,1.571f,.041f,-.129f,3,.634f);
    chord(Choir,85.596,1.494f,{46,55,63},.023f,.476f,4);
    chord(Horn,87.227,1.473f,{45,52,61},.034f,.78f,3);
    roll(88.821,.89f,8,.117f,45);
    swell(88.966,1.197f,1.31f,.032f);
}

void northRoad() {
    seed=98274;
    // The northern march. The five Glassfen pitches run backwards into a
    // high D. Seven 12/8 bars give every field a distinct turn of harmony.
    const Harmony winter[]={Dm,Dm,Bb,F,Gm,Gm,Eb,Cm,Dm,F,Gm,Bb,Eb,A};
    for(int j=0;j<14;++j) {
        double t=89+j*1.5;
        float g=.913f+(j%4)*.041f-.174f*(j==6 || j==7)+.11f*(j>=10);
        bass(t,low(winter[j]),1.407f,.056f*g,.773f);
        if(j==6 || j==7) {
            int pitch[]={63,67,70,74,72,70,60,63,67,72,70,67};
            for(int i=0;i<6;++i)psalter(t+i*.25,pitch[(j-6)*6+i],i%3?.052f:.089f,
                                        i%2?-.41f:.33f,1.35f);
            beat(t,.129f,j==6?77:65,.11f,Kettle);
        } else {
            march(t,.25f,winter[j],j%4==3?Notes{2,2,2}:Notes{3,3},g,j,
                  j>=8 || j%2?2:1);
        }
    }
    line(Horn,88.955,.25f,{{50,2},{51,1.11f,.703f},{53,2.89f},{57,3},{62,3.91f,1.12f},
        {60,1.63f,.83f},{58,2.46f},{57,2.86f},{55,1.14f,.74f},{53,2.26f}},
         .061f,-.151f,4,.844f,-.38f);
    line(Viol,89.013,.25f,{{62,2},{63,1.11f,.73f},{65,2.89f},{69,3},{74,3.91f,1.096f},
        {72,1.63f,.818f},{70,2.46f},{69,2.86f},{67,1.14f,.73f},{65,2.26f}},
         .046f,-.279f,5,.79f);
    note(Choir,89.116,50,2.53f,.028f,.19f,5,.715f);
    chord(Choir,92.049,1.33f,{46,53,62},.027f,.73f);
    chord(Choir,93.536,1.198f,{48,57,65},.026f,.728f);

    // The orchard and the weir. A wind line in contrary motion.
    line(Choir,94.978,.25f,{{55,4.23f},{57,1.7f,.76f},{58,5.57f},
        {55,3.53f,.873f},{51,2.94f},{48,4.78f,.82f}},
        .037f,.166f,5,.801f);
    note(Horn,95.037,50,2.601f,.042f,-.187f,3,.654f);
    line(Viol,94.993,.25f,{{70,3},{69,1.79f,.811f},{67,2.5f},{62,1.72f,.744f},
        {65,3},{67,5.94f},{63,4.82f}},.041f,-.386f,4,.71f);
    line(Flute,96.377,.25f,{{74,3.5f},{77,3},{79,3.9f},{75,2},{72,4.5f}},
         .021f,.23f,1,.58f);
    roll(100.967,1.03f,10,.103f,36);
    swell(101,1.08f,1.339f,.033f);

    // The mill, court and warning rope drive the line into the upper
    // strings. The kettle roll is cut short on the approach to the pass.
    line(Horn,100.96,.25f,{{50,2},{51,1,.78f},{53,3},{57,3},{60,2.91f},
        {62,3.48f,1.12f},{60,1.52f,.76f},{58,1.43f},{62,2.54f},{65,2.46f}},
        .066f,-.18f,4,.883f);
    line(Viol,101,.25f,{{62,2},{63,1,.77f},{65,3},{69,3},{72,2.89f},
        {74,3.5f},{72,1.52f,.83f},{70,1.43f},{74,2.54f},{77,2.46f}},
        .046f,-.32f,5,.867f);
    chord(Choir,101.078,1.277f,{45,50,57},.029f,.771f);
    chord(Choir,102.548,1.291f,{48,53,60},.031f,.77f);
    chord(Choir,104.028,1.383f,{43,50,58,67},.031f,.823f);
    chord(Choir,105.522,1.298f,{46,53,62,70},.031f,.885f);
    chord(Choir,107.031,1.33f,{46,55,63},.032f,.87f);
    chord(Choir,108.497,1.124f,{45,52,61,69},.036f,.923f);
    line(Horn,106.98,.25f,{{63,2.68f},{62,1.69f,.817f},{58,1.63f},{57,4.63f}},
         .064f,-.113f,4,.844f);
    line(Viol,107,.25f,{{75,2.68f},{74,1.69f,.871f},{70,1.63f},{69,4.63f}},
         .047f,-.26f,5,.853f);
    roll(109.751,.77f,8,.128f,45);
    swell(109.813,1.03f,.477f,.032f);
}
void contracts() {
    seed=53281;
    // A bell hung in a pass, four small kettles. Irregular flurries in
    // the upper register against four 10/8 bars on the ground.
    Harmony road[]={Dm,Bb,Gm,A};
    for(int j=0;j<4;++j) {
        double t=110+j*2.5;
        auto h=road[j];
        int pitches[]={h.root+24,h.fifth+24,h.third+24,h.root+24,h.fifth+12};
        bass(t,low(h),2.34f,.041f+j*.002f,.617f);
        for(int i=0;i<5;++i) {
            const float when[]={0,.47f,.741f,1.284f,1.882f};
            float pan=i%2?.43f:-.48f;
            if(j==3 && i>=3)break;
            chime(t+when[i],pitches[i],i==0?.066f:.034f,pan,i==0?2.36f:1.352f);
            psalter(t+.023+when[i],pitches[i]+12,i==0?.056f:.041f,-pan,1.321f);
        }
        int mode=0;
        for(int i:{0,3,5,7}) {
            if(j==3 && i==7)break;
            int k=mode%2==0?low(h):low(h)+7;
            beat(t+i*.25,mode==0?.166f:.113f,hz(k),mode%2?-.22f:.24f,Kettle);
            if(j>=1)bounce(t+i*.25,h.root+12,.211f,.051f,.31f);
            ++mode;
        }
    }
    line(Reed,110.11,.25f,{{57,3},{53,2,.82f},{50,5},{53,4},{58,4.68f}},
         .029f,-.13f,1,.55f);
    line(Choir,114.997,.25f,{{55,5},{58,5},{57,6.91f}},
         .032f,-.13f,5,.69f);
    note(Viol,115.184,62,2.176f,.026f,.24f,3,.526f);
    note(Horn,117.367,45,1.837f,.042f,-.18f,3,.779f,-.69f);
    roll(119.419,1.031f,11,.119f,45);
}
void ivo() {
    seed=672264;
    // Ivo cannot finish the five-note phrase. The bowstring takes his
    // place and the missing D survives alone in the resonance of bronze.
    note(Viol,120.227,38,4.193f,.021f,.119f,3,.193f);
    line(Viol,120.367,1,{{50,1.073f},{57,1.229f,.81f},{53,.944f},
        {51,1.314f,.837f}},.026f,-.17f,1,.346f,-.317f);
    psalter(121.513,69,.037f,.187f,2.83f,true);
    note(Choir,122.91,45,2.051f,.013f,.18f,4,.173f);
    psalter(123.837,63,.031f,-.36f,1.94f,true);
    mode(gallery,126.039,1.839f,.044f,.137f,hz(74),.532f,.007f,.071f,.004f);
    mode(gallery,126.043,1.617f,.021f,-.261f,hz(86)*1.002f,.416f,-.002f,.061f,.003f);
    swell(127.986,.878f,.579f,.021f);
}

void bellfounder() {
    seed=235669;
    // The mother and daughter sing on opposite sides of the nave.
    bass(128,38,1.906f,.042f,.381f);
    note(Choir,128.056,50,3.71f,.026f,.134f,5,.411f);
    line(Choir,128.169,1,{{62,1.307f},{63,.671f,.71f},{62,.941f},{58,1.651f}},
         .037f,-.21f,5,.766f,-.57f);
    note(Viol,128.757,69,1.19f,.024f,-.31f,4,.513f);
    bass(129.983,39,1.919f,.052f,.62f);
    chord(Choir,130.023,1.823f,{46,55,67},.027f,.719f,4);
    line(Viol,130.218,1,{{67,.821f},{70,.719f},{72,1.487f},{74,.591f}},
         .036f,-.357f,4,.746f);
    bass(131.977,36,1.037f,.053f,.69f);
    bass(133.018,41,.824f,.049f,.709f);
    chord(Choir,132.09,1.573f,{48,55,60,67},.03f,.846f,4);
    line(Horn,131.842,1,{{48,.647f},{51,.411f},{53,.91f}},.047f,-.101f,4,.71f);
    for(int i=0;i<10;++i) {
        const int steps[]={48,55,60,63,67,72,77,81,84,89};
        double t=132.179+i*.178;
        psalter(t,steps[i],.047f+i*.0017f,-.681f+i*.141f,1.416f);
    }
    swell(134,1.473f,1.916f,.037f);
    roll(133.963,1.134f,10,.091f,41);
    // The impact takes the mezzo's suspended second to a major sixth chord.
    big(134,.184f,57);
    bass(134,34,2.067f,.059f);
    chord(Choir,134.034,1.891f,{46,53,58,62,67},.037f,.919f,5);
    note(Horn,133.986,53,1.771f,.048f,-.17f,4,.82f);
    line(Viol,134.017,1,{{77,.713f},{74,.761f},{72,.511f,.774f},{70,1.536f}},
         .043f,-.384f,5,.83f);
    bass(136.077,31,1.557f,.049f);
    chord(Choir,136.02,1.487f,{43,50,58,67},.029f,.667f,4);
    note(Flute,136.061,74,1.477f,.021f,.23f,1,.41f);
    psalter(136.361,67,.057f,.269f,1.821f,true);
    psalter(136.997,62,.041f,-.23f,1.569f,true);
}
void thresher() {
    seed=459824;
    // A tooth is missing in the wheel. The 5/8 figure tips into 7/8,
    // interrupted twice by the full weight of the mill hammer.
    note(Horn,137.944,38,2.873f,.071f,-.13f,4,.991f,-3.69f);
    note(Horn,138.111,45,2.546f,.046f,.224f,3,.94f,-2.671f);
    note(Viol,137.973,26,2.883f,.051f,.029f,4,.889f);
    note(Choir,138.475,50,2.371f,.038f,-.21f,5,.681f);
    line(Choir,139.186,.25f,{{57,3.21f},{58,3.84f},{55,5},{51,6.18f}},
         .031f,.197f,5,.811f);
    for(int j=0;j<3;++j) {
        double at=138+3*j;
        auto h=j==0?Dm:j==1?Eb:Gm;
        bass(at,low(h),2.864f,.062f+j*.003f,.843f);
        if(j>0) {
            note(Horn,at,h.root,1.13f,.069f,-.213f,4,.953f,-1.17f);
            note(Horn,at+1.246,h.fifth,1.517f,.057f,.107f,4,.94f,-1.091f);
            chord(Choir,at+.054,2.717f,
                  j==1?Notes{46,55,63}:Notes{43,50,58,67},.029f+j*.002f,.936f);
        }
        big(at,j==0?.263f:.214f,46+j*2);
        for(int i:{0,3,5,7,9}) {
            double pos=at+i*.25;
            int k=i==0 || i==5 ? h.root:h.fifth;
            bounce(pos,k,.213f,.061f,.287f);
            bounce(pos+.017,k+12,.156f,.04f,-.381f);
            if(i)beat(pos,i==5?.174f:.129f,i==5?71:99,i%3?.19f:-.23f,Kettle);
            if(j>0) {
                bounce(pos+.245,h.third+12,.113f,.029f,-.341f,2);
                jingles(pos+.249,.016f,.523f);
            }
        }
        roll(at+2.882,.61f+j*.088f,6+j,.101f,h.root);
        swell(at+2.946,.83f,.62f,.026f+j*.003f);
    }
    line(Viol,142.251,.25f,{{63,2},{67,2},{70,3},{69,3},{67,2},
         {62,2},{67,2},{70,3}},.044f,-.31f,5,.834f);
    bass(147,33,1.77f,.059f,.914f);
    march(147,.25f,A,{2,3,3},1.058f,3,2);
    chord(Choir,147.104,1.564f,{45,52,61,67},.031f,.912f);
    note(Horn,147,45,1.736f,.067f,-.23f,4,.973f,-1.71f);
    line(Viol,147,.25f,{{69,3},{70,2,.81f},{73,2.57f}},.047f,-.29f,5,.881f);
    roll(148.878,1.181f,13,.131f,45);
    swell(148.969,1.186f,.513f,.041f);
}
void finalBattle() {
    seed=548942;
    // One 9/8 bar per shot, then six eighths into the last strike. The
    // calls from both acts share one breath for the first time.
    constexpr float u=1.f/6;
    const Harmony changes[]={Dm,Bb,Gm,D,Eb,F,Gm,Bb,A};
    for(int j=0;j<9;++j) {
        double t=149+1.5*j;
        auto h=changes[j];
        float g=1.04f+.022f*j;
        bass(t,low(h),1.406f,.056f*g,.858f);
        march(t,u,h,j%3==0?Notes{3,3,3}:j%3==1?Notes{2,2,2,3}:Notes{3,2,2,2},
              g,j,j==7?1:2);
        if(j!=7)
            chord(Choir,t+.033,1.291f,{h.root,h.fifth,h.third+12,h.root+24},
                  .029f*g,.891f,5);
        if(j%3==0)swell(t,.67f,1.33f,.027f);
    }
    line(Horn,148.963,u,{{50,2},{51,1,.779f},{53,3},{57,3},{62,4},{60,2,.859f},{58,2.61f}},
         .069f,-.139f,4,.912f);
    line(Viol,149.021,u,{{62,2},{63,1,.77f},{65,3},{69,3},{74,4},{72,2},{70,2.61f}},
         .047f,-.356f,5,.916f);
    line(Horn,151.983,u,{{50,2},{55,4},{57,1.31f,.81f},{58,1.69f},
         {57,3},{54,2},{57,2.01f},{62,1.7f}},.068f,-.128f,4,.916f);
    line(Viol,152.026,u,{{62,2},{67,4},{69,1.31f,.82f},{70,1.69f},
         {69,3},{66,2},{69,2.01f},{74,1.7f}},.046f,-.389f,5,.878f);
    line(Horn,154.98,u,{{63,4},{62,2,.81f},{58,3},{57,3},{60,3},{65,2.66f}},
         .07f,-.152f,4,.93f);
    line(Viol,155.007,u,{{75,4},{74,2,.81f},{70,3},{69,3},{72,3},{77,2.66f}},
         .047f,-.329f,5,.899f);
    line(Horn,157.972,u,{{62,3},{60,2,.76f},{58,4},{53,3},{58,3},{62,3},
         {61,3},{64,3},{67,3},{69,4.432f}},.069f,-.186f,4,.938f);
    line(Viol,158.004,u,{{74,3},{72,2,.79f},{70,4},{65,3},{70,3},{74,3},
         {73,3},{76,3},{79,3},{81,4.431f}},.045f,-.37f,5,.894f);
    note(Choir,159.539,58,1.34f,.031f,.169f,5,.76f);
    bass(162.471,33,.817f,.071f,.878f);
    chord(Choir,162.487,.779f,{45,52,61,67},.036f,.99f,5);
    roll(163.322,1.406f,15,.137f,45);
    swell(163.401,1.117f,.32f,.048f);
    big(163.5,.257f,52);
    bass(163.464,38,.542f,.072f,.891f);
    chord(Choir,163.407,.647f,{45,50,57,66,74},.043f,.99f,5);
    chord(Horn,163.479,.531f,{38,45,54,62},.055f,.99f,4);
    note(Viol,163.431,78,.63f,.043f,-.339f,5,.901f);
}
void title() {
    seed=48712;
    // The quill is in front of the listener. The next pitched sound is
    // exactly an octave above the very first bell and comes from the right.
    breath(answer,164.31,5.646f,.0019f,324,.86f,1.18f,1.327f,-.37f,.29f);
    for(int j=0;j<5;++j) {
        float t[]={164.869f,165.216f,165.648f,165.911f,166.238f};
        float d[]={.243f,.318f,.197f,.138f,.366f};
        ink(answer,t[j],d[j],j==0?.013f:.009f,-.16f+.081f*j);
    }
    toll(answer,167.136,62,.064f,4.14f,.326f,true);
    // High rim modes separate the same bronze attack from the paper.
    mode(answer,167.136,1.754f,.016f,.318f,hz(62)*4.095f,.298f,.002f,.031f,.0018f);
    mode(answer,167.137,1.439f,.012f,.352f,hz(62)*6.143f,.217f,.003f,.029f,.0021f);
    swell(170,.691f,1.873f,.03f);

    // G minor, E flat major seventh, then the open fourth falls to F sharp
    // over D. The two strings trail away on the note that stopped the wheel.
    big(170,.243f,49);
    toll(gallery,170,43,.167f,6.431f,-.093f);
    bass(169.979,31,2.246f,.071f,.831f);
    chord(Choir,169.994,2.163f,{43,50,58,67},.038f,.939f,6);
    line(Horn,169.977,.75f,{{50,1},{55,1.3f},{57,.7f,.79f},{58,1.64f},{60,.67f,.83f},{62,1.94f}},
         .064f,-.167f,4,.919f);
    line(Viol,170.031,.75f,{{62,1},{67,1.3f},{69,.7f,.82f},{70,1.64f},{72,.67f,.857f},{74,1.94f}},
         .044f,-.328f,5,.833f);
    bass(172.24,39,1.79f,.059f,.734f);
    chord(Choir,172.259,1.683f,{46,51,58,62,67},.032f,.819f,5);
    beat(172.25,.134f,77,.223f,Kettle);
    bass(173.995,38,3.324f,.052f,.648f);
    note(Horn,174.046,45,2.57f,.039f,.253f,3,.673f);
    chord(Choir,174.043,3.039f,{45,50,57,62},.034f,.767f,5);
    line(Choir,174.072,1,{{67,.934f},{66,2.346f,.843f}},
         .03f,-.302f,5,.786f);
    psalter(174.887,74,.057f,-.423f,3.036f,true);
    psalter(175.621,69,.044f,.307f,2.882f,true);
    psalter(176.64,62,.051f,-.137f,2.877f,true);
    water(175.307,4.69f,.0057f);
}
} // namespace bell
