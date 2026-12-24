// All motion is a sample of the order, including the return from a gallop.
// The V1 joint solver remains the sole owner of wrists, feet and cape folds.
import {clamp,sin,cos,lerp,mix,smooth,shift} from '../shrine/forge.mjs';
import {company} from '../v2/company.mjs';
import {pose,impact,pulse,place} from '../v2/effects-motion.mjs';
import {support,turned} from '../v2/effects-steps.mjs';
import {recruit,dress} from './cast.mjs';
import {levy} from './cast-patrol.mjs';
import {reversePose,unfold} from './effects-hour.mjs';
import {equipmentPose,gathering} from './effects-spoils.mjs';
import {patrolOrder,patrolPose} from './effects-patrol.mjs';

const newcomer=id=>id==='torch'||id==='marshal';
const original=u=>u.id!=='boss'&&u.side!=='neutral'&&!newcomer(u.id);
const turn=(a,b,t)=>a+t*Math.atan2(sin(b-a),cos(b-a));

export async function cast(art,board,state){
 const old=state.units.filter(original).map(u=>u.id==='mara'?{...u,loadout:null}:u);
 const units=company(art,{units:old});
 const special=board.boss?await Promise.all([
  import('../shrine/foreshore-patients.mjs'),import('./cast-veyra.mjs')]):null;
 for(const u of state.units){
  if(u.id==='mara')dress(units.mara,art,u.loadout);
  else if(newcomer(u.id))units[u.id]=recruit(u.id,art);
  else if(u.id==='boss'){
   const rider=units.boss=special[1].veyra(art);
   rider.key=rider.root.getObjectByName('The Last Key');
   rider.seat=rider.root.getObjectByName('Captain');
  }else if(u.side==='neutral')units[u.id]=special[0].patient(art,u.id);
  else if(u.side==='enemy'){
   units[u.id]=levy(art,board,u);
   equipmentPose(units[u.id],u,null,0);
  }
 }
 if(globalThis.document?.documentElement?.dataset?.edition==='v3')
  (await import('../v3/glassfen/regalia.mjs')).regalia(art,units,state);
 await Promise.all(Object.values(units).map(a=>a.ready));
 return units;
}

function procession(a,u,e,t,time,reduce,sea,state,board){
 const moving=e?.kind==='move'&&e.actor===u.id;
 let pos=support(state,u.at,sea),yaw=u.face,travel=0;
 if(moving){
  const n=e.path.length-1,elapsed=t*(.9*n+.3),left=.9*n+.3-elapsed;
  // First and last 300 ms are acceleration and deceleration. A continuous
  // travel coordinate keeps the walking stick planted across a turn.
  travel=reduce?(t>=.5?n:0):clamp(elapsed<.3?elapsed*elapsed/.54:left<.3?n-left*left/.54:(elapsed-.15)/.9,0,n);
  const i=Math.min(n-1,Math.floor(travel));
  const from=e.path[i],to=e.path[i+1],k=travel-i;
  pos=lerp(support(state,from,sea),support(state,to,sea),k);
  const previous=i?board.aim(e.path[i-1],from):u.face;
  yaw=turn(previous,board.aim(from,to),smooth(0,.39,k));
 }
 const hit=e?.hits.find(h=>h.id===u.id);
 const collapse=clamp((t-impact)/(1-impact));
 a.root.position.set(...pos);a.root.rotation.y=turned(yaw,e,u.id,moving?e.to:u.at,t,reduce);
 a.tick(time,reduce,{moving,travel,progress:t,hit:hit?.damage?pulse(t,.45,.54,.58,.87):0,
  dead:!u.hp||hit?.dead&&t>=impact,collapse:u.hp?collapse:1,hide:u.safe,
  leaving:moving&&e.safe?smooth(.82,1,t):0});
}

