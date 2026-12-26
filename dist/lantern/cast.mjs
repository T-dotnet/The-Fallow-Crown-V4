import {mix,lerp,smooth,sin,cos,shift} from '../shrine/forge.mjs';
import {bitePose} from '../siege/fields/bloom-motion.mjs';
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
function stageFoes(foes,b,s,e,t,time,reduce,sea,bite){
 for(const [i,[key,m]] of Object.entries(foes).entries()){
  const u=unit(s,key),active=e?.actor===key;
  // Swallow follows the initial strike. Its own jaw timing lets the hero
  // pass the teeth before they close, without a second attack lunge.
  const hit=e?.hits.find(h=>h.id===key),swing=active&&e.order!=='swallow'&&['attack','hook'].includes(e.kind);
  const down=!u.hp?1:hit?.dead?smooth(.45,.99,t):0;
  const run=active&&e.kind==='move';
  const footing=run?walkPose(s,e,t,sea,u.face,reduce):null;
  const p=footing?.p||ground(u.at,sea);
  // A creature waiting in its grave has not been seen yet.
  m.root.visible=!u.dormant;
  let yaw=footing?.yaw??u.face;
  if(swing)yaw=rotate(yaw,b.aim(u.at,e.to),smooth(0,.19,t));
  if(hit&&hit.to!==hit.at)p.splice(0,3,...lerp(p,ground(hit.to,sea),smooth(.43,.84,t)));
  m.root.position.set(...p);m.root.rotation.y=b.dungeon?.diorama==='bloom'?0:yaw;
  poseFoe(m,time,{phase:i*.62,closed:u.body==='gulletLily'?bite?.closed:0,attack:swing?t:0,move:run?sin(Math.PI*t)**.36:0,
    step:footing,hit:thrust(s,e,hit,t),fall:down,reduce});
 }
}
const convert=new WeakMap();
function action(e,b,s){
 if(!e)return null;
 if(convert.has(e))return convert.get(e);
 const kit=unit(s,'mara')?.loadout;
 const reach=kit&&e.actor==='mara'&&e.kind==='strike'&&e.order==='strike'&&b.dist(e.from,e.to)>1;
 // Ice Hook is a hero's polearm attack. The harpooner's pull is drawn
 // separately by the district's elemental pass.
 const snare=e.kind==='hook'&&unit(s,e.actor)?.side==='enemy';
 const lamp=e.actor==='torch'&&({strike:'lamp',ember:'cast'})[e.kind];
 const kind=reach?'spear':snare?'snare':lamp||({mend:'lantern',charge:'repair',use:'repair',fracture:'repair',end:'rest',summon:'sanctuary'})[e.kind]||e.kind;
 const order=snare?'snare':e.order==='undo'&&s.undo?.jump?'jump':e.order;
 // The ledger records healing as negative damage. The motion rig uses
 // separate channels, including when a single order both harms and mends.
 const event={...e,order,kind,hits:e.hits.map(h=>h.damage<0?{...h,damage:kit?0:h.damage,heal:-h.damage}:h)};
 if(order==='oath')event.target=s.units.find(a=>a.hp&&!a.swallowed&&a.at===e.to)?.id;
 convert.set(e,event);
 return event;
}

