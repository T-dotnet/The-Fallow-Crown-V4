import {TAU,PI,arc,shift,sin,cos,smooth,clamp} from '../shrine/forge.mjs';
import {paintBox,gilt,foil,pearl,wine,ice,flame,sea as mint} from '../v2/effects-paint.mjs';
import {ground,place,lift,pulse,impact} from '../v2/effects-motion.mjs';
import {flight,ribbon,sparks,grain} from '../v2/effects-trails.mjs';
import {command,ridingCamera} from './effects-veyra.mjs';
import {turnHour} from './effects-hour.mjs';
import {prism,spill,relay} from './effects-court.mjs';
import {gathering,trophies} from './effects-spoils.mjs';
import {patrolEffect,patrolOrder} from './effects-patrol.mjs';

const violet=[.62,.097,1],ink=[.101,.224,.54];
function signal(f,e,t,sea,actor){
 const point=lift(ground(e.to,sea),.129);
 const hand=place(actor?.arms?.[1]?.hand,[0,.06,0],lift(ground(e.from,sea),1.136));
 const tone=e.target==='channel'?mint:foil;
 const gather=pulse(t,.035,.212,.364,.561);
 const beam=pulse(t,.19,.376,.473,.717),wave=pulse(t,.352,.477,.618,.97);
 const u=smooth(.174,impact,t),at=v=>flight(hand,point,v,.61);
 f.gleam(hand,.313,tone,gather,t*3.2);
 ribbon(f,at,tone,beam,.037,17,smooth(.44,.636,t),u);
 f.medallion(point,.212+.536*wave,tone,wave,t*1.1);
 const n=e.order==='witness'?6:12;
 for(let i=0;i<n;i++){
  const angle=i*TAU/n+t*.67;
  const q=clamp((t-.337-.111*grain(i))*2.021);
  const p=arc(point,angle,.439*(1-q*.51),q*(1.31+grain(37+i)));
  f.gem(p,lift(p,.146),.034,wine,tone,wave,angle);
  f.line(p,lift(p,-.366*q),.008,tone,.72*wave,0);
 }
 sparks(f,point,t-impact,tone,16,.969,.376);
 f.illuminate(at(u),tone,.62*gather+1.013*wave,.081*wave);
}
function edicts(f,units,e,t,sea){
 const wax=place(units.mara.guard,[0,0,.154],lift(ground(e.from,sea),.88));
 const a=pulse(t,.153,.311,.512,.726),seal=pulse(t,.328,.496,.693,.96);
 f.gleam(wax,.394,foil,a,PI*t);
 for(const [i,h] of e.hits.entries()){
  const p=lift(ground(h.at,sea),1.27);
  const trail=v=>flight(wax,p,v,.57+.126*i);
  const k=smooth(.185+i*.022,impact,t),at=trail(k);
  ribbon(f,trail,gilt,a,.027,14,smooth(.411,.659,t),k);
  f.gem(shift(at,-.049,-.094),shift(at,.049,.094),.071,foil,pearl,a,3.2*t);
  f.ring(p,.131,.016,gilt,seal,18,f.x,f.y);
  f.glow(p,.146,wine,.92*seal);
  f.gleam(p,.154,foil,seal,PI*.25);
 }
}
function hazard(f,e,t,sea,s){
 const a=pulse(t,.053,.361,.541,.938);
 const effect=s.units.find(u=>u.id===e.actor)?.effect;
 const venom=e.order==='venom'||effect==='venom';
 const prism=e.text==='Mirror beam';
 const tone=venom?violet:effect==='ink'?ink:effect==='ice'?ice:prism?foil:null;
 if(!tone)return;
 for(const [i,id] of e.tiles.entries()){
  const mark=lift(ground(id,sea),.083);
  if(prism){
   const source=lift(ground(e.from||e.to,sea),1.618);
   f.line(source,mark,.074,tone,.221*a,.65*a,.928);
   f.line(source,mark,.011,pearl,.91*a,a);
  }
  for(let j=0;j<5;j++){
   const v=(t+.23*j)%1,k=i+.569*j+t*2.98;
   const p=arc(mark,k,.277,v*.828);
   f.glow(p,venom?.207:.141,tone,sin(PI*v)*.531*a,.264);
   f.line(p,lift(p,-.078),.017,tone,a,0);
  }
 }
}
function lamplight(f,torch,s,e,time){
 if(!torch||!s.units.find(a=>a.id==='torch')?.hp)return;
 const p=place(torch.sword,[0,.29,0]);
 const light=.731+.154*sin(8*time)+.087*cos(19*time);
 f.glow(p,.203,flame,.566*light,.266);
 for(let i=0;i<4;i++){
  const t=(time*.846+grain(i))%1;
  const q=arc(p,i*2.393+t*1.87,.038+.054*t,.203*t);
  f.line(q,lift(q,.028),.007,gilt,light*sin(t*PI),0);
 }
 if(!e)f.illuminate(p,flame,.343*light);
}

