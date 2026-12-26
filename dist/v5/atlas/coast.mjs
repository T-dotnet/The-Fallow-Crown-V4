// The lacquer sea behind the landmarks. All positions project to the
// original atlas grid so existing discoveries and travel gestures still fit.
import {Forge,rng,gold,gilt,ivory,brass,PI,TAU,sin,cos,tint,arc,shift,lerp,clamp,zero} from '../../shrine/forge.mjs';
import {skiff} from '../../shrine/atlas.mjs';
import {fir,landmark,schemes} from './landmarks.mjs';

const slope=sin(.67);
export const plan=([u,v])=>[u*16.72-8.36,0,(v*9.41-4.705)/slope];
export const regionOf=coords=>coords.glassfen?'river':coords.scales?'winter':coords.feast?'city':coords.quarry?'ward':'dam';
const stroke=(m,a,b,r,col)=>m.rod(a,b,r,r,col,1,4,false);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const compass=(m,p,w)=>{
 const at=(a,d)=>arc(p,a,d*w);
 for(const r of [.61,.65,.73,.987])m.ring(p,(r-.008)*w,r*w,brass,1,88);
 for(let i=0;i<72;i++){
  const a=i*TAU/72;
  m.tri(at(a-.012,.73),at(a,.73+(i%3?.031:.106)),at(a+.012,.73),i%3?brass:gold);
 }
 for(let i=0;i<16;i++){
  const a=i*PI/8,b=at(a,i%2?.54:i%4?.789:1.177),c=at(a,.256);
  m.tri(at(a-.192,.195),b,c,gilt);m.tri(c,at(a+.192,.195),b,brass);
 }
 m.ring(p,.161*w,.193*w,gold,1,24);
 m.oval(p,[.141*w,.068,.141*w],'9e321a',1,12,5);
};

function shelf(m,r,p,w,h,style,cold){
 const count=20,ratio=r(.5,.89),peak=r(-.32,.38);
 const foot=Array.from({length:count},(_,i)=>{
  const q=arc(p,i*TAU/count,w*r(.78,1.13),-.125);
  q[2]=p[2]+(q[2]-p[2])*ratio;
  return q;
 });
 const b=foot.map(q=>shift(lerp(q,p,r(.055,.19)),0,.153));
 const mid=b.map(q=>shift(lerp(q,p,r(.124,.352)),0,h*r(.124,.361)));
 const top=mid.map(q=>shift(lerp(q,p,r(.38,.57)),peak*w,h*r(.22,.749)));
 m.join(foot,b,i=>i%6===0?brass:style.shade);
 const frill=b.map(q=>shift(lerp(q,p,-.14),0,-.064));
 m.join(frill,frill.map(q=>lerp(q,p,-.065)),i=>i%3===0?brass:'779788');
 m.join(b,mid,i=>tint(style.rock,.636+.246*(i%3)));
 for(let j=0;j<top.length;j++){
  const k=(j+1)%top.length,pillar=[mid[j],mid[k],top[k],top[j]];
  const q=shift(lerp(mid[j],top[k],.62),0,h*.103);
  for(let i=0;i<4;i++)m.tri(pillar[i],pillar[(i+1)%4],q,tint(i===2&&cold?'edf4fa':style.rock,[.66,1.21,1.42,.94][i]));
  if(h>.53)m.tri(shift(top[j],0,.008),lerp(mid[j],top[j],.372),lerp(top[j],top[k],.24),cold?'e5edf5':style.trim);
 }
 const point=shift(p,w*peak,h*1.12,-.09*w);
 m.fan(top,cold?'bfc9d7':style.bank,0,point);
 const forest=h<.64&&w>.4;
 for(let j=0;j<count;j++){
  if(j%2&&h>.87)continue;
  const pos=lerp(mid[j],top[j],r(.18,.75));
  if(forest||j%4===0){
   const c=r.pick([style.tree,style.tree,style.tree,'7e541d','13504b','28614c']);
   fir(m,pos,r(.14,.55)*Math.min(1,w*1.6),c,cold);
  }else if(j%2===0){
   const pos=lerp(b[j],mid[j],.28);
   m.oval(pos,[.113,r(.067,.18),.115],j%6===0?style.tree:style.rock,0,5,3);
  }
 }
}

// A low bridge bends toward the viewer. Under every third flagstone a
// pier meets the water. Incomplete campaigns never draw a road into fog.
function road(m,a,b,passed){
 const span=distance(a,b),n=Math.ceil(span*5);
 const sinA=(b[2]-a[2])/span,cosA=(b[0]-a[0])/span;
 const at=(i,side,y=0)=>{
  const t=i/n,bend=Math.sin(t*PI),d=side+.22*bend;
  return shift(lerp(a,b,t),-sinA*d,-.22+.175*bend+y,cosA*d);
 };
 for(let i=0;i<n;i++){
  m.quad(at(i,-.109),at(i,.109),at(i+1,.109),at(i+1,-.109),i%2?'a26135':'b68147');
  for(const s of [-1,1]){
   const w=s*.111;
   m.quad(at(i,w),at(i+1,w),at(i+1,w,-.092),at(i,w,-.092),'503328');
   stroke(m,at(i,w),at(i+1,w),.017,gilt);
   if(i%3===0)stroke(m,at(i,w,.061),at(i,w,-.352),.027,brass);
  }
  if(passed)stroke(m,at(i,0,.014),at(i+1,0,.014),.018,gilt);
  else if(i%2===0)m.oval(at(i,0,.012),[.035,.024,.035],gold,1,5,3);
 }
}

