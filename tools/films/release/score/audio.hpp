#pragma once
// The Answering Bell  •  clock, sound stages and acoustic primitives
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <iomanip>
#include <initializer_list>
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>
#include <vector>

namespace bell {
using std::abs;
using std::array;
using std::clamp;
using std::max;
using std::min;
using std::sqrt;
using std::string;
using std::vector;
using Notes = std::initializer_list<int>;
constexpr int SR = 48000, FPS = 24, seconds = 180, samples = SR * seconds;
static_assert(SR / FPS == 2000 && samples / 2000 == 4320);
constexpr float dt = 1.f / SR, tau = 6.28318530718f;
inline int ix(double t) { return int(std::lround(t * SR)); }
inline float hz(float midi) { return 436.f * std::exp2((midi - 69) / 12); }
inline float db(float x) { return 20 * std::log10(max(x, 1.e-10f)); }
inline float gain(float db) { return std::pow(10.f, db / 20); }
inline float clip(float x) { return clamp(x, 0.f, 1.f); }
inline float mix(float a, float b, float v) { return a + (b - a) * v; }
inline float ease(float x) { x = clip(x); return x*x*(3-2*x); }
inline float ramp(float a, float b, float x) { return ease((x-a)/(b-a)); }
inline float window(float x, float a, float b, float c, float d) {
    return ramp(a,b,x) * ramp(d,c,x);
}
inline float edge(float x, float len, float rise, float release) {
    return ease(x/rise) * ease((len-x)/release);
}
inline float drop(float t) { return std::exp(-dt/t); }

// Independent deterministic seeds at the head of each reel and at dither.
uint32_t seed = 53975;
inline float rnd(float lo=0, float hi=1) {
    seed ^= seed<<13; seed ^= seed>>17; seed ^= seed<<5;
    return lo + (hi-lo) * ((seed>>8) * (1.f/16777216));
}
inline float noise() { return rnd(-1.7320508f,1.7320508f); }

struct Pair {
    float l=0,r=0;
    Pair operator+(Pair x) const { return {l+x.l,r+x.r}; }
    Pair operator-(Pair x) const { return {l-x.l,r-x.r}; }
    Pair operator*(float x) const { return {l*x,r*x}; }
    Pair& operator+=(Pair x) { l+=x.l; r+=x.r; return *this; }
    Pair flip() const { return {r,l}; }
    float peak() const { return max(abs(l),abs(r)); }
};
inline Pair position(float p) {
    p=clamp(p,-.98f,.98f);
    return {sqrt(1-p),sqrt(1+p)};
}
int length=samples;
struct Track {
    vector<Pair> x;
    void init() { x.resize(length); }
    template<class F> void add(double at,float len,F sample) {
        const int start=ix(at), end=min(length-start,ix(len));
        for(int i=max(0,-start);i<end;++i) x[start+i]+=sample(i*dt);
    }
    template<class F> void mono(double at,float len,float level,float pan,F sample) {
        Pair a=position(pan)*level;
        add(at,len,[&](float t){ return a*sample(t); });
    }
};
Track orchestra, singers, skins, gallery, field, close, answer;

// Unit RMS for a white source. The root bandwidth factor keeps the ear's
// level constant as we move between the air and body of an instrument.
struct Band {
    float a,b,c,x1=0,x2=0,y1=0,y2=0;
    Band(float center,float q) {
        float w=tau*center/SR, alpha=std::sin(w)/(2*q);
        a=std::sqrt(alpha/(1+alpha));
        b=2*std::cos(w)/(1+alpha);
        c=(alpha-1)/(1+alpha);
    }
    float operator()(float x) {
        float y=a*(x-x2)+b*y1+c*y2;
        x2=x1; x1=x; y2=y1; y1=y;
        return y;
    }
};
template<int size> struct Cycle {
    array<float,size+1> y{};
    // Phase is always wrapped by the caller when a table represents a reed.
    float read(float phase) const {
        float k=phase*size;
        int i=min(size-1,int(k));
        return mix(y[i],y[i+1],k-i);
    }
    float operator()(float phase) const { return read(phase-std::floor(phase)); }
    void balance() {
        double energy=0;
        for(int i=0;i<size;++i) energy+=y[i]*y[i];
        float norm=sqrt(size/max(energy,1.e-12));
        for(float &v:y)v*=norm;
        y[size]=y[0];
    }
};
const auto sin1=[]() {
    Cycle<16384> tab;
    for(int i=0;i<16384;++i)tab.y[i]=std::sin(tau*i/16384.f);
    return tab;
}();

// An exponentially settling mode of a bell, string, wooden soundboard or skin.
void mode(Track& b, double at, float len, float volume, float pan, float freq,
          float decay, float delta=0, float bend=.03f, float rise=.0016f, float phase=0) {
    if(freq>15900 || freq<21 || abs(volume)<.000003f)return;
    const float fall=drop(decay), settle=drop(bend), base=freq*dt;
    float change=base*delta,envelope=1;
    b.mono(at,len,volume,pan,[&](float t) {
        phase+=base+change;
        phase-=std::floor(phase);
        envelope*=fall;
        change*=settle;
        return sin1.read(phase)*envelope*edge(t,len,rise,.23f*len);
    });
}

// A moving noise source. Multiple uncorrelated bands give a sense of size.
void breath(Track& b, double at, float len, float volume, float freq, float q,
            float rise, float tail, float left, float right, float grain=.14f) {
    Band color(freq,q);
    float phi=rnd(), theta=rnd(), rate=rnd(1.43f,5.1f);
    b.add(at,len,[&](float t) {
        float sway=sin1(phi+t*rate)+.53f*sin1(theta+t*17.67f)+.29f*sin1(phi+t*37.2f);
        float e=edge(t,len,rise,tail)*(1+grain*sway);
        return position(mix(left,right,ease(t/len)))*(volume*e*color(noise()));
    });
}

void knock(Track& b, double at, float level, float base, float pan, float d=.18f, bool metal=false) {
    const float wood[]={1,1.79f,2.38f,2.97f,3.8f,4.36f,5.9f,7.88f,9.71f};
    const float plate[]={1,1.425f,1.988f,2.727f,3.491f,4.27f,5.091f,6.543f,8.36f};
    for(int i=0;i<9;++i) {
        float f=(metal?plate:wood)[i]*base*rnd(.99f,1.01f);
        float g=level*rnd(.61f,1.02f)*std::pow(i+1,metal?-.63f:-1.07f);
        mode(b,at,d,g,pan,f,d/(3.68f+i*.65f),.002f,.031f,.0008f,rnd());
    }
    breath(b,at,min(.061f,d*.4f),level*.43f,metal?3400:1500,.85f,.0007f,.06f,pan,pan);
}

// The game's cues already carry their own room, so play them on the dry
// contact track. FFmpeg reads only simple cue names from dist/shrine/sound.
const vector<Pair>& cue(const string& name) {
    static std::map<string,vector<Pair>> sounds;
    auto it=sounds.find(name);
    if(it!=sounds.end())return it->second;
    if(name.empty() || name.find_first_not_of("abcdefghijklmnopqrstuvwxyz-")!=string::npos)
        throw std::runtime_error("Invalid cue name");
    string command="ffmpeg -nostdin -threads 1 -v error -i ./"+name+".mp3 -ac 2 -ar 48000 -f f32le pipe:1";
    FILE* stream=popen(command.c_str(),"r");
    if(!stream)throw std::runtime_error("FFmpeg could not open "+name);
    vector<Pair>& a=sounds[name];
    Pair tmp[1024];
    while(auto n=fread(tmp,sizeof(Pair),1024,stream))a.insert(a.end(),tmp,tmp+n);
    if(pclose(stream)!=0 || a.size()<16)throw std::runtime_error("Cannot decode "+name);
    return a;
}
void game(double at,const string& name,float level,float speed=1,float offset=0,
          float limit=30, float pan=0) {
    if(ix(at)>=length)return;
    const auto& a=cue(name);
    Pair scale=position(pan)*level;
    float duration=min(limit,((int(a.size())-3)*dt-offset)/speed);
    if(duration<=0)throw std::runtime_error("Empty cue "+name);
    for(int i=0;i<ix(duration);++i) {
        int n=ix(at)+i;
        if(n<0 || n>=length) continue;
        double q=ix(offset)+i*double(speed);
        int j=int(q);
        if(j+2>=int(a.size()))break;
        Pair v=a[j]+(a[j+1]-a[j])*float(q-j);
        float g=edge(i*dt,duration,offset==0?.002f:.031f,min(.18f,duration*.18f));
        close.x[n]+=Pair{scale.l*v.l,scale.r*v.r}*g;
    }
}
void contact(double at,const string& name,float d,float level,float speed=1,float pan=0) {
    game(at-d*.46/speed,name,level,speed,0,30,pan);
}
} // namespace bell
