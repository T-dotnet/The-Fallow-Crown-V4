#pragma once
#include "players.hpp"
#include "percussion.hpp"

namespace bell {
// A bow is retaken after each two or three notes. The drummer reads the
// very same grouping. The off-beats change hand, register and instrument.
struct Harmony {
    int root,third,fifth;
};
constexpr Harmony Gm{43,46,50}, Dm{38,41,45}, D{38,42,45}, Eb{39,43,46},
    Bb{46,50,53}, F{41,45,48}, Cm{36,39,43}, C{36,40,43}, A{45,49,52}, Am{45,48,52},
    Gb{42,46,49}, G{43,47,50}, Bm{47,50,54}, Em{40,43,47};
inline int low(Harmony h) { return h.root>=43?h.root-12:h.root; }
void march(double t,float step,Harmony h,Notes groups,float g,int rotation=0,int style=1) {
    if(ix(t)>=length)return;
    const int r=h.root,m=h.third,v=h.fifth;
    int lower[]={r,v,r+12,m,v,r+12,v,m,r+12,v,r,m};
    int upper[]={r+12,m+12,v+12,m+12,r+12,v,r+12,v+12,m+12,r+12,v,m};
    int i=0,group=0;
    for(int count:groups) {
        for(int j=0;j<count;++j,++i) {
            double at=t+i*step+rnd(-.008f,.009f);
            float weight=(j==0 ? (group==0?1.06f:.894f):j==1?.49f:.635f)*g;
            int k=lower[(i+rotation*3)%12];
            if(!i)k=r;
            if(style>0 || !j)
                bounce(at,k,step*rnd(.54f,.84f),.056f*weight,.29f,3);
            int top=upper[(12+i+rotation*2)%12];
            if(style>=2 || !j) {
                bounce(at+.017,top,step*rnd(.48f,.76f),.029f*weight,-.41f,3);
                if(!j || (style==2 && (i+rotation)%3==1))
                    psalter(at+.006,top+12,.053f*weight,-.32f,.92f);
            }
            if(j==0) {
                knock(skins,at+.013,.039f*weight,group%2?247:166,group%2?.46f:-.39f,.147f);
                if(!i)big(t,.198f*g,hz(low(h))*(low(h)>36?.734f:1));
                else beat(at,weight*(group%2?.119f:.138f),group%2?116:79,
                          group%2?-.21f:.21f,group%2?Frame:Kettle);
            } else if(style>=2 || (i+rotation)%2==0) {
                jingles(at+.009,.018f*g,i%2?-.58f:.64f);
                if((group+rotation)%2 && j==count-1)
                    beat(at+.015,weight*.101f,151,.47f,Frame);
            }
        }
        ++group;
    }
}
// The G-minor ferry call from Homecoming is lengthened across a 7/8 bar
// and its 9/8 answer. At the summit the violins touch the ninth and turn.
void ferry(double at,float u,float g) {
    line(Horn,at,u,{{50,2,.81f},{55,3},{57,2,.74f},{58,4,1.12f},{60,1.5f,.82f},
         {62,2.4f,1.04f},{60,1.1f,.77f}},.066f*g,-.164f,4,.85f,-.41f);
    line(Viol,at+.029,u,{{62,2},{67,3},{69,2,.85f},{70,4},{72,1.5f},
         {74,2.4f},{72,1.1f,.74f}},.044f*g,-.376f,5,.79f);
}
} // namespace bell
