#pragma once
#include "audio.hpp"

namespace bell {
enum Voice { Viol, Horn, Choir, Reed, Flute };
struct Note {
    int key;
    float beats;
    float strength=1;
};
using Line=std::initializer_list<Note>;

// The two ends of each player's dynamic range. Both use the same harmonic
// phases, so opening the mouth or adding bow pressure keeps the line intact.
struct Tone {
    Cycle<2048> dark,bright;
    Tone(Voice type,int key,int desk) {
        float fundamental=hz(key);
        for(int i=1;i<=128 && i*fundamental<12600;++i) {
            float n=i, f=n*fundamental;
            float age=1+(desk-2.5f)*.017f;
            float a,b,p;
            auto bump=[&](float at,float width) {
                float z=(f/age-at)/width;
                return std::exp(-.5f*z*z);
            };
            if(type==Choir) {
                // Three registers. Switch from oo to an open ah and let the
                // highest register carry the first formant up with the note.
                f/=key>=64 ? 1.178f : key>=55 ? 1.047f : .935f;
                float air=.87f*bump(2500,218)+.63f*bump(3100,263)+.22f*bump(3650,255);
                a=(.14f+3.72f*bump(372,81)+1.62f*bump(782,138)
                     +.53f*air)/std::pow(n,1.08f);
                b=(.24f+4.12f*bump(720,126)+2.57f*bump(1130,161)
                     +1.11f*air)/std::pow(n,1.057f);
                p=.13f*std::sin(n*1.41f+desk*.39f)-.15f*(f>1100);
            } else if(type==Viol) {
                // Body, bridge hill and finger position. Separate resonance
                // maps for bass, cello and the upper divided section.
                f/=key<42 ? .56f : key<57 ? .79f : 1.12f;
                float body=.22f+.76f*bump(167,72)+.84f*bump(286,45)
                   +.76f*bump(415,60)+.93f*bump(523,48)+.45f*bump(755,103)
                   +.28f*bump(1150,141)+.27f*bump(1510,244)+.65f*bump(2650,568)
                   +.19f*bump(4220,759);
                float node=.81f+.23f*std::sin(n*(1.379f+.077f*desk))
                              +.12f*std::cos(n*(.87f+.37f*desk));
                a=node*body*std::exp(-f/4100)/std::pow(n,1.18f);
                b=node*body*std::exp(-f/6800)/std::pow(n,.762f);
                p=.33f*std::sin(n*2.418f+.49f*desk)+.14f*std::cos(n*.73f);
            } else if(type==Horn) {
                float tube=.36f+1.81f*bump(381,202)+.62f*bump(671,222);
                a=tube*std::exp(-f/1662)/std::pow(n,1.25f);
                b=(tube+1.35f*bump(984,416)+.68f*bump(1630,545)+.22f*bump(2280,519))
                         *std::exp(-f/3980)/std::pow(n,.626f);
                if(i==1)b*=.7f;
                p=.047f*std::sin(n*1.29f+desk*.21f)-.082f*std::atan((f-810)/270.f);
            } else if(type==Reed) {
                float bore=.51f+1.03f*bump(488,176)+.76f*bump(1021,197)
                           +.63f*bump(1537,314)+.26f*bump(2514,342);
                a=bore*(i%2?.94f:.48f)*std::exp(-f/2010)/std::pow(n,1.17f);
                b=bore*(i%2?1.f:.64f)*std::exp(-f/3710)/std::pow(n,.85f);
                p=.07f*std::sin(n*2.037f);
            } else {
                a=std::exp(-(n-1)*1.57f);
                b=std::exp(-(n-1)*.86f);
                p=.06f*std::sin(n*1.931f);
            }
            for(int j=0;j<2048;++j) {
                float s=sin1(((i*j)&2047)/2048.f+p);
                dark.y[j]+=a*s;
                bright.y[j]+=b*s;
            }
        }
        dark.balance(); bright.balance();
    }
    inline float sample(float phase,float shade) const {
        return mix(dark.read(phase),bright.read(phase),shade);
    }
};
const Tone& timbre(Voice v,int k,int desk) {
    static std::map<int,Tone> table;
    int variation=desk%6;
    return table.try_emplace((int(v)*128+k)*8+variation,v,k,variation).first->second;
}

// Each player follows an entire slur. A rest ends the breath.
void phrase(Voice voice, double at, const vector<Note>& notes, float amp, float pan,
            int players, float color, float scoop=0, bool spiccato=false) {
    if(notes.empty() || ix(at)>=length)return;
    const bool vocal=voice==Choir, bow=voice==Viol, brass=voice==Horn;
    const bool solo=players==1;
    const float width=vocal?.79f:brass?.51f:.61f;
    const float noiseVol=vocal?.041f:bow?.038f:brass?.023f:voice==Reed?.066f:.128f;
    const float noiseHz=vocal?1710:bow?2620:brass?752:2190;
    Track& bus=vocal?singers:orchestra;
    for(int i=0;i<players;++i) {
        float seat=solo?0:i/float(players-1)-.5f;
        int desk=(i+notes.front().key)%6;
        float offset=seat*(vocal?18.f:12.f)+rnd(-2.2f,2.2f);
        float start=rnd(-1,1)*(spiccato?.009f:vocal?.037f:.019f);
        float phase=rnd(), vibrato=rnd(4.35f,5.81f), a=rnd(), b=rnd(), c=rnd();
        float sway=rnd(.54f,1.16f),flutter=rnd(2.07f,3.8f);
        float depth=rnd(.77f,1.25f)*(vocal?.0067f:brass?.00192f:bow?.0052f:.0046f);
        float attack=min(notes.front().beats*.53f,rnd(.73f,1.23f)
                        *(spiccato?.016f:vocal?.215f:brass?.092f:bow?.148f:.112f));
        float tail=min(notes.back().beats*.7f,rnd(.76f,1.19f)
                         *(spiccato?.047f:vocal?.374f:brass?.166f:bow?.246f:.148f));
        float dive=std::exp2(scoop/12)-1+(brass?-.041f:vocal?-.018f:rnd(-.023f,.009f));
        float settle=scoop!=0?.114f:spiccato?.009f:vocal?.074f:.035f;
        float scale=amp/sqrt(float(players));
        float len=tail;
        for(auto n:notes)len+=n.beats;
        float t0=0,oldFreq=0,oldStrength=0;
        const Tone* last=nullptr;
        Band body(noiseHz*.39f,.89f),hair(noiseHz,1.43f);
        float grit=0;
        for(size_t j=0;j<notes.size();++j) {
            const auto& n=notes[j];
            bool final=j+1==notes.size();
            float t1=t0+n.beats+(final?tail:0);
            float join=min(n.beats*.33f,rnd(.76f,1.23f)*(vocal?.119f:brass?.044f:.061f));
            float frequency=hz(n.key+(offset+rnd(-1.61f,1.61f))*.01f);
            auto& current=timbre(voice,n.key,desk);
            if(!last) {last=&current; oldFreq=frequency; oldStrength=n.strength;}
            const int begin=ix(at+start+t0);
            const int end=min(length,ix(at+start+t1));
            const Pair level=position(pan+seat*width)*scale;
            // The brass changes tube modes on wide leaps, and a string
            // player often crosses strings. Leave the old tone vibrating
            // while the new note speaks. Neighbours are played on a slide.
            int distance=j?abs(n.key-notes[j-1].key):0;
            bool separate=distance>=(vocal?5:3);
            float retired=phase;
            float retake=brass?.367f:bow?.253f:vocal?.132f:.224f;
            float local=1/min(n.beats,.82f);
            struct Control { float pitch,shade,level,air,transition; };
            auto gesture=[&](int k) {
                float x=(k-begin)*dt,t=t0+x;
                float u=t/len, depart=ease(x/join);
                float vibr=sin1(vibrato*t+a+.076f*sin1(sway*t+b))
                               *ease(t/(vocal?.48f:.275f));
                float motion=sin1(t*sway+b)+.54f*sin1(t*flutter+c)+.26f*sin1(t*13.4f+a);
                float arc=sin1(.5f*u);
                float finger=sin1(.5f*clip(x*local));
                float onset=edge(x,join,.36f*join,.64f*join);
                float pressure=spiccato?1-.91f*ease(u):.26f+.63f*arc+.11f*finger;
                float pitch=separate?frequency:mix(oldFreq,frequency,depart);
                float entry=dive*std::exp(-t/settle);
                if(j && brass)entry-=.015f*(1-depart);
                pitch*=dt*(1+entry+.00206f*motion+depth*vibr*(1-.23f*onset));
                float shade=.052f+color*pressure+.046f*motion
                            +(vocal?.039f*vibr:.063f*onset);
                float envelope=edge(t,len,attack,tail)*mix(oldStrength,n.strength,depart)
                              *(.73f+pressure*.29f+.054f*motion+.032f*vibr);
                if(spiccato)envelope*=1-.76f*ease(u);
                else if(j>0)envelope*=1-retake*onset;
                float air=noiseVol*(1+1.29f*(1-ease(t/.071f))+.34f*(1-depart)
                                   +(bow?1.12f:.67f)*onset);
                return Control{pitch,shade,envelope,air,depart};
            };
            // Breath and finger controls run at 1.5 kHz. Interpolate them,
            // keeping all oscillators and friction noise at the full rate.
            constexpr int block=32;
            Control lo=gesture(max(0,begin));
            for(int start=max(0,begin);start<end;start+=block) {
                const int stop=min(start+block,end);
                Control hi=gesture(stop);
                float scale=1.f/(stop-start);
                for(int k=start;k<stop;++k) {
                    float w=(k-start)*scale;
                    grit+=.036f*(noise()-grit);
                    phase+=mix(lo.pitch,hi.pitch,w)*(1+(bow?.0055f:.0025f)*grit);
                    if(phase>=1)phase-=1;
                    float shade=clip(mix(lo.shade,hi.shade,w)+(vocal?0:.11f*grit));
                    float y=current.sample(phase,shade);
                    if(j && lo.transition<1) {
                        if(separate) {
                            retired+=oldFreq*dt;
                            if(retired>=1)retired-=1;
                        }
                        float prior=last->sample(separate?retired:phase,shade);
                        y=mix(prior,y,mix(lo.transition,hi.transition,w));
                    }
                    float air=mix(lo.air,hi.air,w)*(hair(noise())+.37f*body(noise()));
                    bus.x[k]+=level*((y+air)*mix(lo.level,hi.level,w));
                }
                lo=hi;
            }
            t0=t1;
            oldFreq=frequency; oldStrength=n.strength;
            last=&current;
        }
    }
}

void line(Voice v,double at,float beat,Line music,float amp,float pan=0,
          int players=4,float color=.77f,float bend=0) {
    vector<Note> slur;
    double start=at;
    for(auto n:music) {
        n.beats*=beat;
        if(n.key==0) {
            phrase(v,start,slur,amp,pan,players,color,bend);
            slur.clear();
            start=at+n.beats;
            bend=0;
        } else slur.push_back(n);
        at+=n.beats;
    }
    phrase(v,start,slur,amp,pan,players,color,bend);
}
void note(Voice v,double at,int key,float len,float amp,float pan=0,
          int players=4,float color=.74f,float scoop=0) {
    phrase(v,at,{{key,len}},amp,pan,players,color,scoop);
}
void chord(Voice v,double t,float d,Notes pitches,float g,float color=.74f,int desks=4) {
    int i=0;
    for(int k:pitches) {
        float pan=((i+.5f)/pitches.size()-.5f)*(v==Choir?.97f:1.04f);
        if(v==Viol)pan*=-1;
        float offset=(v==Choir?.031f:.018f)*i;
        note(v,t+offset,k,d-offset,g*(i==0?1.06f:k<65?1:.86f),pan,desks,color);
        ++i;
    }
}
void bounce(double t,int key,float len,float g,float pan,int count=3) {
    phrase(Viol,t,{{key,len}},g,pan,count,.92f,0,true);
}
void bass(double t,int root,float d,float level,float color=.64f) {
    note(Viol,t,root,d,level,.052f,4,color);
    note(Viol,t+.021,root+12,d*.969f,level*.54f,.31f,3,color-.08f);
}
} // namespace bell
