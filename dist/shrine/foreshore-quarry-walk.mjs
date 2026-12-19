// The upper trestle is the shortest way to take the wire home. The two
// glass lanes stand on Sela's ice vaults and form a separate approach.
import {PI,TAU,sin,cos,min,max,rng,shift,sub,lerp,tint,brass,gold,gilt,METAL,GLOW,GLAZE,STONE,WOOD,FOAM} from './forge.mjs';
import {local,slab,strut} from './road-craft.mjs';
import {sides,forge,CHALK,FROST} from './foreshore-quarry-craft.mjs';

const rock=['b9b1b1','dfd4cc','c8c0b9','c7beb4','b3acb0','d9d4c9','a7a5a9'];
const cream=['c7b5a2','b8ac9f','b2a399','ad9e8d','c3b4a1','d8c4ac','b3a498'];
const ledge=['d1c2ae','b3a08d','c3b2a0','e1cdb6'];
const planks=['714431','854c2b','935532','794c39','86532b','7e4f37'];
const wood='583829',bark='613723',ivory='ebdec5';
const firn=['2e8ee1','55b0ed','78cff4','4fc1ea','288cd1','69d8fa'];
const waterline='70f5fb';
const edge=[[0,1],[1,0],[0,-1],[-1,0]];
export const deck=id=>['G4','H4','I4','H13','I13','J13','K13','L13','M13','N13'].includes(id);

