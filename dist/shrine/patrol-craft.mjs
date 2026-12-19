// Parts shared by river and winter patrols. All additions use the pose
// of their parent joint, including the inspection and fall animations.
import {Forge,TAU,sin,cos,abs,lerp,add,mul,sub,unit,cross,up,front,tint,blend,rgb,WOOD,METAL,GLOW,GLAZE,CLOTH,gold,gilt} from './forge.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL,FUR,HORN,SCALE} from './materials.mjs';

const both=[-1,1];
const direct=part=>part.children.find(o=>o.isMesh);
const wire=(m,path,r=.003,c=gold,n=5)=>m.tube(path,r,c,METAL,n);
const bead=(m,p,r,c=gold,mat=METAL)=>m.oval(p,[r,r,r],c,mat,6,3,.18);
const point=(m,a,b,r,c,mat=METAL)=>m.rod(a,b,r,0,c,mat,6,false);
const hoop=(m,p,r,w,c=gold,n=24)=>m.ring(p,r-w,r,c,METAL,n,'xy');
const facet=(m,points,peak,c,trim=gilt)=>{
 const inner=points.map(v=>lerp(v,peak,.117));
 m.join(points,inner,trim,METAL);
 m.fan(inner,c,ENAMEL,peak);
};
const attach=(art,parent,name,fn)=>{
 const m=new Forge();fn(m);
 if(!m.pos.length)return;
 const obj=m.bake(parent,art.paint);
 obj.name=name;
 return obj;
};

// Dye only the original cloth, leather, enamel and iron. Painted faces, gold
// leaf and the icon carried on the shield retain their own materials.
const dyable=new Set([CLOTH,METAL,GLAZE,GLOW,WOOD,LEATHER,ENAMEL,BROCADE,STEEL,FUR,HORN,SCALE]);
function livery(actor,p){
 const dyes=new Map();
 function mix(c,swatches){
  for(const s of swatches.split(' '))dyes.set(parseInt(s,16),rgb(c));
 }
 mix(p.dark,'11151e 0e1e21 132826 15372f 111727 24191b');
 mix(p.armor,'242732 32323a 393035 255248 24493f 243e37 1a354c 3b3234 403238 34594d 204138 1b3c39 343138 302e35 303039 363036');
 mix(tint(p.armor,.716),'1b3531 173732 355849');
 mix(p.mail,'47332b 295365 346559 436851 4b705d 345947 44352a 43352c 5b4431 4f3027 4b3531');
 mix(tint(p.mail,1.27),'719383 477a68 608977');
 mix(blend(p.glint,p.mail,.39),'a1b99a');
 mix(p.cloth,'801822 831817 a72310 9f1213 98101a 971619 751812 582921');
 mix(tint(p.cloth,.64),'561620 391c21 58161e');
 mix(p.edge,'ae2017 e43c16 e13017 b71f1e c6291f cd2e14 ff5722');
 mix(p.fur,'453539 452622');mix(tint(p.fur,.65),'2e2530');
 actor.root.traverse(o=>{
  if(!o.geometry?.attributes.pigment)return;
  const {pigment,surface}=o.geometry.attributes,c=pigment.array;
  for(let i=0;i<surface.count;i++){
   const j=i*3,tag=surface.array[i];
   if(!dyable.has(tag))continue;
   const textile=tag===CLOTH||tag===BROCADE||tag===FUR;
   const r=c[j],g=c[j+1],b=c[j+2];
   const hex=(Math.round(255*r)<<16)|(Math.round(255*g)<<8)|Math.round(255*b);
   let dye=dyes.get(hex);
   if(tag===GLOW&&b<.48&&r>.68)dye=rgb(p.lamp);
   else if(!dye&&textile&&r>g*2.35&&r>b*1.7)dye=tint(p.cloth,.57+r*.91);
   else if(!dye&&textile&&g>r*1.41&&g>b)dye=tint(p.armor,.59+g*1.16);
   if(dye){c[j]=dye[0];c[j+1]=dye[1];c[j+2]=dye[2]}
  }
  pigment.needsUpdate=true;
 });
}

// The captain's comb ends in a strip of cut horsehair. Leave the bronze
// socket in place for the company crest. The sentry plumes are tied to the
// pin above her right ear; keep the braided quills in the alder company.
function changeCrest(a,id){
 const g=direct(a.neck).geometry,{position:v,surface:s}=g.attributes;
 if(!a.ranger){
  let count=s.count;
  while(count&&(s.array[count-1]===CLOTH||s.array[count-1]===FUR))count--;
  if(count>0)g.setDrawRange(0,count);
 }else if(id!=='ford'){
  for(let i=0;i<v.count;i+=3)if(abs(v.getX(i)-.104)<.00001&&abs(v.getY(i)-.185)<.00001&&abs(v.getZ(i)-.068)<.00001){
   g.setDrawRange(0,i);break;
  }
 }
}

// Fold a leaf along its raised centre vein. Each blade has jagged sides and
// an individual inclination, so a crown catches the light as the wearer turns.
function leaf(m,a,b,w,c,twist=0){
 const d=unit(sub(b,a)),u=unit(cross(d,front)),n=unit(cross(u,d));
 const side=add(mul(u,cos(twist)),mul(n,sin(twist)));
 const at=(t,f=0,h=0)=>add(lerp(a,b,t),add(mul(side,w*f),mul(n,w*h)));
 const peak=at(.488,0,.394);
 for(const s of both){
  const path=[a,at(.244,.78*s),at(.41,.669*s),at(.539,s),at(.636,.493*s),at(.781,.543*s),b];
  for(let i=1;i<path.length;i++)m.tri(path[i-1],path[i],peak,tint(c,s>0?.831:1.04),CLOTH);
 }
 wire(m,[a,peak,b],[.003,.002,.0004],gilt,3);
}

// Salt crystal grows on a hexagonal habit. The long ridge alternates
// pale reflective facets and fine veins of captive blue light.
function crystal(m,a,b,w,p){
 const d=unit(sub(b,a)),u=unit(cross(d,abs(d[2])>.94?up:front)),v=cross(d,u);
 const row=(t,k)=>Array.from({length:6},(_,i)=>{
  const angle=i*TAU/6;
  return add(lerp(a,b,t),add(mul(u,w*k*sin(angle)),mul(v,w*k*cos(angle))));
 });
 const foot=row(0,.691),girdle=row(.187,1),crown=row(.714,.754);
 m.join(foot,girdle,i=>i%2?p.armor:p.mail,ENAMEL);
 m.join(girdle,crown,i=>[p.mail,p.glint,p.armor,p.edge,p.mail,p.glint][i],ENAMEL);
 for(let i=0;i<6;i++)m.tri(crown[i],crown[(i+1)%6],b,i%2?p.glint:p.mail,METAL);
 m.tri(girdle[2],lerp(girdle[2],girdle[1],.213),crown[2],p.lamp,GLOW);
}

export {direct,wire,bead,point,hoop,facet,attach,livery,changeCrest,leaf,crystal};
