import {add,arc,mul,shift,lerp,sin,cos,smooth,TAU,PI} from '../shrine/forge.mjs';
import {gilt,foil,pearl,flame,scarlet,wine,ice} from '../v2/effects-paint.mjs';
import {impact,place,lift,pulse} from '../v2/effects-motion.mjs';
import {grain,sparks,ribbon,flight} from '../v2/effects-trails.mjs';
import {frame,cut} from './scene-lens.mjs';

export function ridingCamera(board,e,t,ratio,base){
 const home=board.point(e.from),point=board.point(e.to),charge=e.order==='charge';
 const focus=lift(home,1.516),target=lift(point,.772);
 const portrait=frame([lift(home,.49),lift(home,2.8)],ratio,-.67+.16*t,.129,4.58,.653);
 const action=charge?
  frame([lift(home,2.7),...e.tiles.map(board.point),lift(point,2.1)],ratio,-1.01+.21*t,.246,6.34,.73):
  frame([target,lift(point,2.4),...e.tiles.map(board.point),lerp(focus,target,.66)],ratio,-.418-.35*t,.467,5.78,.88);
 return cut(base,portrait,action,t,.137,.354);
}

// The iron links use alternating planes. Each pair shares a centre in
// world space, including while the chain winds back into the windlass.
function chain(f,a,b,t,alpha){
 const d=Math.hypot(b[0]-a[0],b[2]-a[2]);
 const n=Math.max(3,Math.round(d*5.3));
 const point=v=>flight(a,b,v,-.19);
 const axis=Math.atan2(b[0]-a[0],b[2]-a[2]);
 for(let i=0;i<n;i++){
  const u=i/n,v=(i+1)/n;
  if(u>=t)return;
  const mid=point((u+v)/2),p=point(u),q=point(v);
  const short=i%2?[.057*cos(axis),0,-.057*sin(axis)]:[0,.087,0];
  for(const s of [-1,1]){
   const tip=add(mid,mul(short,s));
   f.line(p,tip,.019,wine,alpha,alpha,0,f.ink);
   f.line(tip,q,.019,wine,alpha,alpha,0,f.ink);
   f.line(lift(p,.014),lift(tip,.014),.008,foil,.78*alpha,.88*alpha);
   f.line(lift(tip,.014),lift(q,.014),.008,gilt,.54*alpha,.62*alpha);
  }
 }
}
function decree(f,board,key,e,t){
 const mark=lift(board.point(e.to),.097),wind=pulse(t,.035,.205,.351,.572);
 const down=pulse(t,.219,.353,.461,.697),seal=pulse(t,.31,.455,.578,.964);
 const travel=smooth(.205,.437,t);
 const source=lift(mark,2.79);
 const at=u=>flight(key,source,u,1.091);
 ribbon(f,at,scarlet,wind,.063,31,Math.max(0,travel-.572),travel,foil);
 f.gleam(at(travel),.423,foil,wind,t*3.14);
 f.medallion(mark,1.479*seal,flame,.736*seal,t*.783);
 for(const [i,id] of e.tiles.entries()){
  const p=lift(board.point(id),.098),column=lift(p,3.029);
  const tip=lerp(column,p,smooth(.277+i*.021,impact,t));
  // A three-lobed wax seal mirrors the wards cut into Veyra's key.
  for(let j=0;j<3;j++){
   const a=j*TAU/3+t*1.82;
   f.ring(arc(tip,a,.139),.157,.017,foil,down,15);
  }
  f.line(column,tip,.172,scarlet,.009*down,.483*down,.989);
  f.line(column,tip,.024,foil,.021*down,.87*down);
  f.gleam(tip,.289,pearl,down,t*4+i);
  f.ring(p,.212+.261*smooth(.45,.83,t),.019,scarlet,seal,23);
  sparks(f,p,t-impact,flame,16,.886,.46);
 }
 f.illuminate(lerp(key,lift(mark,1),travel),flame,wind*.62+1.28*seal,.231*down);
}
function charge(f,board,actor,key,e,t){
 const ground=actor.root.position.toArray(),from=board.point(e.from);
 const glow=pulse(t,.057,.179,.467,.693),hit=pulse(t,.385,impact,.542,.892);
 for(const s of [-1,1]){
  const at=u=>shift(lerp(from,ground,u),s*(.15+.39*u),.046+.07*sin(PI*u));
  ribbon(f,at,flame,glow,.037,18);
  const p=at(1);
  for(let i=0;i<10;i++){
   const v=(t*5+i*.37)%1;
   const q=shift(p,.05*s+v*grain(i)*.36*s,.437*sin(v*PI),-1.24*v);
   f.line(q,shift(q,0,-.037,.083),.013,ice,sin(v*PI)*glow,.01*glow);
  }
  f.glow(p,.43,ice,.389*glow,.17);
 }
 // The warning and the cut both follow the open lanes, never the shut one.
 for(const [i,id] of e.tiles.entries()){
  const p=lift(board.point(id),.077);
  const flash=pulse(t,.138+i*.019,.42,.48,.74);
  f.ring(p,.117+.279*flash,.012,flame,.76*flash,12);
  const path=u=>flight(key,p,u,.121+.256*sin(3*i));
  ribbon(f,path,flame,.84*hit,.024,10,smooth(.48,.75,t),smooth(.34,impact,t),foil);
  f.gleam(p,.308,foil,hit,.88*i);
  sparks(f,p,t-impact,foil,9,.81,.29);
 }
 f.illuminate(key,flame,.86*glow+1.36*hit,.27*hit);
}
export function command(f,board,actor,e,s,t,time,reduce){
 const key=place(actor.key,[0,1.017,0],lift(actor.root.position.toArray(),2.4));
 if(!reduce&&(e?.order==='decree'||e?.order==='charge')){
  const chargeUp=pulse(t,.019,.216,.473,.7);
  f.gleam(key,.35+.138*chargeUp,foil,chargeUp,t*3.9);
  f.medallion(key,.47,foil,.68*chargeUp,t*2.13,f.x,f.y);
  if(e.order==='decree')decree(f,board,key,e,t);
  else charge(f,board,actor,key,e,t);
 }
 const seat=actor.root.position.toArray();
 const officer=s.units.find(a=>a.id==='boss');
 if(!officer||officer.yielded)return;
 for(const [i,id] of board.controls.entries()){
  const winding=e?.kind==='ring'&&e.to===id;
  if(!winding&&!s.bells.includes(id))continue;
  if(e&&!winding&&e.order!=='charge'&&e.order!=='decree')continue;
  const anchor=shift(seat,i?.273:-.273,1.18,.47);
  const end=lift(board.point(id),.51);
  const k=winding&&!reduce?smooth(.26,.69,t):1;
  chain(f,end,anchor,k,winding?.91:.621);
  if(winding)sparks(f,anchor,t-.59,ice,18,.86,.29);
 }
}
