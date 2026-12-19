import {PI,TAU,sin,cos,shift,lerp,mix,add,sub,mul,cross,up,unit,arc,smooth,clamp} from '../shrine/forge.mjs';
import {gilt,foil,paper,pearl,ice,sea} from '../v2/effects-paint.mjs';
import {grain,flake,stroke,windowAt} from './phoenix-fire-brush.mjs';

const deep=[.026,.099,.267],blue=[.051,.361,.771],lagoon=[.047,.592,.737];
const stream={base:deep,wash:ice,fillet:sea};
const foam={base:lagoon,wash:sea,fillet:pearl};
const sunbeam={base:[.613,.286,.041],wash:gilt,fillet:paper};

// Cross sections are ordered across the current. The folded white crest
// rolls forward independently of the dark trough and the two outer lips.
function flood(f,path,breadth,a,phase){
 if(a<.008)return;
 const cols=f.compact?5:8,rows=f.compact?9:16;
 let prev;
 for(let i=0;i<=rows;i++){
  const u=i/rows,o=path(u);
  const forward=unit(sub(path(Math.min(1,u+.043)),path(Math.max(0,u-.043))));
  const right=unit(cross(up,forward));
  const row=[];
  for(let j=0;j<=cols;j++){
   const x=j/cols*2-1,d=Math.abs(x),width=breadth*(.753+.471*u);
   const curl=sin(phase+14*u+4*x)*.088+.091*cos(24*u+phase*2-x*6);
   const surge=u*u*(.624-.871*d*d+.107*sin(19*x+phase));
   const p=add(add(o,mul(right,x*width)),mul(forward,surge));
   const height=.232*(1-x*x)+.31*d**4+.413*u*u+.161*sin(PI*u+.414)+curl;
   const surface=shift(p,0,height);
   const base=add(shift(p,0,-.214-.455*u+.23*curl),mul(forward,.289*u*u));
   const tone=lerp(j%2?blue:lagoon,pearl,clamp(.199+curl*1.63+.377*d*d));
   row.push({surface,base,tone});
   if(i&&j){
    const left=prev[j-1],back=prev[j],side=row[j-1];
    f.ink.facet(left.surface,back.surface,surface,left.tone,back.tone,tone,a);
    f.ink.facet(left.surface,surface,side.surface,left.tone,tone,side.tone,a);
    if(i===rows){
     f.ink.facet(side.surface,surface,base,pearl,ice,deep,.966*a);
     f.ink.facet(side.surface,base,side.base,ice,deep,blue,.937*a);
     f.line(side.surface,surface,.073,pearl,.917*a);
     const lip=q=>add(shift(q,0,.436+.278*curl),mul(forward,.286));
     const edge=q=>add(shift(q,0,.174+curl),mul(forward,.591));
     f.ink.quad(side.surface,surface,lip(surface),lip(side.surface),lagoon,.78*a,a);
     f.ink.quad(lip(side.surface),lip(surface),edge(surface),edge(side.surface),ice,.751*a,.56*a);
     f.line(lip(side.surface),lip(surface),.057,pearl,.714*a);
     f.glow(edge(surface),.392,ice,.431*a);
     if(!f.compact){
      const tip=add(shift(edge(surface),0,.102+.263*grain(j)),mul(forward,.169+.354*grain(j+7)));
      f.line(edge(surface),tip,.018,pearl,.62*a,.843*a);
      f.gleam(tip,.131,pearl,a,.499*j);
     }
    }
   }
   if(i){
    const q=prev[j];
    if(j===0||j===cols){
     f.ink.facet(q.surface,surface,base,ice,lagoon,deep,a);
     f.ink.facet(q.surface,base,q.base,lagoon,deep,blue,a);
    }
    if(j%2||j===0||j===cols)
     f.line(q.surface,surface,j===0||j===cols?.039:.015,pearl,.616*a,.883*a,.556);
   }
  }
  prev=row;
 }
}

