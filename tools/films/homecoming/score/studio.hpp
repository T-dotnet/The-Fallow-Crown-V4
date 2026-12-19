#pragma once
// Homecoming • source instruments and cue placement, at exactly 2,000
// stereo samples per picture frame. No soundfont or sampled loops.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <map>
#include <stdexcept>
#include <vector>

namespace score {
using std::array;
using std::vector;
using std::min;
using std::max;
constexpr int rate=48000, frames=108*rate;
constexpr float step=1.f/rate, twoPi=6.28318530718f;
inline int index(double t){return int(std::round(t*rate));}
inline float hz(float key){return 436.f*std::exp2((key-69.f)/12.f);}
inline float clip(float x){return min(1.f,max(x,0.f));}
inline float ease(float x){x=clip(x);return x*x*(3.f-2.f*x);}
inline float ramp(float a,float b,float t){return ease((t-a)/(b-a));}
inline float hold(float t,float a,float b,float c,float d){return ramp(a,b,t)*ramp(d,c,t);}
inline float fade(float t,float d,float rise,float tail){
 return ease(t/rise)*ease((d-t)/tail);
}
inline float db(float g){return 20.f*std::log10(max(1.e-7f,g));}
static uint32_t seed=246302937;
inline float rnd(float lo=0,float hi=1){
 seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;
 return lo+(hi-lo)*float(seed>>8)*(1.f/16777216);
}
inline float white(){return rnd(-1.7320508f,1.7320508f);}

template<int count> struct Table {
 array<float,count+1> val{};
 float operator()(float phase) const{
  float k=(phase-std::floor(phase))*count;
  int i=min(count-1,int(k));
  return val[i]+(k-i)*(val[i+1]-val[i]);
 }
 void balance(){
  double sq=0;
  for(float v:val)sq+=v*v;
  float gain=std::sqrt(count/max(sq,1.e-12));
  for(float& v:val)v*=gain;
  val[count]=val[0];
 }
};
const auto sine=[](){
 Table<16384> t;
 for(int i=0;i<16384;i++)t.val[i]=std::sin(twoPi*i/16384);
 return t;
}();

// A pair of independently resonating sidebands. The gain is corrected
// for bandwidth, so a change of frequency doesn't lift the whole mix.
struct Band {
 float a,b,c,x1=0,x2=0,y1=0,y2=0;
 Band(float center,float q){
  float w=twoPi*center/rate,alpha=std::sin(w)/(2*q);
  a=std::sqrt(alpha/(1+alpha));
  b=2*std::cos(w)/(1+alpha);
  c=(alpha-1)/(1+alpha);
 }
 float next(float x){
  float y=a*(x-x2)+b*y1+c*y2;
  x2=x1;x1=x;y2=y1;y1=y;
  return y;
 }
};
struct Stereo {
 float l=0,r=0;
 Stereo operator*(float v) const {return {l*v,r*v};}
 Stereo operator+(Stereo b) const {return {l+b.l,r+b.r};}
 Stereo& operator+=(Stereo b){l+=b.l;r+=b.r;return *this;}
};
inline Stereo seat(float pan){
 pan=std::clamp(pan,-.95f,.95f);
 return {std::sqrt(1-pan),std::sqrt(1+pan)};
}
struct Bus {
 vector<Stereo> samples=vector<Stereo>(frames);
 template<class Fn> void mono(double at,float length,float level,float pan,Fn synth){
  int start=index(at),end=min(frames-start,index(length));
  Stereo amplitude=seat(pan)*level;
  for(int n=max(0,-start);n<end;n++)samples[n+start]+=amplitude*synth(float(n)*step);
 }
 template<class Fn> void stereo(double at,float length,Fn synth){
  int start=index(at),end=min(frames-start,index(length));
  for(int n=max(0,-start);n<end;n++)samples[n+start]+=synth(float(n)*step);
 }
};
Bus ensemble,chapel,skins,foley,exterior,release;

void gust(Bus& b,double t,float d,float gain,float start,float end,float rise,
          float fall,float center=580,float q=.84f,float grit=.12f){
 Band band(center,q);
 float p=rnd(),j=rnd(),f=rnd(1.09,2.38);
 b.stereo(t,d,[&](float x){
  float a=fade(x,d,rise,fall)*(1+grit*(sine(x*f+p)+.61f*sine(12.42f*x+j)+.48f*sine(32.75f*x+p)));
  return seat(start+(end-start)*ease(x/d))*(gain*a*band.next(white()));
 });
}
void tinkle(Bus& b,double at,float length,float gain,float pan,float start,
            float end,float drift,float decay,float rise=.002f,float phase=0){
 float fall=std::exp(-step/decay),k=std::exp(-step/drift);
 float move=(start-end)*step,amp=1;
 b.mono(at,length,gain,pan,[&](float t){
  phase+=step*end+move;phase-=std::floor(phase);
  move*=k;amp*=fall;
  return sine(phase)*amp*fade(t,length,rise,length*.23f);
 });
}
void strike(Bus& b,double at,float gain,float base,float pan,float length,bool iron){
 // A ringing struck plate, or the much shorter modes of a dry board.
 const float metal[]={1,1.532f,2.172f,2.957f,3.719f,4.604f,5.276f,7.208f};
 const float timber[]={1,1.77f,2.84f,3.11f,3.83f,4.94f,6.37f,8.48f};
 for(int i=0;i<8;i++){
  float f=base*(iron?metal[i]:timber[i])*rnd(.993f,1.007f);
  if(f>14400)break;
  float amp=gain*(iron?.74f:1.f)*rnd(.64f,1.31f)/std::pow(i+1,iron?.51f:1.04f);
  tinkle(b,at,length,amp,pan,f*1.001f,f,.011f,length/(3.25f+i*.65f),.00065f,rnd());
 }
 gust(b,at,min(.061f,length*.33f),gain*.61f,pan,pan,.00069f,.051f,iron?5130:1400,.89f,.26f);
}

enum Timbre {Bow,Horn,Chant,Flute};
struct Color {
 Table<2048> dark,bright;
 Color(int midi,Timbre kind,int variant){
  float f=hz(midi);
  for(int n=1;n<105&&f*n<11800;n++){
   float freq=n*f/(1+.012f*(variant-2));
   auto peak=[&](float at,float width){
    float z=(freq-at)/width;return std::exp(-.5f*z*z);
   };
   float soft,open,p;
   if(kind==Bow){
    // Gamba body, bridge hill and an independently moving bright string.
    float reson=.33f+.83f*peak(184,52)+.97f*peak(342,65)+.89f*peak(519,76)
       +.6f*peak(901,116)+.32f*peak(1392,179)+.76f*peak(2760,603);
    float bridge=.81f+.2f*std::sin(n*(2.24f+.138f*variant));
    soft=bridge*reson*std::exp(-freq/2750)/std::pow(n,1.21f);
    open=bridge*reson*std::exp(-freq/5310)/std::pow(n,.84f);
    p=sine(n*.291f+variant*.05f)*.35f;
   }else if(kind==Horn){
    // Conical bore with a strong second harmonic. Open bells carry
    // further through the brass section on the last syllable of a note.
    float cone=.47f+1.6f*peak(315,180)+.85f*peak(720,236);
    soft=cone*std::exp(-freq/1390)/std::pow(n,1.32f);
    open=(cone+.88f*peak(1290,421)+.31f*peak(2220,362))*std::exp(-freq/3450)/std::pow(n,.793f);
    if(n==1)open*=.78f;
    p=.033f*std::sin(n*1.39f+.17f*variant);
   }else if(kind==Chant){
    float b=midi>=60?1.12f:.963f;freq/=b;
    soft=(.23f+3.46f*peak(366,85)+1.2f*peak(836,134)+.81f*peak(2210,209))/std::pow(n,1.38f);
    open=(.19f+3.81f*peak(684,132)+2.41f*peak(1115,152)+1.44f*peak(2520,276)+.81f*peak(3212,309))/std::pow(n,1.28f);
    p=.072f*std::sin(n*2.52f+.44f*variant);
   }else{
    soft=std::exp(-(n-1)*1.6f);
    open=std::exp(-(n-1)*.92f);
    p=.05f*n;
   }
   for(int j=0;j<2048;j++){
    float y=sine((j*n%2048)/2048.f+p);
    dark.val[j]+=soft*y;bright.val[j]+=open*y;
   }
  }
  dark.balance();bright.balance();
 }
};
const Color& palette(int note,Timbre kind,int variant){
 static std::map<int,Color> cache;
 return cache.try_emplace(note*100+10*int(kind)+variant,note,kind,variant).first->second;
}

// The notated duration ends at the next attack. The players finish
// releasing the bow, breath or lip a little later and at different rates.
void section(Timbre kind,double at,float d,int key,float gain,float pan=0,
             float expression=.73f,float slide=0,int count=3,bool shortBow=false){
 Bus& bus=kind==Chant?chapel:ensemble;
 bool singer=kind==Chant,horn=kind==Horn;
 float spread=singer?.87f:horn?.51f:.61f;
 for(int i=0;i<count;i++){
  auto& shape=palette(key,kind,i%5);
  float offset=count>1?i/float(count-1)-.5f:0;
  float f=hz(key)*std::exp2((offset*(singer?15:11)+rnd(-2.6f,2.6f))/1200);
  float start=rnd(-.017f,.018f);
  float attack=min(d*.39f,(shortBow?.021f:singer?.28f:horn?.135f:.197f)*rnd(.75f,1.23f));
  float tail=min(d*.55f,(shortBow?.072f:singer?.435f:horn?.237f:.34f)*rnd(.68f,1.2f));
  float length=d+tail;
  float v=rnd(4.44f,5.86f),p=rnd(),p2=rnd(),phase=rnd(),air=rnd(2.2f,4.4f);
  float opening=std::exp2(slide/12)-1;
  float dive=(horn?-.035f:singer?-.012f:rnd(-.029f,.024f));
  float settle=std::exp(-step*(shortBow?63:horn?18:13));
  Band friction(kind==Flute?2950:singer?1860:horn?640:2250,.83f);
  float breath=kind==Flute?.105f:singer?.043f:horn?.025f:.032f;
  float level=gain/std::sqrt(float(count));
  bus.mono(at+start,length,level,pan+spread*offset,[&](float t){
   float u=t/length;
   float vibrato=sine(v*t+p+.056f*sine(2.24f*t+p2))*ease(t/(singer?.48f:.28f));
   float drift=sine(t*air+p2)+.37f*sine(t*17.24f+p);
   float pitchMove=opening==0?0:opening*(1-ease(t/(d*.61f)));
   float pitch=f*(1+dive+pitchMove+drift*.00172f+vibrato*(horn?.00126f:singer?.0037f:.0046f));
   phase+=pitch*step;if(phase>=1)phase-=1;
   dive*=settle;
   float arch=sine(u*.5f);
   float front=shortBow?1-ease(u):arch;
   float color=clip(.073f+expression*(.28f+.70f*front)+.039f*drift);
   float a=shape.dark(phase),b=shape.bright(phase);
   float pressure=fade(t,length,attack,tail)*(.697f+.29f*front+.06f*drift);
   if(shortBow)pressure*=1-.69f*ease(u);
   float noise=friction.next(white())*breath*(1+1.14f*(1-ease(t/.079f)));
   return (a+color*(b-a)+noise)*pressure;
  });
 }
}

void psalter(double at,int key,float gain,float pan,float length=2.1f){
 // A dark pair of strings picked close to the bridge. The second course
 // arrives a few milliseconds later, a little out of tune.
 float f=hz(key),place=rnd(.148f,.195f);
 for(int sign:{-1,1}){
  for(int i=1;i<=16&&f*i<12400;i++){
   float note=f*i*(1+.000021f*i*i+.00155f*sign);
   float level=gain*.88f*std::sin(place*i*twoPi*.5f)/std::pow(i,.93f);
   float d=length/(1+.128f*i);
   tinkle(ensemble,at+(sign==1?.0045f:0.f),d,level,pan+.071f*sign,
          note*1.0024f,note,.029f,d*.284f,.0016f);
  }
 }
 gust(ensemble,at,.036f,.11f*gain,pan,pan,.001f,.036f,3020,.7f);
}

void drum(double at,float g,float f,float pan,bool low=false){
 const float mode[]={1,1.493f,1.83f,2.279f,2.63f,3.27f};
 for(int j=0;j<6;j++){
  float d=(low?1.37f:.684f)/(1+.16f*j);
  float end=f*mode[j];
  tinkle(skins,at,d,g*.86f/std::pow(j+1,.91f),pan,end*(low?1.68f:1.48f),end,.032f,d*.24f);
 }
 gust(skins,at,.169f,g*.49f,pan,pan,.0016f,.161f,low?238:547,.68f,.18f);
 if(low)strike(skins,at+.013,g*.14f,f*2.63f,pan,.28f,false);
 else gust(skins,at+.005,.066f,g*.243f,pan,pan,.002f,.056f,3791,.97f);
}
} // namespace score
