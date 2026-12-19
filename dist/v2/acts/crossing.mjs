// One V2 combat resolver for Glassfen, campaign roads and contracts.
// Board functions are bound per encounter. The party, attacks, forecasts,
// animation events and undo rules are shared across every crossing.
import {start as choir,options as kit,danger as enemyDanger} from '../rules.mjs';

const original=choir();
const heroes=original.units.filter(u=>u.side==='hero');
const orders=new Map(heroes.map(u=>[u.id,kit(original,u.id)
 .filter(o=>o.group!=='context'&&o.id!=='end')
 .map(({id,label,group,cost,description,range})=>({id,label,group,cost,range,
  description:id==='bash'?'Hit for 6 through a shield and cancel the foe’s warning.':description}))]));
export function crossingRules(board,mission){
const {cell,cells,dist,aim,goal,spawn,bridges,causeway}=board;
const rune=board.rune||cells.find(c=>c.kind==='rune')?.id;
const special=[
 ['beacon',mission?'Interact':'Light beacon',0,mission?'Use the marked objective.':'Raise the amber flame at K6 to guide the boats home.'],
 ['channel','Still water',0,'Read the rune at '+rune+'. The next tide stays low and the party regains 2 Focus. Once per battle.'],
 ['repair','Repair',1,'Rebuild an adjacent timber span.'],
 ['undo','Undo move',0,'Return to the previous square.'],
 ['end','End turn',0,'Resolve enemy orders, burning ground and the tide.']
].map(([id,label,range,description])=>({id,label,range,description,cost:0,group:id==='end'?'end':'context'}));
const names=Object.fromEntries([...special,...[...orders.values()].flat()].map(o=>[o.id,o.label]));
const free=id=>id==='end'||id==='guard'||id==='undo';
const unit=(s,id)=>s.units.find(u=>u.id===id);
const occupant=(s,p)=>s.units.find(u=>u.hp&&u.at===p);
const heroesUp=s=>s.units.filter(u=>u.hp&&u.side==='hero');
const enemies=s=>s.units.filter(u=>u.hp&&u.side==='enemy');
const ready=u=>u?.hp&&(!u.moved||!u.acted);
const gain=(u,n=1)=>{u.focus=Math.max(0,Math.min(u.maxFocus,u.focus+n))};
const copy=s=>structuredClone({...s,undo:null});
const cross=p=>[p,...cell(p).edges];
const water=(id,tide)=>cell(id)?.kind==='water'||tide===2&&causeway.includes(id);
const wet=(s,p)=>!s.ice[p]&&(water(p,s.tide)||s.broken.includes(p));
const solid=(s,p)=>!!cell(p)&&!s.broken.includes(p);
const passable=(s,u,p)=>solid(s,p)&&(u.id!=='thorn'||u.swim||!wet(s,p));
const cost=(s,u,p)=>u.id!=='mire'&&wet(s,p)?2:1;
const conducts=(s,id)=>wet(s,id)||!!s.steam[id];

function enemy(id,name,hp,move,range,power){
 const traits=mission?.patrol[id];
 if(traits)({name,hp,move,range,power}=traits);
 return {...traits,id,name,hp,max:hp,kind:id,at:spawn[id],side:'enemy',move,range,power,focus:0,maxFocus:0,
  face:0,guard:false,moved:false,acted:false};
}
function start(){
 const s={round:1,tide:0,nextTide:1,active:'mara',result:null,undo:null,
  broken:[],bells:[],ice:{},fire:{},steam:{},intents:[],beacon:false,channelled:false,
  units:[...heroes.map(u=>({...u,at:spawn[u.id],face:aim(spawn[u.id],goal)})),
   enemy('mire','Fen Warden',28,2,3,10),enemy('extra','Ridge Sentry',15,0,7,6),
   enemy('thorn','Thornback',24,3,3,9)]};
 mission?.init(s);
 plan(s);
 return s;
}

// One weighted search supplies player paths and the two beast approaches.
// During a hunt a hero may be the last step, never an intermediate one.
function routes(s,u,limit=u.move,hunt=false){
 const open=[{at:u.at,cost:0,path:[u.at]}],seen=new Map([[u.at,open[0]]]);
 while(open.length){
  open.sort((a,b)=>a.cost-b.cost);
  const a=open.shift();
  if(a!==seen.get(a.at))continue;
  for(const id of cell(a.at).links){
   const other=occupant(s,id);
   const ally=mission&&u.side==='hero'&&other?.side==='hero';
   if(!passable(s,u,id)||other&&!ally&&!(hunt&&other.side==='hero'))continue;
   const price=a.cost+cost(s,u,id);
   if(price>limit||price>=(seen.get(id)?.cost??Infinity))continue;
   const step={at:id,cost:price,path:[...a.path,id]};
   seen.set(id,step);
   if(!other||ally)open.push(step);
  }
 }
 seen.delete(u.at);
 if(mission&&u.side==='hero')for(const ally of heroesUp(s))seen.delete(ally.at);
 return seen;
}
function path(s,id){
 const u=unit(s,s.active);
 return !s.result&&u?.hp&&!u.moved?routes(s,u).get(id)?.path||[]:[];
}

// A missing span leaves open, conductive water. Ice insulates its square.
function circuit(s,id){
 const group=new Set([id]);
 if(conducts(s,id))for(const p of group)for(const near of cell(p).links){
  if(conducts(s,near))group.add(near);
 }
 return [...group];
}

const deck=u=>[...(orders.get(u.id)||[]),...special];
function disabled(s,u,o){
 if(s.result)return 'This battle has ended.';
 if(!u?.hp||u.side!=='hero')return 'Choose a standing hero.';
 if(!o)return 'This hero does not know that order.';
 if(o.id==='undo')return s.undo&&s.active===u.id?'':'No move to undo.';
 if(o.id==='end')return '';
 if(o.id==='move')return u.moved?'Already moved.':'';
 if(u.acted)return 'Already acted.';
 if(u.focus<o.cost)return 'Needs '+o.cost+' Focus.';
 if(o.id==='beacon'&&!(mission?mission.canSignal(s,u):u.at===goal))return mission?objective(s):'Stand on K6 to light the beacon.';
 if(o.id==='channel'&&(s.channelled||u.at!==rune))return s.channelled?'The rune is spent.':'Stand on '+rune+' to read the rune.';
 return '';
}
function legal(s,u,o){
 if(disabled(s,u,o))return [];
 const {id,range}=o;
 if(id==='move')return [...routes(s,u).keys()];
 if(free(id)||id==='channel'||id==='beacon')return [u.at];
 if(id==='repair')return s.broken.filter(p=>cell(u.at).links.includes(p));
 const within=p=>dist(u.at,p)<=range;
 if(id==='rally')return heroesUp(s).map(v=>v.at).filter(within);
 if(id==='frost'||id==='ember')return cells.map(c=>c.id).filter(p=>
  within(p)&&solid(s,p)&&(id==='frost'||occupant(s,p)?.side!=='hero'));
 const foes=enemies(s).map(v=>v.at);
 if(id==='storm')return [...new Set(foes.flatMap(p=>circuit(s,p)))].filter(within);
 if(id==='bash'||id==='strike'&&u.range===1)return foes.filter(p=>cell(u.at).links.includes(p));
 return foes.filter(within);
}
function targets(s,id){
 if(id==='select')return s.result?[]:heroesUp(s).filter(ready).map(u=>u.at);
 const u=unit(s,s.active);
 return u?legal(s,u,deck(u).find(o=>o.id===id)):[];
}
function options(s,actorId=s.active){
 const u=unit(s,actorId);
 if(!u?.hp||u.side!=='hero'||s.result)return [];
 return deck(u).flatMap(o=>{
  const reason=disabled(s,u,o)||(!legal(s,u,o).length?'Nothing in reach.':'');
  if(reason&&o.group==='context')return [];
  if(o.id==='beacon'&&mission)return [{...o,label:mission.actionLabel(s),description:objective(s),enabled:true,reason:''}];
  return [{...o,enabled:!reason,reason}];
 });
}
function danger(s){
 const zones=enemyDanger(s);
 if(!s.result)for(const hazard of mission?.hazards(s)||[]){
  for(const at of hazard.tiles)(zones[at]??=[]).push(hazard);
 }
 return zones;
}
function objective(s){
 if(mission)return mission.objective(s);
 return s.result==='win'?'The amber beacon shines':s.result==='loss'?'The crossing fell':'Light the beacon at K6';
}
function hint(s){
 const u=unit(s,s.active);
 if(s.result)return objective(s);
 if(mission)return mission.hint(s,u,targets,danger(s));
 if(!heroesUp(s).some(ready))return 'Check the marked attacks, then end the turn.';
 if(targets(s,'beacon').length)return 'Light the beacon now to bring the boats home.';
 if(targets(s,'channel').length)return 'Read the F3 rune to hold back the flood and restore Focus.';
 if(targets(s,'repair').length)return 'Repair the timber span from this bank.';
 if(s.round===1&&!u.acted){
  if(u.id==='mara'&&path(s,'F6').length)return 'Move to F6, then Guard to parry the Warden.';
  if(u.id==='mara'&&u.moved)return 'Guard now, or switch to Ivo to interrupt the Sentry.';
  if(u.id==='ivo'&&path(s,'C7').length)return 'Move to C7 and Pin the Sentry on D3.';
  if(targets(s,'pin').includes('D3'))return 'Pin D3 to stop the fire arrow.';
  if(u.id==='sela'&&path(s,'E6').length)return 'Move to E6 and cast Frost on H6.';
  if(targets(s,'frost').includes('H6'))return 'Freeze H6 to interrupt the Warden at I6.';
 }
 if(!u.moved&&path(s,goal).length&&!u.acted)return 'Step onto K6 and keep your action for the beacon.';
 if(!u.moved&&danger(s)[u.at])return 'Leave the marked lane, interrupt the attack or Guard.';
 if(s.nextTide===2&&water(u.at,2)&&!s.ice[u.at])return 'Freeze your footing or leave the causeway before high water.';
 return 'Reach K6 with an action left. The high road passes the F3 rune.';
}

// Enemy orders commit to a set of squares for a whole player phase.
// A new hole may shorten a charge, but cannot redirect it onto a hero.
function approach(s,f){
 const party=heroesUp(s);
 const distance=p=>f.store?dist(p,f.store):Math.min(...party.map(u=>dist(p,u.at)));
 const all=[...routes(s,f,Infinity,true).values()];
 const route=all.sort((a,b)=>distance(a.at)-distance(b.at)||a.cost-b.cost)[0];
 if(!route||distance(route.at)>=distance(f.at))return [];
 return route.path.slice(1,1+f.range);
}
function plan(s){
 s.intents=[];
 for(const f of enemies(s)){
  function tell(kind,label,to,tiles,power,description,lane=false){
   f.face=aim(f.at,to);
   s.intents.push({actor:f.id,from:f.at,kind,label,to,tiles,power,description,lane,interrupted:false});
  }
  if(mission){mission.plan(s,f,tell,()=>approach(s,f));continue}
  if(f.id==='extra'){
   const inReach=id=>dist(f.at,id)<=f.range+Number(cell(f.at).y>cell(id).y+.2);
   const nearest=heroesUp(s).filter(u=>inReach(u.at)).sort((a,b)=>
    dist(f.at,a.at)-dist(f.at,b.at)||a.hp-b.hp)[0];
   const span=bridges.find(id=>solid(s,id)&&inReach(id));
   const fire=s.round%2===1&&span;
   const to=fire||nearest?.at||span||'F6';
   if(fire||!nearest)tell('fire','Cinder arrow',to,cross(to),f.power-1,
    'The centre burns. Freeze exposed planks first to turn the flame to steam.');
   else tell('volley','Venom volley',to,cross(to),f.power,
    'An unguarded hit costs 1 Focus. Steam and stone shelters conceal you.');
   continue;
  }
  const route=approach(s,f),thorn=f.id==='thorn';
  const tiles=route.length?route:cell(f.at).links.filter(p=>passable(s,f,p)&&occupant(s,p)?.side!=='enemy');
  if(!tiles.length)continue;
  const to=route.at(-1)||tiles[0];
  if(thorn)tell('slam','Thornback rush',to,tiles,f.power,
   'Charges over dry ground and ice. Fire burns its hide for 5 HP.',!!route.length);
  else tell('cleave','Warden’s reach',to,tiles,f.power,
   'Wades two steps and thrusts along the marked lane. Guard beside him to parry.',!!route.length);
 }
}

function emit(events,kind,u,to,tiles,text,target=to){
 const e={kind,actor:u?.id||'',from:u?.at||to,to,target,tiles:[...tiles],text,hits:[]};
 events.push(e);
 return e;
}
function step(events,u,road,forced=false){
 if(road.length<2)return;
 const to=road.at(-1),e=emit(events,'move',u,to,road.slice(1),u.name+(forced?' swept to ':' → ')+to);
 e.path=[...road];e.forced=forced;
 u.face=aim(road.at(-2),to);u.at=to;
}
function silence(s,events,u){
 const warn=s.intents.find(i=>i.actor===u.id);
 if(!u.hp||!warn||warn.interrupted)return;
 warn.interrupted=true;
 emit(events,'interrupt',u,u.at,[u.at],u.name+' interrupted',u.id);
}
function shorten(s,events,warnings=s.intents){
 for(const i of warnings){
  if(!i.lane||i.interrupted)continue;
  const f=unit(s,i.actor);
  if(f.at!==i.from){silence(s,events,f);continue}
  const cut=i.tiles.findIndex(p=>!passable(s,f,p));
  if(cut===0)silence(s,events,f);
  if(cut>0){i.tiles.length=cut;i.to=i.tiles.at(-1)}
 }
}
function hit(s,e,u,power,{physical=false,dodge=false}={}){
 const shield=physical&&u.id==='mire'&&!s.intents.find(i=>i.actor===u.id)?.interrupted&&
  Math.cos(aim(u.at,e.from)-u.face)>.7;
 const force=shield?Math.max(0,power-3):power;
 const damage=dodge?0:Math.min(u.hp,u.guard?Math.floor(force/2):force);
 u.hp-=damage;
 const h={id:u.id,at:u.at,damage,heal:0,hp:u.hp,dead:!u.hp,guarded:shield||u.guard,dodged:dodge};
 e.hits.push(h);
 return h;
}
function restore(e,u,power,focus){
 const heal=Math.min(power,u.max-u.hp),before=u.focus;
 u.hp+=heal;gain(u,focus);
 e.hits.push({id:u.id,at:u.at,damage:0,heal,hp:u.hp,dead:false,guarded:false,focus:u.focus-before});
}

function ignite(s,events,e){
 const p=e.to;
 if(!solid(s,p))return;
 if(s.ice[p]||wet(s,p)){
  const mist=s.ice[p]?cross(p).filter(id=>s.ice[id]):[p];
  for(const id of mist){
   delete s.ice[id];delete s.fire[id];s.steam[id]=2;
  }
  e.mist=mist;
  if(e.kind==='ember')e.tiles=mist;
  return;
 }
 delete s.steam[p];
 if(!bridges.includes(p)){
  s.fire[p]=2;
  return;
 }
 // Sweep a standing figure onto a free landing before the boards fall.
 // A completely packed span stays intact rather than stranding a unit.
 const rider=occupant(s,p);
 if(rider){
  const bank=cell(p).links.filter(id=>passable(s,rider,id)&&!occupant(s,id))
   .sort((a,b)=>Number(wet(s,a))-Number(wet(s,b))||cell(b).y-cell(a).y)[0];
  if(!bank)return;
  step(events,rider,[p,bank],true);
 }
 s.broken.push(p);
 emit(events,'break',null,p,[p],p+' timber span fell');
}

function order(s,events,u,o,to){
 const id=o.id;
 if(id==='move'){
  step(events,u,path(s,to));
  u.moved=true;
  return;
 }
 const area=id==='frost'?cross(to).filter(p=>solid(s,p)):id==='storm'?circuit(s,to):id==='rally'?cross(to):[to];
 const ritual=id==='beacon'||id==='channel';
 const target=ritual?id:occupant(s,to)?.id||to;
 const e=emit(events,ritual?'ring':id,u,to,area,names[id]+' · '+to,target);
 u.acted=true;u.focus-=o.cost;
 if(to!==u.at)u.face=aim(u.at,to);
 if(id==='guard'){
  u.guard=true;u.moved=true;gain(u);e.text=u.name+' guards';
 }else if(id==='beacon'){
  if(mission){
   e.text=mission.signal(s,u);
   e.signal={bells:s.bells.slice(),carrier:s.carrier,fire:{...s.fire},steam:{...s.steam}};
  }
  else{s.beacon=true;e.text=u.name+' lights the amber beacon'}
 }else if(id==='channel'){
  s.channelled=true;s.nextTide=0;e.text='Still water · Next tide low';
  for(const ally of heroesUp(s))restore(e,ally,0,2);
 }else if(id==='repair'){
  s.broken=s.broken.filter(p=>p!==to);
 }else if(id==='rally'){
  for(const ally of heroesUp(s))if(area.includes(ally.at))restore(e,ally,8,ally===u?0:1);
 }else{
  const power={strike:u.power+(cell(u.at).y>cell(to).y+.2?2:0),bash:6,pin:5,
   frost:4,ember:6,storm:conducts(s,to)?10:7}[id];
  const physical=id==='pin'||id==='strike'&&u.id!=='sela';
  if(id==='strike')gain(u);
  for(const enemy of enemies(s))if(area.includes(enemy.at)){
   hit(s,e,enemy,power,{physical});
   if(['pin','bash','frost'].includes(id))silence(s,events,enemy);
  }
  if(id==='frost')for(const p of area){
   delete s.fire[p];delete s.steam[p];s.ice[p]=2;
  }
  if(id==='ember')ignite(s,events,e);
 }
 shorten(s,events);
}

function resolve(s,events,i){
 shorten(s,events,[i]);
 const f=unit(s,i.actor);
 if(!f.hp||i.interrupted)return;
 const ranged=f.id==='extra';
 if(i.lane){
  // The committed lane never follows a hero. Stop before an occupied
  // square, even if the hero moved into the path after the warning.
  const path=[f.at];
  const steps=f.store?f.move:f.id==='mire'?Math.min(f.move,(i.reach??i.tiles.length)-1):f.move;
  for(const p of i.tiles.slice(0,steps)){
   if(!passable(s,f,p)||(!mission&&p===goal)||occupant(s,p)||!cell(path.at(-1)).links.includes(p))break;
   path.push(p);
  }
  step(events,f,path);
  if(f.trail)mission.freeze(s,path.filter(id=>wet(s,id)));
 }
 if(f.at!==i.to)f.face=aim(f.at,i.to);
 const target=heroesUp(s).find(u=>u.at===i.to);
 const e=emit(events,i.kind,f,i.to,i.tiles,i.label,target?.id||i.to);
 const parries=[];
 for(const u of heroesUp(s))if(i.tiles.includes(u.at)){
  const dodge=ranged&&!!(s.steam[u.at]||cell(u.at).kind==='shelter');
  const h=hit(s,e,u,i.power+(f.effect==='sleet'&&s.ice[u.at]?3:0),{dodge});
  if(h.damage&&!u.guard&&mission)mission.onHit(s,e,f,u,{restore,shift:to=>step(events,u,[u.at,to],true)});
  if(i.kind==='volley'&&(!f.effect||f.effect==='venom')&&h.damage&&!u.guard&&u.focus){
   gain(u,-1);h.focus=-1;
  }
  if(!ranged&&u.guard&&u.hp&&cell(f.at).links.includes(u.at))parries.push(u);
 }
 if(i.kind==='fire')ignite(s,events,e);
 if(mission)mission.onAttack(s,e,f,wet);
 for(const u of parries){
  if(!f.hp)break;
  const parry=emit(events,'parry',u,f.at,[f.at],u.name+' parries',f.id);
  hit(s,parry,f,5);
 }
}

function finish(s,events){
 if(!heroesUp(s).length)s.result='loss';
 else if(mission)s.result=mission.result(s);
 else if(s.beacon)s.result='win';
 if(!s.result)return false;
 s.intents=[];s.undo=null;
 const u=unit(s,s.active);
 emit(events,s.result,u,u.at,[u.at],objective(s));
 return true;
}
const tideNames=['Low water','Water rising','High water'];
function advance(s,events){
 for(const i of s.intents){
  resolve(s,events,i);
  if(finish(s,events))return;
 }
 for(const hazard of mission?.hazards(s)||[]){
  const event=emit(events,'burn',null,hazard.tiles[0],hazard.tiles,hazard.label);
  for(const u of s.units)if(u.hp&&hazard.tiles.includes(u.at))hit(s,event,u,hazard.power);
  if(finish(s,events))return;
 }
 const fires=Object.keys(s.fire);
 if(fires.length){
  const burn=emit(events,'burn',null,fires[0],fires,mission?'Burning ground':'Fen fire');
  for(const u of s.units)if(u.hp&&s.fire[u.at]){
   hit(s,burn,u,u.id==='thorn'||cell(u.at).kind==='reeds'?5:3);
  }
  if(finish(s,events))return;
 }
 s.tide=s.nextTide;s.nextTide=(s.tide+1)%3;
 const flooded=s.tide===2?cells.filter(c=>wet(s,c.id)).map(c=>c.id):[];
 const tide=emit(events,'tide',null,mission?goal:'F5',flooded,tideNames[s.tide]);
 tide.tide=s.tide;
 for(const p of flooded)delete s.fire[p];
 for(const u of s.units)if(u.hp&&u.id!=='mire'&&flooded.includes(u.at))hit(s,tide,u,4);
 if(finish(s,events))return;
 for(const surface of [s.ice,s.steam,s.fire])for(const p of Object.keys(surface)){
  if(--surface[p]===0)delete surface[p];
 }
 for(const u of heroesUp(s)){
  u.moved=u.acted=u.guard=false;
  gain(u);
 }
 s.active=heroesUp(s)[0].id;s.round++;
 if(mission){
  const report=mission.round(s);
  if(report)tide.text+=' · '+report;
  if(finish(s,events))return;
 }
 plan(s);
}

function summary(before,s,events,id){
 if(s.result)return (s.result==='win'?'Victory':'Defeat')+' · '+objective(s);
 if(id==='end'){
  const changes=heroesUp(before).flatMap(u=>{
   const hp=unit(s,u.id).hp;
   return hp===u.hp?[]:[u.name+(hp?' −'+(u.hp-hp):' falls')];
  });
  return (changes.join(' · ')||'Party safe')+' · '+(events.find(e=>e.kind==='tide')?.text||tideNames[s.tide]);
 }
 const [action]=events,parts=[action.text],to=action.to;
 if(id==='move'){
  if(danger(before)[to])parts.push('Targeted');
  if(s.fire[to])parts.push('Fire');
  if(s.nextTide===2&&water(to,2)&&!s.ice[to])parts.push('Flood risk');
 }else if(id==='channel')parts.push('Party +2 Focus');
 else for(const h of action.hits){
  const who=unit(s,h.id).name;
  if(h.dead)parts.push(who+' falls');
  else if(h.damage)parts.push(who+' −'+h.damage+(h.guarded?' (shield)':''));
  else if(h.heal)parts.push(who+' +'+h.heal);
  else if(h.focus>0)parts.push(who+' +'+h.focus+' Focus');
 }
 if(events.some(e=>e.kind==='interrupt'))parts.push('Interrupted');
 if(events.some(e=>e.kind==='break'))parts.push('Span falls');
 if(action.mist)parts.push('Steam cover');
 return parts.join(' · ');
}

// The same pure transaction powers the HUD forecast, the animation event
// queue and live play. A rejected or cancelled order cannot spend a turn.
function apply(state,id,tile){
 const fail=reason=>({ok:false,reason,summary:reason,state,events:[]});
 const accept=(s,events,summary)=>({ok:true,state:s,events,summary,reason:''});
 if(state.result)return fail('This battle has ended.');
 if(id==='select'){
  const u=heroesUp(state).find(a=>a.id===tile||a.at===tile);
  if(!ready(u))return fail('Choose a hero with an order left.');
  const s=u.id===state.active?state:{...copy(state),active:u.id};
  return accept(s,[],u.name);
 }
 const actor=unit(state,state.active),o=actor&&deck(actor).find(a=>a.id===id);
 const why=disabled(state,actor,o);
 if(why)return fail(why);
 if(id==='undo')return accept(copy(state.undo),[],'Move undone');
 // A context button may supply its own fixed square.
 if(tile==null&&(id==='channel'||id==='beacon'))tile=actor.at;
 if(!free(id)&&!legal(state,actor,o).includes(tile)){
  return fail(id==='move'?'Cannot reach that square.':'Choose a highlighted target.');
 }
 const s=copy(state),events=[];
 if(id==='end')advance(s,events);
 else{
  const u=unit(s,s.active);
  order(s,events,u,o,id==='guard'?u.at:tile);
  s.intents=s.intents.filter(i=>unit(s,i.actor).hp);
  if(id==='move')s.undo=copy(state);
  if(!finish(s,events)&&!ready(u))s.active=heroesUp(s).find(ready)?.id||u.id;
 }
 return accept(s,events,summary(state,s,events,id));
}
return {start,targets,options,wet,path,apply,preview:apply,hint,objective,danger,
 objectiveTiles:s=>s.result?[]:mission?mission.objectiveTiles(s):[goal],
 actionLabel:s=>mission?mission.actionLabel(s):'Light beacon'};
}
