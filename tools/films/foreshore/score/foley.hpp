#pragma once
#include "../../release/score/percussion.hpp"

namespace bell {

// Every event in this file starts from resonators, filtered noise and
// envelopes. Travelling sounds have separate approaching and passing air.
void reach(double impact, float duration, float g, float from, float to, float base) {
    for(int k=0;k<3;++k) {
        float frequency=base*(k==0?1:k==1?3.13f:8.2f);
        float len=duration*(1-.171f*k);
        float level=g*(k==0?1:k==1?.667f:.329f);
        breath(close,impact-len,len+.078f,level,frequency,1.14f,len,.078f,from,to);
        breath(close,impact-.017,.267f,level*.48f,frequency*.586f,.917f,.017f,.25f,
               to,to*.51f);
    }
}
void weight(double at,float g,float low,float pan) {
    mode(close,at,.97f,g,pan,low,.187f,1.723f,.019f,.002f);
    mode(close,at+.013,.683f,g*.57f,-pan,low*1.623f,.131f,.63f,.033f,.003f);
    breath(close,at,.259f,g*.377f,low*4.18f,.76f,.001f,.25f,pan,-pan*.41f);
    breath(close,at,.112f,g*.234f,1260,.69f,.0009f,.11f,pan,pan);
}

// Small, hard objects on a rough surface. Growth accelerates as the
// stream widens, then individual contacts take over from the wash.
void fragments(double at,float len,int n,float g,float freq,float size,
               float from,float to,bool stone=false) {
    for(int j=0;j<n;++j) {
        float u=rnd(),pan=mix(from,to,u)+rnd(-.288f,.288f);
        float f=freq*std::exp2(rnd(-1.07f,.621f));
        float a=g*rnd(.43f,1.069f)*(1-u*.68f);
        double t=at+u*u*len;
        float d=size*rnd(.68f,1.19f);
        mode(close,t,d,a,pan,f,d*.187f,stone?-.032f:.073f,.003f,.00047f,rnd());
        mode(close,t+.00024,d*.69f,a*.583f,pan,f*(stone?1.428f:2.33f),
             d*.109f,-.015f,.002f,.00036f,rnd());
        if(stone || j%4==0)
            breath(close,t,d*.758f,a*.427f,f*1.349f,.876f,.00053f,d*.712f,pan,pan);
    }
}

// Air entrained in each splash rings higher as the bubbles contract.
void spray(double at,float g,float pan,float width,float len,int drops) {
    for(int i=0;i<drops;++i) {
        float u=rnd(),f=rnd(533,2674),a=rnd(.081f,.289f)*g*(1-u*.6f);
        float x=pan+width*rnd(-1,1);
        double t=at+u*u*len;
        float d=rnd(.031f,.099f);
        mode(close,t,d,a,x,f,.011f,-.256f,.0093f,.0009f,rnd());
        breath(close,t,d*.7f,a*.619f,f*2.39f,1.273f,.001f,d*.659f,x,x);
    }
    for(float side:{-1.f,1.f}) {
        breath(close,at,len*1.11f,g*.369f,394,.873f,.019f,len*1.061f,pan,pan+width*side);
        breath(close,at+.021,len*.88f,g*.254f,2160,.899f,.031f,len*.829f,pan,pan+width*side);
        breath(close,at+.033,len*.91f,g*.191f,5390,1.292f,.067f,len*.81f,pan,pan+width*side);
    }
}

// Segments of harness answer a strike at very slightly different times.
void links(double t,float g,float pan,int count=6) {
    for(int j=0;j<count;++j) {
        float f=rnd(1220,4360),p=pan+rnd(-.19f,.19f);
        double at=t+rnd(0,.091);
        float v=g*rnd(.326f,.917f);
        mode(close,at,.16f,v,p,f,.027f,.009f,.01f,.00043f,rnd());
        mode(close,at,.119f,v*.65f,p,f*1.728f,.022f,-.007f,.01f,.00047f,rnd());
        mode(close,at+.004,.093f,v*.51f,p,f*2.147f,.017f,.02f,.009f,.00049f,rnd());
    }
    breath(close,t,.181f,g*.91f,4910,1.18f,.011f,.159f,pan,pan);
}
void step(double at,float g,float pan,bool horse=false) {
    float base=horse?rnd(133,159):rnd(101,123);
    knock(close,at,g*.81f,base,pan,.151f);
    knock(close,at+(horse?.026:.057),g*.54f,base*1.564f,pan,.122f);
    mode(close,at,.14f,g*.632f,pan,base*.689f,.034f,1.06f,.011f,.002f);
    breath(close,at-.039,.18f,g*.189f,horse?2010:1380,.899f,.039f,.139f,pan,pan);
    if(horse) {
        mode(close,at,.154f,g*.324f,pan,779,.029f,.014f,.014f,.00071f);
        mode(close,at+.003,.144f,g*.22f,pan,1396,.032f,.001f,.006f,.00064f);
    } else links(at+.02,g*.106f,pan,4);
}
void approach(double t,int place) {
    // The party's front and rear feet land in different planes. Each
    // ground material contributes a separate scuff, crunch or splash.
    float spacing=place==0?.33f:place==1?.379f:.294f;
    for(int i=0;i<6;++i) {
        double at=t+11.026+i*spacing+rnd(-.026f,.024f);
        float p=-.46f+.109f*i,g=.063f+.005f*i;
        step(at,g,p);
        if(place==0)spray(at+.017,.038f,p,.29f,.208f,13);
        else if(place==1)fragments(at+.02,.21f,19,.023f,2530,.047f,p,p+.29f,true);
        else knock(close,at+.013,.052f,237,p,.169f);
        if(i==2 || i==4) {
            breath(close,at-.071,.349f,.021f,629,.91f,.079f,.247f,-p,p);
            step(at+.146,g*.49f,-p);
        }
    }
}

// The wheel and two different locks share a metal alloy. The teeth vary
// in size. Each slips, turns, then seats firmly at the exact rescue frame.
void mechanism(double contact,bool dam) {
    float f=dam?148:337;
    int count=dam?8:5;
    reach(contact-.519,.462f,.032f,.32f,-.17f,226);
    links(contact-.922,.021f,-.13f,7);
    for(int k=0;k<count;++k) {
        float u=k/float(count);
        double at=contact-.752*(1-u*.734-u*u*.266);
        float p=-.26f+.43f*u;
        knock(close,at,.057f+.036f*u,f*rnd(.87f,1.07f),p,.209f,true);
        breath(close,at+.007,.143f,.019f,1218,.958f,.039f,.103f,p,p);
        mode(close,at+.021,.113f,.048f,p,f*.457f,.033f,.179f,.031f,.0018f);
    }
    knock(close,contact,.151f,f*.662f,.029f,.419f,true);
    weight(contact,dam?.191f:.139f,dam?48:79,.038f);
    knock(close,contact+.06,.095f,f*1.08f,-.213f,.351f,true);
    links(contact+.082,.024f,-.07f,9);
    for(int j=0;j<4;++j) {
        float a[]={1,.747f,.419f,.248f}, ratios[]={1,1.501f,2.067f,3.187f};
        mode(answer,contact+.017,1.597f,.071f*a[j],-.21f+j*.124f,
             hz(dam?50:62)*ratios[j],.391f-j*.046f,.008f,.017f,.0019f);
    }
    if(dam) {
        knock(close,contact+.22,.094f,93,.316f,.341f);
        spray(contact+.23,.061f,.09f,.69f,1.211f,147);
    }
}

void rain() {
    for(float pan:{-.81f,.81f}) {
        breath(field,-.73,24.966f,.0057f,247,.71f,1.26f,2.63f,pan,pan,.181f);
        breath(field,-.09,24.239f,.0039f,1730,.83f,.34f,1.878f,pan,pan);
        breath(field,-.33,24.719f,.0037f,6220,1.21f,.54f,2.167f,pan,pan);
        breath(field,5.07,5.26f,.0083f,442,.759f,.688f,3.793f,pan,pan*.59f);
        breath(field,14.4,6.9f,.0081f,799,.811f,2.091f,3.981f,pan*.41f,pan);
    }
    for(int j=0;j<415;++j) {
        double at=rnd(-.07f,23.849f);
        float pan=rnd(-.91f,.91f),f=rnd(940,3800);
        float g=rnd(.0027f,.0091f)*edge(at,24,.16f,1.906f);
        breath(field,at,.051f,g,f,1.46f,.0009f,.05f,pan,pan);
        mode(field,at,.062f,g*1.53f,pan,f*.68f,.009f,-.31f,.011f,.00067f);
    }
}
void snort(double at,float pan,float g) {
    // The lips flap as the horse releases a breath through both nostrils.
    Band chest(219,1.24f),muzzle(846,.984f);
    close.mono(at,.614f,g,pan,[&](float t){
        float shape=edge(t,.614f,.047f,.544f);
        float puff=.68f+.31f*sin1(29.f*t-13.f*t*t+.06f*sin1(12*t));
        return shape*puff*(chest(noise())+.71f*muzzle(noise()));
    });
    mode(close,at,.48f,g*.94f,pan,104,.14f,.54f,.189f,.031f);
    breath(close,at+.183,.603f,g*.384f,2769,.811f,.046f,.55f,pan,pan+.26f);
}
void bolt(double t) {
    // The upward leader effervesces. A hard return stroke precedes the
    // thunder on the opposite bank. The armor ring remains under the roll.
    reach(t,.494f,.039f,-.53f,.36f,892);
    for(int k=0;k<38;++k) {
        float u=rnd();
        double at=t-.841*(1-u*u);
        float p=-.41f+.687f*u+rnd(-.18f,.18f);
        breath(close,at,.027f,.012f+.024f*u,rnd(2150,6820),.951f,.00052f,.026f,p,p);
    }
    weight(t,.186f,54,.139f);
    for(int i=0;i<6;++i) {
        double at=t+(i==0?0:rnd(.004f,.176f));
        float g=i==0?.079f:rnd(.026f,.044f);
        float pan=i==0?.19f:rnd(-.385f,.526f);
        breath(close,at,.082f,g,2230,.894f,.00058f,.081f,pan,pan);
        breath(close,at,.047f,g*.57f,7040,.931f,.00033f,.046f,pan,pan);
    }
    knock(close,t+.009,.106f,568,.281f,.51f,true);
    for(float pan:{-.68f,.61f}) {
        breath(field,t+.071,1.32f,.039f,77,1.17f,.033f,1.23f,pan,-pan*.2f,.37f);
        breath(field,t+.233,1.14f,.025f,166,.91f,.111f,1.02f,pan*.19f,pan,.41f);
    }
}
void bridgeSound() {
    seed=440932;
    rain();
    links(.312,.009f,.482f,4);
    snort(3.552,.429f,.019f);
    reach(5.5,.937f,.021f,-.56f,.71f,133);
    step(8.264,.114f,.339f,true);
    links(8.311,.018f,.387f);
    snort(8.862,.286f,.046f);
    step(9.652,.103f,.269f,true);
    knock(close,10.48,.069f,372,-.176f,.409f,true);
    links(10.49,.018f,-.166f);
    approach(0,0);
    bolt(14.25);
    links(15.327,.021f,.539f);
    // Four cantering cycles over a narrowing distance. The leading foot
    // makes the last airborne interval before the steel hits the causeway.
    for(int j=0;j<4;++j) {
        double time[]={15.493,16.004,16.469,16.91};
        for(int i=0;i<3;++i) {
            float u=(j*3+i)/12.f,p=.536f-.77f*u;
            double at=time[j]+i*(.126f-j*.007f);
            step(at,.068f+.063f*u,p,true);
            if(i==0)spray(at+.013,.036f+.034f*u,p,.29f,.196f,19);
            if(i==2)links(at+.012,.013f+.014f*u,p);
        }
    }
    const double hit=17.75;
    reach(hit,.534f,.075f,.52f,-.26f,161);
    weight(hit,.217f,46,-.08f);
    knock(close,hit,.138f,261,-.093f,.581f,true);
    knock(close,hit+.034,.111f,604,.149f,.39f,true);
    links(hit+.049,.032f,-.211f,13);
    spray(hit+.024,.151f,-.083f,.714f,1.058f,161);
    step(hit+.358,.095f,-.438f,true);
    step(hit+.672,.071f,-.583f,true);
    snort(18.859,-.511f,.036f);
    step(19.561,.084f,-.23f);
    mechanism(21.75,false);
    breath(field,22.107,1.926f,.017f,192,.87f,.227f,1.659f,-.6f,.63f);
}

// The chasm has two facing walls and a bronze tube leading uphill. Each
// chip throws its echo back from the far edge. The shield speaks three
// times, once nearby and twice with a narrower range through the tube.
void shield(double t) {
    double hit=t;
    links(hit-.671,.016f,-.41f);
    reach(hit,.306f,.043f,-.34f,.23f,351);
    knock(close,hit,.121f,402,.127f,.319f,true);
    weight(hit,.1f,81,.081f);
    toll(answer,hit,62,.148f,3.911f,.072f);
    float ratio[]={1,1.396f,2.084f,2.636f,3.245f,4.811f};
    for(int j=0;j<3;++j) {
        float lag[]={.005f,.162f,.374f},level[]={.056f,.032f,.018f},pan[]={.073f,-.644f,.697f};
        for(int k=0;k<6-j;++k) {
            float f=hz(62)*ratio[k]*(1+j*.0017f);
            float d=2.331f/(1+k*.237f);
            mode(answer,hit+lag[j],d,level[j]/(1+.557f*k),pan[j],f,
                 d*.246f,.005f,.063f,j==0?.0012f:.009f,rnd());
        }
    }
}
void freeze(double t) {
    // Surface tension, a single crack, then the crystal front spreading
    // outwards in two directions under Sela's feet.
    reach(t,.731f,.028f,.53f,-.191f,612);
    for(int i=0;i<7;++i) {
        int pitches[]={60,63,67,72,75,79,84};
        glass(gallery,t-.714+i*.094,pitches[i],.021f+.003f*i,-.493f+.132f*i,.664f);
    }
    weight(t,.117f,96,-.097f);
    breath(close,t,.103f,.061f,3280,1.07f,.00051f,.1f,-.12f,.134f);
    knock(close,t,.113f,859,-.09f,.217f);
    glass(answer,t,79,.091f,.091f,1.769f);
    for(int i:{-1,1}) {
        fragments(t+.009,.756f,87,.019f,3610,.067f,0,i*.749f);
        breath(close,t+.075,.937f,.021f,6291,1.411f,.137f,.778f,.087f,i*.694f);
        for(int j=0;j<6;++j) {
            float f=rnd(918,2112);
            mode(close,t+.032+j*.065,.127f,.023f,i*j*.128f,f,.038f,-.471f,.019f,.002f);
        }
    }
    glass(answer,t+.146,86,.049f,-.292f,1.174f);
    glass(answer,t+.29,91,.038f,.47f,1.229f);
}
void quarrySound() {
    seed=148641;
    double q=24,hit=q+17.75;
    for(float side:{-.731f,.724f}) {
        breath(field,q-.729,24.806f,.0062f,138,1.42f,2.391f,2.372f,side,side,.24f);
        breath(field,q-.567,24.906f,.0047f,813,1.317f,2.271f,2.412f,side,side,.31f);
        breath(field,q+3.717,5.691f,.008f,1323,1.151f,1.851f,3.626f,side,side*.37f);
    }
    for(int j=0;j<6;++j) {
        double at=q+.276+j*1.042;
        mode(field,at,2.339f,.009f,j%2?.472f:-.341f,hz(j%2?62:55),.619f,-.02f,.13f,.417f);
    }
    fragments(q+1.543,.728f,11,.012f,982,.091f,-.39f,-.73f,true);
    reach(q+5.5,.882f,.024f,.63f,-.68f,147);
    links(q+7.771,.014f,.43f,10);
    // The stone angel opens its bronze wings. Powder trickles over the lip.
    knock(close,q+8.25,.126f,123,.178f,.351f,true);
    breath(field,q+8.183,2.319f,.029f,186,.81f,.19f,1.931f,-.39f,.39f,.46f);
    for(int k=0;k<5;++k) {
        mode(close,q+8.32+k*.093,.663f,.039f/(1+.08f*k),-.31f+.111f*k,
             149+k*58,.203f,.219f,.53f,.026f,rnd());
    }
    fragments(q+8.728,1.761f,69,.022f,735,.089f,.521f,-.323f,true);
    approach(q,1);
    freeze(q+14.25);
    knock(close,q+15.481,.106f,193,-.16f,.41f,true);
    fragments(q+15.532,1.267f,41,.018f,834,.112f,.612f,-.103f,true);
    reach(hit,.911f,.062f,-.318f,.143f,106);

    // Low slab, fissure, airborne chips, then the echo. No percussion
    // sample underneath. The high wheel is still audible in the distance.
    weight(hit,.237f,44,.03f);
    knock(close,hit,.163f,118,.076f,.317f);
    knock(close,hit+.011,.118f,253,-.144f,.177f);
    breath(close,hit,.212f,.063f,2850,.71f,.001f,.21f,0,-.17f);
    fragments(hit+.022,1.139f,112,.034f,587,.126f,.043f,-.716f,true);
    fragments(hit+.067,1.47f,132,.021f,1920,.081f,-.041f,.752f,true);
    for(int i=0;i<11;++i) {
        double at=hit+.131+i*.119+rnd(-.07f,.06f);
        float p=rnd(-.71f,.64f);
        knock(close,at,.091f-.005f*i,rnd(103,262),p,.181f);
        knock(close,at+.077,.069f-.004f*i,rnd(211,487),p+.107f,.103f);
    }
    breath(field,hit+.075,1.891f,.047f,78,1.01f,.077f,1.779f,-.16f,.31f,.264f);
    breath(field,hit+.116,1.516f,.029f,324,.82f,.113f,1.367f,.71f,-.626f,.391f);
    weight(hit+.257,.081f,62,-.498f);
    weight(hit+.409,.064f,71,.52f);
    step(q+19.621,.093f,-.389f);
    links(q+20.51,.017f,-.423f);
    shield(q+21.75);
}

void bow(double hit) {
    // The string stretches, oscillates in two planes and stops against
    // leather. The shaft whistles across the stereo arc before meeting mail.
    double release=hit-.403;
    for(int k=0;k<10;++k) {
        float u=k*.1f;
        double at=release-.684+.664*u;
        float f=185+193*u;
        mode(close,at,.088f,.024f,-.348f,f,.019f,-.079f,.022f,.005f);
        breath(close,at,.087f,.011f,713,1.12f,.009f,.077f,-.34f,-.28f);
    }
    knock(close,release,.114f,267,-.361f,.136f);
    for(int j=1;j<=9;++j) {
        float a=.091f/std::pow(j,1.09f);
        mode(close,release,.311f,a,-.36f,184*j,.052f,.327f,.018f,.0009f);
        mode(close,release+.003,.272f,a*.479f,-.31f,189*j,.047f,.193f,.026f,.001f);
    }
    reach(hit-.027,.32f,.048f,-.66f,.49f,559);
    mode(close,release+.043,.35f,.018f,.037f,1014,.191f,.519f,.179f,.048f);
    weight(hit,.156f,82,.189f);
    knock(close,hit,.127f,209,.227f,.191f);
    knock(close,hit+.004,.116f,638,.251f,.37f,true);
    links(hit+.008,.022f,.27f,8);
    mode(close,hit+.014,.32f,.059f,.238f,279,.082f,.234f,.034f,.003f);
    mode(close,hit+.075,.232f,.038f,.247f,146,.057f,.258f,.026f,.001f);
}
void grain(double hit) {
    // A gate fails before the seed hits the water. Three fronts of grain
    // fall separately, with actual short hull contacts above the wash.
    reach(hit,.722f,.052f,.387f,-.224f,171);
    knock(close,hit,.149f,159,-.037f,.353f);
    weight(hit,.202f,51,.043f);
    knock(close,hit+.053,.123f,249,.249f,.281f,true);
    spray(hit+.024,.116f,.087f,.784f,1.419f,179);
    for(float p:{-.72f,.71f}) {
        breath(field,hit,2.093f,.043f,108,.779f,.038f,1.894f,-p*.23f,p,.32f);
        breath(field,hit+.051,1.791f,.028f,651,.883f,.161f,1.584f,-p*.53f,p,.32f);
        breath(field,hit+.068,1.651f,.019f,3780,.91f,.148f,1.474f,-p*.21f,p,.241f);
    }
    for(int j=0;j<3;++j) {
        float p=j%2?.796f:-.737f;
        double onset=hit+.063+j*.231;
        fragments(onset,1.04f,309,.019f,2180,.028f,p*.4f,-p);
        fragments(onset+.042,.797f,227,.014f,4270,.017f,-p*.18f,p);
    }
    fragments(hit+1.163,.674f,67,.012f,3140,.026f,.54f,-.47f);
}
void granarySound() {
    seed=972121;
    double v=48;
    for(float pan:{-.773f,.772f}) {
        breath(field,v-.23,24.841f,.0077f,386,.892f,1.181f,2.714f,pan,pan,.296f);
        breath(field,v-.16,24.672f,.0043f,2190,.753f,1.811f,2.814f,pan,pan,.243f);
        breath(field,v+4.693,4.051f,.012f,143,.712f,.763f,3.142f,pan*.19f,pan);
    }
    // A barge lifts against its mooring. Loose seed across the ferry deck.
    for(int k=0;k<4;++k) {
        double at=v+.53+k*1.596;
        mode(field,at,.84f,.012f,-.371f,117+k*8,.328f,.23f,.486f,.063f);
        knock(field,at+.65,.029f,153,.411f,.221f);
        fragments(at+.771,.421f,37,.009f,2450,.027f,-.51f,-.19f);
    }
    reach(v+5.5,.799f,.022f,-.71f,.54f,133);
    spray(v+6.769,.043f,-.58f,.39f,.572f,48);
    knock(close,v+8.241,.077f,191,.069f,.33f,true);
    links(v+8.277,.018f,.099f);
    fragments(v+9.319,1.293f,71,.016f,2481,.029f,.63f,-.138f);
    approach(v,2);
    bow(v+14.25);
    for(int i=0;i<6;++i) {
        double at=v+15.477+i*.292;
        knock(close,at,.071f+i*.006f,137+i*13,-.31f+i*.083f,.301f,true);
        links(at+.02,.011f+.001f*i,.113f,4);
        fragments(at+.042,.318f,53,.012f,2920,.031f,-.461f,.286f);
    }
    grain(v+17.75);
    step(v+19.621,.093f,-.341f);
    step(v+19.952,.097f,-.096f);
    mechanism(v+21.75,true);
    fragments(v+22.14,1.441f,97,.013f,2184,.033f,.73f,-.61f);
}
} // namespace bell
