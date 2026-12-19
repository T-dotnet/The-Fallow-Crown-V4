#pragma once
#include "audio.hpp"

namespace bell {
// A pair of strings of unequal stiffness. Position on the course controls
// which harmonics survive under the two hammers. A separate wooden box rings
// at the same two frequencies regardless of the pitch under the fingers.
void psalter(double t,int key,float level,float pan=0,float len=1.96f,bool felt=false) {
    if(ix(t)>=length)return;
    const float f=hz(key),place=rnd(.143f,.265f);
    const float load=std::pow(f/440.f,.37f);
    for(int s:{-1,1}) {
        float detune=1+s*rnd(.0007f,.0021f);
        double at=t+(s<0?0:rnd(.0027f,.0062f));
        for(int i=1;i<=22 && i*f<13000;++i) {
            float fr=f*i*detune*(1+.000018f*load*i*i);
            float strength=std::sin(tau*.5f*place*i)*std::pow(i,felt?-1.31f:-.91f);
            float d=len/(1+.092f*i);
            float volume=level*strength*(s==1?.72f:.97f);
            mode(gallery,at,d,volume,pan+.074f*s,fr,d*.257f,.0047f,.019f,felt?.007f:.0017f);
        }
    }
    mode(gallery,t,.166f,level*.118f,pan,298,.049f,.006f);
    mode(gallery,t,.139f,level*.077f,pan,581,.037f,-.004f);
    breath(gallery,t,.042f,level*(felt?.061f:.136f),felt?1330:3290,.82f,.001f,.041f,pan,pan);
}

// The large casting is tuned from its prime. The two sides of the lip
// differ slightly. The tierce, quint and nominal die before the low hum.
void toll(Track& bus,double at,int key,float g,float d,float pan=0,bool light=false) {
    const float partial[]={.501f,1,1.197f,1.491f,2.008f,2.514f,2.993f,3.149f,3.781f,4.111f,5.095f,5.809f,7.144f,8.17f};
    const float energy[]={.65f,.92f,.39f,.203f,.723f,.24f,.2f,.27f,.135f,.16f,.093f,.066f,.041f,.029f};
    const float decay[]={.495f,.458f,.31f,.29f,.38f,.234f,.207f,.193f,.142f,.116f,.102f,.079f,.062f,.053f};
    float f=hz(key);
    for(int j=0;j<14;++j) {
        float split=(.108f+.082f*j)*rnd(.65f,1.51f);
        for(int s:{-1,1}) {
            float freq=f*partial[j]+s*split;
            float volume=g*energy[j]*(s<0?.65f:.41f);
            if(light && (j==0 || j==2))volume*=.18f;
            if(j>=6)volume*=1.24f;
            mode(bus,at+(s>0?.0012:0),d,volume,pan+s*.253f,freq,decay[j]*d,
                 .0027f,.087f,light?.0029f:.0061f,rnd(-.081f,.081f));
        }
    }
    knock(bus,at,g*.175f,2.62f*f,pan,.347f);
    breath(bus,at,.163f,g*(light?.073f:.108f),f*3.93f,.83f,.002f,.155f,pan,pan);
}
void chime(double at,int key,float level,float pan,float d=2.51f) {
    toll(gallery,at,key,level,d,pan,true);
}
void glass(Track& b,double t,int pitch,float g,float pan,float d=1.4f) {
    float f=hz(pitch);
    mode(b,t,d,g,pan,f,d*.24f,-.008f,.041f,.008f);
    mode(b,t+.002,d*.84f,.47f*g,pan*.81f,f*2.013f,d*.176f,.002f,.071f,.004f);
    mode(b,t+.005,d*.61f,.26f*g,-pan,f*3.316f,d*.124f,.002f,.031f,.007f);
    mode(b,t,d*.42f,.17f*g,pan,f*5.023f,d*.083f,.001f,.013f,.003f);
    breath(b,t,.093f,.146f*g,4260,1.02f,.003f,.089f,pan,pan);
}

enum Skin { Great, Kettle, Frame };
void beat(double t,float g,float f,float pan=0,Skin drum=Frame) {
    const float stretched[]={1,1.492f,1.878f,2.296f,2.657f,3.208f,3.583f,4.472f};
    const float tuned[]={1,1.499f,1.996f,2.439f,2.923f,3.215f,3.783f,4.337f};
    float len=drum==Great?1.72f:drum==Kettle?1.14f:.617f;
    float bend=drum==Great?.75f:drum==Kettle?.133f:.46f;
    for(int i=0;i<8;++i) {
        float fr=f*(drum==Kettle?tuned:stretched)[i];
        float d=len/(1+.237f*i);
        float v=g*(i==0?.93f:rnd(.69f,.97f))*std::pow(i+1,drum==Kettle?-.82f:-.93f);
        mode(skins,t,d,v,pan,fr,d*(drum==Kettle?.273f:.215f),bend,.025f,.003f,rnd(-.027f,.035f));
    }
    breath(skins,t,.22f,g*.37f,drum==Great?187:drum==Kettle?318:513,.69f,.002f,.213f,pan,pan);
    breath(skins,t+.002,.075f,g*(drum==Frame?.191f:.112f),drum==Great?1130:2400,.86f,.002f,.069f,pan,pan);
    if(drum==Great)knock(skins,t+.013,g*.176f,153,pan,.233f);
}
void big(double t,float g,float root=49) {
    beat(t,g,root,0,Great);
    beat(t+.027,g*.56f,root*1.54f,-.26f,Kettle);
    beat(t+.049,g*.25f,root*2.52f,.42f,Frame);
}
void roll(double hit,float d,int strokes,float g,int key=38) {
    for(int j=0;j<strokes;++j) {
        float u=j/float(strokes);
        double at=hit-d*(1-u)+rnd(-.008f,.007f);
        beat(at,g*rnd(.75f,1.13f)*(.21f+.82f*u*u),hz(key)*rnd(.985f,1.013f),j%2?.27f:-.25f,Kettle);
        if(j%3==0)knock(skins,at+.013,g*.145f,187,.37f,.131f);
    }
}
void jingles(double at,float g,float pan) {
    breath(skins,at,.115f,g*.47f,6220,1.12f,.012f,.106f,pan,pan,.35f);
    for(int j=0;j<5;++j) {
        double t=at+rnd(0,.039f);
        float f=rnd(3670,7310);
        mode(skins,t,.097f,g*.23f,pan,f,.022f,.0035f,.007f,.0008f,rnd());
        mode(skins,t,.121f,g*.21f,pan,f*1.284f,.031f,-.001f,.011f,.0012f,rnd());
    }
}
// The two halves of the cymbal shimmer at different pitches and speeds.
void swell(double hit,float rise,float decay,float g) {
    for(float side:{-.69f,.69f}) {
        for(int j=0;j<4;++j) {
            float f[]={485,1482,4221,7560};
            float level[]={.61f,.47f,.31f,.24f};
            float d=decay*(1-.144f*j);
            breath(skins,hit-rise,rise+d,g*level[j],f[j]*rnd(.94f,1.07f),.88f,rise,d,
                   side*.72f,side,.122f);
        }
        for(int j=0;j<15;++j) {
            float f=rnd(1630,8712);
            mode(skins,hit+rnd(-.005f,.024f),decay,g*.072f,side,f,decay*rnd(.097f,.237f),
                 rnd(-.011f,.009f),.091f,.004f,rnd());
        }
    }
}
} // namespace bell
