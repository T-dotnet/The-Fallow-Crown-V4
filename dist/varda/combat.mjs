// A Queen for an Hour. Both editions play the same surveys and missions.
// Edition 1 gives each fighter a move and an action in any order. Edition 2
// alternates actors through the existing three-AP initiative scheduler.
import {damage} from '../lantern/gems-core.mjs';
import {elementOf} from '../v3/weather.mjs';
import {initiative} from '../v2/acts/initiative.mjs';
import {callReason} from '../v3/summons/targeting.mjs';
import {arts,autoTarget,emit,hurt,immune,movement,renew,restore,skipWeather,venom,weatherReport} from '../v2/acts/arts.mjs';
import {castRite,commands,foes,formation,friends,isRite,occupant,party,present,ready,supportPatients,unit} from './combat-company.mjs';
import {field} from './combat-field.mjs';
import {mission} from './combat-missions.mjs';
import {patrol} from './combat-patrol.mjs';
import {collect,emptyLoot,fieldArt,fieldArts,fieldReason,fieldTargets} from './plunder.mjs';

const copy=s=>structuredClone({...s,undo:null});
const result=(state,events,summary)=>({ok:true,state,events,summary,reason:''});
const fail=(state,reason)=>({ok:false,state,reason,summary:reason,events:[]});
const context=(id,label,range,description)=>({id,label,range,description,cost:0,group:id==='end'?'end':'context'});
const hour={
 id:'hour',label:'Turn the Hour',group:'art',cost:0,range:0,
 description:'Return one fighter to the square they last moved from. Cancel an enemy’s pending attack. Free once per battle, shared by all heroes.'
};
const other=[
 context('channel','Still water',0,'Read the rune once. Restore 2 Focus to every hero and hold back the next tide.'),
 context('repair','Repair',1,'Repair a fallen span from a neighbouring step.'),
 context('undo','Undo move',0,'Return to the previous square.'),
 context('end','End round',0,'Resolve enemy warnings, standing hazards and the tide.')
];
const relay=context('relay','Pass packet',5,'Pass the names to another hero within 5 tiles. The new carrier can deliver them at the council.');

