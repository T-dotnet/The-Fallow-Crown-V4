import {PI,TAU,sin,cos,zero,arc,shift,smooth,gold,gilt,brass,ivory,
 METAL,GLAZE,STONE,GLOW,WOOD} from '../../shrine/forge.mjs';
import {strut,stamp} from '../../shrine/road-craft.mjs';
import {pair,blue,ruby,oak,curve,flower,lamp,ripple} from './craft.mjs';

const ember='f45513',flax='ffdb64',wine='6f2539',jet='21192d';

// Tie the gust to the shoulder stroke in bird-actor. A launch spreads
// the lamps before the bird climbs. On a dive the air settles on landing.
function squall(state,clip,s){
 const event=clip?.event,u=clip?.progress??1;
 if(event?.kind==='launch')return smooth(.125,.528,u);
 if(event?.kind==='dive')return 1-smooth(.807,.994,u);
 if(event?.kind==='gust'&&event.actor===(s<0?'left':'right')){
  return smooth(.201,.459,u)*(1-smooth(.471,.882,u));
 }
 return Number(state.airborne);
}

// The columns break along the hexagonal grain. Lines of banked fire
// appear between faces, and pool in a few of the fissures at the foot.
function vent(m,r,p,radius,h,scar){
 const turn=r(-.143,.12),n=6;
 const ring=(y,k)=>Array.from({length:n},(_,i)=>arc(p,turn+i*TAU/n,k*radius,y));
 const body=ring(-.279,1.04),waist=ring(h*.91,.963),head=ring(h,.829);
 m.join(body,waist,()=>r.pick([jet,'382033','392436','462c42','563947']),STONE);
 m.join(waist,head,scar?wine:'655062',GLAZE);
 m.fan(head,scar?'a82e21':'573d55',GLAZE);
 if(!scar)return;
 const at=(k,offset=0)=>arc(p,turn+offset,1.044*radius,k*h);
 m.tube([at(.072),at(.26,.024),at(.384,.238),at(.517,.028),at(.714,-.01)],
  [.048,.038,.044,.023,.009],ember,GLOW,5);
 m.ring(shift(p,0,.056),radius*.996,radius*1.059,ember,GLOW,8);
}

// Folded wings on the reliquary, in chased metal and blue cloisonné.
// Each gold quill stands proud of its enamel by a different amount.
function quills(m,p,s){
 for(let i=0;i<5;i++){
  const origin=shift(p,s*(.528+.066*i),i*.152-.231,-.184*i);
  const a=.427+.179*i,h=1.04+.287*i;
  const point=(u,w=0,z=0)=>shift(origin,s*(h*u*cos(a)+.32*sin(u*PI)+w*sin(a)),h*u*sin(a)-w*cos(a),z);
  const path=[[0,0],[.212,-.178],[.69,-.21],[1,0],[.72,.181],[.263,.187]];
  m.panel(path.map(([u,w])=>point(u,w)),i===4?gilt:gold,METAL,.083,brass);
  m.panel(path.map(([u,w])=>point(.146+u*.777,w*.786,.021)),i%2?ruby:wine,GLAZE,.016);
  m.tube(curve(5,u=>point(.887*u,0,.045)),.024,gilt,METAL,5);
  const cab=point(.724,0,.044);
  m.oval(cab,[.119,.141,.073],blue,GLAZE,7,3);
  m.rod(shift(cab,0,0,.052),shift(cab,0,0,.12),.071,.029,'42ccbe',GLOW,7);
 }
}

