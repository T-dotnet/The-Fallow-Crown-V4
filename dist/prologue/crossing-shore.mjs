import {Forge,PI,TAU,sin,cos,rng,lerp,shift,arc,spin,tint,WOOD,METAL,STONE,LEAF,ivory,gold,brass} from '../shrine/forge.mjs';
import {fittingRoom} from '../shrine/island.mjs';
import {tileRoof,bronzeBell} from '../shrine/belfry.mjs';
import {build,hearth,seal} from '../v2/glassfen/beacon.mjs';

const rock=['505769','786b64','777173','645e62','625f69','967e6a'];
const iron='292733',jade='225d68',hemp='aa8058';
const sides=[-1,1];
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));

// The actual tesserae, crown and pierced cup from Glassfen, isolated
// from the playable island. Neither the F3 water rose nor the flame is lit.
export function relics(scene,paint){
 const art={solids:scene,paint};
 const apse=fittingRoom(art);
 apse.name='Vesna · Our Lady of the flooded road';
 apse.scale.setScalar(1.57);
 apse.rotation.y=.79;
 const [x,y,z]=spin([2.6,2.23,-3.95],apse.rotation.y);
 apse.position.set(-3.91-1.57*x,2.64-1.57*y,-2.32-1.57*z);

 const {lamp,water,flame}=build(art);
 water.geometry.dispose();flame.geometry.dispose();
 // The two installations share a draw. Keep only the contiguous lamp
 // batch, identified by distance from the two sockets in board space.
 const a=lamp.geometry.attributes.position;
 let n=0;
 while(n<a.count&&Math.abs(a.getX(n)-hearth[0])<Math.abs(a.getX(n)-seal[0]))n++;
 lamp.geometry.setDrawRange(0,n);
 lamp.name='The east light · Cold charcoal';
 const k=2.54;
 lamp.scale.setScalar(k);
 lamp.position.set(2.79-k*hearth[0],1.135-k*(hearth[1]-1.188),4.4-k*hearth[2]);
}

function belfry(m){
 const tower=new Forge();
 tower.box([0,.32,0],[1.101,1.445,1.101],'746663');
 for(const s of sides)for(const t of sides){
  const p=[s*.447,0,t*.447];
  tower.lathe(p,[[.92,.119],[1.21,.114],[1.24,.081],[1.806,.073],[1.848,.101],[1.982,.119]],
   i=>[ivory,gold,'b59779',gold,ivory][i],STONE,8);
 }
 for(let j=0;j<4;j++){
  const F=(a,r)=>spin([r*cos(a),1.574+r*sin(a),.513],j*PI*.5);
  for(let i=0;i<13;i++){
   const a=i*PI/13,b=(i+.983)*PI/13;
   for(const [l,h,c] of [[.301,.343,gold],[.343,.451,i%2?ivory:'b39a77']])
    tower.quad(F(a,l),F(b,l),F(b,h),F(a,h),c,l<.31?METAL:STONE);
  }
 }
 for(const h of [.936,1.083,1.974,2.058])tower.box([0,h,0],[1.198,.084,1.198],h<1||h>2?brass:ivory);
 bronzeBell(tower,[0,0,0]);tileRoof(tower,[0,0,0]);
 m.stamp(tower,[-11.08,1.57,-3.52],.36,2.91);
}

function marker(m,p,h,r,rand){
 const top=shift(p,rand(-.07,.07),h,.041),F=t=>lerp(p,top,t);
 m.rod(shift(p,0,-.61),top,r,r*.847,rand.pick(['5e4035','352836','784a31']),WOOD,7);
 m.rod(F(.87),F(.934),r*.937,r*.958,brass,METAL,7);
 m.rod(F(.931),F(.947),r*.966,r*.966,gold,METAL,7);
 for(let i=0;i<3;i++){
  const h=.7+i*.043;
  m.rod(F(h),F(h+.04),r*1.11,r*1.09,hemp,WOOD,8,false);
 }
 return F(.761);
}

function willow(m,p,size,rand){
 const at=(x,y,z)=>shift(p,x*size,y*size,z*size);
 const neck=at(-.59,2.19,.11);
 const trunk='2e2431';
 m.tube([p,at(.074,.5,-.03),at(-.5,1.28,.2),neck,at(-.47,2.74,.035)],
  [.47,.309,.238,.161,.061].map(n=>n*size),trunk,WOOD,7);
 for(let j=0;j<11;j++){
  const a=j*2.4,r=rand(1.18,2.74);
  const q=arc(neck,a,r*size,rand(-.26,1.16)*size);
  const elbow=shift(lerp(neck,q,.53),0,.59*size);
  m.tube([neck,elbow,q],[.146*size,.071*size,.023*size],trunk,WOOD,5);
  // Fine individual switches overlap like the strokes of a fan brush.
  // Three levels of hanging branches let the curved trunk show through.
  for(let i=0;i<12;i++){
   const b=i*2.4,root=lerp(elbow,q,rand(.23,1)),w=rand(.193,.496)*size;
   const c=rand.pick(['6b4320','a24620','73611f','bd4b1d','944221','94712c']);
   const tip=arc(root,b,rand(.58,1.39)*size,rand(-.12,.45)*size);
   const h=rand(.89,2.28)*size;
   const lean=sin(3.671*i+.938*j)*size;
   const tilt=.22*cos(i*3.12+j*1.23);
   const line=(u,d)=>{
    const t=Math.min(1,u*4);
    const reach=lerp(root,tip,sin(t*PI*.5));
    return shift(reach,d*w*(.3+.7*sin(u*PI)),size*.163*sin(t*PI)-h*u**1.6,.116*size*sin(u*PI));
   };
   for(let k=0;k<6;k++){
    const s=k/6,t=(k+1)/6;
    const tex=[[0,s],[1,s],[1,t],[0,t]];
    m.quad(line(s,-1),line(s,1),line(t,1),line(t,-1),tint(c,.69+.126*k),25,null,tex);
   }
  }
 }
}
function reeds(m,p,size,rand){
 for(let i=0;i<32;i++){
  const a=i*2.399,d=rand(.1,.7)*size,b=arc(p,a,d,-.17);
  const w=rand(.016,.045)*size,top=arc(b,a,d*.6,rand(.64,1.34)*size+.1);
  const mid=shift(lerp(b,top,.54),0,.12*size),tone=rand.pick(['a98d34','896738','687346','65633b','44473c']);
  m.quad(shift(b,-w),shift(b,w),shift(mid,w*.68),shift(mid,-w*.68),tone,LEAF);
  m.tri(shift(mid,-w*.68),shift(mid,w*.68),top,tint(tone,1.39),LEAF);
  if(!(i%6))m.rod(lerp(mid,top,.53),top,.033*size,.019*size,'a95626',LEAF,4,false);
 }
}

