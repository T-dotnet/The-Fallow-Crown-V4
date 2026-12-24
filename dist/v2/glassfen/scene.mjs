import {company} from '../company.mjs';
import {makePaint} from '../../shrine/lacquer.mjs';
import {skyline} from '../sanctuary-sky.mjs';
import {inlay} from '../glass.mjs';
import {pose} from '../effects-motion.mjs';
import {makeEffects} from '../effects.mjs';
import {makeSummons} from '../effects-summons.mjs';
import {frameCourt,homeAngle,readSquare} from '../framing.mjs';
import {enemy} from './foes.mjs';
import {architecture} from './architecture.mjs';
import {crossing} from './crossing.mjs';
import {grove} from './grove.mjs';
import {build as beacon} from './beacon.mjs';
import * as board from './board.mjs';

export const mainView=frameCourt(1280,800,{yaw:homeAngle,zoom:1,x:0,z:0});

function cast(art,state){
 const units={
  ...company(art,state),
  mire:enemy(art,'mire'),extra:enemy(art,'extra'),thorn:enemy(art,'thorn')
 };
 return units;
}

// A single world clock keeps rigs, water, tile picking and effects in sync
// when a separate art direction supplies its own surface and scenery.
export async function makeScene(canvas,state,step=()=>{},design={}){
 const art=await makePaint(canvas,design.finish),{u}=art;
 step('paint');
 const panorama=(design.skyline||skyline)(art),vault=architecture(art),units=cast(art,state);
 step('cast');
 const court=crossing(art),garden=grove(art),lamp=beacon(art);
 const grid=(design.inlay||inlay)(art),effects=makeEffects(art);
 const layers=[court,vault,garden,lamp];
 const detail=design.build?.(art,{units,court,vault,garden,lamp});
 art.illumination?.field(units,state);
 const [sky,summons]=await Promise.all([panorama,makeSummons(art,units,state),
  detail?.ready,...layers.map(a=>a.ready),...Object.values(units).map(a=>a.ready)]);
 step('effects');
 u.climate.value=1;
 u.horizon.value.set(.81,.702,.505);
 u.veil.value=.033;
 function resize(w,h,q=1,mode){art.resize(w,h,q,mode)}
 function draw({state:s,mode='',target='',time=2.2,view=mainView,clip=null,reduce=false,clean=false,redraw=false,bare=false}){
  const moment=reduce?2.45:time;
  u.night.value=0;
  u.focus.value=view.span<6?.32:.048;
  u.wake.value.set(-50,-50);
  // Sample the crossing first. All feet, spells and the inlaid tactical
  // grid must see the same interpolated water line during a tide change.
  for(const layer of layers)layer.tick(moment,view,reduce,s,clip);
  detail?.light?.(moment,view,reduce,s,clip);
  sky(view);
  const sample=pose(units,s,clip?.event,clip?.progress??1,moment,reduce,u);
  detail?.tick?.(moment,view,reduce,s,clip);
  effects.update(s,units,view,clip,reduce,sample,moment);
  summons.update(s,clip?.event,clip?.progress??1,moment,reduce,view);
  grid(s,mode,target,!!clip,clean);
  art.illumination?.turn(s,clip?.event,bare);
  art.draw({...view,time:moment,moving:!!clip,redraw});
 }
 function pick(x,y,state,legal){return readSquare(art.project,x,y,u.sea.value,state,legal)}
 return {draw,resize,art,units,pick,detail,court,vault,garden,lamp,effects,summonView:summons.camera};
}
