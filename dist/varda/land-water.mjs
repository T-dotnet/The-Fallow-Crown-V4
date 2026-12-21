import {PI,TAU,zero,arc,shift,sin,tint,METAL,WOOD,GLAZE,CLOTH,brass,gilt,gold} from '../shrine/forge.mjs';
import {strut,oak,stamp,lantern} from '../shrine/road-craft.mjs';
import {both,band} from '../shrine/winter-trim.mjs';
import {lamp,wheel} from './land-craft.mjs';
import {indigo} from './land-indigo.mjs';

export function skiff(ctx,p,yaw,scale,cloth='872619'){
 const {r,k,landmark,updates,art}=ctx;
 const boat=landmark('Ferry',p,2.26*scale,1.28*scale,1.021*scale,m=>{
  stamp(m,zero,0,scale,t=>{
   const pos=(i,s,h=0)=>{
    const x=i/6;
    return [x*(1.322-.336*h),.31-h+.251*x*x,s*(.45-.186*h)*(1.013-x*x)];
   };
   for(const s of both){
    for(let i=-6;i<6;i++){
     for(let j=0;j<3;j++){
      const y=j*.165;
      t.quad(pos(i,s,y),pos(i+1,s,y),pos(i+1,s,y+.163),pos(i,s,y+.163),j?r.pick(oak):k.lacquer,j?WOOD:GLAZE);
     }
     strut(t,pos(i,s),pos(i+1,s),.034,gold);
    }
    const tip=pos(6*s,s);
    t.rod(tip,shift(tip,s*.076,.214),.049,.038,brass,METAL);
    t.oval(shift(tip,s*.076,.217),[.065,.061,.065],gilt,METAL,7,3);
   }
   for(let j=-2;j<=2;j++)t.box([.412*j,.222,0],[.198,.062,.822-.103*Math.abs(j)],r.pick(oak),WOOD);
   t.quad([-.528,.259,-.265],[.112,.259,-.265],[.112,.27,.282],[-.528,.273,.283],cloth,CLOTH);
   for(let j=-2;j<=2;j++){
    const q=[j*.116-.223,.273,.285];
    t.quad(q,shift(q,.102),shift(q,.108,-.13,.082),shift(q,0,-.145,.084),j%2?gold:cloth,CLOTH);
   }
   lantern(t,[.811,.267,0],.869);
   strut(t,[.081,.57,-.724],[-.921,.142,.699],.027,'976443',WOOD);
   t.rod([-.921,.142,.699],[-1.151,.019,.987],.063,.097,'b16a35',WOOD,5);
  });
 });
 boat.rotation.y=yaw;
 updates.push((t,s,v,still)=>{
  boat.rotation.x=still?0:.042*sin(1.814*t+p[0]);
  boat.position.y=art.u.sea.value+(still?0:.039*sin(t*2+p[0]));
 });
 return boat;
}

export function dye(ctx){
 const {r,board,make,mechanism,base:m}=ctx;
 const pigments=['ac2418','322b93','d78517'];
 for(const [index,id] of board.goals.entries()){
  const p=shift(board.point(id),index===0?-.208:.202,0,-.24),colour=pigments[index];
  m.lathe(p,[[0,.181],[.1,.208],[.324,.217],[.378,.205]],(j,i)=>i%2?'71432e':r.pick(oak),WOOD,16,0,0,null,false);
  for(const y of [.069,.286,.366])band(m,shift(p,0,y),.219,.031,brass,12);
  m.ring(shift(p,0,.381),0,.202,colour,GLAZE,18);
  for(let j=0;j<5;j++){
   const p0=arc(p,j*1.433,.127,.382);
   m.ring(p0,.015,.024,tint(colour,1.646),GLAZE,8);
  }
  const lid=make('Vat cover · '+id,shift(p,0,.404,-.20),t=>{
   t.lathe([0,0,.198],[[0,.215],[.034,.214],[.048,.181]],j=>j?gold:'764529',WOOD,12);
   t.ring([0,.054,.198],.094,.18,colour,GLAZE,16);
   t.box([0,.077,.198],[.16,.056,.039],brass,METAL);
  });
  mechanism(id,open=>lid.rotation.x=-1.681*(1-open));
 }
 indigo(ctx);
 for(const s of both)lamp(ctx,[s*5.916,0,2.891],.712);
 skiff(ctx,[-2.041,0,4.704],-.217,.869,'373474');
 if(!ctx.art.diorama)skiff(ctx,[6.139,0,4.917],.496,1.059,'8a371e');
}
import {aqueduct} from './land-aqueduct.mjs';
import {shipyard} from './land-shipyard.mjs';
import {customs} from './land-toll.mjs';

function valve(ctx,id,offset,scale=1,z=-.265){
 const {k,board,base:m,make,mechanism}=ctx;
 const q=shift(board.point(id),offset,.403*scale,z);
 m.box(shift(q,0,-.249*scale,-.073),[.226*scale,.553*scale,.164],k.lacquer,GLAZE);
 strut(m,shift(q,0,0,-.167),q,.086*scale,gold,METAL,9);
 const handle=make('Spillway wheel · '+id,q,t=>wheel(t,zero,.247*scale));
 mechanism(id,a=>handle.rotation.z=TAU*.819*a);
}

export function cistern(ctx){
 const {board}=ctx;
 aqueduct(ctx);
 for(const s of both){
  valve(ctx,board.goals[s<0?0:1],s*.186,1.077);
  lamp(ctx,[s*5.235,0,3.724],1.134,.961);
 }
 // G3 is now surrounded by stairs on three sides. The control sits
 // over its outlet, on the only edge clear of a descending flight.
 valve(ctx,board.goal,.073,1.079,.274);
}

export function salvage(ctx){
 shipyard(ctx);
 if(ctx.art.diorama)return;
 skiff(ctx,[6.641,0,3.753],.436,1.139);
 skiff(ctx,[-6.376,0,3.946],-.661,.889);
}

export function toll(ctx){
 const {board}=ctx;
 const boat=skiff(ctx,[0,0,-3.277],PI/2,.818,'861c11');
 customs(ctx,boat);
 valve(ctx,board.goal,.216,.79,.224);
 for(const s of both)lamp(ctx,[s*5.344,0,2.421],.922);
 if(!ctx.art.diorama)skiff(ctx,[.046,0,3.711],-1.224,1.041);
}