// Lida and Marko share the healer and guard skeletons. Map their actor and
// hit ids only for the duration of their own pose so Ana and Tovin can
// stand beside them. Keep one animation clock per order, even while seeking.
const civic=u=>u.id==='torch'||u.id==='marshal';
// A caged companion stands on the board like any hero until someone frees them.
const ours=list=>list.map(u=>u.side==='captive'?{...u,side:'hero'}:u);
function localMotion(id,alias){
 const cache=new WeakMap();
 const change=k=>k===id?alias:k===alias?'other':k;
 return e=>{
  if(!e)return null;
  if(!cache.has(e))cache.set(e,{...e,actor:change(e.actor),
   kind:e.actor==='torch'&&e.order==='ember'?'lantern':e.kind,
   lower:e.lower?.map(change),hits:e.hits.map(h=>({...h,id:change(h.id)}))});
  return cache.get(e);
 };
}
export async function createCast(art,b,s){
 // Use a bare rig first. The capital fitting includes the older wardrobe
 // and must be the sole owner of the coat, coronet and weapon sockets.
 const kit=unit(s,'mara')?.loadout;
 const heroes=company(art,{units:ours(s.units).filter(u=>!civic(u)).map(u=>u.id==='mara'?{...u,loadout:null}:u)});
 if(kit)dress(heroes.mara,art,kit);
 if(globalThis.document?.documentElement?.dataset?.edition==='v3')
  (await import('../v3/glassfen/regalia.mjs')).regalia(art,heroes,s);
 const guests=s.units.filter(civic);
 if(guests.length){
  const {recruit}=await import('../varda/cast.mjs');
  for(const {id} of guests)heroes[id]=recruit(id,art);
 }
 if(s.units.some(u=>u.heroic))(await import('../v3/heroic/rewards-rig.mjs')).dressRewards(art,heroes,s);
 const roles=guests.map(({id})=>({id,rig:heroes[id],local:localMotion(id,heroes[id].id)}));
 const foes=b.heroic&&!b.dungeon?{}:await makeFoes(art,b,s);
 const lord=b.heroic?await (await (
  b.dungeon?import('../dungeon/lord.mjs'):
  b.id==='quarry'?import('../v3/heroic/kamen.mjs'):
  b.id==='rimeway'?import('../v3/heroic/iney.mjs'):
  b.id==='daybreak'?import('../v3/heroic/hunger.mjs'):
  import('../v3/heroic/volnya.mjs')
 )).makeLord(art,b):null;
 const bird=b.id==='firebird'?(await import('./bird-actor.mjs')).makeBird(art,b):null;
 const crown=final(b.id)&&!lord?await (await import('./crown.mjs')).makeCrown(art,b):null;
 crown?.root.position.set(...b.point(b.spawn.boss));
 const units={...heroes,...foes};
 // Build the scenery and enemy cast while the painted faces decode. As
 // in Acts I–III, finish the party before presenting the opening shot.
 // A failed portrait resolves to false and retains its painted fallback.
 await Promise.all(Object.values(heroes).map(hero=>hero.ready));
 function update(s,e,t,time,reduce,view){
  const sea=art.u.sea.value;
  const party={...s,units:ours(s.units).filter(a=>a.side==='hero'&&!civic(a))},motion=action(e,b,s);
  let sample=pose(heroes,party,motion,t,time,reduce,art.u);
  for(const {id,rig,local} of roles){
   const u=unit(s,id);
   const solo={...s,active:s.active===id?rig.id:null,units:ours([{...u,id:rig.id}])};
   sample=pose({[rig.id]:rig},solo,local(motion),t,time,reduce,art.u)??sample;
   rig.civicTick?.(u,e,t,time,reduce);
  }
  for(const h of e?.hits||[]){
   const m=heroes[h.id];
   if(!m||!h.to||h.to===h.at)continue;
   const v=smooth(e.kind==='gust'?.49:.44,.935,t);
   const p=lerp(ground(h.at,sea),ground(h.to,sea),v);
   m.root.position.set(...shift(p,0,reduce?0:.284*sin(Math.PI*v)));
  }
  const bite=b.dungeon?.diorama==='bloom'?bitePose(s,e,t,reduce):null;
  if(bite)for(const [id,hero] of Object.entries(heroes)){
   hero.root.visible=!unit(s,id).swallowed;
   if(bite.hero!==id)continue;
   const {inward}=bite,arc=sin(Math.PI*inward);
   // Carry the figure out in front of the petals, then into the throat.
   const p=ground(e.to,sea),maw=shift(b.point(b.goal),0,1.99,.17);
   hero.root.position.set(...shift(lerp(p,maw,inward),0,.97*arc,1.44*arc));
   hero.root.visible=inward<.91;
  }
  stageFoes(foes,b,s,e,t,time,reduce,sea,bite);
  if(crown)stageCrown(b,crown,s,e,t,time,reduce,view);
  bird?.update(s,e,t,time,reduce,view);
  if(lord){
   const entering=!e&&Number.isFinite(view?.entrance);
   lord.update(s,entering?{kind:'entrance',hits:[],tiles:[]}:e,entering?view.entrance:t,time,reduce,view);
  }
  return {event:motion,sample};
 }
 return {heroes,units,bird,crown,lord,update,dispose(){bird?.dispose();crown?.dispose();lord?.dispose()}};
}
