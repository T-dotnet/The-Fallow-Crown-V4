// Match the sculpted levers, bolt heads and moving boats. The interaction
// tiles often sit one landing away from the actual machine.
import {TAU,arc,shift,add,mul,lerp,sub,unit,sin,smooth} from './forge.mjs';
import {gilt,foil,paper,pearl,ice,sea} from '../v2/effects-paint.mjs';
import {raise,place,pulse,phase,flight,grain,stroke,sparks,flake,wake} from './foreshore-effects-craft.mjs';

function ferry(c){
 const {e,f,p,target,props}=c;
 const side=e.to===c.board.supplies[0]?-1:1;
 const barge=props('Reedmarket grain ferry').find(n=>place(n,[0,0,0])[0]*side>0);
 const vessel=place(barge,[0,.471,0],shift(target,side*2,-.25,2));
 const a=pulse(p,.25,.454,.79,.981);
 if(!a)return;
 const at=t=>flight(raise(target,.252),vessel,t,1.671);
 const from=smooth(.544,.929,p),to=smooth(.237,.683,p);
 stroke(f,at,gilt,.027,a,20,from,to);
 for(let i=0;i<27;i++){
  const t=phase(p,.18+.282*grain(i),.651+.226*grain(i+34));
  if(t===0||t===1)continue;
  const q=arc(at(t),t*4+i,.231*sin(Math.PI*t),.142*grain(i));
  flake(f,q,t*8+i,.076,foil,gilt,a,.43);
 }
 f.gleam(at(to),.271,foil,a,p);
 wake(f,shift(vessel,0,-.496),phase(p,.624,1),sea,1.327);
}

function fixture(c){
 const {f,p,board,origin,target,e,model,props}=c;
 let bolt=raise(target,.173);
 if(board.charge)bolt=place(props('Royal key '+e.to)[0],[0,0,0],raise(target,.479));
 if(board.frost)bolt=place(props('Lantern Gate · last hook')[0],[0,.124,0],raise(target,.26));
 const hand=place(model?.arms?.[0]?.hand,[0,0,0],raise(origin,.821));
 const unwinding=pulse(p,.08,.28,.59,.78),a=pulse(p,.413,.596,.693,.921);
 stroke(f,t=>flight(hand,bolt,t,.317),gilt,.021,unwinding,13,smooth(.421,.72,p),smooth(.108,.498,p));
 f.glow(bolt,.783,sea,a*.723);
 f.gleam(bolt,.593,foil,a,p);
 f.medallion(raise(target,.139),.66,foil,.968*a,p*1.41);
 f.illuminate(raise(bolt,.256),foil,.888*a);
 sparks(f,bolt,p-.557,foil,17,1.23,.37);
 wake(f,target,phase(p,.571,.978),sea,1.32);
 if(board.supplies?.includes(e.to))ferry(c);
}

function victory(c){
 const {p,f,board,target,tile,props}=c;
 if(board.frost){
  // The actual bell's rig owns the rim sparks and the four outward waves.
  // Carry the answer up to the face in the cliff as the wheel stops.
  const q=place(props('Little Hen · bronze rim')[0],[0,-2.015,0],raise(target,.821));
  const answer=board.bossFocus;
  const a=pulse(p,.421,.477,.742,.972);
  for(let i=0;i<3;i++){
   const t=p-i*.033;
   stroke(f,u=>flight(q,answer,u,.69+.341*i),i===1?foil:ice,.027,.917*a,23,
    smooth(.589,.921,t),smooth(.462,.823,t));
  }
  f.illuminate(lerp(q,answer,smooth(.462,.819,p)),foil,.928*a);
  return;
 }
 const gate=board.exit?tile(board.exit):target;
 const a=pulse(p,.043,.249,.641,.986);
 f.illuminate(raise(gate,.818),foil,.848*a);
 for(const id of board.controls){
  const q=tile(id);
  const mid=board.exit?gate:tile(board.spawn.boss);
  const at=t=>flight(raise(q,.191),raise(mid,1.027),t,1.41);
  const lead=smooth(.086,.633,p);
  stroke(f,at,board.exit?gilt:sea,.027,a,23,smooth(.376,.881,p),lead);
  f.gleam(at(lead),.238,paper,a,p);
  wake(f,q,phase(p,.123,.719),sea,1.19);
 }
 sparks(f,raise(gate,1.297),p-.421,pearl,27,1.61,.547);
}

function footfall({e,f,p,origin,board,state,tile,model}){
 const safe=board.exit===e.to&&state.units.some(u=>u.id===e.actor&&u.safe);
 if(safe){
  const a=pulse(p,.58,.806,.89,1);
  f.glow(raise(origin,.652),.781,foil,.513*a,.94);
  f.gleam(raise(origin,1.346),.231,foil,a,p*.421);
 }
 const steps=(e.path.length-1)*2;
 if(!steps||p<=0||p>=1)return;
 const wet=board.frost?.includes(e.path[Math.round(p*(e.path.length-1))]);
 const u=(p*steps)%1;
 const d=unit(sub(tile(e.path[1+Math.floor(p*(e.path.length-1))]),origin));
 const q=add(origin,mul(d,-.14*u));
 if(state.bearer===e.actor){
  // The runner who spliced the wire carries a short end of it until the
  // return blow. It follows the hand, never the active selection cursor.
  const hand=place(model?.arms?.[0]?.hand,[0,0,0],raise(origin,.728));
  const tail=raise(sub(origin,mul(d,.721)),.223);
  const a=pulse(p,0,.112,.87,1);
  stroke(f,t=>flight(tail,hand,t,-.117),gilt,.014,.77*a,10);
  f.gleam(hand,.144,foil,.824*a,p);
 }
 if(wet)wake(f,q,u,ice,.293,.51);
 else {
  const pulse=sin(Math.PI*u);
  for(let i=0;i<5;i++){
   const b=arc(q,i*TAU/5,.112+.13*u,.064+.107*pulse*grain(i));
   f.line(raise(b,.042),b,.013,foil,0,.736*pulse);
  }
 }
}

export function rite(c){
 const {e}=c;
 if(e.kind==='interact')fixture(c);
 else if(e.kind==='win')victory(c);
 else if(e.kind==='move')footfall(c);
}
