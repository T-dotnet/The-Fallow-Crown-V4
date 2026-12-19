// Glassfen uses the campaign joints and planted-foot solver. Each enemy
// wears its own equipment, and is sampled on the V2 order clock.
import * as T from '../../shrine/vendor/three.module.min.js';
import {soldier} from '../../shrine/figures.mjs';
import {dressSentry} from '../../shrine/sentry.mjs';
import {dressWarden} from '../../shrine/warden.mjs';
import {thornback} from '../../shrine/thorn.mjs';
import {animate} from '../../shrine/motion.mjs';
import {clamp,sin,smooth} from '../../shrine/forge.mjs';
import {patina} from './foes-craft.mjs';
import {armWarden} from './foes-warden.mjs';
import {armSentry,fitArrow} from './foes-sentry.mjs';
import {armThorn} from './foes-thorn.mjs';

const names={mire:'Fen Warden',extra:'Ridge Sentry',thorn:'Thornback'};
const pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
const point=(node,x,y,z)=>node.localToWorld(new T.Vector3(x,y,z)).toArray();
const impact=.46,release=.371;

// The held arrow leaves at .345 on the original wrist track. Remap its
// draw and recovery separately so the projectile and fingers agree at .371.
function drawTime(t){
 return t<release?t*(.345/release):.345+(t-release)*(.655/(1-release));
}
function contact(a,where){
 if(where==='head')return a.id==='thorn'?point(a.neck,0,.117,.11):point(a.neck,0,.104,.082);
 if(where==='guard'&&a.guard)return point(a.guard,0,0,.134);
 if(a.id==='mire')return point(a.sword,0,1.305,0);
 if(a.id==='extra')return a.nocked.visible?point(a.nocked,0,0,.636):point(a.sword,-.027,.058,.032);
 return point(a.neck,0,.383,-.009);
}

function watch(a,time,amount){
 const phase=time+(a.id==='mire'?1.61:a.id==='thorn'?3.09:6.14);
 const u=phase%11.8;
 const scan=t=>-.269*pulse(t,.38,1.06,2.13,3.98)+.211*pulse(t,5.08,5.54,6.18,7.19);
 const breath=sin(phase*1.73+.16*sin(phase));
 const glance=scan(u),turn=scan(u-.21);
 a.neck.rotation.y+=amount*(glance-.29*turn);
 a.neck.rotation.x+=amount*(.13*glance-.025*breath);
 if(a.id==='thorn'){
  const sniff=amount*pulse(u,7.85,8.48,9.34,10.36);
  a.neck.rotation.x+=.229*sniff;
  a.jaw.rotation.x+=sniff*(.089+.057*sin(time*12.3));
  a.tail.rotation.y+=.32*sniff;
  paw(a.legs[0],.72*amount*pulse(u,8.14,8.47,8.53,8.91));
 }else{
  a.torso.rotation.y+=amount*.32*turn;
  a.torso.rotation.x+=amount*.016*breath;
  a.torso.rotation.z+=amount*.018*sin(phase*.75);
 }
}
function paw(leg,u){
 // Fold at the knee while the hoof keeps the same absolute pitch.
 leg.thigh.rotation.x+=.251*u;
 leg.shank.rotation.x-=.491*u;
 leg.foot.rotation.x+=.24*u;
}
function rush(a,t){
 const rear=pulse(t,.026,.232,.262,.459);
 const landing=pulse(t,.416,.468,.49,.695);
 // Stagger the front legs and drive the head down into the marked square.
 for(const leg of a.legs)if(leg.front)paw(leg,rear*(leg.side<0?.77:1));
 a.body.rotation.x+=-.229*rear+.044*landing;
 a.neck.rotation.x+=-.163*rear+.141*landing;
 a.tail.rotation.z+=.236*rear;
}
function interrupted(a,amount){
 if(a.id==='thorn'){
  a.neck.rotation.x+=.349*amount;
  a.jaw.rotation.x+=.171*amount;
  a.tail.rotation.x-=.274*amount;
 }else{
  a.torso.rotation.x+=.192*amount;
  a.neck.rotation.x+=.327*amount;
  a.neck.rotation.z-=.122*amount;
 }
}

function sample(a,time,reduce,p){
 const {id}=a,action=p.dead?'death':p.action||'idle';
 const t=p.dead?1:clamp(p.progress??1);
 const down=action==='death',moving=action==='move',attacking=action==='attack';
 const options={reduce,dead:down&&t===1,distance:p.distance??1,height:p.height??0};
 let at=t,event=null,step=0;
 if(down||action==='hurt'){
  // V2 reports only the post-impact part of hurt and death. The campaign
  // solver expects a whole order and starts the collapse at impact.
  at=impact+t*(1-impact);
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
  if(id==='mire'){
   // An interrupted advance sometimes leaves the target beyond a full
   // stride. Step into the thrust before solving the blade's remaining reach.
   step=clamp(options.distance-1.15,0,.85)*pulse(t,.129,.406,.535,.893);
   options.distance=Math.max(.75,options.distance-step);
  }
  event=id==='mire'&&p.blocked?
   {actor:'mara',attacker:id,attack:'spear',kind:p.blocked,guard:p.blocked}:
   {actor:id,kind:id==='thorn'?'charge':id==='extra'?'arrow':'spear'};
 }else if(action==='guard'||action==='dodge'){
  event={actor:id,kind:action==='guard'?'parry':'dodge',guard:'parry'};
 }
 animate(a,time,event,at,options);
 if(reduce||down&&t===1)return;
 if(step)a.rig.position.z+=step/a.root.scale.z;
 if(attacking&&id==='thorn')rush(a,t);
 if(action==='stun')interrupted(a,p.kind==='interrupt'?smooth(0,.397,t):1);
 const quiet=action==='idle'?1:down||action==='hurt'?1-smooth(0,.191,t):
  action==='stun'?0:1-pulse(t,0,.14,.854,1);
 if(quiet)watch(a,time,quiet);
}

export function enemy(art,id){
 if(!Object.hasOwn(names,id))throw new Error('Unknown Glassfen enemy '+id);
 const a=id==='thorn'?thornback(art):soldier(id,art);
 if(id==='mire'){dressWarden(a,art);armWarden(a)}
 if(id==='extra'){dressSentry(a,art);armSentry(a)}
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
