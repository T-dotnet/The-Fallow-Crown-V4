#pragma once
#include "studio.hpp"

namespace score {
// Homecoming in G minor, tuned to the instruments in Glassfen. Two ideas
// carry through the edit. The oarsmen's call climbs D–G–A–B flat. The
// mother replies D–E flat–D–B flat, seldom louder than a single player.
struct Phrase {double at;int key;float duration;float intensity=1;};
using Notes=std::initializer_list<Phrase>;
void play(Timbre instrument,Notes notes,float gain,float pan,float color,int players=3){
 for(Phrase n:notes) section(instrument,n.at,n.duration,n.key,gain*n.intensity,pan,color,0,players);
}
void bass(double t,float d,int key,float g){
 section(Bow,t,d,key,g,.043f,.62f,0,3);
 section(Bow,t+.017,d*.964f,key+12,.57f*g,-.24f,.56f,0,2);
}
void voices(double at,float d,std::initializer_list<int> chord,float level,float aperture){
 int i=0;
 for(int k:chord){
  float pan=((i+.5f)/chord.size()-.5f)*.92f;
  section(Chant,at+i*.041,d-i*.048f,k,level*(i==0?1.06f:.9f),pan,aperture,0,4);
  i++;
 }
}
void prayer(double t,float d,float level){
 int n=0;
 for(int key:{74,75,74,70}){
  const float offset[]={0,.268f,.418f,.701f};
  const float emphasis[]={1,.64f,.77f,.83f};
  psalter(t+offset[n]*d,key,level*emphasis[n],-.48f+n*.183f,1.97f);
  n++;
 }
}
void call(double at,float stretch,float strength,int transpose=0){
 // At full tempo the pickup and answer run across two bars. The horns
 // breathe between repetitions and the viols finish the last syllable.
 int j=0;
 for(auto n:Notes{{0,50,.44f,.83f},{.5,55,.63f},{1.25,57,.22f,.74f},
                   {1.5,58,.92f,1.08f},{2.5,57,.36f,.81f},
                   {3,62,.51f},{3.59,60,.32f,.75f}}){
  double t=at+n.at*stretch;
  float d=n.duration*stretch;
  int p=n.key+transpose;
  section(Horn,t,d,p,strength*n.intensity,-.21f,.796f,0,3);
  section(Bow,t+.025,d,p+12,strength*n.intensity*.61f,.26f,.75f);
  if(j==1||j==3||j==5) section(Horn,t+.035,d*.91f,p-12,strength*.46f,.37f,.54f,0,2);
  ++j;
 }
}
void pulse(double bar,int root,int third,int fifth,float gain,int pattern=0,float unit=.25f){
 // An uneven 3 + 3 + 2 bowing. Bass drum and sheep-gut fiddle trade
 // the downbeat, while the willow sticks answer from the opposite bank.
 int patternA[8]={root,fifth,root+12,third,fifth,root+12,fifth,third};
 int patternB[8]={root,root+12,fifth,third+12,root+12,fifth,third,fifth};
 int patternC[8]={root,fifth,third,root+12,third+12,fifth,root+12,fifth};
 float vel[]={1,.44f,.52f,.87f,.49f,.65f,.91f,.39f};
 for(int i=0;i<8;i++){
  double at=bar+i*unit+rnd(-.009f,.009f);
  int key=(pattern%3==0?patternA:pattern%3==1?patternB:patternC)[i];
  if(i==7&&pattern%4==0)continue;
  section(Bow,at,unit*rnd(.54f,.85f),key,vel[i]*gain*.047f,-.35f,.83f,0,2,true);
  if(i==0||i==3||i==6){
   section(Bow,at+.013,unit*.7f,key+12,vel[i]*gain*.019f,.23f,.69f,0,2,true);
   strike(skins,at+.019,.033f*gain,i==0?196:276,i==3?.51f:-.38f,.135f,false);
  }
  if(i%2==1)gust(skins,at,.104f,.007f*gain,.52f,.61f,.012f,.087f,4870,1.4f,.42f);
 }
 drum(bar,.188f*gain,53.8f,0,true);
 drum(bar+.034,.078f*gain,89.4f,-.29f,false);
 drum(bar+unit*3.017,.083f*gain,102.3f,.23f);
 drum(bar+unit*(pattern%2==0?6:5),.107f*gain,76.1f,-.13f);
 if(pattern%2)drum(bar+7.13*unit,.052f*gain,125.3f,.47f);
}
void breathInto(double at,float duration,float gain){
 for(float side:{-.52f,.52f}){
  gust(ensemble,at-duration,duration+.23f,gain*.46f,side*.5f,side,
       duration,.274f,2790,1.17f,.11f);
  gust(ensemble,at-duration,duration+.34f,gain*.69f,side,side*.68f,
       duration,.36f,408,.86f,.08f);
 }
}
void music(){
 seed=327709;
 // Water against the foot of the icon. Distant players come in under
 // the bronze at 0.28. Warning bell largely alone on the flooded street.
 section(Bow,.38,4.92,43,.026f,.16f,.19f,0,2);
 section(Flute,1.05,2.77,74,.012f,-.34f,.23f,0,1);
 psalter(2.19,74,.044f,.19f,3.8f);
 psalter(3.55,75,.033f,-.43f,2.82f);
 section(Bow,3.62,3.47,50,.018f,-.21f,.21f,0,3);
 breathInto(4.99,1.25f,.025f);
 bass(5.03,4.48,39,.033f);
 section(Horn,5.21,1.53,43,.024f,-.22f,.31f,-2,2);
 section(Chant,6.17,3.12,58,.019f,.19f,.32f,0,3);
 // Her scar. The final pitch is held by one wind player.
 prayer(10.43,4.23f,.069f);
 section(Bow,10.64,4.96,50,.026f,.24f,.19f,0,2);
 section(Flute,13.19,2.68,70,.015f,-.31f,.29f,0,1);
 bass(15.74,2.51,39,.027f);
 bass(18.14,2.07,38,.024f);
 play(Bow,{{15.56,55,1.54f},{17.24,57,.50f},{17.91,58,1.09f},{19.02,57,.92f}},
      .026f,-.15f,.44f,2);
 psalter(16.31,62,.059f,.21f);
 psalter(18.41,58,.041f,-.19f);
 // A slivered, unresolved voicing under the Warden's order.
 voices(20.18,3.71,{50,57},.022f,.21f);
 section(Bow,20.04,4.21,38,.023f,.1f,.27f,0,2);
 section(Flute,22.17,2.13,63,.012f,-.35f,.24f,0,1);
 breathInto(25,1.96f,.022f);

 // 120 bpm. The first pair of measured bars leaves room for the move
 // cursor and one sharp heel before the running figure begins.
 bass(24.93,2.23,31,.038f);
 bass(27,1.81,39,.041f);
 drum(25.02,.119f,57,0,true);
 drum(25.81,.044f,101,.33f);
 drum(26.52,.083f,82,-.33f);
 drum(27,.152f,55,.04f,true);
 drum(27.75,.068f,106,.39f);
 drum(28.21,.097f,81,-.32f);
 drum(28.52,.048f,116,.36f);
 for(int i=0;i<8;i++)
  section(Bow,25+i*.5,.241f,i%2?50:43,.018f+.0026f*i,-.37f,.74f,0,2,true);
 breathInto(29,.72f,.025f);
 call(28.94,1,.053f);
 bass(28.94,2,31,.045f);bass(31,1.88,39,.043f);
 pulse(29,43,46,50,.77f);
 pulse(31,39,43,46,.86f,1);
 // The shield interrupts the answer. A breath before the charged sky.
 section(Horn,32.96,.29,58,.045f,-.18f,.89f,0,2);
 bass(33.54,1.43,36,.035f);
 voices(33.88,1.78,{48,55,63},.021f,.43f);
 play(Bow,{{33.7,62,.57f},{34.38,63,.44f},{34.86,65,.4f},{35.29,66,.68f}},
      .043f,.25f,.77f,3);
 drum(34.13,.098f,83,-.06f);
 drum(34.85,.137f,73,.2f);
 bass(35,1.21,38,.057f);
 breathInto(36.26,.94f,.039f);
 // The arc returns at G minor. Hold the high line through the map.
 voices(36.41,3.71,{43,50,58,67},.031f,.88f);
 bass(36.42,3.18,31,.046f);
 play(Horn,{{36.55,55,1.23f},{37.95,62,1.01f},{39.14,60,.44f},{39.65,58,1.38f}},
      .045f,-.22f,.74f);
 play(Bow,{{37.41,70,.52f},{38.01,74,1.52f},{39.65,70,1.63f}},.032f,.35f,.69f);
 bass(39.6,1.69,39,.043f);
 drum(38,.207f,51,.1f,true);drum(39.56,.117f,76,-.22f);

 // Reedmarket. Three 6/8 bars on paired courses, all wood and fingers.
 int market[]={62,67,70,69,67,62,60,63,67,70,72,67,62,66,69,74,72,69};
 for(int i=0;i<18;i++){
  double at=41.51+i*.25+rnd(-.015f,.015f);
  if(i!=5&&i!=15)psalter(at,market[i],i%3==0?.089f:.054f,(i%2?.28f:-.35f),1.27f);
  if(i%3==0)strike(skins,at,.059f,161+(i%4)*19,-.32f,.155f,false);
 }
 bass(41.55,1.32,43,.024f);bass(43.02,1.27,36,.027f);bass(44.53,1.35,38,.03f);
 section(Flute,42.19,1.11,70,.018f,-.44f,.41f,0,1);
 section(Flute,43.53,1.47,67,.016f,-.44f,.38f,0,1);
 // Plate and oath. The first open major third in the low horns.
 bass(46,1.91,39,.043f);bass(48,1.77,41,.047f);
 play(Horn,{{46.17,51,.83f},{47.09,58,.76f},{48.1,57,1.46f}},.031f,.29f,.51f);
 section(Bow,46.21,1.74,67,.024f,-.31f,.46f);
 pulse(48,41,45,48,.69f,2);
 breathInto(50,1.04f,.035f);

 // Alder Ford: the complete call with choir and the big skin.
 bass(50,2,31,.061f);bass(52,1.96,39,.056f);
 pulse(50,43,46,50,1,1);pulse(52,39,43,46,1.075f,2);
 call(49.96,1,.071f);
 voices(50.13,1.81,{43,50,58},.029f,.76f);
 voices(52.05,1.91,{51,58,67},.031f,.83f);
 bass(54,1.6,38,.055f);
 section(Horn,54,1.42,54,.047f,.25f,.83f,-1,3);
 section(Bow,54,1.33,69,.034f,-.36f,.82f);
 drum(54.05,.207f,57,.12f,true);drum(54.76,.115f,82,-.21f);
 drum(55.06,.08f,115,.32f);drum(55.27,.064f,121,-.16f);
 breathInto(55.76,.84f,.043f);
 voices(55.88,1.11,{43,50,58},.037f,.82f);
 bass(55.86,1.27,31,.058f);
 section(Bow,55.86,1.15,67,.039f,.2f,.81f);

 // The three lanterns slow the procession down to a single stroke.
 prayer(58.01,3.5f,.054f);
 section(Bow,58.06,2.91,50,.024f,-.24f,.32f,0,2);
 section(Chant,59.22,2.34,57,.018f,.26f,.21f,0,3);
 breathInto(61.82,.81f,.024f);
 // 123 frames of The Ferryman's Oath. Separate breaths for the
 // apparition, the oar dipping into the river, and the canopy closing.
 bass(61.83,2.14,36,.056f);
 voices(61.97,1.87,{48,55,60,63,67},.032f,.87f);
 section(Horn,62.12,1.68,55,.048f,-.21f,.74f,-2,3);
 section(Bow,62.34,1.32,72,.032f,.26f,.71f);
 bass(63.96,1.78,39,.06f);
 voices(63.93,1.82,{51,58,63,67,74},.036f,.94f);
 play(Bow,{{64.03,70,.41f},{64.46,72,.4f},{64.88,74,.86f}},.039f,-.29f,.81f,3);
 drum(62.23,.143f,60,-.04f,true);drum(64,.186f,54,.05f,true);
 // Rescue, salt and paper.
 bass(66.17,3.78,43,.025f);
 play(Flute,{{66.36,74,1.13f},{67.57,75,.53f},{68.17,74,.71f},{69.08,70,1.07f}},.021f,.27f,.41f,1);
 psalter(66.89,67,.061f,-.38f);
 psalter(68.78,62,.066f,-.33f);
 section(Bow,70.67,2.88,58,.019f,-.25f,.27f,0,2);
 section(Chant,70.85,3.08,69,.014f,.23f,.17f,0,3);
 section(Bow,73.85,4.15,38,.021f,.03f,.25f,0,2);
 psalter(74.53,62,.041f,.29f,2.9f);
 psalter(76.53,63,.032f,-.2f,2.83f);
 breathInto(78.53,1.25f,.021f);

 // The kiln and sluice. Each player takes one more note in the figure.
 bass(78.5,2.39,31,.046f);bass(81,1.42,46,.041f);
 pulse(78.5,43,46,50,.87f,1);pulse(80.5,46,50,53,.81f,2);
 play(Horn,{{78.52,50,.71f},{79.35,55,.68f},{80.16,57,.57f},{81.29,58,.79f}},
      .043f,-.2f,.68f);
 bass(82.54,1.76,39,.054f);bass(84.51,1.81,38,.067f);
 pulse(82.5,39,43,46,1.02f);pulse(84.5,38,42,45,1.12f,1);
 voices(82.73,1.63,{43,51,58},.026f,.74f);
 voices(84.56,1.58,{45,54,62},.027f,.8f);
 play(Bow,{{82.62,67,.84f},{83.55,69,.75f},{84.51,70,.73f},{85.27,69,.44f},{85.78,66,.4f}},
      .042f,.32f,.76f);
 breathInto(86.51,1.05f,.042f);
 // The Queen stands: divided low brass bending apart under the stone.
 bass(86.51,3.12,31,.069f);
 section(Horn,86.49,2.79,43,.087f,-.12f,1,-2.36f,4);
 section(Horn,86.58,2.91,50,.051f,.36f,.93f,-1.47f,3);
 section(Horn,86.87,2.51,31,.048f,.07f,.97f,-3.3f,2);
 voices(87.16,2.31,{43,50,58,63},.041f,.94f);
 drum(86.51,.231f,55,.05f,true);
 section(Bow,88.36,1.48,74,.046f,.4f,.76f,-1.78f);
 breathInto(89.98,1.53f,.041f);

 // 100 bpm in double time, broken into 1.8 s phrases at the picture cuts.
 // The last leading note has no release until the title.
 int roots[]={43,39,36,38};
 for(int i=0;i<4;i++){
  double t=89.91+i*1.72;
  int key=roots[i];
  bass(t,1.59,key==43?31:key,.066f);
  pulse(t,key,key+(i==1||i==3?4:3),key+7,1.13f+.033f*i,i,.215f);
 }
 play(Horn,{{89.97,50,.41f},{90.44,55,.68f},{91.17,57,.38f},{91.68,58,.78f},
           {92.53,62,.74f},{93.36,60,.39f},{93.78,63,.42f},{94.24,62,.72f},
           {95.03,66,.45f},{95.52,69,.83f}},.076f,-.18f,.89f);
 play(Bow,{{89.98,62,.37f},{90.41,67,.67f},{91.14,69,.43f},{91.62,70,.77f},
           {92.5,74,.72f},{93.33,72,.43f},{93.78,75,.42f},{94.24,74,.64f},
           {95,78,.58f},{95.63,81,.78f}},.039f,.35f,.79f);
 voices(89.99,1.55,{43,50,58,67},.033f,.87f);
 voices(91.63,1.63,{51,58,67,70},.034f,.91f);
 voices(93.39,1.52,{48,55,63,72},.036f,.94f);
 voices(95.07,1.36,{50,57,66,69},.042f,.99f);
 breathInto(96.31,.86f,.04f);
 // A lone player behind the wall, then the end chord resolves the call.
 psalter(97.88,74,.012f,-.32f,2.48f);
 psalter(99.18,70,.012f,.35f,1.71f);
 breathInto(101,.42f,.018f);
 bass(100.99,5.38,31,.068f);
 voices(101.01,4.93,{43,50,55,58,67},.046f,.95f);
 section(Bow,101,4.51,74,.036f,.36f,.85f,0,4);
 section(Bow,101.06,4.49,58,.035f,-.44f,.63f);
 section(Horn,101,3.79,43,.063f,-.19f,.92f,0,3);
 play(Horn,{{101.01,50,.71f},{101.82,55,1.53f},{103.48,57,.53f},{104.08,58,1.69f}},
      .06f,.23f,.73f,3);
 drum(101,.28f,49,0,true);drum(101.04,.179f,77,.23f,true);
 psalter(104.61,74,.082f,-.34f,2.72f);
 psalter(105.4,67,.073f,.31f,2.55f);
}
} // namespace score
