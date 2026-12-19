import {mix,lerp,smooth,sin,cos,shift} from '../shrine/forge.mjs';
import {pose,ground} from '../v2/effects-motion.mjs';
import {walkPose} from '../v2/effects-steps.mjs';
import {company} from '../v2/company.mjs';
import {dress} from '../varda/cast-regalia.mjs';
import {makeFoes,poseFoe} from './foes.mjs';
import {unit,arms,birdParts,final} from './roster.mjs';

const rotate=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
function thrust(s,e,h,t){
 if(!h?.dead&&!(h?.damage>0))return 0;
 return smooth(.41,.56,t)*(1-smooth(.56,.89,t));
}
function stageCrown(board,m,s,e,t,time,reduce,view){
 const u=key=>unit(s,key),end=key=>unit(e?.frame||s,key);
 const strength=key=>mix(u(key).hp,end(key).hp,smooth(.46,.91,t))/u(key).max;
 const isAttack=['decree','sweep'].includes(e?.kind);
 const finalDay=board.id==='daybreak',done=s.result==='win'||s.breached;
 const fall=done?1:e?.kind==='breach'||e?.kind==='win'?smooth(.04,.73,t):0;
 m.pose(time,{view,part:e?.actor,health:strength('boss'),left:strength('left'),right:strength('right'),
  attack:isAttack?t:0,hit:thrust(s,e,e?.hits.find(h=>birdParts.includes(h.id)),t),
  fall,breach:finalDay?fall:0,reduce});
}
function stageFoes(foes,b,s,e,t,time,reduce,sea){
 for(const [i,[key,m]] of Object.entries(foes).entries()){
  const u=unit(s,key),active=e?.actor===key;
  const hit=e?.hits.find(h=>h.id===key),swing=active&&['attack','hook'].includes(e.kind);
  const down=!u.hp?1:hit?.dead?smooth(.45,.99,t):0;
  const run=active&&e.kind==='move';
  const footing=run?walkPose(s,e,t,sea,u.face,reduce):null;
  const p=footing?.p||ground(u.at,sea);
  let yaw=footing?.yaw??u.face;
  if(swing)yaw=rotate(yaw,b.aim(u.at,e.to),smooth(0,.19,t));
  if(hit&&hit.to!==hit.at)p.splice(0,3,...lerp(p,ground(hit.to,sea),smooth(.43,.84,t)));
  m.root.position.set(...p);m.root.rotation.y=yaw;
  poseFoe(m,time,{phase:i*.62,attack:swing?t:0,move:run?sin(Math.PI*t)**.36:0,
    hit:thrust(s,e,hit,t),fall:down,reduce});
 }
}
const convert=new WeakMap();
function action(e,b,s){
 if(!e)return null;
 if(convert.has(e))return convert.get(e);
 const kit=unit(s,'mara')?.loadout;
 const reach=kit&&e.actor==='mara'&&e.kind==='strike'&&e.order==='strike'&&b.dist(e.from,e.to)>1;
 const kind=reach?'spear':({mend:'lantern',charge:'repair',use:'repair',fracture:'repair',hook:'snare',end:'rest',summon:'sanctuary'})[e.kind]||e.kind;
 const order=e.order==='hook'?'snare':e.order==='undo'&&s.undo?.jump?'jump':e.order;
 // The ledger records healing as negative damage. The motion rig uses
 // separate channels, including when a single order both harms and mends.
 const event={...e,order,kind,hits:e.hits.map(h=>h.damage<0?{...h,damage:kit?0:h.damage,heal:-h.damage}:h)};
 convert.set(e,event);
 return event;
}
export async function createCast(art,b,s){
 // Use a bare rig first. The capital fitting includes the older wardrobe
 // and must be the sole owner of the coat, coronet and weapon sockets.
 const kit=unit(s,'mara')?.loadout;
 const heroes=company(art,kit?{units:s.units.map(u=>u.id==='mara'?{...u,loadout:null}:u)}:s);
 if(kit)dress(heroes.mara,art,kit);
 const foes=await makeFoes(art,b,s);
 const bird=b.id==='firebird'?(await import('./bird-actor.mjs')).makeBird(art,b):null;
 const crown=final(b.id)?await (await import('./crown.mjs')).makeCrown(art,b):null;
 crown?.root.position.set(...b.point(b.spawn.boss));
 const units={...heroes,...foes};
 function update(s,e,t,time,reduce,view){
  const sea=art.u.sea.value;
  const party={...s,units:s.units.filter(a=>a.side==='hero')},motion=action(e,b,s);
  const sample=pose(heroes,party,motion,t,time,reduce,art.u);
  for(const h of e?.hits||[]){
   const m=heroes[h.id];
   if(!m||!h.to||h.to===h.at)continue;
   const v=smooth(e.kind==='gust'?.49:.44,.935,t);
   const p=lerp(ground(h.at,sea),ground(h.to,sea),v);
   m.root.position.set(...shift(p,0,reduce?0:.284*sin(Math.PI*v)));
  }
  stageFoes(foes,b,s,e,t,time,reduce,sea);
  if(crown)stageCrown(b,crown,s,e,t,time,reduce,view);
  bird?.update(s,e,t,time,reduce,view);
  return {event:motion,sample};
 }
 return {heroes,units,bird,crown,update,dispose(){bird?.dispose();crown?.dispose()}};
}
