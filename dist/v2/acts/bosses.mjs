import {defend,canAnswer} from '../../v5/reactions.mjs';
// The old surveys and windups own each giant's geometry. V2 owns the
// party, combat orders, surface durations and deterministic replay events.
import * as bell from '../../shrine/boss-rules.mjs';
import * as thresher from '../../shrine/thresher-rules.mjs';
import {enemyDanger} from '../rules.mjs';
import {book,deploy} from './kit.mjs';
import {arts,autoTarget,counter,emit,hurt,movement,renew,restore,skipWeather,weatherReport} from './arts.mjs';

const unit=(s,id)=>s.units.find(u=>u.id===id);
const at=(s,id)=>s.units.find(u=>u.hp&&u.at===id);
const party=s=>s.units.filter(u=>u.hp&&u.side==='hero');
const parts=s=>s.units.filter(u=>u.side==='enemy');
const exposed=s=>parts(s).filter(u=>u.hp&&!(u.id==='heart'&&s.sealed));
const ready=u=>u?.hp&&!(u.moved&&u.acted);
const copy=s=>structuredClone({...s,undo:null});
const limbs=['hammer','censer','halo'];
const waterNames=['Low water','Water rising','High water'];
const self=id=>['guard','end','undo'].includes(id);
const special=[
 {id:'end',label:'End turn',group:'end',cost:0,description:'Resolve enemy attacks, fire and the tide.',range:0},
 {id:'undo',label:'Undo move',group:'context',cost:0,description:'Return to the previous square.',range:0}
];
const deck=u=>[...book(u,true),...special];

