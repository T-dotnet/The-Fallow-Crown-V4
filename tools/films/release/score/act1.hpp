#pragma once
#include "march.hpp"

namespace bell {
void river() {
    seed=297573;
    // The prime is D. Four men take the five-note phrase from the game
    // above a single held note. A much closer instrument knows her reply.
    toll(gallery,.723,50,.069f,8.29f,-.254f);
    mode(gallery,.725,2.36f,.019f,-.31f,hz(50)*4.095f,.53f,.002f,.031f,.007f);
    mode(gallery,.727,1.84f,.012f,-.211f,hz(50)*6.143f,.29f,.003f,.029f,.009f);
    note(Viol,1.53,38,7.44f,.020f,.19f,3,.19f);
    note(Choir,2.067,45,5.63f,.014f,-.21f,4,.183f);
    line(Choir,2.85,1,{{50,1.77f,.76f},{57,1.42f,1.08f},{53,1.17f},
        {51,.733f,.78f},{50,2.173f,.84f}},.029f,.11f,5,.54f,-.41f);
    note(Viol,5.79,57,3.83f,.011f,-.424f,3,.32f);
    psalter(7.139,74,.047f,-.31f,2.74f,true);
    psalter(8.027,75,.029f,-.13f,2.18f,true);
    psalter(8.687,74,.039f,.057f,2.47f,true);
    psalter(9.747,70,.044f,.274f,2.33f,true);
    note(Flute,9.731,70,1.528f,.013f,.283f,1,.29f);
    swell(12,1.82f,.42f,.018f);

    // Eleven eighths at each turn of the floodgate. A glissando in two
    // groups of low brass. Only the last of these four bars fills in.
    bass(11.957,38,2.72f,.043f);
    note(Horn,12,50,2.409f,.038f,-.21f,3,.54f,-.77f);
    note(Choir,12.16,51,2.36f,.019f,.09f,4,.37f);
    big(12,.163f,51);
    beat(13.247,.067f,99,.29f);
    beat(14.023,.098f,81,-.27f,Kettle);
    bass(14.73,39,2.689f,.049f);
    chord(Choir,14.861,2.562f,{46,55,62},.023f,.57f,4);
    line(Viol,14.73,.25f,{{62,5.8f},{63,1.9f,.8f},{62,3.3f}},.032f,-.29f,4,.61f);
    big(14.75,.172f,54);
    for(int i:{3,5,8,10})beat(14.75+i*.25,i==5?.112f:.071f,i%2?124:91,i%2?.28f:-.32f);
    bass(17.484,36,2.716f,.048f);
    note(Choir,17.521,48,2.42f,.032f,.13f,5,.62f);
    line(Horn,17.49,.25f,{{55,4},{58,2,.81f},{60,5}},.048f,-.12f,4,.71f);
    march(17.5,.25f,Cm,{3,3,2,3},.62f,1,0);
    bass(20.24,33,2.579f,.052f);
    chord(Choir,20.23,2.39f,{45,52,61},.031f,.67f,4);
    line(Viol,20.23,.25f,{{64,3},{65,2,.82f},{67,2},{69,3.2f}},.041f,-.33f,4,.75f);
    march(20.25,.25f,A,{3,2,3,3},.688f,2,1);
    roll(22.773,.98f,9,.096f,45);
    swell(22.892,1.36f,.81f,.029f);
}

void gildedRoad() {
    seed=80775;
    // The chart. 7 + 7 + 7 + 5 gives the grid its own downbeat at 29.5.
    double t=23;
    Harmony route[]={Dm,Bb,F,A,D};
    for(int j=0;j<5;++j) {
        float d=j==4?1.5f:j==3?1.25f:1.75f;
        bass(t,low(route[j]),d-.09f,.045f+j*.002f);
        if(j<3)march(t,.25f,route[j],j==1?Notes{3,2,2}:Notes{2,2,3},.79f+j*.077f,j,1);
        else if(j==3)march(t,.25f,A,{3,2},1.02f,3,2);
        else {
            big(t,.183f,51);
            for(int i=1;i<=4;++i)bounce(t+i*.25,50+i,.136f,.031f+.003f*i,.27f);
        }
        t+=d;
    }
    line(Reed,22.996,.25f,{{62,3},{69,2},{65,2,.84f},{65,3},
        {62,2},{58,2,.804f},{60,3},{65,2},{64,2},{61,3},{64,1.5f}},
        .041f,-.181f,2,.84f);
    line(Viol,23.02,.25f,{{50,3},{57,2},{53,2},{53,3},{50,2},{46,2},
         {48,3},{53,2},{52,2},{49,3},{52,1.5f}},.037f,.31f,4,.72f);
    chord(Choir,26.497,1.65f,{48,57,65},.024f,.68f);
    chord(Horn,28.234,1.159f,{45,52,61},.031f,.78f,3);
    note(Horn,29.514,50,1.106f,.051f,-.174f,4,.879f,-1.17f);
    note(Viol,29.6,66,1.18f,.032f,-.291f,4,.83f);
    roll(30.87,.787f,7,.122f);
    swell(30.962,.972f,.65f,.033f);

    // Five pairs of unequal bars in 17 seconds. The high voice stays over
    // the cuts while strings and skins run under it at a different speed.
    constexpr float u=17.f/80;
    Harmony states[]={Gm,Eb,F,D,Gm,Eb,Cm,D,Eb,F};
    for(int j=0;j<10;++j) {
        double at=31+(j/2)*3.4+(j%2?1.4875:0);
        float d=(j%2?9:7)*u;
        float g=1.006f+.06f*(j%3)-.19f*(j==5 || j==6);
        if(j%2)march(at,u,states[j],j%4==3?Notes{2,2,2,3}:Notes{3,2,2,2},g,j,2);
        else march(at,u,states[j],j%4?Notes{3,2,2}:Notes{2,2,3},g,j,j==6?0:1);
        bass(at,low(states[j]),d-.086f,.056f*g,.81f);
    }
    ferry(30.969,u,1);
    chord(Choir,31.046,1.351f,{43,50,58},.027f,.8f);
    chord(Choir,32.49,1.794f,{51,58,67},.028f,.82f);
    line(Horn,34.38,u,{{57,3},{60,2},{57,2,.81f},{54,4},{57,1.8f,.86f},
        {60,1.4f,.88f},{62,2.75f}},.062f,-.166f,4,.889f);
    line(Viol,34.402,u,{{69,3},{72,2},{69,2},{66,4},{69,1.8f},
        {72,1.4f},{74,2.78f}},.041f,-.38f,5,.83f);
    note(Choir,34.69,53,2.932f,.024f,.31f,4,.65f);
    swell(37.8,.91f,1.674f,.031f);
    chord(Choir,37.803,1.43f,{43,50,58,67},.031f,.88f);
    line(Viol,37.78,u,{{74,3.7f},{75,1.6f,.811f},{74,1.7f},{70,4.7f},
        {67,2.3f,.81f},{70,2}},.046f,-.267f,5,.74f);
    note(Horn,37.799,55,2.78f,.046f,.134f,3,.68f);
    chord(Choir,39.306,1.684f,{46,55,63},.029f,.83f);
    line(Choir,41.149,u,{{60,4},{62,3},{66,5},{69,2.58f}},.043f,.104f,5,.86f);
    line(Viol,41.174,u,{{63,4},{67,3},{69,3},{72,2,.84f},{74,3.75f}},.047f,-.312f,5,.81f);
    chord(Horn,42.685,1.713f,{38,50,57},.038f,.85f,3);
    roll(44.591,.867f,9,.129f);
    swell(44.6,1.05f,.83f,.033f);
    chord(Choir,44.641,1.323f,{51,58,67},.031f,.78f);
    chord(Choir,46.085,1.537f,{53,60,69},.036f,.88f);
    line(Horn,44.58,u,{{51,3},{55,2},{58,2},{60,3},{65,4.83f}},
         .067f,-.14f,4,.886f);
    line(Viol,44.581,u,{{63,3},{67,2},{70,2},{72,3},{77,4.83f}},
         .041f,-.367f,5,.87f);
    roll(47.732,.911f,10,.126f,41);
    swell(47.842,1.289f,.4f,.041f);
}

void oath() {
    seed=916281;
    // The full boat is heard in a slower compound meter. The rising line
    // passes down from the women to the men when the oar dips into water.
    bass(47.978,34,2.036f,.059f);
    chord(Choir,48.09,1.874f,{46,53,58,65},.031f,.77f,5);
    line(Viol,48,.333333f,{{65,2.5f},{70,2.55f},{72,.95f},{69,3},{67,1},{65,2}},
         .044f,-.41f,5,.79f);
    note(Horn,47.987,53,1.868f,.047f,-.108f,3,.714f,-.38f);
    big(48,.187f,57);
    bass(49.99,33,1.939f,.051f);
    chord(Choir,50.066,1.836f,{48,57,65,72},.032f,.87f,5);
    note(Horn,50.031,57,1.523f,.043f,.177f,3,.73f);
    for(int j=0;j<6;++j) {
        const int notes[]={53,60,65,69,72,77};
        psalter(50.01+j*.317,notes[j],.043f+j*.004f,-.45f+j*.17f,1.515f);
    }
    swell(52,1.587f,1.23f,.028f);
    big(52,.203f);
    bass(52,31,2.039f,.063f);
    chord(Choir,52.017,1.949f,{43,50,58,67},.035f,.949f,5);
    line(Horn,51.972,1,{{50,.582f,.818f},{55,.924f},{57,.557f}},
         .058f,-.119f,4,.811f);
    line(Viol,52.017,1,{{70,.74f},{74,.66f},{77,.633f}},
         .047f,-.317f,5,.848f);
    roll(54.149,.93f,8,.117f,43);
    swell(54.177,.872f,1.14f,.041f);
    big(54.2,.19f,53);
    bass(54.19,38,1.526f,.06f);
    chord(Choir,54.182,1.392f,{45,50,57,62,69},.036f,.931f,5);
    note(Horn,54.201,50,1.407f,.054f,-.168f,4,.89f);
    note(Viol,54.202,74,1.29f,.048f,-.387f,5,.822f);
}
void drownedBell() {
    seed=11382;
    // Her giant body sounds the game's five pitches below a sustained D.
    // The basses hold while the brass and the upper choir part company.
    bass(55.955,38,4.845f,.072f,.917f);
    note(Horn,55.974,38,3.737f,.067f,.109f,4,1,-2.81f);
    note(Horn,56.067,45,2.737f,.053f,-.271f,3,.931f,-1.47f);
    line(Choir,56.07,.25f,{{50,4.5f},{57,3.5f},{53,4},{51,3.4f},{50,4.3f}},
         .047f,.153f,6,.86f);
    note(Choir,56.488,62,3.822f,.031f,-.25f,5,.78f);
    note(Viol,56.471,69,2.919f,.035f,-.34f,5,.864f,-.61f);
    line(Viol,58.74,.25f,{{65,2},{63,2},{62,2},{61,2.41f}},
         .039f,.214f,4,.87f);
    big(56,.24f,49);
    for(int i:{3,5,7,10,12,14,16,17,18}) {
        bounce(56+i*.25, i%2?50:45,.154f,.054f,.28f);
        beat(56+i*.25,.108f,i%2?82:119,i%2?.28f:-.31f,Kettle);
    }
    roll(60.803,.87f,9,.098f);
    swell(60.897,1.49f,.671f,.034f);

    bass(60.997,39,1.853f,.063f);
    big(61,.204f,47);
    chord(Choir,61.039,1.713f,{46,51,58,67},.033f,.838f);
    note(Horn,61,51,1.647f,.061f,-.27f,4,.98f,-1.05f);
    for(int j=1;j<8;++j) {
        bounce(61+j*.25,j%2?51:46,.163f,j%2?.033f:.058f,.27f);
        if(j==3 || j==6)beat(61+j*.25,.117f,j==3?107:74,.28f,Kettle);
    }
    bass(62.98,33,1.851f,.066f);
    march(63,.25f,A,{3,2,3},.973f,1,1);
    chord(Choir,63.043,1.806f,{45,52,61,67},.031f,.951f);
    line(Horn,62.967,.25f,{{49,3},{52,3},{55,2},{57,3.07f}},.057f,-.131f,4,.881f);
    line(Viol,63.058,.25f,{{70,2.7f},{69,2},{67,2.5f},{69,1.8f},{73,2.2f}},
         .042f,-.33f,5,.927f);
    note(Viol,64.99,33,.765f,.061f,.1f,4,.919f);
    roll(65.843,1.028f,11,.133f,45);
    swell(65.913,1.214f,.247f,.031f);
    glass(gallery,66.043,86,.054f,-.212f,1.756f);
}
void vesna() {
    seed=35104;
    // No drums for the queen. Her four notes finally receive an answer in
    // the same reed. The lower strings change under the last held breath.
    note(Viol,67.18,43,3.083f,.026f,.27f,3,.281f);
    note(Viol,67.463,50,2.817f,.016f,-.22f,3,.24f);
    line(Reed,67.591,1,{{62,.937f},{63,.52f,.756f},{62,.731f,.889f},{58,1.618f,.901f}},
         .028f,.073f,1,.48f,-.493f);
    psalter(67.473,74,.041f,-.39f,2.42f,true);
    psalter(69.698,70,.044f,.19f,2.57f,true);
    note(Viol,70.279,39,2.72f,.027f,.063f,3,.33f);
    note(Choir,70.423,55,2.53f,.018f,-.21f,4,.34f);
    note(Viol,70.691,62,2.417f,.019f,.23f,3,.31f);
    line(Flute,71.356,1,{{70,.805f},{67,.716f,.81f},{65,.47f},{67,1.716f,.861f}},
         .017f,-.264f,1,.34f);
    psalter(72.954,62,.049f,-.31f,2.72f,true);
    bass(73.097,34,2.72f,.025f,.367f);
    chord(Choir,73.249,2.436f,{53,58,62},.016f,.318f,4);
    psalter(74.033,65,.045f,-.171f,1.987f,true);
    psalter(74.793,70,.047f,.118f,1.71f,true);
    psalter(75.392,72,.041f,.361f,1.44f,true);
}
} // namespace bell