// A long tongue of fire curling round the smaller heart of the lamp.
function flame(m,p,k,hue){
 stamp(m,p,0,k,f=>{
  const profile=[[0,.277],[.304,.423],[.756,.343],[1.112,.191],[1.534,.136],[1.993,.012]];
  f.lathe(zero,profile,(j,i)=>j>3?hue:i%3===0?flax:ember,GLOW,9,0,0,
   ([x,y,z],a,i,j)=>[x+.15*sin(j*1.48)+.062*j,y+.141*cos(a*3.48+j*1.19),z+.071*sin(j*1.94)]);
  for(const s of pair){
   f.lathe([s*.31,0,.115],[[0,.121],[.27,.197],[.667,.161],[1.04,.067],[1.223,.01]],
    j=>j===2?flax:hue,GLOW,6,0,0,([x,y,z],a,i,j)=>[x+.118*s*sin(j*2.15),y+.116*cos(i+j),z]);
  }
 });
}
function brazier({m,moving,tick},r,s){
 for(let i=0;i<16;i++){
  const x=(i%4-1.5)*.81,z=(Math.floor(i/4)-1.5)*.786+.394*(i%2);
  const h=2.471-.609*z+.216*s*x+r(-.48,.557);
  vent(m,r,[x,0,z],.556,h,i%2===0);
 }
 const bowl=[0,3.126,.236];
 m.lathe(bowl,[[-1.064,.774],[-.619,.967],[-.52,1.097],[-.411,1.083],[-.228,.467],[-.09,.472],
  [.198,1.006],[.35,1.074],[.481,1.144]],j=>[jet,gold,brass,jet,gold,wine,brass,gilt][j],METAL,12);
 flower(m,[0,2.117,1.234],.443,blue);
 for(const d of pair)quills(m,bowl,d);
 for(let i=0;i<10;i++){
  const a=TAU*i/10;
  m.tri(arc(bowl,a-.198,1.124,.421),arc(bowl,a+.201,1.124,.421),arc(bowl,a,1.283,.934),gold,METAL);
 }
 const fire=moving('Fire of the hooked lamp',shift(bowl,0,.408),f=>{
  flame(f,[0,0,-.151],1.223,'f67e12');
  flame(f,[-.294,0,.279],.718,flax);
  flame(f,[.283,0,.228],.504,'ffc052');
 });
 tick((t,state,clip)=>{
  const wind=.342+.658*squall(state,clip,s);
  fire.rotation.z=s*(wind*.228+.077*sin(t*3.91));
  fire.scale.y=(state.result==='win'?.468:1)+.088*sin(5.42*t+s)+.051*cos(3.14*t);
 });
}

// A single string on a curved yard. The red lamps hang from individual
// pins and rock under the downbeat of the bird's wings.
function lanternWalk({m,moving,tick},r,s){
 const strand=t=>[0,2.738-3.094*t*(1-t)-.557*t,(t-.5)*3.66];
 for(const d of [0,1]){
  const p=strand(d),foot=[0,0,p[2]];
  vent(m,r,foot,.746,.748,true);
  strut(m,foot,shift(p,0,.272),.094,oak,WOOD);
  for(const y of [.137,-.027,-.242])strut(m,shift(p,0,y),shift(p,0,y+.069),.135,gold);
  m.oval(shift(p,0,.308),[.11,.116,.113],gilt,METAL,7,4);
 }
 m.tube(curve(12,t=>strand(t)),.03,gildedWire,METAL,5);
 for(let j=0;j<5;j++){
  const p=strand((j+.5)/5);
  const pendant=moving('Offering · '+(j+1),p,f=>{
   const k=j%2?.198:.293;
   strut(f,zero,[0,-.197,0],.024);
   lamp(f,[0,-.248,0],k,j===2?'ffae32':'ff301a');
   strut(f,[0,-.342,0],[0,-.408-k,0],.023,ruby,WOOD);
  });
  tick((t,state,clip)=>{
   pendant.rotation.z=s*(.11+.514*squall(state,clip,s))*(.733+.541*sin(2.361*t-.52*j));
  });
 }
}
const gildedWire='dca753';

// Paper boats bear candles out across the spillway. Two creases and
// the lifted prow catch the red and gold light of the surviving lamps.
function paper(m,k,a,x,z){
 stamp(m,[x,0,z],a,k,f=>{
  for(const s of pair){
   const near=[-.572,.379,0],far=[.572,.379,0],side=[0,.084,.257*s],low=[0,-.045,0];
   f.tri(low,near,side,ivory);f.tri(low,side,far,'d78552');
   f.tri(near,side,[0,.212,.147*s],ruby,GLAZE);f.tri(far,side,[0,.212,.147*s],gold,METAL);
  }
  f.rod([0,.076,0],[0,.32,0],.074,.061,'f39a4e',GLOW,6);
  f.lathe([0,.32,0],[[0,.054],[.06,.091],[.277,.005]],flax,GLOW,6);
  ripple(f,zero,.606,.318,'e77a52');
 });
}
export function firebird({site,r}){
 for(const s of pair){
  site('Temple of the hearth · '+s,[9.41*s,0,-5.382],-s*.229,ctx=>brazier(ctx,r,s),.737);
  site('Lantern walk · '+s,[s===1?9.101:-8.874,0,2.817],.468,ctx=>lanternWalk(ctx,r,s),.451);
  site('Votive fleet · '+s,[5.219*s,.063,6.878],.25*s,({m,mount,tick})=>{
   for(let j=0;j<6;j++){
    const x=(j-2.5)*.712;
    paper(m,r(.576,1.077),r(-1,1),x,.482*cos(j*2.63));
   }
   tick((t,state,clip)=>{
    mount.rotation.x=.066*sin(t*1.882);
    mount.position.z=6.878+.203*sin(t*.614+s)+.183*squall(state,clip,s);
    mount.position.y=.069+.036*sin(t*1.097+s);
   });
  },.431);
 }
}