function quay(m,rand){
 // Broken courses of slate descend through the waterline. Behind them
 // is the steep path to the queen, left empty for the storm to come.
 for(let j=0;j<4;j++)for(let i=0;i<16;i++){
  const x=-13.58+i*1.018+j*.31;
  if(x>-.88&&j>1)continue;
  const z=.46-.401*j-.018*x*x;
  m.box([x,j*.481+.08,z],[1.012,.506,2.114],rand.pick(rock),STONE,rand(-.044,.044));
  if(!j||i%4===0)m.oval([x,.154,z+1.13],[.643,rand(.31,.64),.62],rand.pick(rock),STONE,6,3,.08);
 }
 for(let i=0;i<10;i++){
  const h=1.88-.21*i,z=.093+i*.417;
  m.box([-3.81,h-.293,z],[3.63,.586,.481],rand.pick(rock));
  m.box([-3.81,h,z+.216],[3.68,.058,.134],i%3===0?'b49562':'a89a81');
  for(const s of sides)m.box([-3.81+s*1.887,h-.052,z],[.384,.487,.428],'8c8176');
 }
 // A separate octagonal landing and a short wooden walkway for the cup.
 const base=[2.79,0,4.4];
 m.lathe(base,[[-.72,1.79],[.317,1.73],[.449,1.582],[.536,1.79],[.682,1.79],[.72,1.591]],
  (i,j)=>i===2?iron:tint(rock[(i+j)%rock.length],i===4?1.32:.97),STONE,8,PI/8);
 for(let i=0;i<8;i++){
  const a=i*PI/4,p=arc(base,a,1.558,.144);
  m.box(p,[.14,.603,.102],'9a8767',STONE,a);
  const F=(x,y)=>shift(p,x*cos(a)+.07*sin(a),y,-x*sin(a)+.07*cos(a));
  for(const s of sides)m.tri(F(s*.194,.21),F(s*.471,.214),F(s*.331,-.14),gold,METAL);
 }
 m.lathe(base,[[.71,.99],[.851,.963],[.861,.831],[.946,.76],[1.013,.797],[1.117,.842],[1.14,.753]],
  i=>['ae976d',brass,jade,brass,'d1b677',gold][i],STONE,12);
 for(let i=0;i<14;i++){
  m.box([2.01,.703,.149+i*.21],[2.03,.16,.202],rand.pick(['7f5437','755240','966343']),WOOD,rand(-.014,.014));
 }
 for(const x of [1.16,2.89])for(const z of [.429,2.271])marker(m,[x,0,z],1.24,.098,rand);
}

function chain(m,posts){
 for(let i=1;i<posts.length;i++){
  const a=posts[i-1],b=posts[i];
  m.tube(path(9,t=>shift(lerp(a,b,t),0,-sin(t*PI)*.49)),.023,hemp,WOOD,4);
 }
}

export function shore(m){
 const rand=rng(8365);
 belfry(m);quay(m,rand);
 willow(m,[-17.34,.81,.71],2.11,rand);
 willow(m,[14.96,.44,-2.61],1.48,rand);
 for(const s of sides)for(let i=0;i<28;i++){
  const x=s*(8.8+i*.58),z=rand(-1,2)-(i*.083);
  m.oval([x,.012,z],[rand(.92,2.18),rand(.72,1.58),1.29],rand.pick(rock),STONE,6,3,.1);
 }
 // Marks leaning either side of the channel pass at different speeds.
 for(const row of [
  [[-5.87,5.02,1.93],[-5.28,9.48,1.47],[-5.04,13.51,1.43],[-5.96,17.04,1.96]],
  [[4.56,5.74,1.82],[5.83,9.71,1.36],[6.73,14.2,1.68]],
  [[-6.95,24.1,1.61],[-7.25,28.53,2.18],[-7.73,33.4,1.39]],
  [[3.69,25.46,1.36],[2.58,30.73,2.11],[2.32,34.19,1.99]]
 ]){
  const posts=row.map(([x,z,h],i)=>{
   if(i!==1)reeds(m,[x,.025,z],rand(.74,1.41),rand);
   return marker(m,[x,0,z],h,rand(.112,.182),rand);
  });
  chain(m,posts);
 }
 for(const [x,z] of [[-2,1.94],[-7.42,4.43],[4.72,2.09],[9.02,.85],[-5.34,23.1],[4.82,18.91]]){
  for(let j=0;j<3;j++)reeds(m,[x+rand(-.78,.78),0,z+rand(-.62,.62)],rand(.64,1.17),rand);
 }
}
