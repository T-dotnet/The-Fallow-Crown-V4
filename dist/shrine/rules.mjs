import {rite} from './callings.mjs';
import {artTargets,performArt,force,incoming,elemental,counterOffer,counterPower} from './job-orders.mjs';
// The crossing and the campaign roads share one deterministic resolver. Each
// instance owns its board, encounter objectives and enemy definitions.
import {vesnaArt,harvestArt} from './vesna-art.mjs';
import * as glassfen from './glassfen-board.mjs';

import {job,skill,artIds,knowsArt,battleArt,seals,bossCalls,item,mend,aegis} from './jobs.mjs';
import {allyAt,allyName,battleParty,deploy,hurtAlly,partyRisk,preparing,readyParty,restoreParty} from './battle-party.mjs';
import {sky} from './weather.mjs';

const bonus=(s,id)=>s.loadout?.trait===id;
const calling=(s,id)=>s.loadout?.job===id;
const power=s=>s.loadout?.weapon==='sceptre'?2:0;
const shrine={
 enemies:[
  {id:'mire',name:'Fen Warden',at:'I6',hp:14,tactic:'Closes two tiles and strikes with a spear. Can wade on the flooded causeway.'},
  {id:'extra',name:'Ridge Sentry',at:'D3',hp:8,tactic:'Shoots venom arrows. Higher ground extends her range. Dodge avoids a shot.'},
  {id:'thorn',name:'Thornback',at:'H2',hp:18,tactic:'Charges up to three tiles. Burns for 5 HP and avoids water.'}
 ],
 objective:()=> 'Cross the flooded shrine and light the amber beacon at K6.',
 objectiveTiles:()=>[glassfen.goal],
 actionLabel:()=> 'Light the beacon',
 canSignal:s=>s.at===glassfen.goal,
 signal(s){s.result='win';return 'The amber beacon is alight'},
 outcome:(s,saved)=>saved.result==='win'&&s.at===glassfen.goal?'win':null
};