function cavalry(a,u,e,t,time,reduce,board){
 const active=e?.actor===u.id,charge=active&&e.order==='charge',decree=active&&e.order==='decree';
 const hit=e?.hits.find(h=>h.id===u.id),home=board.point(u.at);
 let pos=home,yaw=u.face;
 const force=reduce?0:pulse(t,.105,.46,.584,.991);
 if(charge&&!reduce){
  // Until a windlass closes its file, the horse straddles both lanes.
  // Follow the approach ramp, then plant the shoulders short of the target.
  const goal=board.point(e.to),row=e.tiles.map(board.point).filter(p=>p[2]===goal[2]);
  const x=row.reduce((v,p)=>v+p[0],0)/(row.length||1);
  const aim=Math.atan2(x-home[0],goal[2]-home[2]);
  const stop=shift(goal,x-goal[0]-1.04*sin(aim),0,-1.04*cos(aim));
  pos=lerp(home,stop,force);
  pos[1]=mix(home[1],goal[1],smooth(.8,1.93,pos[2]-home[2]));
  yaw=turn(yaw,aim,pulse(t,.03,.204,.77,.991));
 }
 const stagger=hit?.damage&&!reduce?pulse(t,.446,.529,.633,.91):0;
 // A contract can be won with Veyra still up. She yields as it is won.
 const conceding=e?.kind==='win'&&!u.yielded,loss=u.yielded||conceding||hit?.yielded&&t>=impact;
 a.root.position.set(...pos);
 yaw=turned(yaw,e,u.id,u.at,t,reduce);
 a.root.rotation.set(-.052*stagger,yaw-.113*stagger,.085*stagger,'YXZ');
 a.tick(time,reduce,{action:charge?'boss':loss?'win':'idle',
  progress:!loss||conceding?t:u.yielded?1:clamp((t-impact)/(1-impact)),result:loss?'win':''});
 a.key.rotation.z=decree&&!reduce?-.556*pulse(t,0,.27,.515,.915):0;
 a.root.updateMatrixWorld(true);
}

// Combat uses permanent party IDs. Only the local skeleton sees its role.
// Sampling one stand-in at a time lets Ana and Lida (or Marko and Tovin)
// share a party without either reacting to the other's damage or guard.
function roleEvent(e,id,alias){
 if(!e)return null;
 const change=k=>k===id?alias:k===alias?'other':k;
 const event={...e,actor:change(e.actor),hits:e.hits.map(h=>({...h,id:change(h.id)})),
  turn:e.turn&&Object.fromEntries(Object.entries(e.turn).map(([k,v])=>[change(k),v]))};
 if(e.actor==='torch'&&e.kind==='ember'){
  event.kind='lantern';
  event.order??='ember';
 }
 return event;
}
export function actors(board,units,s,e,t,time,reduce,art){
 unfold(units);
 const rewind=e?.order==='hour';
 const who=units[e?.actor],hero=s.units.find(a=>a.id==='mara');
 const pike=!gathering(e)&&e?.actor==='mara'&&e.kind==='strike'&&['keylance','hornblade'].includes(hero?.loadout?.weapon)&&board.dist(e.from,e.to)>1;
 const mechanism=e?.order==='prism'||e?.order==='spill';
 let shot=e;
 if(rewind)shot=null;
 else if(mechanism)shot={...e,actor:'',kind:'varda'};
 else if(e?.order==='steal')shot={...e,kind:'bash'};
 else if(e?.order==='skin')shot={...e,kind:'sanctuary'};
 else if(pike)shot={...e,kind:'spear'};
 else if(e?.order==='veyrahour')shot={...e,order:'tempest'};
 else if(e?.order==='deluge')shot={...e,order:'vesna'};
 let sample=pose(units,{...s,units:s.units.filter(original)},shot,t,time,reduce,art.u);
 const sea=art.u.sea.value;
 for(const u of s.units){
  const a=units[u.id];
  if(u.side==='neutral')procession(a,u,e,t,time,reduce,sea,s,board);
  if(u.id==='boss')cavalry(a,u,e,t,time,reduce,board);
  if(u.side==='enemy')equipmentPose(a,u,e,t);
  if(!newcomer(u.id))continue;
  const local=roleEvent(shot,u.id,a.id);
  const part=pose({[a.id]:a},{...s,active:s.active===u.id?a.id:null,units:[{...u,id:a.id}]},local,t,time,reduce,art.u);
  a.civicTick?.(u,e,t,time,reduce);
  if(part)sample=part;
 }
 if(!e)return {sample,units,event:null};
 if(rewind)reversePose(who,s,e,t,sea,reduce);
 let event=e,cast=units;
 if(rewind||mechanism||e.kind==='ring'||['harvest','deluge','veyrahour','charge','decree'].includes(e.order))event={...e,kind:'varda'};
 if(e.actor==='torch'&&['strike','parry','ember','rally'].includes(e.kind)){
  const actor=e.kind==='ember'?'mara':'healer';
  cast={...units,[actor]:who};
  event={...e,actor};
 }
 if(gathering(e))event={...e,kind:'varda'};
 if(patrolOrder(e)){
  // Retain the shared wrist and hit poses. Only the district paints
  // this projectile, so there is no second generic volley or impact.
  patrolPose(e,sample);
  event={...e,kind:'varda'};
 }
 if(pike)event=shot;
 if(units.boss&&e.hits.some(h=>h.id==='boss')){
  const anchor=place(units.boss.seat,[0,.204,0]);
  event={...event,hits:e.hits.map(h=>h.id==='boss'?{...h,anchor}:h)};
 }
 return {sample,units:cast,event};
}
