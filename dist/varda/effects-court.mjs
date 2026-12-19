// Court mechanisms have their own origins. The operator is credited with
// the order, but neither the mirror nor the surge leaves their weapon.
import {TAU,PI,add,sub,mul,unit,cross,up,arc,lerp,shift,sin,cos,smooth,clamp} from '../shrine/forge.mjs';
import {paper,gilt,foil,ice,sea as mint,scarlet,wine,pearl} from '../v2/effects-paint.mjs';
import {lift,impact,pulse,place,ground} from '../v2/effects-motion.mjs';
import {flight,grain,ribbon,sparks} from '../v2/effects-trails.mjs';

const blue=[.024,.191,.341],peacock=[.047,.634,.693];

export function prism(f,board,e,t,sea){
 const side=e.from===board.goals[0]?-1:1;
 // Match the face of the hinged mirror in land-gardens.
 const mirror=shift(board.point(e.from),side*.233,.572,-.236);
 const sun=shift(mirror,side*.719,3.821,-1.671);
 const target=lift(ground(e.to,sea),.953);
 const gather=pulse(t,.024,.161,.365,.637);
 const beam=pulse(t,.193,.369,.54,.788),burst=pulse(t,.349,impact,.536,.907);
 const flight=smooth(.206,.426,t);
 f.line(sun,mirror,.143,foil,.025*gather,.427*gather,.992);
 f.line(sun,mirror,.017,paper,.083*gather,.88*gather);
 f.ring(mirror,.306,.016,foil,.91*gather,32,f.x,f.y);
 f.gleam(mirror,.619,paper,gather,TAU*t);
 const lead=lerp(mirror,target,flight);
 const fan=unit(cross(sub(target,mirror),f.eye));
 for(const [i,tone] of [scarlet,foil,paper,mint,ice].entries()){
  const h=(i-2)*.042;
  const tip=add(lead,mul(fan,h*flight*(1+burst)));
  f.line(mirror,tip,.021,tone,.91*beam,.736*beam);
 }
 f.line(mirror,lead,.148,foil,.46*beam,.276*beam,.999);
 f.gleam(lead,.463,paper,beam,-5*t);
 for(const id of e.tiles){
  if(id===e.from)continue;
  const p=lift(ground(id,sea),.768);
  if(id!==e.to)f.line(target,p,.016,foil,burst,.67*burst);
  for(let j=0;j<8;j++){
   const v=smooth(.353,.851,t),a=TAU*j/8+.18*v;
   const edge=arc(p,a,.153+.556*v,.106+v*(1.5*grain(j)-.65));
   const tip=arc(edge,a+.682,.092,.141);
   f.ink.facet(edge,tip,lift(edge,-.077),blue,pearl,j%2?foil:mint,burst);
   f.line(edge,tip,.009,paper,.934*burst);
  }
  f.ring(lift(ground(id,sea),.09),.167+.487*smooth(.38,.814,t),.017,foil,burst,22);
  sparks(f,p,t-impact,jadeLight,12,.831,.39);
 }
 f.illuminate(lead,foil,.591*gather+.627*beam+.892*burst,.21*burst);
}
const jadeLight=[.42,.984,.884];

