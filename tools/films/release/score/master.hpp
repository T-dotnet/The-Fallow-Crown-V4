#pragma once
#include "audio.hpp"
#include <deque>
#if defined(__SSE__)
#include <xmmintrin.h>
#endif

namespace bell {
struct Scatter {
    vector<Pair> delay;
    int n=0;
    explicit Scatter(int samples):delay(samples) {}
    Pair operator()(Pair x) {
        Pair y=delay[n]-x*.62f;
        delay[n]=x+y*.62f;
        if(++n==int(delay.size()))n=0;
        return y;
    }
};

// Eight paths across the room. Three lossless diffusers scatter the first
// return. Prime-length reflections cross the stage at every traversal.
// Preserve low mids for the choir, release the bottom octave much faster.
void room(Track& track,float size,float decay,float wet,float brightness) {
    constexpr int walls[]={1301,1613,1847,2131,2399,2663,3121,3613};
    vector<float> delay[8];
    float low[8]={},body[8]={},x[8],feedback[8],send[8];
    int index[8]={};
    for(int j=0;j<8;++j) {
        int n=int(walls[j]*size)|1;
        delay[j].resize(n);
        float loss=std::pow(.001f,n*dt/decay);
        feedback[j]=loss*.35355339f;
        send[j]=sqrt(1-loss*loss)*.624f;
    }
    Scatter s1(int(223*size)|1),s2(int(347*size)|1),s3(int(529*size)|1);
    vector<Pair> early(int(911*size)|1);
    int h=0;
    for(Pair& direct:track.x) {
        Pair a=early[h]; early[h]=direct;
        if(++h==int(early.size()))h=0;
        Pair diffuse=s3(s2(s1(a)));
        for(int j=0;j<8;++j) {
            float v=delay[j][index[j]];
            body[j]+=brightness*(v-body[j]);
            low[j]+=.0064f*(body[j]-low[j]);
            x[j]=body[j]-.8f*low[j];
        }
        Pair late{x[0]-x[1]-x[4]+x[6],x[2]+x[3]-x[5]-x[7]};
        for(int k=1;k<=4;k*=2)
            for(int i=0;i<8;i+=2*k)
                for(int p=i;p<i+k;++p) {
                    float v=x[p],w=x[p+k];
                    x[p]=v+w; x[p+k]=v-w;
                }
        for(int j=0;j<8;++j) {
            float source=j%2 ? diffuse.l:diffuse.r;
            delay[j][index[j]]=x[j]*feedback[j]+(j%4<2?source:-source)*send[j];
            if(++index[j]==int(delay[j].size()))index[j]=0;
        }
        direct+=(a.flip()*.19f + diffuse*.21f + late*.63f)*wet;
    }
}

struct Filter {
    double a,b,c,d,e,u=0,v=0;
    double operator()(double x) {
        double y=a*x+u;
        u=b*x-d*y+v;
        v=c*x-e*y;
        return y;
    }
};
Filter cut(double hz) {
    double k=std::tan(hz*tau/(2*SR)), g=1/(1+sqrt(2.)*k+k*k);
    return {g,-2*g,g,2*(k*k-1)*g,(1-sqrt(2.)*k+k*k)*g};
}
struct Console {
    Filter rumble=cut(28.1);
    float bass=0,body=0,mid=0;
    float operator()(float x) {
        float a=rumble(x);
        bass+=.0147f*(a-bass);
        body+=.057f*(a-body);
        mid+=.263f*(a-mid);
        return a-.133f*bass-.078f*(body-bass)+.224f*(a-mid);
    }
};
void mixdown() {
    // Separate the halls so the wards can tail out behind the next cut
    // without blurring the hand writing on paper or the mallet attacks.
    room(orchestra,.92f,2.38f,.544f,.474f);
    room(singers,1.42f,4.27f,.993f,.398f);
    room(skins,.73f,1.62f,.386f,.51f);
    room(gallery,1.17f,3.98f,.826f,.449f);
    room(field,.67f,1.8f,.42f,.438f);
    room(answer,1.28f,4.3f,.74f,.447f);
    Console left,right;
    float pressure=0,sideBass=0;
    for(int n=0;n<length;++n) {
        float t=n*dt;
        Pair action=close.x[n]+field.x[n];
        pressure=max(pressure*.999879f,action.peak());
        float duck=1-.225f*ramp(.157f,.553f,pressure);
        float space=window(t,66.51f,67.17f,74.62f,75.59f)
                   +window(t,119.47f,120.17f,127.13f,127.98f);
        float lift=1+.192f*space+.206f*window(t,.1f,.77f,10.36f,12.4f);
        Pair music=orchestra.x[n]+singers.x[n]*.987f+skins.x[n]*.927f+gallery.x[n];
        Pair mix=(music*(lift*duck)+action)*(1-window(t,163.871f,164,169.36f,169.97f));
        mix+=answer.x[n];
        float mid=(mix.l+mix.r)*.5f,side=(mix.l-mix.r)*.5f;
        sideBass+=.017f*(side-sideBass);
        side=1.177f*(side-.77f*sideBass);
        float fade=edge(t,length*dt,.09f,length==samples?1.06f:.47f);
        orchestra.x[n]=Pair{left(mid+side),right(mid-side)}*fade;
    }
}

struct KWeight {
    Filter shelf{1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585};
    Filter high{1,-2,1,-1.99004745483398,.99007225036621};
    double operator()(double x) { double y=high(shelf(x)); return y*y; }
};
float loudness(const vector<Pair>& signal) {
    KWeight l,r;
    vector<double> windows;
    array<double,4> energy{};
    for(int k=0;k<length/4800;++k) {
        double sum=0;
        for(int j=k*4800;j<(k+1)*4800;++j)sum+=l(signal[j].l)+r(signal[j].r);
        energy[k%4]=sum;
        if(k>=3)windows.push_back((energy[0]+energy[1]+energy[2]+energy[3])/19200.);
    }
    auto gate=[&](double floor) {
        int n=0;
        double total=0;
        for(double e:windows)if(e>floor) {total+=e;++n;}
        return total/max(1,n);
    };
    double absolute=std::pow(10.,(-70.+.691)*.1);
    return -.691+10.*std::log10(gate(max(absolute,gate(absolute)*.1)));
}

// Three intermediate phases of a bandlimited reconstruction of the stereo
// master. Measure the continuous signal, but leave the dry PCM unresampled.
struct Intersample {
    float phase[3][16];
    Intersample() {
        for(int p=0;p<3;++p) {
            double total=0;
            for(int tap=0;tap<16;++tap) {
                double x=(tap-7.-(p+1)*.25)*tau*.5;
                phase[p][tap]=std::sin(x)/x*(.42+.5*std::cos(x/8)+.08*std::cos(x/4));
                total+=phase[p][tap];
            }
            for(float& w:phase[p])w/=total;
        }
    }
    float operator()(const Pair* center) const {
        float peak=center->peak();
        for(auto& row:phase) {
            Pair v{};
            for(int j=0;j<16;++j)v+=center[j-7]*row[j];
            peak=max(peak,v.peak());
        }
        return peak;
    }
};

struct Smooth {
    static constexpr int n=192;
    array<float,n> delay{};
    int i=0;
    double sum=0;
    float operator()(float x) {
        sum+=double(x)-delay[i];
        delay[i]=x;
        if(++i==n)i=0;
        return float(sum/n);
    }
};
void master() {
    auto& signal=orchestra.x;
    float input=loudness(signal);
    float trim=gain(-14.86f-input);
    const float top=gain(-3.57f);
    std::cerr<<std::fixed<<std::setprecision(2)<<"Premaster "<<input<<" LUFS. Gain "<<db(trim)<<" dB.\n";
    // A linked 8 ms look-ahead. Two cascaded box filters give the transient
    // a tapered attack. The largest short contact never shifts stereo seats.
    Intersample recon;
    std::deque<std::pair<int,float>> peaks;
    float follow=0,maxLoss=0;
    double average=0;
    Smooth s1,s2;
    for(int n=0;n<length+2*Smooth::n;++n) {
        float p=0;
        if(n<length) p=((n<7 || n+8>=length)?signal[n].peak():recon(&signal[n]))*trim;
        while(!peaks.empty() && peaks.back().second<=p)peaks.pop_back();
        peaks.emplace_back(n,p);
        while(peaks.front().first<n-2*Smooth::n)peaks.pop_front();
        float need=peaks.front().second/top;
        float reduce=need<=.81f?0:need>=1.19f?1-1/need:
                     1-1/(1+(need-.81f)*(need-.81f)/.76f);
        follow=max(reduce,follow*.999701f);
        float attenuation=s2(s1(follow));
        if(n>=2*Smooth::n) {
            signal[n-2*Smooth::n]=signal[n-2*Smooth::n]*(trim*(1-attenuation));
            maxLoss=max(maxLoss,attenuation); average+=attenuation;
        }
    }
    std::cerr<<"Average reduction "<<-db(1-average/length)<<" dB. Maximum "<<-db(1-maxLoss)
             <<" dB. Integrated "<<loudness(signal)<<" LUFS.\n";
}
void save(const string& path) {
    std::ofstream out(path,std::ios::binary);
    if(!out)throw std::runtime_error("Can't open WAV output");
    auto token=[&](const char* s){out.write(s,4);};
    auto le=[&](uint32_t x,int bytes=4){for(int i=0;i<bytes;++i)out.put(char((x>>(8*i))&255));};
    token("RIFF"); le(36+6*length); token("WAVE"); token("fmt "); le(16);
    le(1,2); le(2,2); le(SR); le(6*SR); le(6,2); le(24,2); token("data"); le(6*length);
    seed=452513;
    auto pcm=[&](float x) {
        if(!std::isfinite(x) || abs(x)>.99999f)throw std::runtime_error("Unsafe PCM level");
        int v=int(std::lround(8388607.*x+rnd()-rnd()));
        le(uint32_t(v),3);
    };
    std::cout<<"second,rms_db,peak_db,correlation\n"<<std::fixed<<std::setprecision(3);
    for(int s=0;s<length/SR;++s) {
        double e=0,cross=0;
        float peak=0;
        for(int j=s*SR;j<(s+1)*SR;++j) {
            Pair x=orchestra.x[j];
            pcm(x.l); pcm(x.r);
            peak=max(peak,x.peak());
            e+=(x.l*x.l+x.r*x.r)*.5;
            cross+=x.l*x.r;
        }
        std::cout<<s<<","<<db(sqrt(e/SR))<<","<<db(peak)<<","<<cross/max(e,1.e-12)<<"\n";
    }
    out.close();
    if(!out)throw std::runtime_error("WAV write interrupted");
}
} // namespace bell
