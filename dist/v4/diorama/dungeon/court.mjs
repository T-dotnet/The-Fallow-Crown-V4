// The Hollow Court. Floating crystal and the broken face of an orrery.
// All the orbiting parts live under the same landmark as their support.
import {TAU,PI,zero,shift,arc,sin,cos,STONE,METAL,GLAZE,GLOW,CLOTH,gold,gilt,brass,ivory} from '../../../shrine/forge.mjs';
import {arch,ray,slab,strut,star,stamp} from '../../../shrine/road-craft.mjs';
import {shard,rim} from '../../../lantern/land-tools.mjs';
import {sides,seal,standard,lamp,path,disk,cord} from './goldwork.mjs';

const marble=['726891','bcb2d2','9b97bb','8984ac'];
const crystal=['8978d1','cba1f4','8996e2','c9d9fa','ac89d3','8e73ba'];
function spindle(m,h,k){
 m.lathe(zero,[[0,.52],[.41,.51],[.48,.398],[.62,.416],[.72,.306],[1.08,.247],[h-.62,.215],[h-.39,.381],[h-.22,.386],[h,.24]],
  (j,i)=>j===5?marble[i%4]:j%2?k.edge[0]:marble[1],STONE,12,0,.25);
 for(const [y,w] of [[.49,.43],[.862,.307],[h-.58,.276],[h-.22,.411],[h,.31]]){
  m.lathe([0,y,0],[[0,w-.027],[.05,w],[.125,w],[.16,w-.04]],i=>i===1?brass:gilt,METAL,10,0,0,null,false);
 }
 for(let j=0;j<6;j++){
  const a=j*PI/3;
  strut(m,arc(zero,a,.273,.83),arc(zero,a,.229,h-.59),.026,brass);
  m.rod(arc(zero,a,.212,h+.092),arc(zero,a,.373,h+.67),.073,0,gold,METAL,6);
 }
 shard(m,[0,h+.08,0],1.213,.199,crystal,.03);
}
function gallery(m,k,r,s){
 // Stairs lead up to a double arcade, raised towards the observatory.
 for(let j=0;j<4;j++)slab(m,r,[0,.03+j*.134,0],5.02-j*.112,2.158-j*.305,.16,j%2?k.ink:marble[0]);
 for(const d of [-1,0,1]){
  const x=2.012*s*d,h=4.385-.42*d;
  const t=[x,0,0];
  m.lathe(t,[[0,.55],[.47,.51]],k.ink,STONE,8);
  if(d!==1){
   const mid=[x+1.006*s,h-1.378,.165];
   arch(m,r,mid,.901,1.147,0,PI,.39,marble,GLAZE,11);
   for(const w of [.897,1.145])m.ring(shift(mid,0,0,.012),w-.04,w,gold,METAL,22,'xy',0,PI);
   const apex=shift(mid,0,.928,.079);
   const point=cord(m,shift(mid,-.975,.43,.114),shift(mid,.975,.43,.114),.422);
   strut(m,apex,point,.017,gold);
   standard(m,shift(point,0,-.076),1.02,1.83,k,{split:.21,phase:s*.61+d});
   star(m,shift(mid,0,1.16,.09),.27,gilt,8);
   disk(m,shift(mid,0,1.16,.118),.092,k.glint,GLOW,8);
  }
  stamp(m,t,0,1,q=>spindle(q,h,k));
  lamp(m,[x,.449,.644],.91,k);
 }
}
function throne(m,k,r){
 for(let j=0;j<5;j++){
  slab(m,r,[0,.18*j,.04],3.681-.383*j,2.242-.209*j,.227,j%2?marble[0]:k.ink);
  m.box([0,.18*j-.051,1.172-.1045*j],[3.62-.38*j,.034,.02],gold,METAL);
 }
 const p=[0,1.13,-.359];
 m.panel([[-.87,.72,-.31],[-.91,2.86,-.31],[0,3.906,-.31],[.91,2.86,-.31],[.87,.72,-.31]],k.ink,GLAZE,.24,gold);
 m.lathe([0,.698,0],[[0,1.04,.627],[.288,.955,.552],[.461,.95,.588]],j=>j?brass:k.ink,METAL,8,PI/8);
 m.oval([0,1.152,.08],[.948,.144,.55],k.cloth[1],CLOTH,12,5);
 for(let i=-3;i<=3;i++){
  const x=i*.246,h=2.26-Math.abs(i)*.206;
  m.oval(shift(p,x,h*.54,.079),[.171,h*.59,.138],i%2?k.cloth[1]:'633782',CLOTH,8,6);
  shard(m,[x*1.46,2.377,-.429],1.34-Math.abs(i)*.245,.138,crystal,x*.212);
 }
 for(const s of sides){
  m.box([s*.892,1.217,.103],[.191,.57,1.041],gold,METAL);
  m.oval([s*.92,1.536,.528],[.163,.232,.161],k.edge[2],GLAZE);
  m.tube([[s*.85,1.38,.59],[s*.863,1.66,-.18],[s*.864,2.86,-.18],[0,3.906,-.18]],.056,gold,METAL,7);
 }
 seal(m,[0,2.481,-.086],.357,k,8);
}
function astrolabe(m,k,y){
 const p=[0,y,-.55];
 // A dark concave face behind the moving pointers.
 disk(m,shift(p,0,0,-.147),1.41,k.ink,GLAZE,48);
 rim(m,p,1.327,1.469,.187,brass,48);
 for(const w of [.56,1.027,1.298])m.ring(shift(p,0,0,-.11),w-.024,w,gilt,METAL,48,'xy');
 for(let i=0;i<48;i++){
  const a=i*TAU/48;
  strut(m,ray(p,i%4?1.22:1.118,a),ray(p,1.348,a),i%4?.019:.042,i%4?gold:gilt);
  if(i%4===0){
   star(m,ray(p,1.46,a,.04),i%12?.153:.241,gilt,6);
   disk(m,ray(p,1.46,a,.065),.062,k.glint,GLOW,6);
   m.tri(ray(p,.54,a-.118,-.076),ray(p,.965,a,-.074),ray(p,.54,a+.118,-.076),i%8?k.edge[1]:k.edge[2],GLAZE);
  }
 }
 star(m,p,.83,gilt,12);
 m.oval(p,[.416,.416,.302],k.edge[2],GLAZE,18,10,.91);
 for(const s of sides){
  const a=shift(p,s*1.246,-.719);
  m.tube([a,shift(a,s*.522,-.316),[s*1.79,2.14,-.503],[s*1.302,.163,-.475]],.121,brass,METAL,7);
  m.tube([a,shift(a,s*.435,-.27),[s*1.775,1.765,-.12]],[.063,.093,.013],k.edge[2],GLAZE,6);
 }
}

