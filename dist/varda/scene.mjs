import {makePaint} from '../shrine/lacquer.mjs';
import {mix,smooth,shift,sin} from '../shrine/forge.mjs';
import {board,rules} from '../v2/edition.mjs';
import {frameCourt,homeAngle,readSquare,model} from '../v2/framing.mjs';
import {skyline} from '../v2/sanctuary-sky.mjs';
import {hazards} from '../v2/glassfen/tidal-hazards.mjs';
import {inlay} from '../v2/glass.mjs';
import {makeEffects} from '../v2/effects.mjs';
import {makeSummons} from '../v2/effects-summons.mjs';
import {paintBox,gilt,foil,ice,jade,wine} from '../v2/effects-paint.mjs';
import {buildLand} from './land.mjs';
import {courtFinish} from './land-finish.mjs';
import {cast,actors} from './scene-cast.mjs';
import {directEffects} from './effects.mjs';
import {glimpse} from './effects-hour.mjs';

export const mainView=frameCourt(1280,800,{yaw:homeAngle,zoom:1,x:0,z:0});

function seals(f,s,view,clip,time,clean,sea,mode,target){
 f.begin(view);
 for(const id of rules.objectiveTiles(s)){
  const tile=board.cell(id);
  if(!tile)continue;
  const p=[tile.x,Math.max(tile.y,sea)+.074,tile.z];
  const colour=id===board.exit?jade:board.boss?ice:gilt;
  const breath=.76+.24*sin(time*2.17+tile.x);
  const alpha=clip?.event?.to===id?1-smooth(.24,.56,clip.progress):.87;
  f.medallion(p,.409,colour,alpha,time*.106);
  if(clean||s.units.some(a=>a.hp&&!a.safe&&a.at===id))continue;
  const star=shift(p,0,.46+.142*breath);
  f.gem(shift(star,0,-.128),shift(star,0,.137),.084,wine,foil,alpha,time*.83);
  f.gleam(shift(star,0,.12),.113,foil,alpha*breath);
  f.glow(star,.36,colour,.24*alpha);
 }
 if(mode==='hour'&&!clean&&!clip){
  const legal=rules.targets(s,'hour');
  glimpse(f,s,s.units.filter(u=>u.echo&&legal.includes(u.at)),target,sea,time);
 }
 f.finish();
}

// A patient can receive a ward but cannot take a combat turn. Pass a
// stand-in to the existing Ferryman camera without changing the rules.
function wardCast(s,e){
 if(e?.order!=='oath'||!board.boss)return s;
 return {...s,units:s.units.map(a=>a.side==='neutral'&&a.at===e.to&&!a.safe?{...a,side:'hero'}:a)};
}
export async function makeScene(canvas,state,step=()=>{}){
 const art=await makePaint(canvas,courtFinish),{u}=art;
 art.illumination?.stageBoard(art,model);
 step('paint');
 const v3=globalThis.document?.documentElement?.dataset?.edition==='v3';
 const [units,court,sky,capital,weather]=await Promise.all([
  cast(art,board,state),buildLand(art,board),board.boss?null:skyline(art),
  v3?import('../v3/capital/diorama.mjs'):null,v3?import('../v3/weather-environment.mjs'):null
 ]);
 const air=weather?.makeAtmosphere(art,board);
 art.illumination?.field(units,state);
 step('cast');
 const [original,special,,district]=await Promise.all([
  makeSummons(art,units,state),directEffects(art,units,board,state),court.ready,capital?.diorama(art,board,court)
 ]);
 step('effects');
 const grid=inlay(art),surface=hazards(art,board),effects=makeEffects(art),marks=paintBox(art);
 function summonView(s,e,t,ratio,base){
  if(e.order==='vesna'||e.order==='oath')return original.camera(wardCast(s,e),e,t,ratio,base);
  return special.camera(s,e,t,ratio,base);
 }
 function resize(w,h,q=1,mode='high'){art.resize(w,h,q,mode)}
 function draw({state:s,view=mainView,time=2.3,clip=null,mode='',target='',redraw=false,clean=false,reduce=false,bare=false}){
  const moment=reduce?2.47:time,e=clip?.event,t=clip?.progress??1;
  const from=board.seaLevels[s.tide],to=e?.kind==='tide'?board.seaLevels[e.tide]:from;
  const tide=mix(from,to,reduce?1:smooth(.04,.83,t));
  u.focus.value=view.span<6?.31:.048;
  u.sea.value=tide;u.tide.value=tide/board.seaLevels[2];
  u.wake.value.set(-50,-50);
  u.night.value=court.dusk;u.veil.value=court.mist;
  court.update(moment,s,view,reduce,clip);
  district?.tick(moment,s,view,reduce,clip);
  sky?.(district?.river?.(view)??view);
  surface.tick(moment,reduce,s,clip);
  seals(marks,s,view,clip,moment,clean,u.sea.value,mode,target);
  const frame=actors(board,units,s,e,t,moment,reduce,art);
  effects.update(s,frame.units,view,e?{event:frame.event,progress:t}:null,reduce,frame.sample,moment);
  original.update(wardCast(s,e),e,t,moment,reduce,view);
  special.update(s,e,t,moment,reduce,view);
  air?.(s,moment,view,reduce,clip);
  grid(s,mode,target,!!clip,clean);
  art.illumination?.turn(s,clip?.event,bare);
  art.draw({...view,time:moment,moving:!!clip,redraw});
 }
 function pick(x,y,s,legal=[]){
  if(board.boss)s={...s,units:s.units.filter(a=>!a.safe&&!a.yielded)};
  return readSquare(art.project,x,y,u.sea.value,s,legal);
 }
 return {art,units,court,effects,special,surface,draw,resize,pick,summonView};
}
