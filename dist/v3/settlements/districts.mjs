import {rng,cos,sin,rgb} from '../../shrine/forge.mjs';
import {fitPanels} from '../../varda/land-finish.mjs';
import {shops} from './facades.mjs';
import {port} from './quays.mjs';
import {villager} from './people.mjs';
import {vault,embers} from './air.mjs';
import {workyard} from './workyard.mjs';
import {skyline} from './skyline.mjs';

export const width=19.84,ratio=1672/941,pitch=.281;
const middle=2.546;
// Door locations live in the same paper coordinate system as the image.
// The inscription is suspended above the threshold, clear of the walkers.
export function directions(anchors){
 // Keep the five timber and stone facades separate. A touch on a boat,
 // a craftsman at the low bench or the open sky must remain a pan.
 const jambs={inn:[-9.211,-5.063,.355],shop:[-5.032,-2.083,.424],
  requests:[-1.947,1.947,.289],gems:[2.009,5.183,.397],relics:[5.673,8.666,.316]};
 return Object.fromEntries(Object.entries(anchors).map(([id,[x,y,z]])=>{
  const [a,b,top]=jambs[id];
  const foot=.5-((y-middle)*cos(pitch)-z*sin(pitch))*ratio/width;
  return [id,{x:.5+x/width,y:foot-.17,door:[.5+a/width,.5+b/width,top,foot+.021]}];
 }));
}
export function frameFor(w,h,u=.5,v=.5,zoom=1){
 const paper=Math.max(w,h*ratio)*zoom,span=width*w/paper;
 const x=(u-.5)*width,y=(.5-v)*width/ratio;
 const lift=w<h?19:0;
 return {look:[x,middle+y*cos(pitch)+lift*sin(pitch),-y*sin(pitch)+lift*cos(pitch)],span,yaw:0,pitch};
}

export function settlement(art,act,model=false){
 const night=Number(act)===5,r=rng(night?85231:81149);
 const floor=night?.884:1.027,ticks=[],residents=[],lights=[];
 const add=(name,p,size,angle,task,hat,color,wrap,more)=>{
  const person=villager(art,name,p,{size,angle,task,hat,color,wrap,phase:residents.length*1.721,...more});
  residents.push(person);ticks.push(person.tick);
 };
 port(art,r,night,floor,add,ticks,lights);
 shops(art,r,night,floor,add,ticks,lights);
 vault(art,night,model);
 skyline(art,r,night,ticks,add,model);
 if(!night)workyard(art,r,add,ticks,lights);
 embers(art,night,lights,ticks);
 fitPanels(art.solids,art.paint);
 const anchors={inn:[-7.015,floor+.242,1.498],shop:[-3.526,floor+.32,1.973],
  requests:[0,floor+.423,.701],gems:[3.421,floor+.285,1.712],relics:[7.054,floor+.476,1.379]};
 const u=art.u;
 if(u){
  const tone=(key,c)=>u[key].value.set(...rgb(c));
  u.climate.value=night?22:21;u.night.value=night?.637:.086;u.veil.value=night?.034:.016;
  u.tide.value=night?.047:0;u.sea.value=0;u.hit.value=0;u.focus.value=.169;
  tone('horizon',night?'263b61':'e6ad58');tone('deepTint',night?'082039':'0a3147');tone('shoalTint',night?'125579':'16889e');
  u.flame.value.set(...(night?[.014,1.357,2.786]:[6.333,1.369,6.949]));
  u.spell.value.set(3.451,2.36,1.713);u.energy.value.set(.893,.361,.061);
  art.water.scale.setScalar(1.3);
 }
 function tick(time,view,reduce){
  const t=reduce?2.36:time;
  if(u)u.beacon.value=(night?1.029:.627)+.069*sin(t*3.59);
  for(const move of ticks)move(t);
 }
 tick(2.36);
 return {tick,residents,anchors,lights};
}
