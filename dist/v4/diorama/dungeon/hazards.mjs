// Field attacks use the existing depth-tested effect streams. Each stroke
// follows an actual damage square, including misses, and can be replayed.
import {PI,TAU,arc,shift,sin,cos,smooth,clamp} from '../../../shrine/forge.mjs';
import {flame,gilt,foil,jade,stone} from '../../../v2/effects-paint.mjs';
import {pulse,grain,lift,sparks,impact} from '../../../v2/effects-strokes.mjs';

export const hazards={swamp:{colour:flame,paint:gas},forest:{colour:gilt,paint:boughs},desert:{colour:foil,paint:squall}};

// Green bubbles break at the surface before the gas catches fire.
function gas({f,t,tiles,goal,burst}){
 for(const [i,p] of tiles.entries()){
  const a=pulse(t,.06,.24,.35,.5),b=pulse(t,.32,impact,.534,.813);
  const rise=smooth(.276,.683,t);
  f.ring(p,.146+.291*rise,.016,jade,.739*a,13);
  for(let j=0;j<(f.compact?3:6);j++){
   const k=i*7+j,phase=grain(k),ang=k*2.39;
   const q=arc(p,ang,.077+.253*phase);
   const bubble=lift(q,.063+.26*smooth(.104+.091*phase,.414,t));
   f.glow(bubble,.132,jade,.63*a);
   f.ring(bubble,.032+.048*phase,.009,foil,.78*a,8,f.x,f.y);
   const top=arc(q,ang+3.1*t,.219*rise,(.41+.84*phase)*b+.09);
   const tip=shift(top,.152*sin(ang+t*21),.132);
   f.gem(q,top,.146*b,[.79,.084,.013],gilt,.88*b,phase+rise);
   f.line(lift(q,.092),tip,.052,foil,.87*b,0,.81);
  }
  f.glow(lift(p,.286),.712,flame,.558*b,.71);
  f.ring(p,.184+.279*rise,.021,foil,burst,16);
  sparks(f,p,t-.416,gilt,f.compact?4:9,.684,.398);
 }
 return goal;
}

// Break the fork on contact and scatter leaves away from the split.
function boughs({f,t,tiles,goal,burst}){
 const brown=[.36,.129,.054],leaf=[.69,.314,.033];
 for(const [i,p] of tiles.entries()){
  const seed=grain(i),v=clamp((t-.074-seed*.104)/(impact-.074-seed*.104));
  const drop=(1-v*v)*(2.177+seed),u=clamp((t-impact)/.37);
  const alpha=pulse(t,.058,.214,.579,.831);
  const knot=shift(p,(seed-.48)*.661*(1-v),.117+drop+.68*u*(1-u));
  const angle=i*2.413+1.671*v;
  for(const s of [-1,1]){
   const root=arc(knot,angle,s*.097*u);
   const end=arc(root,angle,s*.37,.08+.51*(1-v));
   const branch=arc(root,angle+s*.845,s*.26,.147+.091*v);
   for(const tip of [end,branch]){
    f.line(root,tip,.06,brown,alpha,alpha,0,f.ink);
    f.line(lift(root,.035),lift(tip,.031),.014,gilt,.68*alpha,.36*alpha);
    f.gem(tip,lift(tip,.136),.062,leaf,gilt,alpha,i);
   }
  }
  const scatter=smooth(.388,.891,t);
  for(let j=0;j<(f.compact?3:6);j++){
   const k=i*6+j,h=grain(k);
   const q=arc(knot,k*2.399,.13+scatter*.346,.077+(.366+.393*h)*sin(PI*scatter));
   f.gem(q,arc(q,8*t+k,.136,.07*cos(k+t*19)),.066,leaf,j%2?foil:gilt,alpha,k+t*11);
  }
  f.ring(p,.269+.185*scatter,.023,gilt,.82*burst,12);
 }
 return goal;
}

// A narrow moving veil of ochre dust, broken by tumbling chips of stone.
function squall({f,t,tiles,goal,burst}){
 const dust=[.92,.427,.117];
 for(const [i,p] of tiles.entries()){
  const a=pulse(t,.094,.343,.584,.849);
  for(let j=0;j<(f.compact?3:6);j++){
   const k=i*7+j,phase=grain(k),theta=TAU*(phase+1.371*t);
   const v=smooth(.133+.058*phase,.764+.056*phase,t);
   const q=shift(p,(v-.5)*.732+.152*sin(theta),.097+.728*phase*sin(PI*v),.318*cos(theta));
   const tail=shift(q,-.403,.094*sin(theta),.118*cos(theta));
   f.line(tail,q,.101,dust,0,.461*a,.93);
   f.line(tail,q,.014,foil,0,.823*a);
   f.gem(q,arc(q,theta,.116,.066),.042,stone,j%2?dust:foil,.87*a,theta);
   f.glow(q,.316,dust,.261*a,.206);
  }
  f.glow(lift(p,.178),.521,gilt,.49*burst,.242);
 }
 return goal;
}
