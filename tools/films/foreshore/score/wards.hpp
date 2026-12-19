#pragma once
// Three Last Gates • the orchestral parts. All timings below are in seconds
// except for note values in lines, which take the beat indicated by the line.
#include "../../release/score/players.hpp"
#include "../../release/score/percussion.hpp"

namespace bell {

// Short, stopped gut strings. A hard pluck near the bridge sounds brighter
// and excites smaller body modes than the player's soft thumb stroke.
void gut(double at, int key, float g, float pan, bool thumb=false) {
    const float f=hz(key), point=thumb ? rnd(.253f,.339f) : rnd(.113f,.197f);
    const float len=thumb ? .778f : .486f;
    for(int i=1;i<=16;++i) {
        float a=std::sin(.5f*tau*i*point)/std::pow(i,thumb?1.86f:1.55f);
        float d=len/(1+.092f*i);
        mode(gallery,at,d,g*a,pan,f*i*(1+.000017f*i*i),d*.216f,.017f,.012f,.001f);
    }
    mode(gallery,at,.184f,g*.122f,pan,186,.047f,-.003f);
    mode(gallery,at,.093f,g*.051f,pan,429,.031f);
    breath(gallery,at,.058f,g*.084f,thumb?1030:2230,.69f,.001f,.057f,pan,pan);
}

// The bridge bowing. Unequal groups alternate between a foot on the pedal
// and the turned wood of the bow at the end of each group. The high desk
// answers from across the stage. An accent never quantizes the whole band.
void trot(double t,int root,int neighbor,Notes groups,float g,bool high) {
    int beatNo=0;
    for(int n:groups) {
        double at=t+beatNo*.25;
        int fifth=root+7;
        bool heel=beatNo==0;
        bounce(at,root+12,.189f,g*(heel?.078f:.066f),.31f);
        if(heel)big(at,.148f*g,hz(root-5));
        else beat(at+.011,g*.087f,hz(beatNo%2?root+12:fifth),-.21f,Kettle);
        if(n==3) {
            bounce(at+.238,fifth+12,.126f,g*.039f,.187f,2);
            if(high)gut(at+.236,root+24,.066f*g,-.46f);
        }
        double off=at+(n-1)*.25;
        int upper=beatNo%2?neighbor:root+12;
        bounce(off+.017,upper,.138f,.044f*g,-.24f);
        knock(skins,off-.008,.034f*g,231,.42f,.096f);
        if(high) {
            bounce(at+.02,upper+12,.202f,.034f*g,-.459f);
            if(n==3)jingles(off+.009,.012f*g,-.41f);
        }
        beatNo+=n;
    }
}

// III • Veyra. The wet bridge is eleven eighths long. A sixth pitch has
// entered the old shrine call. It hangs one semitone above the fifth.
void bridgeMusic() {
    seed=971121;
    note(Viol,.007,38,5.24f,.034f,.19f,3,.32f);
    note(Viol,.143,45,2.38f,.017f,-.29f,2,.19f);
    line(Reed,.209,1,{{62,.818f},{69,.972f,.87f},{70,.676f,.79f},{65,1.31f},
        {63,.592f,.73f},{62,.762f}},.023f,-.334f,1,.46f,-.24f);
    line(Choir,2.475,1,{{46,1.31f},{51,.81f,.78f},{50,.67f}},.018f,.337f,4,.34f);
    for(int j=0;j<4;++j) {
        gut(2.747+j*.743,j==2?51:50,.072f+j*.013f,.41f,true);
        beat(2.762+j*.743,.048f+j*.009f,72,.19f,Kettle);
    }
    swell(5.5,1.131f,1.21f,.028f);

    // D over the causeway, E-flat pressing in from the other side.
    bass(5.481,38,2.681f,.059f,.76f);
    trot(5.5,38,53,{3,3,2,3},.94f,true);
    line(Horn,5.476,.25f,{{50,2},{57,3},{58,1,.87f},{53,2},{51,1.65f},{50,1.35f}},
         .067f,-.142f,4,.86f,-.48f);
    line(Viol,5.493,.25f,{{62,2},{69,3},{70,1,.82f},{65,2},{63,1.65f},{62,1.27f}},
         .043f,-.37f,5,.79f);
    chord(Choir,5.55,2.36f,{45,50,62},.023f,.53f);
    bass(8.217,39,1.58f,.058f,.79f);
    chord(Horn,8.209,1.51f,{39,46,55},.044f,.843f,3);
    big(8.25,.182f,hz(32));
    line(Viol,8.232,.25f,{{70,3.54f},{67,2.46f,.84f},{65,1},{64,3.75f}},
         .042f,-.32f,5,.801f);
    for(int j:{3,5,6})bounce(8.25+j*.25,51,.177f,.061f,.274f);
    bass(9.977,33,.93f,.059f);
    note(Horn,9.972,45,.779f,.061f,.091f,3,.957f,-1.34f);
    roll(10.941,.83f,9,.098f,45);

    // The party breaks from the wall. The strings make the last three
    // eighths into a short ascending triplet before Mara's lightning.
    bass(10.99,34,1.42f,.053f);
    trot(11,34,50,{3,3},1.045f,true);
    bass(12.487,31,1.574f,.063f,.79f);
    trot(12.5,31,46,{2,2,3},1.04f,true);
    line(Choir,11.014,.25f,{{58,3},{62,2},{65,1.18f},{67,2.82f},{70,3.07f}},
         .045f,.141f,5,.801f);
    line(Viol,10.989,.25f,{{65,2.68f},{70,2.11f},{69,1.21f,.81f},{67,2},{70,2},
         {74,.94f},{77,.92f},{79,.723f}},.048f,-.314f,5,.911f);
    note(Horn,12.485,43,1.581f,.052f,-.057f,4,.873f);
    swell(14.03,.944f,.22f,.022f);

    // A dislocated brass response only after the crack of the bolt.
    bass(14.36,38,.983f,.056f);
    chord(Choir,14.379,.844f,{50,57,65},.031f,.727f);
    note(Horn,14.409,50,.792f,.053f,.199f,4,.72f);
    for(int i=0;i<3;++i)gut(14.701+.25*i,57-i*2,.088f,-.419f);
    bass(15.469,33,1.978f,.065f,.844f);
    line(Horn,15.48,.25f,{{45,3.5f},{52,3.1f},{49,1.41f}},
         .062f,-.093f,4,.934f,-1.37f);
    chord(Choir,15.527,1.841f,{45,52,61},.033f,.824f);
    for(int i:{0,3,5,6,7}) {
        bounce(15.5+i*.25,45,.183f,.059f,.29f);
        bounce(15.53+i*.25,64,.156f,.041f,-.411f);
    }
    // Leave the last quarter-second and the downbeat to plate and water.
    bass(17.869,38,1.342f,.054f);
    note(Horn,17.92,38,1.19f,.045f,-.21f,4,.68f,-.887f);
    line(Viol,18.066,1,{{62,.69f},{57,.379f},{53,.272f}},.032f,.179f,3,.51f);

    // Ratchet and reply. The key closes, but a hanging B-flat remains.
    bass(19.467,39,1.18f,.049f);
    bass(20.701,33,.801f,.054f);
    line(Viol,19.5,.25f,{{63,2},{67,3},{69,1.17f},{73,2.02f}},
         .043f,-.328f,4,.84f);
    line(Horn,19.475,.25f,{{51,3},{55,2},{57,3.35f}},.05f,.093f,3,.71f);
    for(int i=0;i<8;++i) {
        int pitches[]={51,58,63,67,70,69,73,76};
        psalter(19.503+i*.25,pitches[i],.069f,-.51f+.122f*i,1.083f);
    }
    big(19.5,.141f,54);
    beat(20.745,.106f,85,.27f,Kettle);
    bass(21.79,38,.739f,.058f);
    chord(Choir,21.84,.636f,{50,57,62},.034f,.76f);
    note(Viol,21.771,74,.712f,.039f,-.317f,4,.837f);
    psalter(22.508,70,.064f,-.317f,1.904f,true);
    psalter(23.234,69,.044f,.21f,2.184f,true);
}

// IV • The uncounted ward. Echoes pitch the masonry in fifths. Six strokes
// of the wheel grow in the same register as the cliff, then the wheel stops.
void quarryMusic() {
    seed=981237;
    double q=24;
    note(Choir,q+.014,43,5.221f,.029f,.141f,5,.243f);
    note(Viol,q+.318,50,4.772f,.023f,-.315f,3,.269f);
    line(Flute,q+.51,1,{{74,.973f},{75,.49f,.69f},{74,1.066f},{70,.862f},
         {69,.883f},{67,.652f,.79f}},.018f,.387f,1,.346f);
    for(int i=0;i<4;++i) {
        int pitches[]={55,62,70,69};
        psalter(q+.067+i*1.308,pitches[i],.064f,-.31f+i*.182f,2.214f,true);
    }
    int number=0;
    for(double strike:{2.75,5.5,8.25,11.,14.25,17.75}) {
        ++number;
        double t=q+strike;
        float g=number==5?.027f:number==6?.067f:.024f+.006f*number;
        toll(gallery,t,43,g,2.36f+.187f*number,-.45f+.097f*number);
        // Uneven reflection from the chalk and the open lift shaft.
        mode(gallery,t+.212,1.612f,g*.44f,-.628f,hz(55)*.994f,.535f,.002f,.044f,.034f);
        mode(gallery,t+.389,1.117f,g*.351f,.611f,hz(62)*1.007f,.39f,.001f,.04f,.039f);
    }

    // The bridge call in G. The low voices lengthen it across the whole
    // eleven beats and a glass instrument shadows just its final pitches.
    bass(q+5.463,31,2.611f,.061f);
    bass(q+8.23,32,1.914f,.065f);
    bass(q+10.224,38,.658f,.059f);
    line(Choir,q+5.454,.5f,{{55,2},{62,3},{63,1,.89f},{58,2},{56,1.7f},{55,1.09f}},
         .063f,.15f,7,.863f,-.47f);
    line(Viol,q+5.48,.5f,{{67,2},{74,3},{75,1,.87f},{70,2},{68,1.7f},{67,1.07f}},
         .037f,-.31f,5,.713f);
    chord(Choir,q+5.499,2.443f,{43,50},.037f,.651f,5);
    chord(Horn,q+8.205,1.837f,{44,51},.049f,.864f);
    note(Horn,q+10.248,50,.581f,.064f,-.148f,4,.868f,-1.07f);
    swell(q+5.512,1.346f,1.286f,.026f);
    for(int i:{0,4,8,11,15,19}) {
        double t=q+5.5+i*.25;
        int root=i<11?43:i<19?44:38;
        if(i==0 || i==11)big(t,.174f,hz(root-12));
        else beat(t,.129f,hz(root),.221f,Kettle);
        bounce(t+.017,root,.214f,.066f,.32f);
        bounce(t+.424,root+7,.156f,.039f,.42f);
        knock(skins,t+.489,.049f,371,-.49f,.137f);
        if(i>=11)glass(gallery,t+.237,i==11?82:i==15?80:79,.038f,-.41f);
    }

    // Call across the ice. Sweeping strings take the scale in contrary
    // motion to the glockenspiel. Sela catches the resolution in mid-air.
    bass(q+10.976,39,1.669f,.057f);
    bass(q+12.739,36,1.333f,.052f);
    chord(Choir,q+11,1.513f,{51,58,67},.033f,.687f);
    line(Viol,q+10.978,.25f,{{67,3.04f},{70,2.96f},{74,1},{75,3.03f},{79,2.44f}},
         .043f,-.266f,5,.839f);
    line(Reed,q+11.025,.25f,{{55,2},{58,2},{62,2},{63,2.5f},{67,3.85f}},
         .036f,.331f,2,.682f);
    for(int k=0;k<12;++k) {
        int pitch[]={91,89,87,86,82,79,77,75,72,67,63,60};
        psalter(q+11+k*.25,pitch[k],.061f,-.58f+k*.097f,1.23f);
        if(k%3==0)beat(q+11+k*.25,.113f-k*.003f,83+k*3,.27f,Kettle);
    }
    chord(Choir,q+14.326,.969f,{55,62,70},.034f,.567f);
    note(Flute,q+14.432,79,.87f,.019f,.273f,1,.47f);

    // Bronze wings, then the first sight of the hammer. The whole band
    // has stepped away before the face of the stone reaches the ground.
    bass(q+15.458,32,1.925f,.061f,.953f);
    chord(Horn,q+15.481,1.922f,{32,44,51},.043f,.971f);
    line(Choir,q+15.481,.25f,{{56,4},{55,2},{50,1.89f}},.046f,.178f,6,.79f);
    roll(q+17.474,1.39f,13,.109f,44);
    swell(q+17.441,1.499f,.252f,.027f);
    note(Viol,q+17.906,31,1.373f,.047f,.057f,4,.39f);
    note(Choir,q+18.099,50,1.087f,.024f,-.109f,4,.34f);

    // No seventh strike. One small shield alone takes the melody over.
    bass(q+19.449,36,1.114f,.049f);
    bass(q+20.681,38,.62f,.046f);
    line(Viol,q+19.433,.25f,{{60,3},{63,2},{66,1.6f},{69,.87f}},
         .042f,-.28f,4,.751f);
    line(Choir,q+19.492,.25f,{{48,2},{55,3},{54,2.2f}},
         .041f,.201f,5,.756f);
    beat(q+19.5,.13f,65,-.121f,Kettle);
    for(int k=0;k<6;++k) {
        int key[]={48,55,60,63,67,69};
        gut(q+19.498+k*.25,key[k],.116f,.46f-k*.095f,true);
    }
    // A single alto joins the after-ring during the cut.
    note(Choir,q+22.188,55,1.777f,.022f,-.181f,2,.221f);
}

// V • The crown. At first only a thumb on a fret and two bowed strings.
// The new call in F widens both semitones. A divided choir arrives at the
// granary with the ferrymen and the golden river breaks into daylight.
void granaryMusic() {
    seed=127977;
    double v=48;
    note(Viol,v+.011,34,2.68f,.03f,.189f,3,.247f);
    note(Viol,v+2.691,36,2.571f,.031f,.117f,3,.301f);
    line(Viol,v+.16,1,{{53,.947f},{60,1.111f},{62,.667f,.82f},{57,.964f},
         {55,.674f},{53,.849f}},.024f,-.227f,1,.36f,-.29f);
    for(int i=0;i<7;++i) {
        int k[]={46,53,58,62,48,55,64};
        gut(v+.042+i*.682,k[i],.089f+(i%3)*.008f,.299f,true);
    }
    note(Choir,v+3.073,48,2.26f,.017f,.22f,4,.412f);
    swell(v+5.487,1.771f,1.622f,.032f);
    roll(v+5.401,.704f,7,.062f,48);

    // High parts sing across two bars while the lower desks roll threes.
    bass(v+5.47,41,1.39f,.061f);
    bass(v+6.959,34,1.163f,.064f);
    chord(Choir,v+5.505,1.347f,{48,53,57,65},.033f,.807f);
    chord(Choir,v+6.982,1.031f,{46,53,58,62},.037f,.876f);
    line(Horn,v+5.437,.25f,{{53,2},{60,3},{62,1,.866f},{57,2},{55,1.7f},{53,1.33f}},
         .068f,-.171f,4,.859f,-.52f);
    line(Viol,v+5.467,.25f,{{65,2},{72,3},{74,1,.866f},{69,2},{67,1.7f},{65,1.33f}},
         .043f,-.328f,5,.829f);
    big(v+5.5,.162f,58);
    big(v+7,.158f,57);
    for(int j=0;j<15;++j) {
        int key[]={53,60,65,57,65,69,60,69,72,58,62,70,53,58,65};
        double t=v+5.498+j/6.;
        psalter(t,key[j],j%3?.049f:.071f,j%2?.54f:-.49f,1.195f);
        if(j%3==0)bounce(t,key[j]-12,.202f,.062f,.31f);
    }

    // Dask turns the major third down. His old A comes back as a pedal.
    bass(v+8.222,33,2.522f,.061f,.831f);
    note(Horn,v+8.221,45,2.303f,.052f,-.158f,4,.873f,-1.483f);
    line(Choir,v+8.234,.25f,{{58,3.11f},{57,3.89f},{55,3.25f}},.046f,.168f,5,.767f);
    line(Viol,v+8.234,.25f,{{65,4},{64,2},{62,2.3f},{61,2.1f}},
         .043f,-.28f,4,.817f);
    big(v+8.25,.174f,hz(33));
    for(int k:{0,2,3,5,7,9,10}) {
        bounce(v+8.25+k*.25,k%2?52:45,.153f,.059f,.307f);
        if(k%2)beat(v+8.25+k*.25,.081f,87+k*3,.291f);
    }

    // Bow, heel, arrow. A broad ascending answer entirely in thirds.
    bass(v+10.972,38,1.432f,.057f);
    bass(v+12.443,34,1.491f,.061f);
    chord(Choir,v+11.046,1.299f,{50,57,65},.037f,.839f);
    chord(Choir,v+12.524,1.167f,{46,53,62},.036f,.83f);
    line(Viol,v+10.968,.25f,{{62,3},{65,2},{69,1},{70,3},{74,2.3f}},
         .051f,-.311f,5,.869f);
    line(Horn,v+10.937,.25f,{{50,3},{53,2},{57,1},{58,3},{62,2.02f}},
         .057f,.121f,4,.874f);
    for(int i=0;i<6;++i) {
        int k[]={38,45,50,34,41,46};
        bounce(v+11+i*.5,k[i],.203f,.067f,.314f);
        beat(v+11+i*.5,i%3?.089f:.139f,hz(k[i]),-.241f,Kettle);
        if(i<5)jingles(v+11.25+i*.5,.014f,.487f);
    }
    psalter(v+14.513,69,.061f,-.311f,1.461f,true);
    psalter(v+14.903,65,.062f,.318f,1.19f,true);
    note(Viol,v+14.331,45,1.028f,.033f,.252f,3,.381f);

    // The doors give. One short crest of voices is followed by pure Foley.
    bass(v+15.458,39,1.976f,.062f,.856f);
    chord(Choir,v+15.522,1.728f,{46,55,62,67},.036f,.92f,5);
    line(Horn,v+15.469,.25f,{{51,3},{58,2},{63,2.9f}},
         .064f,-.109f,4,.981f,-1.172f);
    big(v+15.5,.178f,hz(32));
    int run[]={51,55,58,62,63,67,70,74,75,79,82,86};
    for(int i=0;i<12;++i)psalter(v+15.495+i/6.,run[i],.063f,-.569f+i*.101f,1.127f);
    roll(v+17.441,1.229f,11,.112f,39);
    swell(v+17.399,1.6f,.311f,.03f);
    note(Choir,v+18.182,50,1.249f,.029f,.072f,4,.413f);
    line(Flute,v+18.41,.25f,{{74,1.89f},{77,2.31f}},.018f,.32f,1,.53f);

    // The old ferry call at half length. The final D changes its third.
    bass(v+19.452,31,1.126f,.064f);
    bass(v+20.718,33,.836f,.063f);
    chord(Choir,v+19.47,1.027f,{43,50,58,67},.037f,.886f,5);
    chord(Choir,v+20.743,.711f,{45,52,61,69},.036f,.894f,5);
    line(Horn,v+19.461,.25f,{{50,2},{55,2},{57,1},{61,2},{64,1.26f}},
         .062f,-.12f,4,.919f);
    line(Viol,v+19.501,.25f,{{62,2},{67,2},{69,1},{73,2},{76,1.26f}},
         .044f,-.337f,5,.876f);
    big(v+19.5,.176f,hz(31));
    beat(v+20.741,.137f,hz(45),.23f,Kettle);
    swell(v+21.554,1.076f,.473f,.022f);
    bass(v+21.81,38,1.117f,.062f,.796f);
    chord(Choir,v+21.861,1.284f,{45,50,57,66,74},.038f,.881f,5);
    chord(Horn,v+21.851,.93f,{38,50,57},.037f,.808f,3);
    note(Viol,v+21.881,78,.991f,.031f,-.381f,5,.722f);
    chime(v+22.461,74,.058f,.21f,2.391f);
    psalter(v+22.639,69,.049f,-.318f,1.67f,true);
    psalter(v+22.922,74,.044f,.194f,1.428f,true);
}
} // namespace bell