export function bossRules(board){
 const {id,cell,cells,spawn,goal,seats,rune,aim}=board;
 if(id!=='bell'&&id!=='thresh')throw new RangeError('Unknown boss board '+id);
 const winter=id==='thresh',giant=winter?thresher:bell;
 const core=winter?'Drive':'Heart',spring=winter?'Mill spring':'Font';
 const inlets=winter?[['F6','hammer'],['J6','censer'],['H5','halo'],['H4','heart']]:
  [['E5','hammer'],['G5','censer'],['F5','heart']];
 const water=(p,tide)=>cell(p)?.kind==='water'||tide===2&&cell(p)?.kind==='court';
 const wet=(s,p)=>!s.ice[p]&&water(p,s.tide);
 const conducts=(s,p)=>wet(s,p)||!!s.steam[p];
 const cross=p=>[p,...cell(p).edges];
 function start(profile){
  const {units,...equipment}=deploy(board,profile);
  const s={...equipment,round:1,active:'mara',result:null,undo:null,tide:0,nextTide:1,broken:[],bells:[],
   boss:true,thresher:winter,sealed:true,rune:false,ice:{},fire:{},steam:{},intents:[],
   units:[...units,
    ...giant.start().foes.map(f=>({...f,side:'enemy',kind:f.id,move:0,range:0,power:0,
     focus:0,maxFocus:0,guard:false,moved:false,acted:false,face:aim(f.at,spawn.mara)}))]};
  player.register(s,profile);
  plan(s,'halo');
  return s;
 }
 function plan(s,previous,targetId){
  // Lock the target and shape once. The drive grows four additional
  // blades only when it starts a NEW windup below half health.
  const candidates=Array.from({length:3},(_,k)=>limbs[(limbs.indexOf(previous)+1+k)%3]);
  const part=candidates.find(id=>unit(s,id).hp)||'heart';
  const source=unit(s,part),alive=party(s),target=alive.find(u=>u.id===targetId)||alive[0];
  if(!target)return;
  const rays=winter&&part==='heart'&&source.hp*2<=source.max;
  s.intent={part,at:target.at,rays};
  const w=giant.threat({foes:parts(s),intent:s.intent,ice:s.ice});
  s.intents=[];
  if(w){
   const description=part==='heart'?'Step off the mark or use steam. The core cannot be interrupted.':
    part==='hammer'?'Move, interrupt the limb or Guard to parry.':w.note;
   s.intents.push({actor:part,from:source.at,kind:w.kind,to:w.at,tiles:w.tiles,power:w.damage,
    label:w.name,description,rays,pattern:w.pattern,interrupted:false});
   source.face=aim(source.at,w.at);source.power=w.damage;
  }
  player.forecast(s);
 }
 function check(s,events){
  const alive=party(s);
  if(s.sealed&&!limbs.some(id=>unit(s,id).hp)){
   s.sealed=false;
   const heart=unit(s,'heart');
   heart.name='Exposed '+core;heart.tactic='Attack the exposed '+core+' at '+goal+'.';
   emit(events,'interrupt',heart,goal,[goal],core+' exposed',heart.id);
  }
  s.intents=s.intents.filter(i=>unit(s,i.actor).hp);
  if(!alive.length)s.result='loss';
  else if(!unit(s,'heart').hp)s.result='win';
  if(!s.result)return false;
  s.intents=[];s.undo=null;
  const u=unit(s,s.active);
  emit(events,s.result,u,u.at,[u.at],objective(s));
  return true;
 }

 function routes(s,u){
  const open=[{at:u.at,cost:0,path:[u.at]}],seen=new Map([[u.at,open[0]]]);
  while(open.length){
   open.sort((a,b)=>a.cost-b.cost);
   const q=open.shift();
   if(q!==seen.get(q.at))continue;
   for(const p of cell(q.at).links){
    if(at(s,p))continue;
    const cost=q.cost+(wet(s,p)?2:1);
    if(cost>u.move||cost>=(seen.get(p)?.cost??Infinity))continue;
    const step={at:p,cost,path:[...q.path,p]};
    seen.set(p,step);open.push(step);
   }
  }
  seen.delete(u.at);
  return seen;
 }
 function path(s,p){
  const u=unit(s,s.active);
  return !s.result&&u?.hp&&!u.moved?routes(s,u).get(p)?.path||[]:[];
 }

 // Bronze straps connect the channel to the machinery. They carry a
 // discharge to a part, never back into a second body of water.
 function circuit(s,p){
  if(!conducts(s,p))return [p];
  const area=new Set([p]);
  for(const t of area)for(const q of cell(t).edges)if(conducts(s,q))area.add(q);
  for(const [inlet,part] of inlets)if(area.has(inlet)&&exposed(s).some(f=>f.id===part))area.add(seats[part]);
  return [...area];
 }
 const player=arts(board,{wet,conducts,circuit,foes:exposed,ignite,freeze,visit,finish:check,
  interrupt:(s,events,f)=>interrupt(s,events,f.id)});
 const danger=s=>player.threats(s,enemyDanger(s));
 function legal(s,u,o){
  if(player.blocked(s,u,o))return [];
  if(o.id==='move')return [...routes(s,u).keys()];
  if(self(o.id))return [u.at];
  return player.legal(s,u,o);
 }
 const lookup=(u,id)=>u&&deck(u).find(o=>o.id===id);
 function targets(s,id){
  if(id==='select')return s.result?[]:party(s).filter(ready).map(u=>u.at);
  const u=unit(s,s.active);
  return legal(s,u,lookup(u,id));
 }
 function options(s,who=s.active){
  const u=unit(s,who);
  if(s.result||!u?.hp||u.side!=='hero')return [];
  return deck(u).flatMap(o=>{
   const why=player.blocked(s,u,o)||(!legal(s,u,o).length?'Nothing in reach.':'');
   return why&&o.group==='context'?[]:[{...o,enabled:!why,reason:why}];
  });
 }
 function interrupt(s,events,id){
  const i=s.intents.find(e=>e.actor===id),part=unit(s,id);
  if(!i||i.interrupted||!part.hp||id==='heart')return;
  i.interrupted=true;
  emit(events,'interrupt',part,part.at,[part.at],i.label+' stopped',id);
 }
 function mist(s,p,e){
  (e.mist??=[]).push(p);
  delete s.ice[p];delete s.fire[p];s.steam[p]=2;
 }
 function visit(s,events,u){
  if(u.at!==rune||s.rune)return;
  s.rune=true;
  const blessing=emit(events,'rally',u,u.at,[u.at],spring+' · '+u.name,u.id);
  restore(blessing,u,8,1);
 }
 function freeze(s,events,e){
  for(const p of e.tiles){
   if(s.fire[p])mist(s,p,e);
   else{delete s.steam[p];s.ice[p]=2}
  }
  if(winter&&s.ice.H5)interrupt(s,events,'halo');
 }
 function ignite(s,events,e){
  const {to}=e;
  if(s.ice[to])for(const p of cross(to).filter(id=>s.ice[id]))mist(s,p,e);
  else if(wet(s,to))mist(s,to,e);
  else{delete s.steam[to];s.fire[to]=2}
 }

 function resolve(s,events,i){
  if(!i||skipWeather(s,events,i)||i.interrupted||!unit(s,i.actor)?.hp)return;
  const f=unit(s,i.actor),e=emit(events,i.kind,f,i.to,i.tiles,i.label,at(s,i.to)?.id||i.to);
  e.part=f.id;e.attack=i.kind;e.rays=i.rays;
  const parry=[];
  for(const v of party(s))if(i.tiles.includes(v.at)){
   const dodge=!!(i.kind==='incense'&&s.ice[v.at]||i.kind==='judgment'&&s.steam[v.at]);
   const ranged=i.kind!=='slam',reaction=defend(v,ranged,i.power);
   if(reaction)e.hits.push(reaction);
   else if(!ranged&&v.guard)hurt(s,e,v,0);
   else hurt(s,e,v,i.power,{dodge,ranged});
   if(exposed(s).includes(f)&&canAnswer(board,v,f,e.hits.at(-1),ranged))parry.push(v);
  }
  // Everyone checks cover against the same ice before it melts.
  if(i.kind==='incense')for(const p of i.tiles){
   const t=cell(p),target=cell(i.to);
   const burn=winter?t.col===target.col||t.glyph==='r':t.row===target.row;
   if(s.ice[p])mist(s,p,e);
   else if(burn&&!wet(s,p)&&at(s,p)?.side!=='enemy'&&!s.steam[p]){
    (e.ignite??=[]).push(p);s.fire[p]=2;
   }
  }
  for(const v of parry){
   if(!f.hp)break;
   counter(s,events,v,f,board.dist(v.at,f.at));
  }
 }
 function advance(s,events,skipAttacks=false){
  player.track(s);
  // The current warning belongs to a particular part. If fire finishes
  // it now, no other limb can inherit the already telegraphed attack.
  const burning=[...exposed(s),...party(s)].filter(u=>s.fire[u.at]);
  if(burning.length){
   const e=emit(events,'burn',null,burning[0].at,burning.map(u=>u.at),'Fire');
   for(const v of burning)hurt(s,e,v,3);
   if(check(s,events))return;
  }
  if(!skipAttacks)resolve(s,events,s.intents[0]);
  if(check(s,events))return;
  s.tide=s.nextTide;s.nextTide=(s.tide+1)%3;
  const flooded=s.tide===2?cells.filter(c=>wet(s,c.id)).map(c=>c.id):[];
  const tide=emit(events,'tide',null,rune,flooded,waterNames[s.tide]);
  tide.tide=s.tide;
  for(const p of flooded)delete s.fire[p];
  for(const v of party(s))if(flooded.includes(v.at))hurt(s,tide,v,4);
  if(check(s,events))return;
  if(player.release(s,events))return;
  for(const surface of [s.fire,s.steam,s.ice])for(const p of Object.keys(surface))if(!--surface[p])delete surface[p];
  renew(s,events);
  s.active=party(s)[0].id;s.round++;
  plan(s,s.intent.part);
 }

 function objective(s){
  if(s.result)return s.result==='win'?(winter?'Thresher silenced':'The Drowned Bell has fallen'):'Party fallen';
  const left=exposed(s);
  if(!s.sealed)return 'Break the '+core+' at '+goal;
  return (winter?'Break the machinery':'Break the seals')+' · '+(3-left.length)+'/3';
 }
 function hint(s){
  if(s.result)return objective(s);
  const u=unit(s,s.active),i=s.intents[0];
  if(!party(s).some(ready))return 'Review the warning, then end the turn.';
  if(!s.sealed)return 'Strike the '+core+' at '+goal+'. Steam hides you from '+(winter?'Last Measure.':'Judgment.');
  if(winter&&i?.actor==='halo'&&!i.interrupted)return 'Freeze H5 to stop the fan, or step off the diagonals.';
  if(i&&!i.interrupted){
   if(i.tiles.includes(u.at))return i.label+' · '+i.description;
   return 'Break '+unit(s,i.actor).name+' at '+i.from+' to stop '+i.label+'.';
  }
  return 'Attack '+exposed(s).map(f=>f.name+' '+f.at).join(' · ');
 }
 function summary(before,s,events,id){
  if(s.result)return (s.result==='win'?'Victory':'Defeat')+' · '+objective(s);
  if(id==='end'){
   const hits=party(before).flatMap(v=>{
    const hp=unit(s,v.id).hp;
    return hp===v.hp?[]:[v.name+(hp>v.hp?' +'+(hp-v.hp):hp?' −'+(v.hp-hp):' falls')];
   });
   return [hits.join(' · ')||'Party safe',...weatherReport(events),waterNames[s.tide]].join(' · ');
  }
  const e=id==='lunge'?events.find(e=>e.kind==='strike'):events[0],info=[e.text];
  if(movement(id)){
   if(danger(before)[e.to])info.push('Targeted');
   if(s.fire[e.to])info.push('Fire');
   if(s.nextTide===2&&wet({...s,tide:2},e.to))info.push('Flood risk');
   if(!before.rune&&s.rune)info.push(spring);
  }
  for(const h of e.hits){
   const who=unit(s,h.id);
   if(h.dead)info.push(who.name+(who.side==='enemy'?' broken':' falls'));
   else if(h.damage)info.push(who.name+' −'+h.damage);
   else if(h.heal)info.push(who.name+' +'+h.heal);
   else if(h.focus>0)info.push(who.name+' +'+h.focus+' Focus');
  }
  if(before.sealed&&!s.sealed)info.push(core+' exposed');
  if(events.some(e=>e.kind==='interrupt'&&e.actor!=='heart'))info.push('Interrupted');
  if(e.mist)info.push('Steam cover');
  return info.join(' · ');
 }
 function apply(state,id,tile){
  const fail=reason=>({ok:false,summary:reason,reason,state,events:[]});
  const ok=(state,events,summary)=>({ok:true,state,events,summary,reason:''});
  if(state.result)return fail('This battle has ended.');
  if(id==='select'){
   const u=party(state).find(a=>a.id===tile||a.at===tile);
   if(!ready(u))return fail('Choose a hero with an order left.');
   return ok(u.id===state.active?state:{...copy(state),active:u.id},[],u.name);
  }
  const actor=unit(state,state.active),o=lookup(actor,id);
  const why=player.blocked(state,actor,o);
  if(why)return fail(why);
  if(id==='undo')return ok(copy(state.undo),[],'Move undone');
  if(tile==null&&autoTarget(o))tile=actor.at;
  if(!self(id)&&!legal(state,actor,o).includes(tile))return fail(id==='move'?'Cannot reach that square.':'Choose a highlighted target.');
  const s=copy(state),events=[];
  if(id==='end')advance(s,events);
  else{
   const u=unit(s,s.active);
   if(id==='move')player.move(s,events,u,path(s,tile),id);
   else player.order(s,events,u,o,id==='guard'?u.at:tile);
   if(movement(id))s.undo=copy(state);
   if(!check(s,events)&&!ready(u))s.active=party(s).find(ready)?.id||(u.hp?u:party(s)[0]).id;
  }
  return player.report(ok(s,events,summary(state,s,events,id)));
 }
 return {turns:{resolve,finish:check,advance,plan},start,apply,preview:apply,targets,options,danger,wet,path,hint,objective,
  spiritForecast:player.spiritForecast};
}