// Keep the full Thresher rig out of worlds that have not earned it.
// Its geometry is constructed on first cast and retained for a replay.
export async function directEffects(art,units,board,state){
 const {uses={}}=state.units.find(u=>u.id==='mara');
 const [mill,rain,hour]=await Promise.all([
  'harvest' in uses?import('./effects-harvest.mjs'):null,
  'deluge' in uses?import('./effects-crown.mjs'):null,
  'veyrahour' in uses?import('./effects-veyra-hour.mjs'):null
 ]);
 const performances={harvest:mill?.harvest(art,board,units),deluge:rain?.deluge(art,board),
  veyrahour:hour?.veyraHour(art,board)};
 const f=paintBox(art),loot=trophies(art,units);
 f.ink.mesh.name='Varda · enamels';f.light.mesh.name='Varda · fire and water';
 function camera(s,e,t,ratio,wide){
  if(e.order==='charge'||e.order==='decree')return ridingCamera(board,e,t,ratio,wide);
  return performances[e.order]?.camera(s,e,t,ratio,wide)??wide;
 }
 function update(s,e,t,time,reduce,view){
  f.begin(view);loot.reset();
  const sea=art.u.sea.value;
  for(const [order,show] of Object.entries(performances)){
   if(!show)continue;
   const active=!!(!reduce&&e?.order===order&&t>0&&t<1);
   show.root.visible=active;
   if(active)show.update(f,s,e,t,time,view);
  }
  if(units.boss)command(f,board,units.boss,e,s,t,time,reduce);
  if(!reduce){
   lamplight(f,units.torch,s,e,time);
   if(e?.order==='hour')turnHour(f,s,e,t,sea);
   if(gathering(e))loot.animate(f,e,t,sea);
   else if(e?.order==='prism')prism(f,board,e,t,sea);
   else if(e?.order==='spill')spill(f,board,e,t,sea);
   else if(e?.order==='relay')relay(f,units,e,t,sea);
   else if(e?.kind==='ring')signal(f,e,t,sea,units[e.actor]);
   if(e?.order==='writ')edicts(f,units,e,t,sea);
   if(patrolOrder(e))patrolEffect(f,board,units[e.actor],e,t,sea);
   else if(e&&['burn','volley','cleave'].includes(e.kind))hazard(f,e,t,sea,s);
   if(e?.kind==='strike'&&e.actor==='mara'&&board.dist(e.from,e.to)===2&&['Veyra’s Lance','Rainfang'].includes(units.mara.sword.name)){
    const a=pulse(t,.316,.433,.49,.677),start=place(units.mara.sword,[0,.836,0]);
    const end=lift(ground(e.to,sea),.882);
    const lead=smooth(.31,impact,t);
    if(units.mara.sword.name==='Rainfang'){
     const wave=v=>lift(flight(start,end,v,.071),.091*sin(PI*v)*sin(v*TAU*1.62-t*8));
     ribbon(f,wave,mint,a,.056,19,0,lead,foil);
     ribbon(f,v=>lift(wave(v),.049*sin(PI*v)),foil,.89*a,.013,19,0,lead);
    }else ribbon(f,v=>flight(start,end,v,.062),foil,a,.039,12,0,lead);
   }
  }
  f.finish();
 }
 return {camera,update,performances,ink:f.ink,light:f.light};
}