function mirror(m,k,r){
 const center=[0,1.39,.07];
 const shape=(v,z=0)=>path(20,t=>shift(center,sin(t*TAU)*v*.493,cos(t*TAU)*v*.942,z));
 m.lathe(zero,[[-.14,.697],[.18,.655],[.18,.516],[.324,.48]],i=>i?gold:k.ink,METAL,8);
 const face=shape(.98);
 m.fan(face,k.edge[0],GLAZE,center);
 // Silvering, with a wedge of light across the fractured surface.
 for(let j=0;j<13;j++){
  const a=j*TAU/13,b=(j+1)*TAU/13;
  const edge=t=>shift(center,sin(t)*.444,cos(t)*.867,.023);
  m.tri(shift(center,-.17,.106,.045),edge(a),edge(b),j===2||j===8?ivory:crystal[j%6],GLAZE);
 }
 m.tube(shape(1.04),.047,brass,METAL,6);
 m.tube(shape(.956,.038),.025,gilt,METAL,5);
 for(const s of sides){
  strut(m,[s*.146,.24,.04],[s*.66,1.61,.037],.041,gold);
  strut(m,[s*.66,1.61,.037],[0,2.412,.037],.031,gold);
  shard(m,[s*.371,.159,-.18],r(.52,.91),.146,crystal,s*.24);
 }
 star(m,[0,2.397,.082],.259,gilt,8);
 disk(m,[0,2.398,.129],.073,k.glint,GLOW,8);
}
export function court({board,r,landmark,make,updates},k){
 const y=board.heroic?8.021:5.535;
 const arch=landmark('Diorama · Sidereal court',[0,-.119,-7.313],m=>{
  if(!board.heroic)throne(m,k,r);
  astrolabe(m,k,y);
 });
 const hands=[1.212,.859].map((w,i)=>make('Diorama · Orbit '+i,[0,y,-.194],m=>{
  m.ring(zero,w-.046,w,gold,METAL,40,'xy');
  m.oval([0,w,0],[.133,.148,.132],i?k.glint:gilt,i?GLOW:METAL,10,6);
  strut(m,zero,[0,w,0],.042,gold);
  star(m,[0,-w,.04],.166,i?gilt:k.edge[2],6);
 },arch));
 updates.push((t,state,view,still)=>{
  const angle=still?.51:.12*t;
  hands[0].rotation.z=angle;hands[1].rotation.z=-1.71*angle-1.82;
  hands[1].rotation.x=sin(angle)*.257;
 });
 for(const s of sides){
  const wing=landmark('Diorama · Gallery '+s,[s*4.061,-.124,-7.39],m=>gallery(m,k,r,s));
  wing.rotation.y=-.194*s;
  for(let i=0;i<3;i++){
   const o=landmark('Diorama · Scrying glass '+s+' '+i,[s*(7.45+.243*(i%2)),-.167,-4.27+3.05*i],m=>mirror(m,k,r));
   o.rotation.y=-s*(.48+.19*i);o.scale.setScalar(1.07-i*.132);
  }
 }
}