export function spill(f,board,e,t,sea){
 const side=e.from===board.goals[0]?-1:1;
 const wheel=shift(board.point(e.from),side*.186,.434,-.265);
 const origin=ground(e.from,sea),end=ground(e.to,sea);
 const travel=unit([end[0]-origin[0],0,end[2]-origin[2]]),across=cross(up,travel);
 const charge=pulse(t,.021,.186,.267,.461),surge=pulse(t,.113,.314,.48,.81);
 const reach=Math.max(1,board.dist(e.from,e.to));
 f.ring(wheel,.376,.021,ice,charge,32,f.x,f.y);
 f.gleam(wheel,.485,pearl,charge,-t*TAU);
 for(const id of e.tiles){
  const distance=board.dist(e.from,id),k=clamp(distance/reach);
  const p=lift(ground(id,sea),.077),u=t-.319*k;
  const rise=pulse(u,.055,.178,.234,.491);
  if(rise<=.002)continue;
  // Eleven sections of a curling wave. The lip and the flecks move
  // independently of the ink in the trough, with a broken white edge.
  const sheet=(j,edge)=>{
   const q=(j-5)*.103;
   const h=(.515+.107*sin(2*j+distance*3-21*t)+.074*cos(.78*j+distance))*rise;
   const crest=(.171-.06*sin(j+t*16))*rise;
   const d=(smooth(.043,.353,u)-.64)*.931+edge*crest;
   return lift(add(p,add(mul(across,q),mul(travel,d))),edge*h);
  };
  let foot=sheet(0,0),lip=sheet(0,1);
  for(let j=1;j<=10;j++){
   const next=sheet(j,0),top=sheet(j,1);
   f.ink.facet(foot,next,top,blue,peacock,pearl,.717*rise);
   f.ink.facet(foot,top,lip,blue,pearl,peacock,.883*rise);
   f.line(lip,top,.022,pearl,.894*rise);
   if(j%2===0){
    const v=clamp((u-.083)*3.29),dx=grain(j+distance*13);
    const spout=lift(add(top,mul(travel,v*(.36+dx*.415))),v*(1-v)*2.614*dx);
    f.line(spout,lift(spout,-.124),.014,pearl,sin(v*PI)*rise,0);
    f.gem(spout,lift(spout,.063),.023,peacock,pearl,rise*sin(v*PI),dx*TAU);
   }
   foot=next;lip=top;
  }
  f.ring(p,.194+.421*smooth(.078,.469,u),.014,mint,.741*rise,18);
 }
 const lead=lift(lerp(origin,end,smooth(.14,impact,t)),.426);
 f.illuminate(lead,ice,.553*charge+1.133*surge,.103*surge);
}

export function relay(f,units,e,t,sea){
 const hand=(id,p)=>place(units[id]?.arms?.[1]?.hand,[0,.058,.01],lift(ground(p,sea),1.022));
 const a=hand(e.actor,e.from),b=hand(e.target,e.to);
 const u=smooth(.167,impact,t),tip=v=>flight(a,b,v,.881);
 const send=pulse(t,.034,.18,.341,.472),receive=pulse(t,.381,.471,.556,.822);
 const glow=pulse(t,.101,.179,.457,.61),p=tip(u);
 const axis=add(mul(f.x,cos(u*TAU)),mul(f.y,sin(u*TAU)));
 const high=unit(cross(axis,f.eye));
 const point=(x,y,z=0)=>add(p,add(mul(axis,x),add(mul(high,y),mul(f.eye,z))));
 // A sealed roll turns once in flight, with fluted ends and two wax ties.
 for(let i=0;i<8;i++){
  const edge=(j,x)=>point(x,.067*cos(j*PI/4),.067*sin(j*PI/4));
  f.ink.quad(edge(i,-.172),edge(i,.172),edge(i+1,.172),edge(i+1,-.172),i%2?paper:foil,glow);
  for(const s of [-1,1])f.line(edge(i,.152*s),edge(i+1,.152*s),.009,gilt,glow);
 }
 f.line(point(0,-.071,.069),point(0,.071,.069),.019,wine,glow,glow,0,f.ink);
 f.gem(point(0,0,.054),point(0,0,.138),.062,wine,scarlet,glow,2.7*t);
 ribbon(f,tip,foil,.73*glow,.036,18,smooth(.288,.594,t),u);
 f.gleam(a,.289,gilt,send,-t*4);f.gleam(b,.419,foil,receive,t*4);
 f.ring(b,.131+.392*smooth(.394,.818,t),.014,foil,receive,24,f.x,f.y);
 sparks(f,b,t-impact,gilt,16,.756,.361);
 f.illuminate(p,gilt,.381*send+.5*glow+.746*receive,.059*receive);
}