function seeds(f,hero,t,a,reduce){
 const p=shift(hero,0,1.352);
 for(let j=-2;j<=2;j++){
  const angle=j*.359;
  const d=.747-.064*Math.abs(j);
  const b=add(p,add(mul(f.x,d*sin(angle)),mul(f.y,d*cos(angle))));
  f.line(p,b,.012,gilt,.86*a);
  for(let i=0;i<3;i++){
   const stalk=lerp(p,b,.389+i*.157);
   const tip=lerp(p,b,.62+i*.17);
   for(const s of [-1,1]){
    const point=add(tip,mul(f.x,s*(.091-.012*i)));
    f.ink.facet(stalk,add(lerp(stalk,point,.461),mul(f.x,.053*s)),point,gilt,foil,paper,a);
    f.line(stalk,point,.012,foil,a,.83*a);
   }
  }
  f.gleam(b,.068,foil,a,.626);
 }
 f.ring(shift(hero,0,.074),.609,.021,ice,.917*a,22);
 f.glow(p,.642,gilt,.461*a,.91);
 if(!reduce)for(let j=0;j<8;j++){
  const u=clamp((t-.476-.084*grain(j))/.465);
  flake(f,arc(hero,j*TAU/8+u*2.187,.539,2.245*u),.092,4.47*u+j,a,foil);
 }
}

export function harbour(f,{root,boats},{b,stage,targets,s},t,reduce){
 const live=reduce?0:1;
 const sail=windowAt(.017,.191,.581,.835,t);
 const gift=windowAt(.367,.581,.797,1,t);
 root.visible=sail>.002;
 root.scale.setScalar(reduce?.91+.05*sail:sail);
 const bows=[];
 for(let i=0;i<2;i++){
  const boat=boats[i],k=i?1:-1;
  const path=u=>{
   const a=.923+u*1.371;
   return shift(stage,k*(.946+1.018*sin(a)),live*(.373*sin(PI*u)-.14+.148*k),live*(1.211*cos(a)-.06*k));
  };
  const v=reduce?.43:smooth(.079,.749,t);
  const p=path(v);
  boat.position.set(...sub(p,stage));
  boat.rotation.set(.08+.084*live*cos(TAU*v),-k*(.246-.733*live*(v-.5)),k*.144*live*sin(PI*v),'YXZ');
  const prow=shift(p,k*1.224,1.016,.38);
  bows.push(shift(p,0,1.047,.081));
  f.glow(prow,.441,ice,.573*sail);
  if(!reduce&&sail>.01){
   const wake=u=>shift(p,k*(1.271-3.574*u),-.222+.227*sin(PI*u*2+v*5),.486*u);
   for(let j=0;j<4;j++){
    const curl=u=>shift(wake(u),0,j*.073-.176+.168*sin(5*u+j+t*8),.206*j);
    stroke(f,curl,j%2?.093:.174,sail*.85,j%2?foam:stream,14);
   }
   for(let j=0;j<(f.compact?6:12);j++){
    const u=grain(j);
    const wave=shift(wake(u),.176*cos(j*5+t*3),.066+.211*sin(9*u+13*t),grain(j+13));
    flake(f,wave,.066+.067*grain(j+1),j+v*2,.931*sail,j%3?pearl:ice,deep);
   }
  }
 }
 if(gift<.005)return;
 for(let i=0;i<targets.length;i++){
  const q=targets[i],p=bows[q[0]>stage[0]?1:0],end=shift(q,0,1.373);
  if(!reduce){
   const v=smooth(.311,.586,t);
   const giftPath=u=>shift(lerp(p,end,u*v),.198*sin(u*v*PI),.742*sin(u*v*PI),.428*sin(u*v*PI));
   stroke(f,giftPath,.094,gift*(1-smooth(.572,.764,t)),sunbeam,14);
   f.gleam(giftPath(1),.253,foil,gift);
  }
  seeds(f,q,t,gift,reduce);
 }
 // The before-state is the only place the extinguished patches remain.
 const wash=windowAt(.425,.609,.672,.902,t);
 for(const id of Object.keys(s.fire??{})){
  const tile=b.point(id);
  if(!tile||wash<.004)continue;
  const p=shift(tile,0,.12);
  f.glow(p,.603,ice,.511*wash,.389);
  if(!reduce){
   f.line(shift(p,-.326,.019,-.289),shift(p,.386,.025,.298),.067,pearl,.193*wash,.63*wash,.791);
  }
 }
}

