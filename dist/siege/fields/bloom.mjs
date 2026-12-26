// Four stairways descend to the lily in the middle of the orchard.
import {TAU,PI,sin,cos,zero,arc,shift,smooth,METAL,GLOW,LEAF,WOOD,GLAZE,gold,gilt} from '../../shrine/forge.mjs';
import {leaf} from '../../shrine/garden.mjs';
import {look as woodland} from './forest.mjs';
import {column} from './works.mjs';
import {briar} from './lily.mjs';

export const look={
 name:'The Gullet Lily',crest:[[-4.5,4.3,-4.2],[.5,5.7,-.2],[5.5,4.3,-4.2]],
 light:{...woodland.light,act:'The Sunken Orchard',dusk:.1,deep:'0c3140',shoal:'227d76',horizon:'8b9d69',flame:[.5,3,-.2]},
 ground:{...woodland.ground,flag:['938778','aca18b','a09283','9a9587'],wear:['f08746','efb64d','e4b373']}
};

function lamp(m,r,p,h){
 column(m,r,p,h,.19,['897a6a','ab9a83','e6c78f']);
 const q=shift(p,0,h+.53);
 for(let i=0;i<8;i++)leaf(m,q,arc(q,TAU*i/8,.24,.17),.087,0,i%2?gold:gilt,METAL);
 m.oval(shift(q,0,.17),[.13,.14,.13],'ffae25',GLOW,9,6);
 m.rod(shift(q,0,.17),shift(q,.048,.45),.109,0,'ffec8b',GLOW,8);
}

function orchard(m,r){
 for(const side of [-1,1]){
  const foot=[.5+side*2.56,.06,-5.67];
  m.tube([foot,shift(foot,side*.26,1.5),shift(foot,side*.03,2.75),shift(foot,-side*.16,3.5)],[.48,.29,.22,.1],'462b26',WOOD,9);
  for(let i=0;i<11;i++){
   const a=TAU*i/11,start=shift(foot,side*.08,2.45+.08*i);
   const end=arc(start,a,r(.88,1.6),r(.56,1.17));
   m.tube([start,shift(start,.55*sin(a),.63,.45*cos(a)),shift(end,0,-.3),end],[.132,.094,.046,.009],'6a4029',WOOD);
   for(let j=0;j<9;j++){
    const q=arc(end,j*2.4,r(.12,.66),r(-.33,.22)),l=r(.48,1.86);
    m.rod(end,q,.036,.011,'623e28',WOOD,4);
    for(let k=0;k<6;k++){
     const t=k*TAU/6;
     leaf(m,q,arc(q,t,.33,.08),.104,.2,r.pick(['6c9d39','3f792c','8ca83e']));
     if(j%3===0)m.oval(arc(q,t,.073,.051),[.074,.049,.072],k%2?'ffd6bd':'fff2da',LEAF,5,3);
    }
    m.rod(q,shift(q,.16,-l,.03),.012,.003,'b08e36',LEAF,4);
    for(let k=0;k<9;k++){
     const p=shift(q,.16*k/9,-l*k/9,.03*k/9);
     leaf(m,p,arc(p,2.44*k,.14,-.32),.053,.23,r.pick(['769032','a0ba38','4e802e']));
    }
   }
  }
 }
}

export function scenery({board,make,landmark,updates,r}){
 const seat=board.point(board.goal);
 landmark('Orchard arch',zero,m=>orchard(m,r));
 make('Orchard lamps',zero,m=>{
  for(const t of board.solids)lamp(m,r,[t.x,t.y,t.z],.78);
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const p=shift(seat,0,.16,-.11*j);
    m.tube([p,shift(p,side*.94,.31),shift(p,side*1.8,-.04),shift(p,side*2.69,.2),shift(p,side*3,.11,.23)],
     [.18,.13,.14,.094,.036],j%2?'52632a':'68522a',WOOD,8);
   }
   for(const z of [-1.9,1.52])lamp(m,r,[.5+5.93*side,.07,z],.78);
  }
  for(let i=0;i<17;i++){
   const a=TAU*i/17;
   leaf(m,seat,arc(seat,a,r(.76,1.62),r(.34,.69)),.32,.22,i%2?'447523':'7e973c');
  }
 });
 const roots=Array.from({length:3},(_,i)=>make('Thorn cluster '+i,zero,m=>briar(m,r)));
 const clouds=Array.from({length:10},(_,i)=>make('Toxic pollen '+i,zero,m=>{
  for(let j=0;j<41;j++){
   const p=arc(zero,j*2.4,r(.06,.49),r(.11,.65)),w=r(.009,.033);
   m.oval(p,[w,w,w],j%3?'ffdc16':'cbef2b',GLOW,5,3);
  }
  m.ring([0,.05,0],.33,.357,'e1bc1b',GLAZE,24);
 }));
 updates.push((t,s,v,still,clip)=>{
  const e=clip?.event,k=clip?.progress??1;
  const marks=name=>(e?.name===name?e:s.intents?.find(x=>x.name===name))?.tiles||[];
  const cracks=marks('Spiked roots'),dust=marks('Toxic pollen');
  const up=e?.name==='Spiked roots'?(still?1:smooth(.13,.44,k)*(1-smooth(.57,.93,k))):0;
  roots.forEach((o,i)=>{
   o.visible=!!cracks[i]&&!s.result;
   if(!o.visible)return;
   o.position.set(...board.point(cracks[i]));
   o.rotation.y=i*2.38+.25*up;
   o.scale.set(1,.52+.96*up+(still?0:.035*sin(t*2+i)),1);
  });
  clouds.forEach((o,i)=>{
   o.visible=!!dust[i]&&!s.result;
   if(!o.visible)return;
   o.position.set(...shift(board.point(dust[i]),0,.034+(still?0:.04*sin(t*2.2+i))));
   o.rotation.y=(still?0:t*.55)+i;
   o.scale.y=e?.name==='Toxic pollen'&&!still?1+sin(PI*k):.84;
  });
 });
}
