// Reedmarket's bowyer binds amber horn to ash. The same split feather
// marks the bow tips, the quiver mount and both of Ivo's shoulder guards.
import {Forge,shift,lerp,arc,cos,sin,PI,TAU,zero,METAL,LEATHER,ENAMEL,
 HORN,BROCADE,gilt,gold,brass} from '../shrine/forge.mjs';
import {engrave,bezel,direct,sides} from './glassfen/foes-craft.mjs';

const pine='113933',jade='20805a',honey='ed8e22',russet='9b3b1d',hide='693123';
const decorated=new WeakSet();

// Faceted keel with a bright and a shaded vane. The uneven barbs
// remain legible when the camera looks along the axis of the shaft.
function feather(m,P,light,dark,tag){
 const tail=P(0,0),tip=P(0,1),ridge=P(0,.52,1);
 for(const s of sides){
  const edge=[tail,P(s*.93,.27),P(s,.54),P(s*.73,.72),tip];
  for(let i=0;i<4;i++)m.tri(edge[i],edge[i+1],ridge,s>0?light:dark,tag);
  for(const i of [1,2]){
   const stem=P(0,i===1?.27:.45,i===1?.601:.956);
   m.tri(stem,edge[i],lerp(stem,ridge,.243),s>0?gilt:brass,METAL);
  }
 }
}

function bow(m){
 for(const s of sides){
  const end=s===1?[.014,.54,.014]:[-.027,-.53,.014];
  const heel=[-.012,.258*s,.084],elbow=[.015,.362*s,.02],neck=[.022,.438*s,-.053];
  const hook=[end[0],s*.49,-.058];
  // The recurve follows the original wooden limb and stops short of
  // the two string notches. A hooked tip on either side meets the horn.
  for(const d of sides){
   const rail=[heel,[-.002,.316*s,.061],elbow,neck,hook,lerp(hook,end,.89)]
    .map((p,j)=>shift(p,d*[.019,.016,.013,.012,.007,.004][j],0,-.004));
   m.tube(rail,[.005,.007,.008,.006,.005,.002],d===s?gilt:honey,METAL,5);
   const arm=(x,y,z=0)=>shift(lerp(elbow,neck,y),d*(.012+.018*x),s*z*.006,.022*x+.008*z);
   feather(m,arm,d===s?honey:gilt,d===s?russet:brass,d===s?HORN:METAL);
   const P=(x,y,z=0)=>shift(lerp(rail[1],rail[2],y),d*(.009*x+.007*z),s*.004*x,.024*x);
   bezel(m,[P(0,0),P(-.78,.32),P(0,.94),P(.83,.33)],P(.02,.36,1.6),jade,gold);
  }
  const socket=lerp(hook,end,.62);
  m.rod(hook,socket,.0108,.008,honey,HORN,8);
  for(const t of [.11,.74])m.rod(lerp(hook,socket,t),lerp(hook,socket,t+.153),.0115,.0108,gilt,METAL,8,false);
  for(const d of sides){
   const P=(x,y,z=0)=>shift(lerp(heel,elbow,y),d*(.017+.013*x),s*.007*x,-.011-.012*z);
   feather(m,P,gilt,gold,METAL);
  }
 }
}

function casework(m){
 const q=new Forge();
 // Turn a scalloped hide sleeve over the existing wooden arrow case.
 // All parts use the original pack's local frame, including its roll.
 const radius=y=>.063+.033*y;
 const F=(a,y,r=0)=>arc(zero,a,radius(y)+r,y);
 for(let i=0;i<12;i++){
  const a=i*TAU/12,b=a+TAU/12;
  const edge=h=>[F(a,h),F(b,h)];
  for(const [low,high] of [[-.119,.058],[.076,.149]]){
   q.join(edge(low),edge(high),i%2?hide:'80452b',LEATHER,false);
   for(let k=0;k<4;k++){
    const t=low+(high-low)*(k+.17)/4;
    q.rod(F(a-.05,t,.001),F(a+.05,t+.006,.001),.0014,.0014,'c87a43',BROCADE,3,false);
   }
  }
  const mid=(a+b)/2;
  const P=(x,y,z=0)=>F(mid+x*.203,.079+.064*y,.003+.005*z);
  feather(q,P,i%2?gilt:jade,i%2?brass:pine,i%2?METAL:ENAMEL);
 }
 for(const [h,r,colour] of [[-.137,.062,brass],[-.121,.062,gold],[.055,.069,gold],
  [.066,.07,pine],[.076,.069,gilt],[.148,.072,gold],[.158,.072,gilt],[.181,.072,brass],[.191,.074,gilt]]){
  q.lathe(zero,[[h-.004,r-.003],[h,r],[h+.006,r]],colour,colour===pine?ENAMEL:METAL,12,0,0,null,false);
 }
 for(const a of [PI,PI*.5,PI*1.5,0]){
  const P=(x,y,z=0)=>F(a+x*.51,y,.006+.006*z);
  const crest=[P(0,.051),P(.86,.007),P(.81,-.052),P(0,-.109),P(-.81,-.052),P(-.86,.007)];
  bezel(q,crest,P(0,-.021,1.63),pine);
  feather(q,(x,y,z=0)=>P(x*.441,-.076+y*.096,1.68+z),gilt,honey,METAL);
 }
 m.stamp(q,[-.056,.221,-.165],0,1,-.169,.61);
}

function shoulder(m,s){
 // The plates overlap downwards. The inside of the sleeve stays open
 // so the archer can draw across his chest without a rigid collar.
 const F=(a,h,r)=>[s*(.013+r*sin(a)),h-.029*sin(a),(.015+r)*cos(a)];
 for(let i=0;i<7;i++){
  const a=.19+i*(PI-.38)/6;
  const P=(x,y,z=0)=>F(a+x*.245,.026-y*(.09+.013*sin(a)),.035+.058*sin(y*1.61)+.008*z);
  feather(m,P,i%2?gold:jade,i%2?brass:pine,i%2?METAL:ENAMEL);
 }
 const P=(t,z=0)=>F(.09+t*(PI-.18),-.061-.009*sin(t*PI),.091+z);
 m.tube(Array.from({length:15},(_,i)=>P(i/14)),.0045,gilt,METAL,5);
 for(let i=1;i<=7;i++){
  const p=P(i/8,.006);
  m.oval(p,[.005,.006,.005],i===4?honey:gold,i===4?ENAMEL:METAL,5,3,0);
 }
}

export function dressIvo(actor,art){
 if(!actor?.ranger||actor.id!=='archer'||decorated.has(actor))return actor;
 const g=actor.sword.geometry;
 // Keep the straight rest string last and outside the draw range. Motion
 // animates its two replacements independently when the wrist pulls back.
 const limit=g.drawRange.count;
 engrave(actor.sword,bow);
 const count=g.attributes.position.count-30;
 for(const attr of Object.values(g.attributes)){
  const n=attr.itemSize,offset=limit*n,last=count*n;
  const hidden=attr.array.slice(offset,offset+30*n);
  attr.array.copyWithin(offset,offset+30*n);
  attr.array.set(hidden,last);
 }
 g.setDrawRange(0,count);
 engrave(direct(actor.torso),casework);
 for(const {sign,shoulder:joint} of actor.arms)engrave(direct(joint),m=>shoulder(m,sign));
 decorated.add(actor);
 return actor;
}