export function river(f,{root,gates,key},{stage,center,targets,turn},t,reduce){
 const life=windowAt(.006,.172,.596,.814,t),wave=windowAt(.184,.36,.638,.887,t);
 const open=reduce?.918:smooth(.123,.418,t)*(1-smooth(.623,.817,t));
 root.visible=life>.002;
 root.scale.setScalar(reduce?.91+.05*life:life);
 const live=reduce?0:1;
 const forward=[sin(turn),0,cos(turn)],right=[cos(turn),0,-sin(turn)];
 const point=(x,y,z)=>add(shift(stage,0,y),add(mul(forward,z),mul(right,x)));
 key.position.y=2.033+1.371*open;
 key.rotation.z=live*open*TAU*.529;
 for(let i=0;i<2;i++){
  const s=i?1:-1;
  gates[i].position.x=1.514*s;
  gates[i].rotation.y=s*1.531*open;
 }
 f.glow(point(0,2.033+1.371*open,.638),.69,gilt,life*.621);
 for(let j=-3;j<=3;j++){
  const a=PI/2+j*.266,r=2.67+(j%2?.03:.287);
  const p=point(r*cos(a)*root.scale.x,(1.793+r*sin(a))*root.scale.x,.079);
  f.gleam(p,.218,foil,life*(.503+.451*open),a);
 }
 if(wave>.005){
  const source=point(0,.879,.078),end=shift(center,0,.719);
  const head=reduce?1:smooth(.202,.572,t);
  const path=u=>{
   const k=u*head,bend=sin(PI*k);
   const q=lerp(source,end,k);
   return add(shift(q,0,.927*bend),mul(forward,.767*bend));
  };
  if(head>.012)flood(f,path,1.449,wave,t*17.626*live);
  f.glow(point(0,1.301,.561),1.337,ice,.619*wave,1.517);
  if(!reduce){
   const peak=path(1);
   for(let i=0;i<(f.compact?9:17);i++){
    const angle=TAU*grain(i);
    const tip=arc(peak,angle,.721+grain(i+6),.379+grain(i+3)*1.004);
    stroke(f,u=>shift(lerp(peak,tip,u),0,.518*sin(u*PI),0),.059+.066*grain(i),wave,i%3?stream:foam,9);
    f.gleam(tip,.125,pearl,wave*.789,i);
   }
  }
 }
 const crash=windowAt(.478,.603,.689,.984,t);
 if(crash<.007)return;
 for(const p of targets){
  const end=shift(p,0,.813);
  if(!reduce){
   const crest=u=>shift(lerp(shift(center,0,1.246),end,u),0,.837*sin(PI*u),0);
   stroke(f,crest,.236,crash,stream,12);
   for(let i=0;i<5;i++){
    const a=TAU*i/5;
    const foamAt=u=>arc(p,a+1.19*u,.358+.641*u,.153+1.337*sin(PI*.76*u));
    stroke(f,foamAt,.057,crash,foam,8);
   }
  }
  f.ring(shift(p,0,.191),reduce?.597:.356+.657*smooth(.526,.939,t),.04,ice,crash,24);
  f.glow(end,.832,ice,.641*crash,1.386);
  f.gleam(end,.477,paper,crash,.331);
 }
}