export function createRules(board,mission){
 const {cell,field,home,goal,oldIds,near,dist,elevation,coords}=board;
 function configure(s,profile,snapshot=false){
  const jobId=job(profile?.job)?.id||'warden';
  const loadout={job:jobId,
   active:skill(profile?.active)?.type==='active'?profile.active:'',
   trait:skill(profile?.trait)?.type==='trait'?profile.trait:'',
   weapon:item(profile?.weapon)?.slot==='weapon'?profile.weapon:'sword',
   shield:item(profile?.shield)?.slot==='shield'?profile.shield:'sun'};
  // A victory grants its seal to the next deployment. Keep the formation
  // that actually fought the battle on the completed board and its replay.
  const saved=snapshot?profile?.calls:s.loadout?.calls;
  const calls=snapshot||s.result?seals.map(a=>a.id).filter(id=>Array.isArray(saved)&&saved.includes(id)):bossCalls(profile);
  if(calls.length)loadout.calls=calls;
  const charge={...s.charge};
  for(const id of artIds){
   const n=battleArt(id).uses;
   charge[id]=cap(charge[id],0,n,n);
  }
  // Assignments don't replenish charges. The opening reserve follows the
  // equipped trait while preparing and freezes after the first command.
  let reserve=!!s.reserve;
  if(preparing(s)){
   const on=loadout.trait==='reservoir';
   if(on!==reserve){
    for(const k of ['lightning','ember','frost'])charge[k]=Math.max(0,charge[k]+(on?1:-1));
    reserve=on;
   }
  }
  return deploy({...s,loadout,charge,reserve,ward:!!s.ward},profile);
 }
 const spells=['lightning','frost','ember','lantern'];
 const guards=['parry','dodge','counter'];
 const unitNames={mara:'Mara',...Object.fromEntries(mission.enemies.map(f=>[f.id,f.name]))};
 const orders=mission.orders??{};
 const own=(o,k)=>Object.hasOwn(o,k);
 const valid=id=>typeof id==='string' && cell(id)?.id===id;
 const clone=x=>structuredClone(x);
 const alive=e=>e.hp>0;
 const cap=(n,lo,hi,base=lo)=>Number.isInteger(n)?Math.min(hi,Math.max(lo,n)):base;
 function start(profile=null){
  const base={version:2,turn:1,at:home,hp:35,max:35,
   foes:mission.enemies.map(f=>({...f,max:f.hp})),charge:{lightning:3,frost:2,ember:2,lantern:2},guard:null,light:0,poison:0,
  ice:{},fire:{},steam:{},rune:false,moved:false,acted:false,result:null};
  if(board.id)base.road=board.id;
  mission.init?.(base);
  return profile?configure(base,profile):deploy(base,null);
 }

 const tileId=id=>valid(id)?id:typeof id==='string'&&own(oldIds,id)?oldIds[id]:null;
 // Rebuild from known fields so old saves keep their progress and cannot inject UI text.
 function restore(raw){
  if(typeof raw==='string'){try{raw=JSON.parse(raw)}catch{return start()}}
  const saved=raw?.s??raw;
  if(!tileId(saved?.at)||!Number.isInteger(saved.turn)||!Array.isArray(saved.foes)||!Number.isInteger(saved.hp))return start();
  if(saved.road!==board.id||saved.boss)return start();
  const s=start();
  if(board.id&&!s.foes.every(f=>saved.foes.some(entry=>entry?.id===f.id)))return s;
  // A starting hazard may already have burned out, thawed or dispersed.
  s.fire={};s.ice={};s.steam={};
  s.turn=cap(saved.turn,1,1e8);
  s.at=tileId(saved.at);s.hp=cap(saved.hp,0,s.max);
  s.moved=saved.moved===true;s.acted=saved.acted===true;
  s.guard=s.acted&&guards.includes(saved.guard)?saved.guard:null;
  s.rune=saved.rune===true;
  s.poison=cap(saved.poison,0,2);
  s.light=saved.light>s.turn?cap(saved.light,0,s.turn+5):0;
  const salts=Number.isSafeInteger(saved.saltsUsed)&&saved.saltsUsed>0?saved.saltsUsed:0;
  for(const key of spells)s.charge[key]=cap(saved.charge?.[key],0,s.charge[key]+(key==='lightning'?1:0)+(key!=='lantern'&&saved.reserve?1:0)+(['lightning','frost'].includes(key)?salts:0),s.charge[key]);
  for(const key of ['fire','ice','steam'])for(const [id,until] of Object.entries(saved[key]??{})){
   const at=tileId(id);
   if(at&&Number.isInteger(until)&&until>s.turn)s[key][at]=Math.min(until,s.turn+2);
  }
  // Older saves could keep steam cover beneath freshly frozen floodwater.
  for(const id of Object.keys(s.ice))delete s.steam[id];
  const occupied=new Set([s.at]);
  s.foes=s.foes.filter(foe=>{
   const f=saved.foes.find(entry=>entry?.id===foe.id);
   if(!f)return false; // Legacy encounters may not have a sentry.
   const at=tileId(f.at)??foe.at;
   foe.hp=cap(f.hp,0,foe.max,foe.max);
   foe.at=at;
   if(foe.hp){
    // A previous map used separate names for a few positions now sharing a tile.
    if(occupied.has(at))foe.at=field.filter(x=>x.kind!=='~'&&!occupied.has(x.id))
     .sort((a,b)=>dist(at,a.id)-dist(at,b.id))[0].id;
    occupied.add(foe.at);
   }
   return true;
  });
  mission.restore?.(s,saved);
  s.result=!s.hp?'loss':mission.outcome(s,saved);
  restoreParty(s,saved,cell,field);
  if(saved.loadout&&job(saved.loadout.job)){
   s.reserve=saved.reserve===true;s.ward=saved.ward===true;
   for(const id of artIds)s.charge[id]=saved.charge?.[id];
   return configure(s,saved.loadout,true);
  }
  return s;
 }

 const weather=sky;
 const storm=s=>sky(s).storm;
 const wet=(s,id)=>!s.ice[id]&&(cell(id)?.kind==='~'||(storm(s)&&cell(id)?.kind==='='));
 const cover=(s,id=s.at)=>s.steam[id]?'Steam':cell(id)?.kind==='%'?'Shelter':null;
 const foeAt=(s,id)=>s.foes.find(f=>alive(f)&&f.at===id);
 const reach=(s,key='lightning')=>{
  const tile=cell(s.at);
  if(key.startsWith('move-'))return s.allies?.find(a=>a.id===key.slice(5))?.stride??3;
  if(key.startsWith('art-'))return s.allies.find(a=>a.id===key.slice(4))?.range??0;
  if(key==='move')return calling(s,'duelist')?4:3;
  if(key==='sunburst')return 4;
  if(rite(key))return rite(key).range;
  if(key==='lunge')return 2;
  if(key==='tempest')return 20;
  if(key==='jump')return 2;
  if(!spells.includes(key)||key==='lantern')return key==='strike'||key==='bash'?1:0;
  const base=(key==='lightning'?5:4)+(calling(s,'cantor')?1:0);
  return base+(tile.level>=3?1:0)+(tile.kind==='^'?1:0)+(s.light?1:0)-(weather(s).weather!=='Clear'&&!s.light?1:0);
 };
 function describe(s,id=s.at){
  if(!valid(id))return '';
  const t=cell(id);
  if(s.ice[id])return 'Ice · safe passage';
  if(s.fire[id])return 'Fire · 3 HP per turn';
  if(cover(s,id))return cover(s,id)+(s.light?' · exposed':' · hidden at range');
  if(wet(s,id))return 'Water · conducts lightning';
  if(t.kind==='+'&&!s.rune)return 'Rune · +6 HP and +1 lightning';
  if(t.kind==='^')return 'Lookout · +2 spell range';
  if(t.level>=3)return t.name+' · +1 spell range';
  return t.name;
 }

 // Breadth first paths use only physical connections, never the gap between
 // neighboring high and low tiles. Loop order supplies a stable tie break.
 function paths(from,budget,passable){
  const q=[from],seen={[from]:[from]};
  for(let i=0;i<q.length;i++){
   const a=q[i],path=seen[a];if(path.length>budget)continue;
   for(const id of cell(a).links)if(!own(seen,id)&&passable(id)){
    seen[id]=path.concat(id);q.push(id);
   }
  }
  return seen;
 }
 function waterArea(s,id,budget){
  if(!wet(s,id))return [id];
  return Object.keys(paths(id,budget,to=>wet(s,to)));
 }
 function canLand(s,id){return !wet(s,id)&&!foeAt(s,id)&&!allyAt(s,id)}
 function adjacent(a,b){return cell(a).links.includes(b)}
 function flammable(s,id){return !storm(s)&&['r','='].includes(cell(id).kind)}
 function legalSpell(s,key,id){
  if(key==='lantern')return id===s.at&&!s.light;
  if(dist(s.at,id)>reach(s,key))return false;
  if(key==='lightning')return !!foeAt(s,id)||wet(s,id);
  if(key==='frost')return wet(s,id)||!!s.fire[id]||mission.renewIce&&s.ice[id]===s.turn+1;
  if(key==='ember')return !!s.ice[id]||(!s.fire[id]&&flammable(s,id));
  return false;
 }
 function targets(s,key){
  const out={};
  if(s.result||typeof key!=='string')return out;
  if(key.includes('-'))return party.targets(s,key)??out;
  if(key==='end'){out[s.at]=[s.at];return out}
  if(key==='move'||key==='jump'){
   if(s.moved)return out;
   if(key==='move')return party.walk(s,s.at,reach(s,key));
   if(!wet(s,s.at)&&cell(s.at).level<3&&!bonus(s,'vault'))return out;
   for(const {id} of field){
    const d=dist(s.at,id),drop=elevation(s.at,id);
    if(d>0&&d<=2&&drop>=-1&&drop<=3&&canLand(s,id))out[id]=[s.at,id];
   }
   return out;
  }
  if(s.acted)return out;
  if(artIds.includes(key)){
   const kit=s.loadout;
   if(!s.charge[key]||!knowsArt(kit,key))return out;
   if(rite(key))return artTargets(s,key,s.foes,dist);
   if(key==='vesna'||key==='rally'||key==='sanctuary'||(key==='tempest'||key==='harvest')&&s.foes.some(alive))out[s.at]=[s.at];
   if(key==='sunburst')for(const f of s.foes)if(f.hp&&dist(s.at,f.at)<=4)out[f.at]=[f.at];
   if(key==='lunge')for(const f of s.foes){
    if(!f.hp||dist(s.at,f.at)!==2)continue;
    const landing=cell(s.at).links.find(id=>canLand(s,id)&&adjacent(id,f.at));
    if(landing)out[f.at]=[s.at,landing];
   }
   return out;
  }
  if(guards.includes(key)||key==='beacon'&&mission.canSignal?.(s))out[s.at]=[s.at];
  if(key==='strike'||key==='bash')for(const e of s.foes){
   if(e.hp&&adjacent(s.at,e.at))out[e.at]=[e.at];
  }
  if(spells.includes(key)&&s.charge[key]>0)for(const {id} of field){
   if(legalSpell(s,key,id))out[id]=[id];
  }
  return out;
 }

 const event=(kind,actor,from,to)=>({kind,actor,from,to,hits:[],damage:[],defeated:[],tiles:[to],text:''});
 const party=battleParty({cell,field,dist,paths,wet,foeAt,canHit:(_,f)=>f.hp>0,damage,event});
 function damage(s,e,id,amount){
  if(hurtAlly(s,e,id,amount))return;
  const u=id==='mara'?s:s.foes.find(f=>f.id===id);
  if(!u||!u.hp)return;
  if(id!=='mara')amount+=force(s,e,u,dist);
  if(amount<=0)return;
  if(id==='mara'){
   const source=e.kind==='counter'?e.attack:e.kind;
   amount=incoming(s,e,source,amount);
   amount-=aegis(s,source);if(amount<=0)return;
   if(source==='burn'&&bonus(s,'fireproof')||source==='lightning'&&bonus(s,'grounded'))return;
   if(['spear','charge','arrow'].includes(source)){
    if(calling(s,'warden'))amount--;
    if((source==='arrow'&&s.loadout?.shield==='mirror')||(source!=='arrow'&&s.loadout?.shield==='kite'))amount-=2;
    if(amount<=0)return;
   }
  }
  const actual=Math.min(amount,u.hp);
  u.hp-=actual;
  e.hits.push(id);e.damage.push({id,amount:actual,at:u.at});
  if(!u.hp){
   e.defeated.push(id);
   if(id==='mara')s.result='loss';
   else if(bonus(s,'mercy')&&s.hp){
    const n=Math.min(4,s.max-s.hp);s.hp+=n;
    e.heal=(e.heal||0)+n;
   }
  }
 }
 function damageText(e){
  return e.damage.map(({id,amount})=>(unitNames[id]??allyName(id))+(e.defeated.includes(id)?' defeated':' −'+amount+' HP')).join(' · ');
 }
 function rune(s,e){
  if(s.rune||cell(s.at).kind!=='+')return;
  s.rune=true;
  const heal=Math.min(6,s.max-s.hp);
  s.hp+=heal;s.charge.lightning++;
  e.heal=(e.heal||0)+heal;
  e.text='Rune awakened · '+(e.heal?'+'+e.heal+' HP · ':'')+'+1 lightning';
 }
 function attack(s,e){
  const enemy=foeAt(s,e.to),above=elevation(s.at,e.to)>0;
  if(e.kind==='strike'){
   damage(s,e,enemy.id,8+(above?2:0)+(['sabre','vesper'].includes(s.loadout?.weapon)?2:0));
   const rites=e.heal,blade=mend(s,e);
   const recovery=rites&&blade?' · Last Rites and Vesperbrand +'+e.heal+' HP':blade;
   e.text=(above?'Downhill strike · ':'')+damageText(e)+recovery;
   return;
  }
  const a=cell(s.at),b=cell(e.to),to=near(e.to,b.col-a.col,b.row-a.row);
  const push=to&&to!==s.at&&!allyAt(s,to)&&elevation(e.to,to)>=0;
  const other=to&&foeAt(s,to);
  const slam=!push||!!other;
  damage(s,e,enemy.id,5+(above?2:0)+(slam?3:0));
  if(push&&other)damage(s,e,other.id,3);
  if(!slam&&enemy.hp){
   e.push={id:enemy.id,from:e.to,to};enemy.at=to;e.tiles.push(to);
  }
  if(push&&other)e.tiles.push(other.at);
  e.text=(slam?'Collision · ':e.push?'Push to '+to+' · ':'')+damageText(e);
 }
 function cast(s,e){
  const id=e.to;
  s.charge[e.kind]--;
  if(e.kind==='lantern'){
   const n=bonus(s,'longlight')?5:3;s.light=s.turn+n;e.text='Lantern · longer range, no cover for '+n+' turns';return;
  }
  if(e.kind==='lightning'){
   e.tiles=waterArea(s,id,Infinity);
   for(const f of s.foes)if(f.hp&&e.tiles.includes(f.at))damage(s,e,f.id,(wet(s,f.at)?9:7)+power(s)+(calling(s,'storm')?3:0));
   for(const a of s.allies)if(a.hp&&wet(s,a.at)&&e.tiles.includes(a.at))damage(s,e,a.id,5);
   if(e.tiles.includes(s.at)&&wet(s,s.at))damage(s,e,'mara',5);
   e.text=damageText(e)||'No enemy in the current';return;
  }
  if(e.kind==='frost'&&s.fire[id]||e.kind==='ember'&&s.ice[id]){
   delete s.fire[id];delete s.ice[id];s.steam[id]=s.turn+2;
   e.text=(e.kind==='frost'?'Fire quenched':'Ice melted')+' · steam cover for 2 turns';return;
  }
  if(e.kind==='frost'){
   const span=bonus(s,'deepfreeze')?3:2;
   e.tiles=mission.renewIce&&s.ice[id]?Object.keys(paths(id,span,at=>s.ice[at]||wet(s,at))):waterArea(s,id,span);
   for(const at of e.tiles){delete s.steam[at];s.ice[at]=s.turn+2}
   e.text='Ice path · '+e.tiles.length+(e.tiles.length===1?' tile':' tiles')+' for 2 turns'+
    elemental(s,e,s.foes,damage,damageText);return;
  }
  e.tiles=[id,...cell(id).links.filter(at=>flammable(s,at)&&!s.ice[at])];
  for(const at of e.tiles){delete s.steam[at];s.fire[at]=s.turn+2}
  e.text='Fire · 3 damage each turn, 5 to '+unitNames.thorn+
   elemental(s,e,s.foes,damage,damageText,power(s));
 }
 function useArt(s,e,path){
  const key=e.kind;
  s.charge[key]--;
  if(key==='vesna')return vesnaArt(s,e,damage);
  if(key==='harvest')return harvestArt(s,e,damage);
  if(rite(key))return performArt(s,e,{foes:s.foes,cell,dist,wet,damage,report:damageText,power});
  if(key==='rally'||key==='sanctuary'){
   e.heal=Math.min(s.max-s.hp,key==='rally'?8:12);s.hp+=e.heal;
   if(key==='sanctuary')s.ward=true;else s.poison=0;
   e.text=(e.heal?'+'+e.heal+' HP · ':'')+(key==='rally'?'Cure venom':'Block the next attack');
  }else if(key==='lunge'){
   const enemy=foeAt(s,e.to);
   e.landing=path[1];e.path=path;e.tiles=[e.landing,e.to];s.at=e.landing;
   damage(s,e,enemy.id,10);
   e.text='Rush to '+e.landing+' · '+damageText(e);
   const old=e.text;rune(s,e);if(e.text!==old)e.text=old+' · '+e.text;
  }else{
   const area=key==='tempest'?s.foes.filter(alive).map(f=>f.at):[e.to,...cell(e.to).links];
   e.tiles=area;
   for(const f of s.foes)if(f.hp&&area.includes(f.at)){
    const n=key==='tempest'?(wet(s,f.at)?10:6):f.at===e.to?6:4;
    damage(s,e,f.id,n+power(s));
   }
   e.text=damageText(e);
  }
 }
 function playerAction(s,key,id,path){
  const e=event(key,'mara',s.at,id);
  if(key==='move'||key==='jump'){
   e.path=path;e.tiles=path;s.moved=true;s.at=id;
   e.text=describe(s,id);rune(s,e);return e;
  }
  s.acted=true;
  if(guards.includes(key)){
   s.guard=key;e.kind='guard';e.guard=key;
   e.text=key==='counter'?'Take half melee damage and deal '+counterOffer(s)+' back':
    key==='parry'?'Block the next melee attack':'Evade one attack and sidestep';
  }else if(key==='beacon'){
   e.text=mission.signal(s);
  }else if(artIds.includes(key))useArt(s,e,path);
  else if(spells.includes(key))cast(s,e);
  else attack(s,e);
  return e;
 }

 // Sentries shoot over low ground. A crest higher than the flight path blocks
 // vision. A shot cannot pass through an intervening steam cloud.
 function clearLine(s,from,to){
  const a=cell(from),b=cell(to),dx=b.col-a.col,dz=b.row-a.row;
  const len=Math.max(Math.abs(dx),Math.abs(dz));
  for(let k=1;k<len;k++){
   const t=k/len;
   const id=coords(Math.round(a.col+t*dx),Math.round(a.row+t*dz));
   if(s.steam[id]||cell(id)?.y>a.y+(b.y-a.y)*t+.8)return false;
  }
  return true;
 }
 function canAttack(s,e,target,from=e.at){
  if(e.id!=='extra')return adjacent(from,target.at);
  const d=dist(from,target.at);
  const r=weather(s).fog&&!s.light&&!orders.extra?.night?2:(orders.extra?.range??3)+(elevation(from,target.at)>0?1:0);
  return d<=r&&clearLine(s,from,target.at);
 }
 function stepEnemy(s,e,target,march=false){
  const archer=e.id==='extra',beast=e.id==='thorn';
  const order=orders[e.id],fog=weather(s).fog&&!s.light;
  const lag=fog&&!order?.night;
  const sight=(lag?3:order?.sight??(mission.pursuit?Infinity:archer?5:beast?6:5))+(s.light?2:0);
  const distance=dist(e.at,target.at);
  if(!march){
   if(distance>sight||cover(s,target.at)&&!s.light&&distance>1)return null;
   if(canAttack(s,e,target))return [e.at];
  }
  const canEnter=id=>!s.fire[id]&&(order?.swim||!wet(s,id)||e.id==='mire'&&(mission.wade||cell(id).kind==='='));
  const travel=(order?.pace??(beast?3:archer?1:2))+(fog&&order?.rush?1:0);
  if(!travel)return null;
  const choices=Object.values(paths(e.at,travel,id=>id!==s.at&&!allyAt(s,id)&&!foeAt(s,id)&&canEnter(id)));
  // Score via connected terrain to avoid dead ends at cliffs.
  const remaining=paths(target.at,Infinity,id=>id===e.at||canEnter(id));
  const cost=p=>{
   const id=p.at(-1),d=dist(id,target.at);
   if(!march&&canAttack(s,e,target,id))return (archer?-d:0)+p.length*.01;
   return 20+(remaining[id]?.length??field.length+d)+p.length*.001;
  };
  const best=choices.sort((a,b)=>cost(a)-cost(b))[0];
  return best.length>1?best:null;
 }
 function chooseTarget(s,e){
  const order=orders[e.id];
  let best;
  for(const target of [s,...s.allies]){
   if(!target.hp)continue;
   const path=stepEnemy(s,e,target);
   if(!path)continue;
   // Strike a reachable opponent first. A nearby ferryman can draw attacks
   // away from Mara by stepping into the front line.
   const canHit=canAttack(s,e,target,path.at(-1));
   const score=(canHit?0:20)+dist(e.at,target.at)+(target.id==='guard'?-.5:0)-
    (order?.hunt&&target.hp<target.max?4:0);
   if(!best||score<best.score)best={score,path,target,canHit};
  }
  // Pillagers hold captured stores. A defender can intercept them by
  // getting into striking range, or push them off the stores with Bash.
  if(order?.store){
   if(e.at===order.store)return best?.canHit&&best.path.length===1?best:null;
   if(!best?.canHit){
    const path=stepEnemy(s,e,{at:order.store},true);
    if(path)return {path,canHit:false};
   }
  }
  return best;
 }
 function sidestep(s){
  const choices=cell(s.at).links.filter(id=>!s.fire[id]&&canLand(s,id));
  const goals=mission.objectiveTiles(s);
  if(!choices.length||goals.includes(s.at))return s.at;
  const nearest=id=>goals.length?Math.min(...goals.map(tile=>dist(id,tile))):dist(id,goal);
  const score=id=>s.foes.filter(f=>f.hp>0&&adjacent(id,f.at)).length*5+nearest(id)-(cover(s,id)&&!s.light?3:0);
  return choices.sort((a,b)=>score(a)-score(b))[0];
 }
 function enemyAttack(s,enemy,steps,target){
  const from=enemy.at,to=target.at;
  const kind={mire:'spear',extra:'arrow',thorn:'charge'}[enemy.id];
  const attack=mission.attack?.(s,enemy,target,steps);
  const amount=attack?.amount??(kind==='arrow'?3:kind==='spear'?6:steps>=2?9:6);
  function hit(){
   const e=event(kind,enemy.id,from,to);
   if(attack?.title)e.title=attack.title;
   damage(s,e,target===s?'mara':target.id,amount);
   const landed=target.hp&&e.damage.length;
   const venom=landed&&(attack?.venom??kind==='arrow')&&(target!==s||!bonus(s,'purity'));
   if(venom)target.poison=2;
   const effect=landed&&mission.hit?.(s,e,target,{damage,wet});
   e.text=enemy.name+' · '+(damageText(e)||'Blocked')+(venom?' · Venom':'')+(effect?' · '+effect:'');
   return e;
  }
  if(target!==s)return hit();
  if(s.ward){
   s.ward=false;
   const e=event('parry','mara',to,from);
   e.attacker=enemy.id;e.origin=from;e.attack=kind;e.warded=true;e.text='Ward · attack blocked';
   return e;
  }
  const stance=s.guard;
  if(stance&&(kind!=='arrow'||stance==='dodge')){
   const e=event(stance,'mara',to,from);
   e.attacker=enemy.id;e.origin=from;e.attack=kind;s.guard=null;
   if(stance==='dodge'){
    e.to=sidestep(s);e.tiles=[e.to];if(e.to!==s.at)e.path=[s.at,e.to];s.at=e.to;
    e.text='Evaded '+enemy.name;rune(s,e);
   }else if(stance==='counter'){
    damage(s,e,enemy.id,counterPower(s));damage(s,e,'mara',amount);
    e.text=damageText(e);
   }else{
    if(bonus(s,'riposte'))damage(s,e,enemy.id,4);
    e.text='Parried '+enemy.name+(e.damage.length?' · '+damageText(e):'');
   }
   return e;
  }
  return hit();
 }
 function tick(s,id,at,kind,amount,emit){
  const e=event(kind,id,at,at);
  damage(s,e,id,amount);
  if(!e.damage.length)return;
  e.text=(kind==='burn'?'Fire · ':'Venom · ')+damageText(e);emit(e);
 }
 function endRound(s,emit){
  for(const f of s.foes){
   if(!f.hp)continue;
   if(s.fire[f.at])tick(s,f.id,f.at,'burn',f.id==='thorn'?5:3,emit);
   if(s.result)return;
   if(!f.hp)continue;
   const plan=chooseTarget(s,f);
   if(!plan)continue;
   const {path,target,canHit}=plan;
   if(path.length>1){
    const move=event('enemy-move',f.id,f.at,path.at(-1));
    move.path=path;move.tiles=path;f.at=move.to;move.text=f.name+' advances';
    mission.advance?.(s,move);emit(move);
   }
   if(canHit)emit(enemyAttack(s,f,path.length-1,target));
   if(s.result)return;
  }
  for(const a of s.allies){
   if(a.hp&&s.fire[a.at])tick(s,a.id,a.at,'burn',3,emit);
   if(a.hp&&a.poison){a.poison--;tick(s,a.id,a.at,'poison',2,emit)}
  }
  if(s.fire[s.at]&&!bonus(s,'fireproof'))tick(s,'mara',s.at,'burn',3,emit);
  if(s.result)return;
  if(s.poison){s.poison--;tick(s,'mara',s.at,'poison',2,emit)}
  if(s.result)return;
  mission.hazard?.(s,{event,damage,damageText,emit});
  if(s.result)return;
  const previous=weather(s).weather;
  if(calling(s,'saint')&&s.hp<s.max){
   const heal=event('renew','mara',s.at,s.at);
   heal.heal=Math.min(2,s.max-s.hp);s.hp+=heal.heal;heal.text='Icon Saint · +'+heal.heal+' HP';emit(heal);
  }
  s.turn++;s.guard=null;s.acted=false;s.moved=false;
  readyParty(s);
  if(s.light<=s.turn)s.light=0;
  if(storm(s)){
   for(const id of Object.keys(s.fire))s.steam[id]=s.turn+1;
   s.fire={};
  }
  for(const map of [s.steam,s.ice,s.fire])for(const id of Object.keys(map))if(map[id]<=s.turn)delete map[id];
  const sky=weather(s);
  // A hold only counts once every enemy and damage effect has resolved.
  const notice=mission.round?.(s,sky);
  if(notice||previous!==sky.weather){
   const shift=event('weather','mara',s.at,s.at);
   shift.text=notice?.text??sky.text;shift.weather=notice?.title??sky.weather;
   if(notice?.tiles)shift.tiles=notice.tiles;
   emit(shift);
  }
 }
 function issue(s,key,id=s.at){
  if(!valid(id))return null;
  const choices=targets(s,key);
  if(!own(choices,id))return null;
  const state=clone(s),events=[];
  const emit=e=>{
   // Last Rites can trigger on either side's turn. A rune or Vesperbrand
   // may already have described the total recovered on this same hit.
   if(e.heal&&e.defeated.length&&!e.text.includes('+'+e.heal+' HP'))e.text+=' · Last Rites +'+e.heal+' HP';
   if(!state.result)mission.after?.(state,e);
   e.frame=clone(state);events.push(e);
  };
  if(key==='end')endRound(state,emit);
  else if(key.includes('-'))emit(party.act(state,key,id,choices[id]));
  else emit(playerAction(state,key,id,choices[id]));
  return {state,events};
 }
 const loss=events=>events.reduce((sum,e)=>sum+e.damage.reduce((a,d)=>a+(d.id==='mara'?d.amount:0),0),0);
 function risk(s){return s.result?0:loss(issue(s,'end').events)}
 const titles={move:'Move',jump:'Leap',strike:'Strike',bash:'Shield bash',lantern:'Lantern',lightning:'Lightning',ember:'Ember',frost:'Frost',parry:'Parry',counter:'Counter',dodge:'Dodge',end:'End turn'};
 function preview(s,key,id=s.at){
  const order=issue(s,key,id);if(!order)return null;
  const e=order.events[0],victim=foeAt(s,id);
  const enemyTurn=key==='end'||order.state.result?null:issue(order.state,'end');
  const immediate=key==='end'?0:loss(order.events);
  const incoming=key==='end'?loss(order.events):loss(enemyTurn?.events??[]);
  const outcome=enemyTurn?.state??order.state;
  const lethal=outcome.result==='loss';
  const warnings=[];
  if(immediate)warnings.push('Mara −'+immediate+' HP');
  if(incoming){
   const causes={arrow:'Arrow',spear:'Spear',charge:'Charge',counter:'Counter',poison:'Venom',burn:'Fire'};
   const hits=(enemyTurn??order).events.filter(e=>e.hits.includes('mara'));
   const names=hits.map(e=>e.weather??causes[e.kind]??'Hit');
   warnings.push((names.length>2?'Enemy turn':names.join(' + '))+' −'+incoming+' HP');
  }
  if(lethal)warnings.push(mission.lossWarning?.(outcome)||'Lethal');
  const caveat=mission.warning?.(s,outcome);
  if(caveat)warnings.push(caveat);
  const allyRisk=partyRisk(s,[...order.events,...(enemyTurn?.events??[])],warnings);
  let note=e?.text??'';
  if(key==='move')note=wet(s,id)?'Wade · conductive water':(e.path.length-1)+(e.path.length===2?' step':' steps')+' · '+note;
  if(guards.includes(key)){
   const reaction=enemyTurn?.events.find(ev=>ev.kind===key&&!ev.warded);
   if(key==='dodge'&&reaction?.path){
    note='Evade '+unitNames[reaction.attacker]+' · sidestep to '+reaction.to;
    if(!s.rune&&reaction.frame.rune)note+=' · '+reaction.text;
   }else if(reaction)note=reaction.text;
   else note+=' · no trigger here';
  }
  if(key==='end')note=mission.endNote?.(s,order.state)||(incoming||allyRisk.length?'Resolve enemy actions':'No incoming damage');
  const title=key.includes('-')?party.title(s,key,id):key==='move'||key==='jump'?cell(id).name+' '+id:victim?victim.name:key==='beacon'?mission.actionLabel(s):titles[key]||battleArt(key)?.name;
  return {title,note,warning:warnings.join(' · '),risk:immediate+incoming,allyRisk,lethal,remainingHp:outcome.hp,
   path:key==='end'?[]:e.path??[],tiles:key==='end'?[]:e.tiles};
 }
 return {start,restore,configure,weather,targets,preview,issue,risk,wet,foeAt,cover,describe,reach,
  objective:mission.objective,actionLabel:mission.actionLabel,objectiveTiles:mission.objectiveTiles};
}

export const {start,restore,configure,weather,targets,preview,issue,risk,wet,foeAt,cover,describe,reach,
 objective,actionLabel,objectiveTiles}=createRules(glassfen,shrine);