function border(m,cold){
 for(const side of [-1,1])for(const axis of [0,1]){
  const len=axis?7.12:8.51;
  const at=(t,d,y=-.26)=>axis?[side*(8.489+d),y,t]:[t,y,side*(7.096+d)];
  for(const little of [-.07,.064,.317])stroke(m,at(-len,little),at(len,little),.016,little>0?gold:brass);
  const n=axis?39:47;
  for(let i=0;i<n;i++){
   const j=(i/n-.5)*len*2;
   m.tri(at(j,.101),at(j+.084,.274),at(j+.16,.117),cold?'a6bbde':gold);
   m.tri(at(j+.147,.115),at(j+.251,.27),at(j+.32,.116),brass);
   if(i%2)m.oval(at(j,.08,-.237),[.053,.038,.053],'b82e0e',1,6,3);
  }
 }
}
// Varda has optional side streets. On the other roads an isolated pin from
// a replay or suspended battle should never invent a shortcut through fog.
const branches={witness:'town',dye:'town',courier:'witness',salvage:'town',toll:'glass'};
export function links(coords,visible){
 const known=new Set(visible),order=Object.keys(coords);
 return order.slice(1).map((id,i)=>[branches[id]||order[i],id]).filter(([a,b])=>known.has(a)&&known.has(b));
}
export function reliefData(coords,visible,selected,cleared){
 const region=regionOf(coords),style=schemes[region],r=rng(911+region.charCodeAt(0)),cold=region==='winter'||region==='dam';
 const m=new Forge(),rocks=new Forge(),vessels=[];
 const known=new Set(visible),pins=Object.entries(coords).filter(([id])=>known.has(id));
 const points=pins.map(([id,p])=>{
  const at=plan(p);
  const nearest=Math.min(4,...pins.filter(([other])=>other!==id).map(([,v])=>distance(at,plan(v))));
  const size=clamp(nearest*.367,.638,id==='town'?1.31:1.491);
  const pos=shift(at,0,0,-size*.85-.063);
  return {id,size,pos};
 });
 const byId=new Map(points.map(p=>[p.id,p.pos]));
 const traces=links(coords,visible).map(([a,b])=>{
  const from=byId.get(a),to=byId.get(b);
  road(m,from,to,cleared.includes(b));
  return [from,to];
 });
 for(let i=0;i<points.length;i++){
  const {id,pos,size}=points[i],model=new Forge();
  landmark(model,id,region);
  m.stamp(model,pos,(id==='glassfen'?.135:id==='town'?-.249:.17),size);
  if(id===selected){
   for(const q of [1.19,1.242]){
    const ring=Array.from({length:56},(_,j)=>{
     const a=TAU*j/55;
     return shift(pos,sin(a)*q*size,-.276,cos(a)*q*size*.91);
    });
    m.tube(ring,q>1.2?.007:.014,gilt,1,4);
   }
  }
 }
 const water=[];
 // Low, distant banks and high bare peaks. They carry no information
 // about the hidden locations of later chapters.
 const roses=[[-5.72,-4.61,1.417],[6.174,-5.228,.971],[.86,5.79,.78]];
 for(let i=0;i<117;i++){
  const pos=[r(-7.81,7.81),-.239,r(-6.337,6.472)];
  const w=r(.275,1.331),seed=rng(i*1341+region.charCodeAt(0));
  if(roses.some(([x,z,d])=>distance(pos,[x,0,z])<w+d))continue;
  if(water.some(q=>distance(pos,q.pos)<q.w+w*.73))continue;
  water.push({pos,w});
  if(points.some(q=>distance(pos,q.pos)<w+1.39*q.size)||
     traces.some(([a,b])=>distance(a,pos)+distance(b,pos)<distance(a,b)+.59))continue;
  if(i%6===0){
   vessels.push({pos,yaw:seed(-1.35,1.35),size:seed(.72,1.23)});
   continue;
  }
  const steep=region==='ward'||region==='dam'||region==='winter'||pos[2]<-3.74;
  const h=steep?w*seed(.628,1.766):w*seed(.092,.522);
  shelf(rocks,seed,pos,w,h,style,cold);
 }
 for(const [x,z,w] of roses){
  const pos=[x,-.258,z];
  if(!points.some(q=>distance(q.pos,pos)<w+q.size)&&!traces.some(([a,b])=>distance(a,pos)+distance(b,pos)<distance(a,b)+.75))compass(rocks,pos,w);
 }
 border(rocks,cold);
 const boat=new Forge();skiff(boat,zero,1.07,.476);
 return {m,rocks,boat,vessels,points,region};
}
