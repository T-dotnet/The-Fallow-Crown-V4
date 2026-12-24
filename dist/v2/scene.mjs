import {company} from './company.mjs';
import * as board from './board.mjs';
import {skyline} from './sanctuary-sky.mjs';
import {makePaint} from '../shrine/lacquer.mjs';
import {enemy} from './foes.mjs';
import {pose} from './effects-motion.mjs';
import {makeEffects} from './effects.mjs';
import {readSquare,model} from './framing.mjs';
import {build as courtyard} from './terrain.mjs';
import {build as sanctuary} from './sanctuary.mjs';
import {inlay} from './glass.mjs';

export const mainView={look:[.12,1.76,-.35],pitch:.386,yaw:-.092,span:16.55};
function cast(art){
 const list={...company(art),knight:enemy(art,'knight'),west:enemy(art,'cantor'),east:enemy(art,'cantor')};
 for(const [id,a] of Object.entries(list)){
  if(a.tick){a.id=id;art.actors.add(a.root)}
 }
 return list;
}
export async function makeScene(canvas,_state,step=()=>{}){
 const art=await makePaint(canvas);
 art.illumination?.stageBoard(art,model);
 step('paint');
 const {u}=art,court=courtyard(art),vault=sanctuary(art),units=cast(art),grid=inlay(art),effects=makeEffects(art);
 art.illumination?.field(units,_state);
 step('cast');
 const v3=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const [sky,weather]=await Promise.all([skyline(art),v3?import('../v3/weather-environment.mjs'):null,
  court.ready,vault.ready,...Object.values(units).map(a=>a.ready)]);
 const air=weather?.makeAtmosphere(art,board);
 step('effects');
 function resize(w,h,q=1,mode){art.resize(w,h,q,mode)}
 function draw({state:s,mode='',target='',time=2.2,view=mainView,clip=null,reduce=false,clean=false,redraw=false,bare=false}){
  const moment=reduce?2.45:time;
  u.climate.value=1;u.night.value=0;u.horizon.value.set(.82,.76,.61);u.deepTint.value.set(.015,.23,.265);u.shoalTint.value.set(.04,.55,.49);
  u.veil.value=.024;u.tide.value=s.tide*.13;u.focus.value=view.span<6?.37:.065;
  u.wake.value.set(-50,-50);
  court.tick(moment,view,reduce,s,clip);sky(view);vault.tick(moment,view,reduce,s,clip);
  const sample=pose(units,s,clip?.event,clip?.progress??1,moment,reduce,u);
  effects.update(s,units,view,clip,reduce,sample);
  air?.(s,moment,view,reduce,clip);
  grid(s,mode,target,!!clip,clean);
  art.illumination?.turn(s,clip?.event,bare);
  art.draw({...view,time:moment,moving:!!clip,redraw});
 }
 function pick(x,y,state,legal){return readSquare(art.project,x,y,art.u.sea.value,state,legal)}
 return {draw,resize,art,units,pick,court,vault,effects};
}