export function bluff(m,r,p,w,d,h,n=8){
 // Vertical quarry cuts have an old turquoise water mark and torn,
 // overhanging layers. Chip the top lip but leave a horizontal footing.
 const yaw=r(-.264,.264);
 const border=Array.from({length:n},(_,i)=>{
  const a=(i+r(-.163,.169))*TAU/n+yaw;
  const x=sin(a),z=cos(a),q=.491/max(.01,Math.abs(x),Math.abs(z));
  return [x*w*q*r(.911,1.12),z*d*q*r(.909,1.091)];
 });
 const shiftX=r(-.16,.16)*w,shiftZ=r(-.16,.16)*d;
 const ring=(k,f,j,bias)=>border.map(([x,z])=>shift(p,x*k+f*shiftX+r(-j,j),-h*f+r(-bias,bias),z*k+f*shiftZ+r(-j,j)));
 const lip=min(w,d,h)*.081;
 const crown=ring(.895,0,.017,.007);
 const edge=ring(1,lip/h,.036,lip*.381);
 const waist=ring(.99,.48,.083,h*.126);
 const foot=ring(1.038,1,.047,h*.034);
 m.fan(crown,r.pick(rock),CHALK,p);
 m.join(crown,edge,()=>r.pick(ledge),CHALK);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  const c=r.pick(rock);
  for(const [a,b] of [[edge,waist],[waist,foot]]){
   m.tri(a[i],a[j],b[i],c,CHALK);
   m.tri(b[j],b[i],a[j],tint(c,r(.81,1.051)),CHALK);
  }
  if(h>1.3&&i%3===0){
   const f=r(.16,.71),tip=lerp(edge[i],waist[i],f);
   const v=shift(tip,border[i][0]*.131,-.167,border[i][1]*.135);
   m.tri(edge[i],v,waist[i],r.pick(rock),CHALK);
   m.tri(edge[i],v,lerp(waist[i],waist[j],.293),r.pick(rock),CHALK);
  }
 }
}
function pedestal(m,r,p,banks){
 const [x,y,z]=p;
 if(!banks.length){
  m.box([x,y-.353,z],[1.003,.504,1.003],'927859',STONE);return;
 }
 m.box([x,(y-.629)*.5,z],[.995,y+.324,.995],r.pick(rock),CHALK);
 for(const i of banks){
  const q=local(p,PI*.5*i);
  const x1=.506;
  for(let j=0;j<3;j++){
   const h=r(.123,.306);
   const xx=j*.338-.337;
   const a=q(xx,-h,x1);
   const b=q(xx+r(-.057,.069),-y*.596,.694);
   const c=q(xx+r(-.092,.091),-y-.341,.649);
   const w=.207;
   const color=r.pick(rock);
   const prism=(p,w,d)=>{
    const u=local(p,PI*.5*i);
    return [u(-w,0,-.139),u(-.683*w,-.069,d),u(w*.73,0,d*.919),u(w,.031,-.139)];
   };
   const head=prism(a,w,r(.027,.084)),waist=prism(b,w*1.168,r(.029,.151)),foot=prism(c,w*1.253,.16);
   m.fan(head,r.pick(rock),CHALK);
   m.join(head,waist,()=>tint(color,r(.83,1.08)),CHALK);
   m.join(waist,foot,()=>tint(color,r(.749,1.01)),CHALK);
  }
  if(r()<.59){
   const v=q(r(-.38,.38),-y+r(.115,.438),r(.598,.817));
   bluff(m,r,v,.438,.433,.766,5);
  }
 }
}
export function rail(m,r,a,b,h=.324,n=2){
 const c=shift(a,0,h),d=shift(b,0,h);
 for(let i=0;i<=n;i++){
  const p=lerp(a,b,i/n);
  const top=shift(p,0,h+.053);
  strut(m,p,top,.048,wood,WOOD,4);
  m.rod(top,shift(top,0,.041),.045,.027,gold,METAL,5);
 }
 strut(m,c,d,.031,bark,WOOD,4);
 strut(m,shift(c,0,-.151),shift(d,0,-.151),.021,'965b33',WOOD,4);
}
export function lantern(m,p,h=.53){
 const v=local(p);
 m.rod(p,v(0,h),.042,.024,wood,WOOD,5);
 m.lathe(v(0,h),[[0,.079],[.131,.092],[.162,.109]],'ffae25',GLOW,6);
 for(let i=0;i<4;i++){
  const a=i*PI/2;
  strut(m,v(.074*sin(a),h,.074*cos(a)),v(.091*sin(a),h+.145,.091*cos(a)),.009,brass,METAL,4);
 }
 m.lathe(v(0,h),[[.139,.114],[.19,.068],[.243,.016]],gold,METAL,6);
}
export function trestle(m,r,a,b,w=.693,arch=false,entry={}){
 const len=Math.hypot(...sub(a,b));
 const z=(a[2]-b[2])/len,x=(b[0]-a[0])/len;
 const at=(u,h=0,f=0)=>shift(lerp(a,b,u),z*f,h,x*f);
 const n=Math.ceil(len/.216);
 const yaw=Math.atan2(z,x);
 for(let i=0;i<n;i++){
  const p=at((i+.5)/n,-.038);
  m.box(p,[len/n*.963,.071,w*r(.977,1.046)],r.pick(planks),WOOD,yaw);
 }
 const segments=Math.max(1,Math.round(len/1.364));
 for(const side of sides){
  const f=side*w*.427;
  const A=at(0,-.109,f),B=at(1,-.109,f);
  strut(m,A,B,.077,bark,WOOD,4);
  const gap=(entry[side]||0)/len;
  rail(m,r,at(gap,0,f),at(1,0,f),w>.95?.193:.296,Math.ceil(len*(1-gap)/.787));
  for(let i=0;i<=segments;i++){
   const t=i/segments,p=at(t,-.074,f);
   const foot=[p[0],-.264,p[2]];
   strut(m,p,foot,.079,wood,WOOD,4);
   m.box(shift(p,0,-.19),[.145,.093,.149],brass,METAL,yaw);
   const h=shift(p,0,-.598);
   if(i<segments)strut(m,h,at((i+.433)/segments,-.098,f),.047,'80502b',WOOD,4);
   if(i>0)strut(m,h,at((i-.439)/segments,-.098,f),.044,bark,WOOD,4);
   if(arch&&i<segments){
    const q=at((i+1)/segments,-.129,f);
    strut(m,shift(p,0,-1.167),q,.037,bark,WOOD,4);
   }
  }
 }
}

