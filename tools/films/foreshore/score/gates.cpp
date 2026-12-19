// Three Last Gates • score and original location sound. See README.md.
// Only the reusable instruments and mastering primitives from the release
// headers are used. No files are decoded and no phrase is sampled.
#include "../../release/score/master.hpp"
#include "wards.hpp"
#include "foley.hpp"

namespace bell {
constexpr int movieSeconds=72;
static_assert(movieSeconds*SR==3456000 && SR/FPS==2000);

// Preserve level at the sides of each face-to-face scene. Pull the center
// down a little more in the vocal range. This space is left open even when
// previewing the music and Foley bed without the English speakers.
struct Dialogue {
    float low=0, high=0;
    float operator()(float mid, float present) {
        low+=.032f*(mid-low);
        high+=.411f*(mid-high);
        return mid-.342f*present*(high-low);
    }
};
// Correlate the first 80 ms of each isolated close contact with the final
// stereo program, including the room, filters, limiter and the gain rides.
// The template stays independent of the orchestra and the longer tails.
void verifyContacts() {
    for(int act:{0,1,2})for(int frame:{342,426,522}) {
        int at=(act*576+frame)*(SR/FPS);
        float best=0;
        int offset=-1;
        for(int lag=-1000;lag<=1000;++lag) {
            double a=0,b=0,c=0;
            for(int i=0;i<3840;i+=5) {
                Pair x=close.x[at+i],y=orchestra.x[at+i+lag];
                a+=x.l*x.l+x.r*x.r;
                b+=y.l*y.l+y.r*y.r;
                c+=x.l*y.l+x.r*y.r;
            }
            float match=c/sqrt(max(a*b,1.e-24));
            if(match>best) {best=match;offset=lag;}
        }
        std::cerr<<"Contact frame "<<at/2000<<"   match "<<best
                 <<"   offset "<<offset<<" samples\n";
        if(best<.45f || abs(offset)>48)
            throw std::runtime_error("Contact masked or timing changed");
    }
}
void balanceGates() {
    room(orchestra,.978f,2.43f,.671f,.471f);
    room(singers,1.391f,4.027f,.973f,.413f);
    room(skins,.761f,1.43f,.35f,.501f);
    room(gallery,1.19f,3.396f,.738f,.477f);
    room(field,.786f,1.671f,.42f,.43f);
    room(close,.531f,.736f,.218f,.556f);
    room(answer,1.142f,3.682f,.754f,.493f);
    Console left,right;
    Dialogue reserve;
    float sideLow=0, spring=0;
    for(int n=0;n<length;++n) {
        float t=n*dt, local=(n%(24*SR))*dt;
        float talk=1-window(local,5.194f,5.51f,23.53f,24.f);
        float startle=window(local,14.092f,14.243f,14.395f,14.937f)
                    +window(local,17.551f,17.723f,18.127f,18.895f)
                    +window(local,21.586f,21.727f,21.89f,22.249f);
        Pair music=orchestra.x[n]+singers.x[n]*.969f+gallery.x[n]+skins.x[n]*.941f;
        Pair detail=close.x[n];
        spring=max(spring*.999881f,detail.peak());
        float breathe=1-.169f*ramp(.174f,.508f,spring);
        Pair total=music*(breathe*(1-.283f*startle))
                  +field.x[n]+detail+answer.x[n];
        float mid=reserve((total.l+total.r)*.5f,talk);
        float side=(total.l-total.r)*.5f;
        sideLow+=.016f*(side-sideLow);
        side=1.16f*(side-.766f*sideLow);
        float gain=edge(t,movieSeconds,.083f,.714f)*(1-.187f*talk);
        orchestra.x[n]=Pair{left(mid+side),right(mid-side)}*gain;
    }
    // The series' linked, reconstructed-peak limiter followed by a final
    // loudness trim leaves ample peak margin for voices and mobile AAC.
    master();
    float trim=gain(-16.f-loudness(orchestra.x));
    for(auto& x:orchestra.x)x=x*trim;
    std::cerr<<"Music and Foley bed "<<loudness(orchestra.x)<<" LUFS.\n";
}
} // namespace bell

int main(int argc,char** argv) try {
    using namespace bell;
    if(argc!=2)throw std::runtime_error("Usage: gates OUTPUT.wav");
#if defined(__SSE__)
    _MM_SET_FLUSH_ZERO_MODE(_MM_FLUSH_ZERO_ON);
#endif
    length=movieSeconds*SR;
    for(auto track:{&orchestra,&singers,&skins,&gallery,&field,&close,&answer})track->init();
    bridgeMusic(); bridgeSound();
    quarryMusic(); quarrySound();
    granaryMusic(); granarySound();
    balanceGates();
    verifyContacts();
    save(argv[1]);
    return 0;
} catch(const std::exception& e) {
    std::cerr<<e.what()<<"\n";
    return 1;
}
