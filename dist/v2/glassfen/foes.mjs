// Glassfen uses the campaign joints and planted-foot solver. Each enemy
// wears its own equipment, and is sampled on the V2 order clock.
import * as T from '../../shrine/vendor/three.module.min.js';
import {soldier} from '../../shrine/figures.mjs';
import {dressSentry} from '../../shrine/sentry.mjs';
import {dressWarden} from '../../shrine/warden.mjs';
import {thornback} from '../../shrine/thorn.mjs';
import {animate} from '../../shrine/motion.mjs';
import {patrol} from './foes-motion.mjs';
import {hooves} from './foes-hooves.mjs';
import {pulse} from '../foes-beats.mjs';
import {clamp,smooth} from '../../shrine/forge.mjs';
import {patina} from './foes-craft.mjs';
import {armWarden} from './foes-warden.mjs';
import {armSentry,fitArrow} from './foes-sentry.mjs';
import {armThorn} from './foes-thorn.mjs';

const names={mire:'Fen Warden',extra:'Ridge Sentry',thorn:'Thornback'};
const point=(node,x,y,z)=>node.localToWorld(new T.Vector3(x,y,z)).toArray();
const impact=.46,release=.371;

// The held arrow leaves at .345 on the original wrist track. Remap its
// draw and recovery separately so the projectile and fingers agree at .371.
function drawTime(t){
 if(t>=release)return .345+(t-release)*(.655/(1-release));
 const u=t/release;
 return .345*u*(1-.346*(1-u)**2);
}
function contact(a,where){
 if(where==='head')return a.id==='thorn'?point(a.neck,0,.117,.11):point(a.neck,0,.104,.082);
 if(where==='guard'&&a.guard)return point(a.guard,0,0,.134);
 if(a.id==='mire')return point(a.sword,0,1.305,0);
 if(a.id==='extra')return a.nocked.visible?point(a.nocked,0,0,.636):point(a.sword,-.027,.058,.032);
 return point(a.neck,0,.383,-.009);
}

function sample(a,time,reduce,p){
 const {id}=a,action=p.dead?'death':p.action||'idle';
 const t=p.dead?1:clamp(p.progress??1);
 const down=action==='death',moving=action==='move',attacking=action==='attack';
 const daze=down?0:action==='stun'&&p.kind==='interrupt'?smooth(0,.397,t):p.daze??+(action==='stun');
 const quiet=(1-daze)*(action==='idle'||action==='stun'?1:down?1-smooth(0,.191,t):
  action==='hurt'?1-pulse(t,0,.17,.693,1):1-pulse(t,0,.14,.854,1));
 const options={reduce,dead:down&&t===1,distance:p.distance??1,height:p.height??0,
  action,quiet,daze,order:p,progress:t,time,perform:patrol,life:p.life};
 let at=t,event=null;
 if(down||action==='hurt'){
  // V2 reports only the post-impact part of hurt and death. The campaign
  // solver expects a whole order and starts the collapse at impact.
  at=id==='thorn'?.44+t*.56:impact+t*(1-impact);
  event={kind:p.kind||'hit',hits:[id],defeated:down?[id]:[]};
 }else if(id==='mire'&&action==='idle'&&p.incoming&&!reduce){
  // Let an unguarded thrust find the cuirass before impact. The following
  // hurt/death pose continues this very same order at t = .46.
  at=clamp(p.incoming.progress,0,impact);
  event={kind:p.incoming.kind,hits:[id],defeated:p.incoming.dead?[id]:[]};
 }else if(moving){
  options.travel=p.travel??t*Math.max(1,p.steps||1);
  if(p.footing?.points?.length>1){
   options.footing=p.footing;
   options.pos=a.root.position.toArray();
   options.yaw=a.root.rotation.y;
  }
  event={actor:id,kind:'enemy-move'};
 }else if(attacking){
  if(id==='extra')at=drawTime(t);
  event=id==='mire'&&p.blocked?
   {actor:'mara',attacker:id,attack:'spear',kind:p.blocked,guard:p.blocked}:
   {actor:id,kind:id==='thorn'?'charge':id==='extra'?'arrow':'spear'};
 }else if(action==='guard'||action==='dodge'){
  event={actor:id,kind:action==='guard'?'parry':'dodge',guard:'parry'};
 }
 if(id==='thorn'&&!reduce)options.hooves=hooves;
 animate(a,time,event,at,options);
}

export function enemy(art,id,kit){
 if(!Object.hasOwn(names,id))throw new Error('Unknown Glassfen enemy '+id);
 const a=id==='thorn'?thornback(art):soldier(id,art);
 if(id==='mire'){dressWarden(a,art);armWarden(a)}
 if(id==='extra'){dressSentry(a,art,kit);armSentry(a,kit)}
 if(id==='thorn')armThorn(a);
 a.root.name=names[id];
 patina(a,id==='mire'?8153:id==='extra'?1860:3841);
 animate(a,0);
 const arrow=id==='extra'?fitArrow(a):null;
 a.contact=where=>contact(a,where);
 a.tick=(time=0,reduce=false,pose={})=>{
  sample(a,time,reduce,pose||{});
  if(arrow)arrow(pose?.kind);
 };
 a.tick();
 return a;
}