function iceRoad(m,r,cells){
 // Four pointed vaults, with the taller spans under the upper landings.
 // A shared springer at each stair joins the high glass to the low.
 const deck=row=>cells.find(c=>c.id==='J'+row).p[1]-.171;
 const cuts=[-2.476,-.5,1,2.5,4.476];
 const heights=[4,6,8,10].map(deck);
 for(const s of sides){
  const X=1.5+s*.947;
  const point=(y,z,x=0)=>[X+s*x,y,z];
  for(let i=0;i<4;i++){
   const Z=cuts[i],span=cuts[i+1]-Z,top=heights[i];
   for(const a of sides){
    let last;
    for(let k=0;k<=8;k++){
     const v=k/8,t=v*PI*.5;
     const z=Z+span*.5+a*(.5*span-.099)*cos(t);
     const y=.537+(top-.694)*sin(t);
     const row=[point(top,z,-.112),point(top,z),point(y+.139,z),
      point(y+.052,z,.047),point(y,z),point(y,z,-.112)];
     if(last){
      m.join(last,row,j=>j===2?'c1ffff':j===3?'6ee5fc':r.pick(firn),FROST);
      strut(m,shift(last[3],s*.016),shift(row[3],s*.016),.021,gilt,METAL,4);
      if(k>=4){
       const mid=lerp(row[4],last[4],r(.19,.81));
       const tip=shift(mid,-.016*s,-r(.068,.231),r(-.02,.051));
       m.rod(tip,shift(mid,0,.065),.003,r(.033,.081),'9ef1ff',FROST,5);
      }
     }
     last=row;
    }
    const start=Z+(a<0?.207:span-.207),centre=point(top-.224,start,.029);
    // Fitted gilt lozenges at the haunch of every ice arch.
    for(const k of sides){
     const u=shift(centre,0,0,k*.131);
     for(const h of sides)strut(m,u,shift(centre,0,.186*h),.021,gold,METAL,4);
    }
    m.oval(centre,[.061,.132,.068],'bdfcff',FROST,6,4);
   }
   for(let j=0;j<6;j++){
    const z=Z+span*(j+.5)/6,h=top+.027;
    // The trestle and the end landings need an open edge.
    if(z< -1.5||z>3.5)continue;
    const q=point(h,z),p=shift(q,s*r(.014,.093),r(.251,.488),r(-.134,.15));
    const a=shift(q,-.04,0,-.183),b=shift(q,.036,0,.183);
    const c=shift(q,.054*s,.124,-.01);
    m.tri(a,b,p,r.pick(firn),FROST);
    m.tri(a,c,p,'61c3fd',FROST);m.tri(c,b,p,'8fdffe',FROST);
    strut(m,a,p,.012,'bceeff',FROST,4);
    strut(m,p,b,.012,'c7f7ff',FROST,4);
   }
  }
  for(const [i,z] of cuts.entries()){
   const p=point(0,z),top=heights[max(0,i-1)];
   m.lathe(p,[[-.247,.182],[.12,.166],[.183,.092],[.56,.081],[.824,.189],[top,.117]],
    (j,k)=>j===2&&k%2===0?'94f1ff':r.pick(firn),FROST,7);
   m.lathe(shift(p,0,.475),[[0,.113],[.048,.13],[.082,.139]],gilt,METAL,8);
   m.ring(shift(p,0,.047),.122,.278,waterline,FOAM,11);
   m.box(point(top-.039,z,-.46),[.931,.113,.132],r.pick(firn),FROST);
  }
 }
}
function steps(m,r,p,i,h,ice=false){
 const u=local(p,i*PI*.5);
 for(let j=0;j<3;j++){
  const t=h*(j+1)/4,z=.233+.11*j;
  const q=u(0,t*.5,z);
  m.box(q,[.88,.996*t,.121],ice?'42b6dd':r.pick(rock),ice?FROST:CHALK,i*PI*.5);
  strut(m,u(-.441,t,z-.053),u(.441,t,z-.053),.012,ice?'b7ffff':gold,ice?FROST:METAL,4);
 }
}
export function quarryRoads(parent,paint,board){
 const r=rng(113817);
 const lookup=new Map(board.cells.map(c=>[c.p[0]+' '+c.p[2],c]));
 const neighbor=(p,[x,z])=>lookup.get((p[0]+x)+' '+(p[2]+z));
 const wet=id=>board.frost.includes(id);
 const floor=forge(parent,paint,'The masons’ walk',m=>{
  for(const {id,p} of board.cells){
   if(deck(id)||wet(id))continue;
   const banks=[];
   for(const [i,d] of edge.entries()){
    const b=neighbor(p,d);
    if(!b||wet(b.id)||deck(b.id))banks.push(i);
   }
   pedestal(m,r,p,banks);
   slab(m,r,p,.986,.984,.183,r.pick(cream),0,.05);
   const [x,y,z]=p;
   if(board.controls.includes(id)){
    m.ring(shift(p,0,.007),.363,.428,'224557',GLAZE,24);
    for(const a of [.338,.426])m.ring(shift(p,0,.012),a,a+.018,gold,METAL,24);
    for(let j=0;j<8;j++){
     const a=TAU*j/8,q=shift(p,.393*sin(a),.018,.393*cos(a));
     m.box(q,[.054,.01,.054],gilt,METAL,PI*.25);
    }
   }
   for(const i of banks)if(!neighbor(p,edge[i])){
    const yaw=i*PI*.5,q=local(p,yaw);
    for(const s of sides)m.box(q(s*.351,.006,.435),[.201,.012,.027],brass,METAL,yaw);
    m.box(q(0,-.096,.494),[.985,.044,.031],r.pick(ledge),CHALK,yaw);
    if(id==='P6')lantern(m,q(.289,0,.529),.348);
    else if(id==='G12'||id==='D7'||id==='N1'||id==='B9')lantern(m,q(.401,0,.541),.421);
   }
   for(let j=0;j<4;j++){
    const a=shift(p,r(-.383,.387),.004,r(-.381,.364));
    m.tri(a,shift(a,.041,0,-.017),shift(a,r(.043,.085),0,.033),j?'a38669':ivory,STONE);
   }
  }
  for(const {p,id} of board.cells)for(const [i,d] of edge.entries()){
   const q=neighbor(p,d);if(!q)continue;
   const delta=q.p[1]-p[1];
   if(delta>.242)steps(m,r,p,i,delta,wet(id)||wet(q.id));
  }
  trestle(m,r,[-2.5,2.492,-2],[.5,2.492,-2],.994,true,{1:2});
  trestle(m,r,[-1.5,1.388,7],[5.5,1.388,7],.974,true,{"-1":1});
 });
 const vaults=forge(parent,paint,'Sela · the frozen race',m=>{
  for(const {id,p} of board.cells)if(wet(id)){
   slab(m,r,p,.992,.991,.216,r.pick(firn),0,.048,FROST);
   const q=local(p);
   if(id==='J5'||id==='K5'||id==='J8'||id==='K8'){
    m.box(q(0,-.331,.448),[.943,.338,.101],'2196dc',FROST);
   }
   for(const s of sides){
    const a=q(-.452,.012,s*.443),b=q(.441,.012,s*.443);
    strut(m,a,b,.012,'93eaff',FROST,4);
    const marks=[q(-.443,.016,s*.24),q(-.206,.017,s*.148),q(-.12,.015,s*.21),q(.201,.013,-s*.098),q(.394,.016,-s*.073)];
    m.tube(marks,[.004,.012,.014,.009,.006],'c3fbff',FROST,4);
   }
  }
  iceRoad(m,r,board.cells);
 });
 return {floor,vaults};
}
