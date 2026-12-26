import {fieldOrders} from './plunder.mjs';
import {battleCalls,previous} from './honours.mjs';
import {callReason} from '../v3/summons/targeting.mjs';
import * as lord from '../v3/heroic/rules.mjs';
import {standing,unit,squad,arms,birdParts,final} from './roster.mjs';
import {limits,byId} from './story.mjs';
import {endurance} from '../trials/hard.mjs';
import * as depths from '../dungeon/rules.mjs';
import * as errand from './village-tactics.mjs';
import {orders,fireproof,network,wet} from './callings.mjs';
import {companion} from './companions.mjs';

export function ways(b,blocked){
 const id=b.id,dist=b.dist,bird=id==='firebird',late=final(id);
 // A giant's chest spans the whole upper dais. A second melee fighter can
 // reach the exposed heart from a shoulder without walking through it.
 const near=(a,c)=>a===c||b.cell(a)?.links.includes(c)||!!(b.heroic&&c===b.spawn.boss&&b.dais.includes(a));
 const remaining=s=>b.dungeon?depths.remaining(b,s):b.heroic?lord.remaining(b,s):b.controls.filter(q=>!s.bells.includes(q));
 function stations(s){
  if(b.dungeon)return depths.stations(b,s);
  if(b.heroic)return lord.stations(b,s);
  if(b.contract)return errand.stations(b,s);
  if(bird||id==='rampart')return [];
  const keys=remaining(s);
  if(id==='quarry')return keys.slice(0,1);
  if(id==='stormlift'&&keys.length>1)return keys.filter(q=>q!==b.hoist);
  if(id==='rimeway')return b.sluices.map((q,i)=>keys.includes(q)?q:b.workers[i]).filter(q=>keys.includes(q));
  return keys;
 }
 function blocks(s,q){
  return s.broken.includes(q)||bird&&birdParts.some(key=>b.spawn[key]===q);
 }
 function routes(s,u=unit(s,s.active),maxSteps=u?.move,allowPass=false){
  if(!u?.hp)return {};
  const paths={[u.at]:[]},queue=[u.at];
  for(let i=0;i<queue.length;i++){
   const p=queue[i],steps=paths[p];
   if(steps.length>=maxSteps)continue;
   for(const q of b.cell(p).links){
    if(paths[q]||blocks(s,q))continue;
    const other=standing(s,q);
    if(other&&u.side!==other.side&&!allowPass)continue;
    paths[q]=[...steps,q];queue.push(q);
   }
  }
  // Allies may step through each other, never stop on the same square.
  if(!allowPass)for(const q of queue)if(standing(s,q))delete paths[q];
  return paths;
 }
 function path(s,q){return routes(s)[q]||[]}
 function range(u,from,to){
  if(u.range===1)return near(from,to);
  if(u.loadout)return dist(from,to)<=u.range;
  const delta=b.cell(from).level-b.cell(to).level;
  return dist(from,to)<=u.range+(delta>=2?1:0);
 }
 const foes=s=>s.units.filter(u=>u.hp>0&&u.side==='enemy'&&!(s.airborne&&birdParts.includes(u.id))&&
  !(b.heroic&&u.id==='boss'&&!s.phase));
 const sealed=s=>b.heroic?!s.phase:id==='rampart'?arms.some(key=>unit(s,key).hp):id==='daybreak'&&remaining(s).length>0;
 function verb(s,q){
  if(b.dungeon)return depths.verb(b,s,q);
  if(b.heroic)return lord.verb(b,q);
  if(b.contract)return errand.verb(b,q);
  if(id==='rimeway')return b.workers.includes(q)?'Rescue':'Sluice';
  if(id==='stormlift')return q===b.hoist?'Ground':'Charge';
  return ({quarry:'Fracture',seedvault:'Cast off',daybreak:'Release'})[id]||'Use';
 }
 function objective(s){
  if(b.dungeon)return depths.objective(b,s);
  if(b.heroic)return lord.objective(b,s);
  if(b.contract)return errand.objective(b,s);
  const count=s.bells.length,body=unit(s,'boss');
  if(id==='quarry')return (stations(s)[0]?'Fracture '+stations(s)[0]:'Faults open')+' · '+count+'/3';
  if(id==='rimeway')return 'Sluices '+b.sluices.filter(q=>s.bells.includes(q)).length+'/2 · Cutters '+b.workers.filter(q=>s.bells.includes(q)).length+'/2';
  if(id==='stormlift')return count>=3?'Ground the hoist at '+b.hoist:'Charge the relays · '+count+'/3';
  if(bird)return s.airborne?'Leave the shadow before the dive':'Defeat the phoenix · '+body.hp+' HP';
  if(sealed(s))return id==='rampart'?'Break the shields · '+arms.filter(key=>!unit(s,key).hp).length+'/2':'Free the keystones · '+count+'/2';
  if(id==='seedvault')return 'Dask to '+endurance(s,limits[id])+' HP · Ferries '+count+'/2';
  return 'Dask · '+body.hp+' HP → '+endurance(s,limits[id])+' HP';
 }
 function hint(s){
  if(s.result==='loss'&&b.contract&&errand.loss(b,s))return errand.loss(b,s);
  if(s.result)return s.result==='win'?'Victory':s.round>s.limit?'Time ran out':'The company has fallen';
  const a=unit(s,s.active);
  const now=(!b.dungeon||depths.usable(b))&&stations(s).find(q=>near(a.at,q));
  if(now)return verb(s,now)+' at '+now+' · 1 AP';
  const risk=s.intents.find(x=>!x.interrupted&&x.tiles.includes(a.at));
  if(risk&&!a.guard)return risk.name+' threatens '+a.at+(a.moved?' · Guard':' · Move or Guard');
  if(s.fire[a.at]&&!(a.loadout&&fireproof(a)))return a.moved?'Fire at '+a.at+' · Check the burn before ending your turn.':'Leave the flames at '+a.at+' before ending your turn.';
  if(b.dungeon)return depths.hint(b,s);
  if(b.heroic)return lord.hint(b,s);
  if(b.contract)return errand.hint(b,s);
  if(bird)return s.airborne?'Strike the nests while the bird circles.':'Break a wing to stop its burning wind.';
  if(id==='rampart'&&sealed(s))return 'Break the supports at E3 and G3 to expose Dask.';
  if(id==='daybreak'&&sealed(s))return 'Free both keystones before striking Dask.';
  if(id==='seedvault'&&remaining(s).length)return 'Every ferry saved gives each hero 3 more HP at the dam.';
  const next=stations(s);
  return next.length?'Reach '+next.join(' or ')+' with 1 AP to spare.':byId(id).goal;
 }
 function zone(q){return [q,...b.cell(q).edges]}
 // A move changes which sites the caster can reach. Reuse the same enemy
 // positions, wet squares and conducting channels in menu order for one
 // survey only. The next action can change the entire network.
 function firingSites(s,living){
  const marks=living.map(v=>v.at);
  let cold,current;
  // In legacy decks Ember has range four without a school range field.
  return (u,id,reach=4)=>{
   if(id==='strike')return marks.filter(q=>range(u,u.at,q));
   if(id==='tempest')return marks.length?[u.at]:[];
   let sites=marks;
   if(id==='frost'){
    cold??=[...new Set([...marks,...b.cells.filter(c=>!s.broken.includes(c.id)&&
     (s.fire[c.id]||wet(b,s,c.id,c))).map(c=>c.id)])];
    sites=cold;
   }else if(id==='storm'){
    current??=[...new Set(marks.flatMap(q=>network(b,s,q)))];
    sites=current;
   }
   return sites.filter(q=>dist(u.at,q)<=reach);
  };
 }
 const unavailable=(s,a,id,cost,focus)=>blocked?.(s,id,a)||
  (a.ap<cost?'Need '+cost+' AP':a.focus<focus?'Need '+focus+' Focus':'');
 // Recheck resources after each hypothetical move, including the Focus
 // regained on a rune. An attack disabled at the origin can become legal.
 function attackSurvey(s,options){
  const aim=firingSites(s,foes(s));
  return a=>{
   const list=[];
   for(const o of options){
    if(o.uses===0||unavailable(s,a,o.id,o.cost,o.focus))continue;
    const tiles=aim(a,o.id,o.range);
    if(tiles.length)list.push({...o,enabled:true,reason:'',tiles});
   }
   return list;
  };
 }
 // Markers and selection often need just Move, Strike or the nearest
 // control. Use the same checks as the full menu, stopping at that order.
 function choices(s,query){
  const a=unit(s,s.active);
  if(s.result||a?.side!=='hero'||!a.hp)return [];
  const from=a.at,only=[from],opts=[];
  function put(id,label,cost,tiles,reason,focus=0,group='main'){
   const why=unavailable(s,a,id,cost,focus)||(!tiles.length?reason:'');
   opts.push({id,label,cost,focus,group,tiles:why?[]:tiles,enabled:!why,reason:why});
   return opts.at(-1);
  }
  function controls(){
   const sites=stations(s);
   if(!sites.length||b.dungeon&&!depths.usable(b))return;
   const adj=sites.filter(q=>near(from,q));
   put('use',verb(s,adj[0]||sites[0]),1,adj,'Move beside the marked site');
  }
  function finish(){
   put('guard','Guard',a.ap,only,'');
   put('end',s.turnOrder==='party'?'End round':'End turn',0,only,'');
  }
  if(query==='guard'||query==='end'){finish();return opts}
  if(query==='use'){controls();return opts}
  if(!query||query==='move')put('move','Move',1,a.moved?[]:Object.keys(routes(s)),a.moved?'Already moved':'No open route');
  if(query==='move')return opts;
  const living=foes(s),aim=firingSites(s,living);
  put('strike',a.technique,2,aim(a,'strike'),'No enemy in reach');
  if(query==='strike')return opts;
  const friends=squad(s),close=(u,r)=>dist(from,u.at)<=r;
  if(a.loadout)orders(b,s,a,living,friends,blocks,put,aim);
  else if(a.id==='mara')put('ember','Ember',2,aim(a,'ember'),'No foe within 4',1,'art');
  else for(const {id,label,cost,focus,group,range,description} of companion(a.recruit||a.id)?.arts||[]){
   let tiles,reason='No foe within '+range;
   if(id==='oath'||id==='mend'||id==='dressing'){
    tiles=friends.filter(u=>close(u,range)&&(id==='oath'?!u.ward:u.hp<u.max)).map(u=>u.at);
    reason=(id==='oath'?'No unwarded ally within ':'No wounded ally within ')+range;
   }else if(id==='bash'||id==='hammer'){
    tiles=living.filter(v=>near(from,v.at)).map(v=>v.at);
    reason='No adjacent foe';
   }else{
    tiles=aim(a,id,range);
    if(id==='frost')reason='No foe, fire or water within '+range;
   }
   const option=put(id,label,cost,tiles,reason,focus,group);
   option.range=range;
   option.description=description;
  }
  if(s.loot)fieldOrders(s,q=>near(from,q),put);
  const exposed=living.filter(u=>u.id!=='boss'||!sealed(s));
  for(const call of battleCalls(s)){
   if(a.reservedCalls?.includes(call.order))continue;
   const early=previous.includes(call);
   const why=call.order==='hunger'&&!exposed.some(u=>!u.ward)?'No exposed foes':callReason(s,call.order,exposed.length);
   const option=put(call.order,call.label,early?2:3,why?[]:only,why,early?3:2,'art');
   if(call.heroic)option.description=call.effect;
   if(call.order==='vesna'&&a.uses?.vesna){
    option.description=call.effect.replace('5 HP','7 HP');
    option.uses=1;
   }
  }
  put('tonic','Tonic',1,s.supplies?friends.filter(u=>close(u,2)&&u.hp<u.max).map(u=>u.at):[],s.supplies?'No wounded ally within 2':'No tonics left');
  controls();
  finish();
  if(s.undo?.id===a.id)put('undo','Undo move',0,[s.undo.at],'');
  return opts;
 }
 const menu=s=>choices(s);
 const options=s=>menu(s).map(({tiles,...opt})=>opt);
 const option=(s,id)=>choices(s,id).find(o=>o.id===id);
 const targets=(s,order)=>option(s,order)?.tiles||[];
 return {near,remaining,stations,blocks,routes,path,range,foes,sealed,verb,objective,hint,zone,menu,options,option,targets,attackSurvey};
}
