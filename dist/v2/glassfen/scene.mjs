import {makePaint} from '../../shrine/lacquer.mjs';
import {soldier} from '../../shrine/figures.mjs';
import {recruit} from '../../shrine/companions.mjs';
import {skyline} from '../sanctuary-sky.mjs';
import {inlay} from '../glass.mjs';
import {pose} from '../effects-motion.mjs';
import {makeEffects} from '../effects.mjs';
import {frameCourt,homeAngle,readSquare} from '../framing.mjs';
import {enemy} from './foes.mjs';
import {architecture} from './architecture.mjs';
import {crossing} from './crossing.mjs';
import {grove} from './grove.mjs';
import {build as beacon} from './beacon.mjs';

export const mainView=frameCourt(1280,800,{yaw:homeAngle,zoom:1,x:0,z:0});

function cast(art){
 const units={
  mara:soldier('mara',art),ivo:recruit('archer',art),sela:recruit('mage',art),
  mire:enemy(art,'mire'),extra:enemy(art,'extra'),thorn:enemy(art,'thorn')
 };
 units.mara.root.scale.setScalar(1);
 units.ivo.root.scale.setScalar(.93);
 units.sela.root.scale.setScalar(.93);
 return units;
}

export async function makeScene(canvas){
 const art=await makePaint(canvas),{u}=art;
 const panorama=skyline(art),vault=architecture(art),units=cast(art);
 const court=crossing(art),garden=grove(art),lamp=beacon(art);
 const grid=inlay(art),effects=makeEffects(art);
 const layers=[court,vault,garden,lamp];
 const [sky]=await Promise.all([panorama,...layers.map(a=>a.ready),...Object.values(units).map(a=>a.ready)]);
 u.climate.value=1;
 u.night.value=0;
 u.horizon.value.set(.81,.702,.505);
 u.veil.value=.033;
 function resize(w,h,q=1,mode){art.resize(w,h,q,mode)}
 function draw({state:s,mode='',target='',time=2.2,view=mainView,clip=null,reduce=false,clean=false,redraw=false}){
  const moment=reduce?2.45:time;
  u.focus.value=view.span<6?.32:.048;
  u.wake.value.set(-50,-50);
  sky(view);
  // Sample the crossing first. All feet, spells and the inlaid tactical
  // grid must see the same interpolated water line during a tide change.
  for(const layer of layers)layer.tick(moment,view,reduce,s,clip);
  const sample=pose(units,s,clip?.event,clip?.progress??1,moment,reduce,u);
  effects.update(s,units,view,clip,reduce,sample);
  grid(s,mode,target,!!clip,clean);
  art.draw({...view,time:moment,moving:!!clip,redraw});
 }
 function pick(x,y,state,legal){return readSquare(art.project,x,y,u.sea.value,state,legal)}
 return {draw,resize,art,units,pick,court,vault,garden,lamp,effects};
}
