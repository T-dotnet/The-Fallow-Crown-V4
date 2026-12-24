// The company's hall: a round stone dais standing in still water before the
// mosaic queen. This module takes the place of the game's gallery for this
// page, so the figures, their moves and their effects stay the game's own.
import {fittingRoom} from '/shrine/island.mjs';
import {Forge,rng,group,TAU,arc,shift,zero,gilt,gold,brass,ivory,STONE,METAL,GLOW,sin,cos} from '/shrine/forge.mjs';
import {lantern,lily,rush} from '/shrine/road-craft.mjs';

const order=['ivo','sela','guard','healer','smith','scout','torch','marshal'];
const front=[[-1.78,1,.42],[1.78,1,.42]],rear=[[-.9,1.44,-1.52],[.9,1.44,-1.52],[-2.62,1.44,-2.05],[2.62,1.44,-2.05],[-3.85,1.44,-3.1],[3.85,1.44,-3.1]];
export const seaLevel=.36;
let stations=[],view={look:[0,2.4,0],span:11,yaw:0,pitch:.2};
export function posts(party,roster){
 const rest=order.filter(id=>roster.includes(id)&&!party.includes(id));
 return [{id:'mara',p:[0,1,.98],yaw:.12},...front.map((p,i)=>({id:party[i]||'open'+(i+1),p,yaw:i?-.22:.34})),
  ...rest.slice(0,6).map((id,i)=>({id,p:rear[i],yaw:-rear[i][0]*.10,reserve:true}))];
}
// The page decides where everybody stands and where to look from. The stage
// asks for both through the same three calls it makes of the gallery.
export function direct(next,from){stations=next;view=from}
export const composition=(all,w,h,party,roster)=>({all:true,levels:1,columns:3,stations});
export const viewpoint=()=>view;