export function rules(board,edition='2'){
 const {cell,dist,goal,rune}=board;
 const terrain=field(board),quest=mission(board,terrain),enemy=patrol(board,terrain,quest);
 const player=arts(board,{...terrain,foes,interrupt:enemy.interrupt,finish,
  attackPower:(base,u,id)=>u.stones?.weapon?damage(base,id==='strike'?'basic':elementOf(id)||'physical',u.stones):base});
 const {objective,objectiveTiles,actionLabel,aiGoals}=quest;
 const {wet}=terrain;
 const second=String(edition)==='2';
 function start(profile){
  const s={...formation(board,profile),id:board.id,edition:String(edition),tactics:profile?.tactics===1?1:2,round:1,active:'mara',
   contracts:profile?.tactics===1||profile?.contracts===1?1:2,
   result:null,outcome:'',tide:0,nextTide:board.boss?0:1,broken:[],bells:[],channelled:false,
   ice:{},fire:{},steam:{},intents:[],undo:null,hourUsed:false,loot:emptyLoot()};
  enemy.deploy(s);quest.setup(s);
  for(const v of s.units)v.echo=null;
  player.register(s,profile);
  plan(s);
  return s;
 }
 function plan(s){
  enemy.plan(s);
  player.forecast(s);
 }
 function resolve(s,events,i){
  if(skipWeather(s,events,i))return;
  enemy.resolve(s,events,i);
  player.track(s);
 }
 function path(s,to){
  const u=unit(s,s.active);
  return !s.result&&u?.hp&&!u.moved?terrain.routes(s,u).get(to)?.path||[]:[];
 }
 function deck(s,u){
  const list=commands(u);
  list.splice(2,0,{...hour,uses:s.hourUsed?0:1});
  list.push(...fieldArts);
  if(board.id==='courier'&&s.carrier===u.id)list.push(relay);
  return [...list,context('beacon',actionLabel(s)||'Use',1,objective(s)),...other];
 }
 // The hour belongs to the company. It can be turned even if a fighter
 // spent their action first, and rewinds only the destination of a move.
 function blocked(s,u,o){
  if(o?.id==='harvest')return player.blocked(s,u,o)||callReason(s,o.id,foes(s).length);
  if(o?.id==='veyrahour')return player.blocked(s,u,o)||
   (s.intents.some(i=>!i.interrupted)?'':'No enemy orders left this round.');
  if(o?.id!=='hour'||s.result||!u?.hp||u.side!=='hero')return player.blocked(s,u,o);
  return s.hourUsed?'The hour has already turned.':'';
 }
 function canReturn(s,v){
  return present(v)&&v.side!=='neutral'&&!v.yielded&&v.echo&&cell(v.echo)&&
   !s.broken.includes(v.echo)&&!occupant(s,v.echo);
 }
 function legal(s,u,o){
  if(blocked(s,u,o))return [];
  const {id}=o;
  if(id==='hour')return s.units.filter(v=>canReturn(s,v)).map(v=>v.at);
  if(fieldArt(id))return fieldTargets(board,s,u,id).map(v=>v.at);
  if(id==='relay')return party(s).filter(v=>v!==u&&dist(u.at,v.at)<=o.range).map(v=>v.at);
  if(id==='move')return [...terrain.routes(s,u).keys()];
  if(id==='beacon')return quest.reachable(s,u);
  if(id==='channel')return !s.channelled&&u.at===rune?[u.at]:[];
  if(id==='repair')return s.broken.filter(p=>cell(u.at).links.includes(p));
  if(id==='undo'||id==='end'||isRite(id))return [u.at];
  if(id==='rally'||id==='dressing'||id==='oath'){
   return friends(s).filter(v=>dist(u.at,v.at)<=o.range&&
    (id==='rally'||(id==='oath'?!v.ward:v.hp<v.max||v.poison))).map(v=>v.at);
  }
  const tiles=player.legal(s,u,o);
  if(id==='ember')return tiles.filter(p=>occupant(s,p)?.side!=='neutral');
  return tiles;
 }
 function options(s,who=s.active){
  const u=unit(s,who);
  if(s.result||!u?.hp||u.side!=='hero')return [];
  return deck(s,u).flatMap(o=>{
   const empty=o.id==='hour'?'Wait for a fighter to leave a clear square.':
    fieldArt(o.id)?fieldReason(board,s,u,o.id):'Nothing in reach.';
   const why=blocked(s,u,o)||(!legal(s,u,o).length?empty:'');
   return why&&o.group==='context'?[]:[{...o,enabled:!why,reason:why}];
  });
 }
 function targets(s,id){
  if(s.result)return [];
  if(id==='select')return party(s).filter(ready).map(u=>u.at);
  const u=unit(s,s.active);
  return legal(s,u,deck(s,u).find(o=>o.id===id));
 }
 function danger(s){
  const zones={};
  if(!s.result)for(const i of [...s.intents,...quest.hazards(s)]){
   if(!i.interrupted)for(const p of i.tiles)(zones[p]??=[]).push(i);
  }
  return player.threats(s,zones);
 }
 function hint(s){
  if(!s.result&&!second&&!party(s).some(ready))return 'Check the warnings and end the round.';
  return quest.hint(s);
 }

 // The marshal surrenders. An attack can stop her, but it cannot turn
 // either winch or escort a patient in place of the company.
 function finish(s,events){
  const boss=unit(s,'boss');
  if(boss&&!boss.yielded&&boss.hp<=1){
   boss.yielded=true;
   if(!boss.hp){
    boss.hp=1;
    const hit=events.flatMap(e=>e.hits).findLast(h=>h.id==='boss'&&h.dead);
    if(hit){hit.hp=1;hit.damage--;hit.dead=false;hit.yielded=true}
   }
   emit(events,'interrupt',boss,boss.at,[boss.at],'Veyra yields',boss.id);
  }
  s.intents=s.intents.filter(i=>{
   const actor=unit(s,i.actor);
   return actor.hp&&!actor.yielded;
  });
  const end=quest.outcome(s);
  if(!end)return false;
  s.result=end==='win'?'win':'loss';
  s.outcome=s.result==='win'?objective(s):end;
  if(boss&&s.result==='win')boss.yielded=true;
  s.intents=[];s.undo=null;
  const u=unit(s,s.active);
  emit(events,s.result,u,u.at,[u.at],s.outcome);
  return true;
 }
 function advance(s,events,skipAttacks=false){
  player.track(s);
  if(!skipAttacks)for(const i of s.intents){
   resolve(s,events,i);
   if(finish(s,events))return;
  }
  venom(s,events);
  if(finish(s,events))return;
  for(const zone of quest.hazards(s)){
   const e=emit(events,'burn',null,zone.to,zone.tiles,zone.label);
   if(zone.effect==='poison')e.order='venom';
   for(const v of s.units)if(present(v)&&!v.yielded&&zone.tiles.includes(v.at)){
    if(zone.effect==='poison'&&immune(v,s))continue;
    hurt(s,e,v,zone.power,{source:zone.effect});
   }
   if(finish(s,events))return;
  }
  const fires=Object.keys(s.fire);
  if(fires.length){
   const e=emit(events,'burn',null,fires[0],fires,'Burning ground');
   for(const v of s.units)if(present(v)&&!v.yielded&&s.fire[v.at]){
    hurt(s,e,v,v.id==='thorn'||cell(v.at).kind==='reeds'?5:3);
   }
   if(finish(s,events))return;
  }
  s.tide=s.nextTide;s.nextTide=board.boss?0:(s.tide+1)%3;
  const flood=s.tide===2?board.cells.filter(c=>wet(s,c.id)).map(c=>c.id):[];
  const tide=emit(events,'tide',null,rune||goal,flood,['Low water','Rising water','High water'][s.tide]);
  tide.tide=s.tide;
  for(const p of flood)delete s.fire[p];
  for(const v of s.units)if(present(v)&&!v.wades&&flood.includes(v.at))hurt(s,tide,v,4);
  if(finish(s,events))return;
  if(player.release(s,events))return;
  for(const cover of [s.fire,s.steam,s.ice])for(const p of Object.keys(cover))if(!--cover[p])delete cover[p];
  quest.round(s,events);
  if(finish(s,events))return;
  renew(s,events);
  s.round++;s.active=party(s)[0].id;
  if(!finish(s,events))plan(s);
 }

 function order(s,events,u,o,to){
  const {id}=o;
  if(fieldArt(id))return collect(board,s,events,u,o,to,enemy.interrupt);
  if(id==='hour'){
   const fighter=occupant(s,to),origin=fighter.echo;
   const e=terrain.step(events,fighter,[to,origin],true);
   e.order='hour';e.target=fighter.id;e.caster=u.id;e.tiles=e.path.slice();
   e.cancelled=s.intents.some(i=>i.actor===fighter.id&&!i.interrupted);
   if(fighter.side==='enemy')s.intents=s.intents.filter(i=>i.actor!==fighter.id);
   e.text='Turn the Hour · '+fighter.name+' '+to+' → '+origin+' · '+
    (e.cancelled?'Attack cancelled':'HP and actions unchanged');
   s.hourUsed=true;
   player.track(s);
   return;
  }
  if(id==='relay'){
   const receiver=occupant(s,to);
   s.carrier=receiver.id;
   u.acted=true;u.face=board.aim(u.at,to);
   const e=emit(events,'ring',u,to,[u.at,to],'Pass packet · '+u.name+' → '+receiver.name+' at '+to,receiver.id);
   e.order='relay';e.signal={carrier:receiver.id};
   return;
  }
  if(movement(id)||id==='lunge')u.echo=u.at;
  if(id==='move')return player.move(s,events,u,path(s,to),id);
  if(id==='beacon')return quest.operate(s,events,u,to);
  if(isRite(id))return castRite(s,events,u,o,dist);
  if(id==='channel'){
   const e=emit(events,'ring',u,u.at,[u.at],'Still water · Party +2 Focus','channel');
   e.signal={channelled:true};u.acted=true;s.channelled=true;s.nextTide=0;
   for(const ally of party(s))restore(e,ally,0,2);
   return;
  }
  if(id==='repair'){
   u.acted=true;u.face=board.aim(u.at,to);
   s.broken=s.broken.filter(p=>p!==to);
   emit(events,'repair',u,to,[to],'Repair · '+to);
   return;
  }
  player.order(s,events,u,o,to);
  if(id==='rally')supportPatients(s,events[0]);
  enemy.checkLanes(s,events);
 }
 function summary(before,s,events,id){
  if(s.result)return s.outcome;
  if(id==='end'){
   const delta=friends(before).flatMap(u=>{
    const after=unit(s,u.id);
    if(after.safe)return [u.name+' safe'];
    const n=after.hp-u.hp;
    return !n?[]:[u.name+(!after.hp?' falls':n>0?' +'+n:' −'+-n)];
   });
   return [...delta,...weatherReport(events),objective(s)].join(' · ');
  }
  const e=events.find(e=>e.kind!=='move')||events[0],lines=[e.text];
  if(movement(id)&&danger(before)[e.to])lines.push('Targeted');
  for(const h of e.hits){
   const who=unit(s,h.id);
   if(h.dead)lines.push(who.name+' falls');
   else if(who.yielded)lines.push(who.name+' yields');
   else if(h.damage)lines.push(who.name+' −'+h.damage);
   else if(h.heal)lines.push(who.name+' +'+h.heal);
   else if(h.focus>0&&id!=='channel')lines.push(who.name+' +'+h.focus+' Focus');
  }
  if(events.some(a=>a.kind==='interrupt'&&a.actor!=='boss'))lines.push('Interrupted');
  if(events.some(a=>a.kind==='break'))lines.push('Span falls');
  if(e.mist)lines.push('Steam cover');
  return lines.join(' · ');
 }
 function apply(state,id,to){
  if(state.result)return fail(state,'This battle has ended.');
  if(id==='select'){
   const selected=party(state).find(v=>v.id===to||v.at===to);
   if(!ready(selected))return fail(state,'Choose a hero with an order left.');
   const next=state.active===selected.id?state:{...copy(state),active:selected.id};
   return result(next,[],selected.name);
  }
  const actor=unit(state,state.active),o=deck(state,actor).find(a=>a.id===id);
  const why=blocked(state,actor,o);
  if(why)return fail(state,why);
  if(id==='undo')return result(copy(state.undo),[],'Move undone');
  if(id!=='end'){
   const tiles=legal(state,actor,o);
   if(to==null&&(autoTarget(o)||isRite(id)||id==='channel'||id==='beacon'))to=tiles[0];
   if(!tiles.includes(to))return fail(state,id==='move'?'Cannot reach that square.':'Choose a highlighted target.');
  }
  const s=copy(state),events=[];
  if(id==='end')advance(s,events);
  else{
   const u=unit(s,s.active);
   order(s,events,u,o,to);
   quest.respond?.(s,events,u,o,to);
   if(s.tactics===2)enemy.respond(s,events,id);
   if(movement(id))s.undo=copy(state);
   if(!finish(s,events)&&id!=='hour'&&!ready(u))s.active=party(s).find(ready)?.id||(u.hp?u:party(s)[0]).id;
  }
  if(id==='hour'){
   const [e]=events;
   return {...result(s,events,e.text),target:e.actor,tile:e.from,echo:e.to,cancelled:e.cancelled};
  }
  if(fieldArt(id)){
   const [e]=events;
   return {...result(s,events,summary(state,s,events,id)),target:e.target,tile:e.to,loot:{...e.loot}};
  }
  return player.report(result(s,events,summary(state,s,events,id)));
 }
 const base={start,options,targets,apply,preview:(s,id,to)=>apply(s,id==='round'?'end':id,to),
  path,wet,danger,hint,objective,objectiveTiles,actionLabel,aiGoals,spiritForecast:player.spiritForecast,
  turns:{resolve,finish,advance,plan}};
 const game=second?initiative(base):base;
 // Ask the edition's resolver. After an attack the same hero can have
 // a move left in V1 or enough AP to collect a hide in V2.
 function fieldHint(s){
  if(!s.result){
   const budget=second&&unit(s,s.active).ap===1?'1 AP left · ':'';
   if(s.contracts===2&&board.id==='courier'&&s.carrier===s.active&&!game.targets(s,'beacon').length){
    const pass=game.targets(s,'relay');
    const chase=s.intents.some(i=>i.order==='chase'&&!i.interrupted);
    if(pass.length)return budget+'Pass packet to '+pass.join(' or ')+(chase?' to stop the chase.':'.');
   }
   if(s.contracts===2&&board.id==='salvage'&&game.targets(s,'beacon').length)return budget+quest.hint(s);
   const hide=game.targets(s,'skin')[0];
   const theft=hide?[]:game.targets(s,'steal');
   if((hide||theft.length)&&!game.targets(s,'beacon').length){
    if(s.contracts===2&&board.id==='toll'){
     const captain=unit(s,'mire');
     if(theft.includes(captain.at))return 'Arts · Steal at '+captain.at+(captain.shieldState==='intact'?
       ' · Take his shield first, then his sword.':' · Take his sword for '+goal+'. He still fights.');
    }
    return budget+'Arts · '+(hide?'Take hide at '+hide:'Steal at '+theft.join(' or '))+'.';
   }
  }
  return game.hint(s);
 }
 // A fresh Act III launch always uses its edition, even with no town save.
 return {...game,hint:fieldHint,start:second?(profile={})=>game.start(profile||{}):start};
}
