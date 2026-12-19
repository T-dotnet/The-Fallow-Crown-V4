#pragma once
#include "studio.hpp"

namespace score {

// Physical cues use the cut's clock. Sharp contacts are independent of
// the percussion grid, and the room is applied separately to each plane.
void thud(double at,float level,float end=54,float d=.96f,float pan=0){
 tinkle(exterior,at,d,level,pan,end*3.23f,end,.031f,d*.277f,.002f);
 tinkle(exterior,at+.013,d*.72f,level*.46f,pan*.5f,end*4.8f,end*2.06f,.043f,d*.21f);
 gust(foley,at,.174f,level*.34f,pan,pan,.001f,.163f,end*4,.94f,.31f);
 gust(exterior,at+.022,d,level*.28f,pan,-.18f*pan,.025f,d*.98f,106,.92f,.27f);
}
void bronze(Bus& b,double t,int pitch,float level,float d,float pan){
 // A split hum, minor third, quint, nominal and casting overtones.
 const float ratio[]={.501f,1,1.202f,1.479f,2.008f,2.516f,2.981f,3.151f,4.117f,5.104f,5.857f};
 const float amp[]={.47f,.84f,.34f,.18f,.61f,.195f,.143f,.265f,.141f,.077f,.052f};
 const float fall[]={.42f,.48f,.33f,.29f,.31f,.23f,.22f,.16f,.12f,.098f,.073f};
 float fund=hz(pitch);
 for(int k=0;k<11;k++)for(int s:{-1,1}){
  float f=fund*ratio[k]+s*(.12f+.064f*k)*rnd(.64f,1.35f);
  tinkle(b,t+(s==1?.0019:0),d,amp[k]*level*(s==1?.37f:.68f),pan+s*.23f,
         f*1.0019f,f,.099f,d*fall[k],.003f,rnd(-.07f,.07f));
 }
 strike(b,t,level*.153f,fund*2.4f,pan,.44f,false);
}
void glints(Bus& b,double at,float length,float level,int count,float pan=0){
 for(int i=0;i<count;i++){
  float t=rnd();t*=t;
  float f=rnd(1104,3178);
  strike(b,at+length*t,level*rnd(.3f,1)*(1-t*.7f),f,pan+rnd(-.41f,.42f),rnd(.038f,.21f),true);
 }
}
void flick(Bus& b,double hit,float level,float d,float left,float right){
 gust(b,hit-.91f*d,d,level*.6f,left,right,d*.84f,d*.159f,247,.71f,.21f);
 gust(b,hit-.65f*d,d*.7f,level*.37f,left,right,d*.61f,d*.098f,911,.79f,.24f);
 gust(b,hit-.26f*d,d*.31f,level*.13f,left,right,d*.24f,d*.09f,4570,.72f,.22f);
}
void runnel(Bus& b,double at,float d,float g){
 for(int s:{-1,1}){
  float pan=.67f*s;
  gust(b,at,d,g*.45f,pan,pan,min(d*.26f,.58f),min(d*.41f,1.1f),198,.82f,.24f);
  gust(b,at,d,g*.48f,pan,pan*.81f,min(d*.4f,.81f),min(d*.41f,1.f),490,.72f,.18f);
  gust(b,at,d,g*.29f,pan,pan,min(d*.23f,.63f),d*.39f,2107,.88f,.16f);
  gust(b,at,d,g*.121f,pan,pan,min(d*.17f,.68f),d*.42f,7240,.68f,.08f);
 }
}
void droplets(Bus& b,double at,float d,float g,int count,float mid=0){
 for(int i=0;i<count;i++){
  float u=rnd(),f=rnd(367,2210),h=rnd(.019f,.098f);
  tinkle(b,at+u*d,h,g*rnd(.19f,1)*fade(u,1,.09f,.47f),mid+rnd(-.51f,.51f),
         f,f*rnd(1.05f,1.38f),.009f,h*.24f,.0009f);
 }
}
void wake(double at,float g,float pan){
 // A heel, a blade or an oar touches the same body of shallow water.
 gust(foley,at,.335f,g*.49f,pan,pan*.78f,.023f,.29f,410,.63f,.41f);
 gust(foley,at+.035,.524f,g*.31f,pan*.9f,pan+.22f,.041f,.437f,1940,.84f,.51f);
 droplets(foley,at+.017,.43f,g*.52f,29,pan*.73f);
 thud(at,g*.5f,82,.35f,pan);
}
void timber(double at,float d,float g,float pan){
 // A loaded plank creaks in discrete slips rather than a continuous tone.
 float f=rnd(119,163),p=rnd();
 for(int i=0;i<16;i++){
  float u=i/16.f;
  float start=.17f*u+.83f*u*u;
  float freq=f*(.62f+.55f*sine(u*.37f)+.078f*sine(u*5.16f+p));
  strike(foley,at+start*d,g*fade(u,1,.25f,.53f)*rnd(.53f,1.12f),freq,pan,
         min(.16f,d*.29f),false);
 }
 gust(foley,at,d,g*.47f,pan,pan,.07f,d*.6f,376,2.8f,.59f);
}
void buckle(double t,float g,float pan){
 gust(foley,t,.321f,g*.62f,pan,pan-.08f,.041f,.275f,542,1.1f,.27f);
 glints(foley,t+.041,.132f,.39f*g,5,pan);
 strike(foley,t+.179,.52f*g,771,pan,.201f,true);
}
void foot(double t,float g,float pan,bool wet){
 float f=rnd(78,98);
 gust(foley,t-.071,.127f,g*.26f,pan,pan,.046f,.084f,636,.91f,.38f);
 thud(t,g*.96f,f,.245f,pan);
 strike(foley,t+.016,g*.53f,wet?331:rnd(143,173),pan,.215f,false);
 strike(foley,t+.061,g*.33f,wet?824:rnd(204,263),pan,.13f,false);
 gust(foley,t+.014,.119f,g*.34f,pan,pan,.004f,.103f,2460,.78f,.67f);
 glints(foley,t+.047,.119f,g*.165f,4,pan);
 if(wet)wake(t+.007,g*.64f,pan);
}
void fire(double t,float d,float level,float pan=0){
 // Wind under the flame, a torn mid-band roar and separated sparks.
 gust(exterior,t,d,level*.69f,pan-.38f,pan+.29f,.071f,d*.71f,131,.88f,.36f);
 gust(foley,t,d*.86f,level*.32f,pan-.39f,pan+.47f,.061f,d*.56f,531,.79f,.51f);
 gust(foley,t,d*.67f,level*.144f,pan+.22f,pan-.22f,.041f,d*.42f,3339,.87f,.49f);
 int count=int(43*d);
 for(int i=0;i<count;i++){
  float x=rnd();
  float a=level*(1-.67f*x)*rnd(.108f,.49f),r=pan+rnd(-.52f,.52f);
  gust(foley,t+x*d,.027f,a,r,r,.001f,.026f,rnd(800,4600),1.16f,.25f);
  if(i%5==1)strike(foley,t+x*d,.67f*a,rnd(317,791),r,.081f,false);
 }
}
void thunder(double t,float g){
 // The bolt forks a few times at the same flash, then the sound rolls
 // out to the other side of the water.
 for(int i=0;i<7;i++){
  double at=t+.049*i*i*.24;
  float pan=rnd(-.57f,.57f),gain=g*std::exp(-.47f*i);
  gust(foley,at,.093f,gain*.94f,pan,pan,.00054f,.089f,rnd(570,4020),.64f,.43f);
  strike(foley,at+.012,gain*.76f,rnd(242,657),pan,.113f,false);
 }
 thud(t+.031,2.37f*g,48,1.49f);
 for(int i=0;i<4;i++){
  float pan=i%2==0?-.64f:.71f;
  double start=t+.046+i*.23;
  gust(exterior,start,1.68f,.54f*g,pan,-pan,.081f,1.51f,86+i*29,1.52f,.43f);
  thud(start+.118,rnd(.14f,.54f)*g,53+i*12,.83f,pan);
 }
}
void fracture(double t,float g,bool glass){
 strike(foley,t,g,glass?950:461,.1f,glass?.79f:.35f,glass);
 gust(foley,t,.243f,g*.85f,-.2f,.17f,.001f,.233f,glass?3550:1380,.71f,.47f);
 thud(t+.007,1.34f*g,glass?71:57,.56f);
 for(int i=0;i<32;i++){
  float u=rnd(),pan=rnd(-.77f,.76f);
  float level=g*rnd(.14f,.49f)*(1-u*.77f);
  float f=glass?rnd(1280,3800):rnd(93,467);
  double at=t+.005+u*u*.87;
  float delay=rnd(.031f,.113f)*(glass?1:1.55f);
  for(int j=0;j<3;j++){
   strike(foley,at,level,f,pan,rnd(.046f,.185f),glass);
   at+=delay;delay*=.67f;level*=.54f;f*=1.08f;
  }
 }
}
void fluteOfIce(double t,float f,float g,float pan){
 tinkle(exterior,t,1.86f,g,pan,f*.926f,f,.074f,.52f,.019f);
 tinkle(exterior,t+.024,1.97f,g*.56f,-pan,f*1.971f,f*2.009f,.097f,.49f,.011f);
 gust(foley,t,.44f,g*.47f,pan,-pan,.009f,.37f,3710,.91f,.38f);
}
void places(){
 seed=268331;
 // The water is the first sound. Air catches in a split bell.
 runnel(foley,-.34,6.83f,.0128f);
 droplets(foley,0,4.8f,.022f,117);
 wake(.092,.044f,-.57f);
 bronze(exterior,.294,43,.159f,5.91f,-.085f);
 bronze(exterior,1.719,62,.038f,3.11f,.41f);
 gust(exterior,1.8,4.68f,.017f,-.73f,.52f,3.09f,1.85f,158,.74f,.11f);
 buckle(3.82,.012f,-.59f);
 // Candle Row goes under. The warning comes from a higher tower.
 runnel(exterior,4.41,5.66f,.023f);
 thunder(5.023,.102f);
 for(double t:{5.47,6.63,8.35}){
  wake(t,.093f,rnd(-.56f,.58f));
  timber(t+.27,.68f,.021f,-.5f);
 }
 gust(foley,5.2,4.82f,.012f,-.6f,.68f,.19f,.43f,4310,1.04f,.18f);
 droplets(foley,5.47,4.41f,.016f,491);
 bronze(exterior,7.6,62,.158f,2.72f,.19f);
 bronze(exterior,8.32,62,.109f,2.05f,.24f);
 bronze(exterior,9.12,62,.077f,1.18f,.3f);
 // The memory of a struck blade collapses into Mara's close breath.
 flick(foley,10.05,.049f,.37f,.52f,-.33f);
 tinkle(exterior,10.028,2.17f,.016f,-.32f,1915,1753,.052f,.5f,.007f);
 for(double t:{10.32,11.44,12.88}){
  thud(t,.073f,66,.31f,-.06f);thud(t+.279,.046f,78,.2f,.07f);
 }
 gust(foley,10.5,1.02f,.0093f,-.14f,-.07f,.47f,.51f,891,1.14f,.18f);
 gust(foley,11.77,1.98f,.0074f,-.13f,-.27f,.43f,1.15f,1180,.89f,.21f);
 buckle(14.71,.018f,.26f);
 // A rope strains. Three different surfaces under the boot.
 runnel(foley,15.11,5.77f,.015f);
 timber(15.7,.84f,.052f,-.26f);wake(16.24,.104f,.4f);
 timber(16.99,.53f,.044f,.19f);
 foot(17.54,.122f,-.29f,false);foot(18.31,.117f,.031f,true);foot(19.04,.104f,.28f,true);
 buckle(19.67,.029f,.19f);
 // His shield settles as the order is given.
 strike(foley,20.23,.036f,216,.33f,.57f,true);
 buckle(20.31,.021f,.43f);
 bronze(exterior,21.69,50,.036f,2.93f,-.42f);
 gust(exterior,20.34,4.45f,.008f,.12f,-.52f,.77f,.71f,177,1.42f,.22f);
 flick(foley,25,.048f,.8f,-.62f,.71f);
 for(int i=0;i<6;i++)strike(foley,25.58+.268*i,.021f,472+i*52,-.37f+i*.12f,.142f,true);
 runnel(exterior,25.1,14.22f,.011f);

 // Close planks, then the arc of the spear. One exact point of contact.
 for(int i=0;i<10;i++){
  double at=29.03+i*.285+rnd(-.012f,.012f);
  foot(at,i%2?.088f:.112f,-.54f+i*.103f,false);
  if(i%3==0)timber(at+.014,.246f,.027f,-.26f+i*.067f);
 }
 buckle(32.16,.045f,-.38f);
 flick(foley,33.4,.202f,.54f,.77f,-.48f);
 strike(foley,33.4,.29f,578,-.18f,.81f,true);
 strike(foley,33.41,.148f,219,-.08f,.34f,false);
 thud(33.42,.254f,83,.54f);
 tinkle(exterior,33.41,1.57f,.064f,.26f,1783,1730,.09f,.56f);
 glints(foley,33.52,.46f,.047f,12,.06f);
 buckle(34.56,.031f,-.47f);
 for(int i=0;i<16;i++){
  float u=float(i)/16;
  gust(foley,35.04+1.23f*(1-(1-u)*(1-u)),.064f,.018f+.04f*u,
       -.58f+.96f*u,.41f,.001f,.062f,3630+u*1670,.94f,.5f);
 }
 flick(exterior,36.3,.092f,.81f,-.15f,.14f);
 thunder(36.3,.192f);
 fluteOfIce(36.32,hz(74)*2,.051f,.29f);
 flick(exterior,38.21,.059f,.84f,-.88f,.91f);
 gust(exterior,38.02,3.83f,.021f,-.77f,.66f,1.61f,1.72f,277,.74f,.13f);

 // Money on a wood counter, a small blade and a new scabbard.
 strike(foley,41.68,.077f,184,-.43f,.24f,false);
 for(int i=0;i<7;i++){
  double at=41.87+.13*i+rnd(-.057f,.04f);
  float f=rnd(893,1471),pan=rnd(-.42f,.22f);
  strike(foley,at,.044f,f,pan,.301f,true);
  strike(foley,at+.089,.023f,f*1.115f,pan+.04f,.192f,true);
 }
 gust(foley,43.04,.56f,.017f,.41f,-.22f,.12f,.23f,1674,1.47f,.31f);
 strike(foley,43.59,.061f,791,.33f,.45f,true);
 buckle(44.44,.037f,-.31f);
 strike(foley,45.21,.059f,236,.17f,.27f,false);
 for(int i=0;i<3;i++)buckle(46.08+i*.291,.048f,rnd(-.52f,.48f));
 // Unsheathed edge: a rasp, high ringing nodes, release at the throat.
 gust(foley,47.41,.78f,.047f,-.38f,.46f,.31f,.27f,2386,1.51f,.4f);
 tinkle(foley,47.52,1.26f,.028f,.16f,711,1236,.42f,.76f,.19f);
 strike(foley,48.08,.109f,961,.33f,.79f,true);
 tinkle(exterior,48.091,1.72f,.034f,-.29f,1940,1926,.17f,.48f);
 flick(exterior,49.95,.081f,.62f,.51f,-.43f);
 // A mass of boots is different from the individual running feet.
 for(int j=0;j<5;j++)for(int i=0;i<6;i++)
  foot(50.02+.56*i+rnd(-.063f,.084f),rnd(.026f,.052f),-.68f+.34f*j,false);
 fire(54.31,1.29f,.054f,-.39f);
 flick(foley,55.8,.18f,.59f,-.83f,.62f);
 thud(55.8,.37f,51,1.23f);
 fire(55.8,1.94f,.143f,.1f);
 strike(foley,55.82,.133f,148,.33f,.26f,false);

 // Three Lanterns. The Ferryman cycle occupies frames 1464–1586.
 runnel(foley,57.46,4.21f,.016f);timber(57.69,.75f,.036f,-.41f);
 wake(58.26,.072f,.37f);
 bronze(exterior,58.04,79,.046f,2.1f,-.51f);
 bronze(exterior,58.93,74,.038f,1.97f,.38f);
 bronze(exterior,60.09,70,.044f,1.85f,-.17f);
 flick(foley,61.48,.084f,.41f,-.56f,.25f);
 buckle(61.39,.054f,.13f);
 strike(foley,61.84,.177f,179,-.05f,.31f,false);
 thud(61.84,.19f,66,.81f);
 wake(62.14,.137f,-.26f);
 timber(62.26,.65f,.033f,.39f);
 bronze(exterior,62.35,55,.107f,3.06f,0);
 for(int i=0;i<7;i++)
  fluteOfIce(62.47+.112*i,hz(74+(i%3)*5),.016f,-.68f+.219f*i);
 flick(foley,63.96,.122f,.47f,.32f,-.49f);
 wake(64.012,.194f,.39f);
 droplets(foley,64.04,.596f,.049f,71);
 flick(exterior,64.76,.146f,.68f,.81f,-.61f);
 bronze(exterior,64.849,63,.096f,1.68f,-.15f);
 fluteOfIce(65.037,hz(79),.063f,.1f);
 glints(foley,65.07,.6f,.019f,24);
 runnel(foley,65.82,5.09f,.018f);
 timber(66.46,.94f,.052f,-.42f);wake(66.97,.109f,.27f);
 timber(68.14,.76f,.042f,.31f);wake(68.71,.089f,-.28f);
 droplets(foley,68.16,2.32f,.026f,97);

 // Frozen stacks. Page corner, page settling, four strokes, seal.
 gust(exterior,70.28,3.27f,.019f,-.73f,.64f,.36f,1.38f,1416,3.7f,.12f);
 fluteOfIce(70.67,hz(74),.044f,-.27f);
 fluteOfIce(71.35,hz(81),.027f,.35f);
 glints(foley,71.51,.77f,.017f,21,.14f);
 strike(foley,73.47,.049f,174,-.11f,.197f,false);
 gust(foley,73.61,.62f,.025f,.38f,-.53f,.26f,.283f,2619,1.3f,.41f);
 gust(foley,73.99,.29f,.038f,.04f,-.47f,.093f,.184f,731,.91f,.36f);
 for(int i=0;i<4;i++){
  double at=74.71+i*.392+rnd(-.032f,.054f);
  float g=rnd(.016f,.026f);
  gust(foley,at,.207f,g,-.19f,.28f,.024f,.112f,2780,2.1f,.4f);
  gust(foley,at+.221,.091f,.67f*g,.28f,-.06f,.009f,.055f,1641,1.81f,.46f);
 }
 strike(foley,77.24,.14f,225,.049f,.27f,false);
 thud(77.245,.107f,93,.24f);
 tinkle(foley,77.293,.54f,.036f,.16f,1603,1470,.084f,.15f);
 fluteOfIce(77.32,hz(79),.023f,-.23f);

 // Kilns, glass, wheel and the great bell.
 fire(78.43,4.32f,.074f,.07f);
 flick(foley,81,.122f,.29f,.35f,-.2f);
 fracture(81,.159f,true);
 runnel(exterior,82.39,4.55f,.038f);
 for(int i=0;i<5;i++){
  double t=82.56+i*.722;
  timber(t,.68f,.066f,-.29f+.12f*i);
  strike(foley,t+.12,.086f,135,.19f,.29f,false);
  wake(t+.27,.115f,.37f-.16f*i);
 }
 bronze(exterior,86.51,38,.214f,3.7f,-.07f);
 thud(86.51,.295f,47,1.77f);
 for(int i=0;i<14;i++){
  strike(foley,86.71+i*.159,rnd(.029f,.061f),rnd(160,301),rnd(-.61f,.55f),.26f,i%2);
  glints(foley,86.71+i*.154,.133f,.017f,3);
 }
 // The fist, incense, spell, and the small pinned bell left in the ear.
 flick(foley,90.9,.186f,.47f,.4f,-.21f);
 fracture(90.9,.214f,false);thud(90.917,.306f,43,1.14f);
 bronze(exterior,90.94,43,.124f,1.64f,.16f);
 flick(foley,92.7,.165f,.619f,-.68f,.6f);
 fire(92.7,1.78f,.173f,.17f);thud(92.7,.247f,59,.79f);
 flick(foley,94.4,.166f,.44f,.56f,-.39f);
 thunder(94.4,.167f);bronze(exterior,94.463,62,.123f,1.84f,-.31f);
 for(int i=0;i<5;i++)fluteOfIce(94.49+i*.122,hz(74+i*2),.037f,-.34f+.16f*i);
 tinkle(release,96.35,1.97f,.063f,-.05f,1173,1159,.061f,.415f,.001f);
 tinkle(release,96.35,1.36f,.023f,.09f,2374,2353,.1f,.32f,.001f);
 gust(release,96.53,4.36f,.0027f,-.35f,.38f,.74f,1.31f,393,.91f);
 droplets(release,97.32,3.07f,.003f,17);
 // The chord is struck through multiple mouths of the bell.
 thud(101,.31f,50,1.76f);
 bronze(exterior,101,43,.217f,6.51f,.08f);
 bronze(exterior,101.067,55,.085f,4.18f,-.27f);
 glints(foley,101.14,.91f,.023f,26);
 runnel(exterior,104.1,3.55f,.008f);
}
} // namespace score