export function theatre(art){
 const r=rng(411),m=new Forge(),lamps=[];
 const slab='d9c5a1',pale='f3e6cd',deep='1f3f86',wine='7d2430';
 // Three broad steps down to the water, then the floor.
 m.lathe([0,0,-.25],[[-1,4.95],[.44,4.95],[.50,4.90],[.51,4.62],[.70,4.62],[.755,4.57],[.765,4.28],[.94,4.28],[1,4.22],[1,3.86]],i=>i%3===1?pale:slab,STONE,72,0,0,null,false);
 for(const [y,q] of [[.47,4.957],[.725,4.627],[.965,4.287]])m.ring([0,y,-.25],q-.006,q+.004,brass,METAL,72);
 const c=[0,1,-.25];
 // A pavement of wedge-shaped stones with a lapis and porphyry border.
 const zone=(r0,r1,n,colour,mat=STONE,gap=.010,y=0)=>{for(let i=0;i<n;i++){const a=TAU*i/n,b=TAU*(i+1)/n,g=gap/r1;m.ring(shift(c,0,y),r0+gap/2,r1-gap/2,colour(i),mat,Math.max(2,Math.ceil(26/n)),'xz',a+g,b-g)}};
 m.ring(shift(c,0,-.012),0,3.90,'5d4a36',STONE,64);
 zone(3.44,3.86,40,i=>r.pick(['cdb892','d9c6a4','c4ae88']));
 zone(3.12,3.40,60,i=>i%2?deep:wine);
 zone(2.16,3.08,24,i=>r.pick(['e6d6b8','dccaa8','efe2c8','d3bf9b']));
 zone(1.20,2.12,16,i=>r.pick(['cfbb96','e2d2b2','d8c5a2']));
 zone(0,1.16,8,i=>i%2?'e9dcc2':'d2be99');
 for(const [q,w] of [[3.42,.018],[3.10,.018],[2.14,.015],[1.18,.015],[3.875,.022]])m.ring(shift(c,0,.003),q-w,q+w,gilt,METAL,96);
 for(let i=0;i<30;i++){const t=TAU*(i+.5)/30,at=(a,q)=>arc(c,t+a,q,.004);m.tri(at(0,3.17),at(-.030,3.26),at(0,3.35),gold,METAL);m.tri(at(0,3.17),at(0,3.35),at(.030,3.26),brass,METAL)}
 for(let i=0;i<16;i++){const t=TAU*i/16,at=(a,q)=>arc(c,t+a,q,.005),k=i%2?1.62:2.02;m.tri(at(0,k),at(-.10,1.30),at(0,1.22),gold,METAL);m.tri(at(0,k),at(0,1.22),at(.10,1.30),brass,METAL)}
 // The reserve waits one step higher, along the back.
 const back=[0,0,-4.55];
 m.lathe(back,[[-1,4.12],[1.38,4.12],[1.435,4.07],[1.44,3.94],[1.44,0]],i=>i===1?pale:slab,STONE,72);
 for(const y of [1.10,1.405])m.ring(shift(back,0,y),4.114,4.128,y>1.2?gilt:brass,METAL,96);
 m.ring(shift(back,0,1.443),3.80,3.84,gilt,METAL,96);
 // Bronze candle trees and loose candles on the steps.
 const flame=(p,k=1)=>{m.lathe(p,[[0,.006],[.028*k,.018*k],[.055*k,.010*k],[.088*k,.001]],j=>['ff7821','ffef85','fff9c6'][Math.min(j,2)],GLOW,7);lamps.push(shift(p,0,.035))};
 const candle=(p,h,w)=>{m.lathe(p,[[0,w*1.7],[.012,w*1.8],[.03,w]],()=>gilt,METAL,12);m.lathe(p,[[.02,w],[h-.014,w*.94],[h,w*.74]],()=>ivory,STONE,12);flame(shift(p,0,h))};
 const stand=(x,z,y,h)=>{
  const p=[x,y,z];
  m.lathe(p,[[0,.24],[.03,.25],[.06,.17],[.10,.06],[.16,.045],[h*.45,.03],[h*.47,.065],[h*.50,.065],[h*.52,.028],[h-.05,.03],[h,.10],[h+.03,.12]],i=>[brass,gold,brass,brass,gold,brass,gilt,gilt,brass,gold,gilt,gilt][i]||gold,METAL,20);
  candle(shift(p,0,h+.02),.30,.040);
  for(let i=0;i<4;i++){const a=TAU*i/4+.4,q=arc(shift(p,0,h*.86),a,.27,0);m.rod(shift(p,0,h*.62),q,.014,.012,brass,METAL,6);candle(q,.17+.05*(i%2),.028)}
 };
 stand(-3.18,.62,1,1.42);stand(3.18,.62,1,1.42);stand(-3.62,-2.9,1.44,1.62);stand(3.62,-2.9,1.44,1.62);
 for(const [a,q,y,h] of [[.62,4.42,.765,.20],[.72,4.45,.765,.13],[-.66,4.44,.765,.22],[-.76,4.42,.765,.12],[1.02,4.74,.51,.16],[-1.05,4.76,.51,.19]])candle([q*sin(a),y,-.25+q*cos(a)],h,.034);
 // Out on the water: floating lights, lilies and reeds.
 for(const [x,z,k] of [[-7.2,-1.2,1],[7.6,-2.3,.9],[-8.6,-6.4,.8],[6.0,2.6,.95],[-5.9,3.2,.85],[9.8,-7.2,.75]]){
  m.lathe([x,seaLevel-.03,z],[[0,.30*k],[.05,.34*k],[.07,.30*k],[.07,0]],i=>i<2?'8a4a2a':'b9773f',METAL,14);lantern(m,[x,seaLevel+.62*k,z],.62*k,true);lamps.push([x,seaLevel+.32*k,z]);
 }
 for(let i=0;i<34;i++){const s=i%2?1:-1;lily(m,r,[s*r(5.0,8.4),seaLevel+.012,r(-4.4,4.0)],r(.11,.24))}
 for(const [x,z] of [[-6.6,-5.4],[7.0,-5.2],[-9.6,-3.0],[9.4,-.4]])for(let i=0;i<14;i++)rush(m,r,[x+r(-.6,.6),seaLevel-.1,z+r(-.3,.3)],r(.6,1.35),6);
 const floor=m.bake(art.solids,art.paint);floor.name='Diorama · Hall';
 const apse=group(art.solids),wall=fittingRoom({...art,solids:apse});
 wall.position.set(-2.6,-2.23,3.95);apse.rotation.y=.41;apse.scale.setScalar(1.56);apse.position.set(0,2.24,-5.75);
 [[-3.18,2.9,.62,.62],[3.18,2.9,.62,.62],[-3.62,3.5,-2.9,.60],[3.62,3.5,-2.9,.60],[-3.0,1.2,3.0,.22],[3.0,1.2,3.0,.22],[-7.2,.75,-1.2,.5],[7.6,.75,-2.3,.5],[0,3.7,-3.6,.5],[0,2.6,3.6,.10]].forEach(([x,y,z,w],i)=>art.lamp?.(i,[x,y,z],w));
 return ()=>lamps;
}
