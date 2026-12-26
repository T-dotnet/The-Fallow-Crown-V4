import {readyReaction,defend,guardTip} from '../v5/reactions.mjs';
import {armPatrol,collect,plunder} from './plunder.mjs';
import {encounter,unit,squad,arms,nests,birdParts,standing,final} from './roster.mjs';
import {damage,attackElement} from './gems-core.mjs';
import {honours,callFor} from './honours.mjs';
import {victory,settleLord,useSite} from '../v3/heroic/rules.mjs';
import {ways} from './steps.mjs';
import {threats} from './intents.mjs';
import {byId,limits} from './story.mjs';
import {swallow} from '../siege/fields/bloom-rules.mjs';
import * as depths from '../dungeon/rules.mjs';
import * as errand from './village-tactics.mjs';
import {fireproof,reduction,techniques,network,wet as water} from './callings.mjs';
import {endurance,sharpen,toughen} from '../trials/hard.mjs';
import {registerWeather,trackWet,soaked} from '../v3/weather.mjs';
import {summonSpirit,releaseSpirits,spiritName} from '../v3/spirits.mjs';
import {weatherArts} from './weather-arts.mjs';

const snap=structuredClone;
const unique=list=>[...new Set(list)];
const age=table=>{for(const q of Object.keys(table))if(--table[q]<=0)delete table[q]};
// A swallowed hero is still alive. If the others fall, advance through
// the empty party phases until the lily releases them or time runs out.
const lost=s=>!s.units.some(u=>u.side==='hero'&&u.hp>0)||s.round>s.limit;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const freeOrder=s=>s.turnOrder==='party';
const heroSlots=s=>s.units.filter(u=>u.side==='hero').map(u=>u.id);
const ready=s=>freeOrder(s)&&!s.result?squad(s).filter(u=>u.ap&&s.timeline.includes(u.id)):[];
const interrupts=order=>['bash','hook','pin','river'].includes(order);
const strength=(order,base,q,u)=>order==='hammer'&&u.at!==q?5:base;

export function rules(b){
 const id=b.id,bird=id==='firebird',late=final(id);
 const under=b.dungeon;
 const enemies=under?[...(b.boss?[...arms,'boss']:[]),...under.foes.map(u=>u.key)]:b.boss?[...arms,'boss']:['mire','extra','thorn'];
 const wet=(s,q)=>water(b,s,q);
 const sky=weatherArts(b,wet);
 const step=ways(b,sky.blocked),hazard=threats(b,step);
 const school=techniques(b,step,{hit,heal,brand,soaked:(s,u)=>soaked(s,b,u,wet)});
 function thaw(s){
  if(id!=='rimeway')return;
  s.frozen=b.crossings.flatMap((row,i)=>s.round%2===i||s.bells.includes(b.sluices[i])?row:[]);
  s.broken=b.causeway.filter(q=>!s.frozen.includes(q));
 }
 function conditions(s){
  trackWet(s,b,wet);
  if(sky.raining(s))s.fire={};
 }
 const declare=s=>sharpen(s,hazard.plan(s));
 function schedule(s){
  const heroes=heroSlots(s),alive=key=>unit(s,key).hp>0&&!unit(s,key).swallowed;
  // Keep the original initiative slots, including the places vacated by
  // fallen companions. In party order all surviving heroes go first.
  const sequence=freeOrder(s)?[...heroes,...enemies]:
   enemies.flatMap((key,i)=>heroes[i]?[heroes[i],key]:[key]);
  s.timeline=sequence.filter(alive);
  if(bird)s.timeline.push(...nests.filter(key=>alive(key)&&!unit(s,key).egg));
  s.intents=declare(s);
 }
 function start(profile={}){
  const s=honours(encounter(b,profile),profile);
  if(profile.fieldArts)armPatrol(s);
  if(under)depths.descend(b,s,profile.dungeon);
  toughen(s,profile);
  registerWeather(s,b,b.heroic&&!under?{weatherVersion:1,spiritVersion:profile.spiritVersion,reactions:profile.reactions}:profile);
  // The deployment, not the current menu, determines how its orders replay.
  // Untagged journals in either edition predate free party order.
  if(under||!b.heroic&&freeOrder(profile))s.turnOrder='party';
  if(unit(s,'mara').uses?.vesna&&!s.calls.includes('vesna'))s.calls.unshift('vesna');
  conditions(s);thaw(s);schedule(s);return s;
 }
 function targets(s,order){
  return order==='select'?ready(s).map(u=>u.at):step.targets(s,order);
 }
 function floor(s,u){
  if(b.heroic)return u.id==='boss'&&step.sealed(s)?u.hp:0;
  if(u.id!=='boss'||!late)return 0;
  if(step.sealed(s))return u.hp;
  return endurance(s,limits[id]);
 }
 // Every number in a target card comes from the same calculation as the hit.
 const melee=(v,u)=>(['Hammer','Hammerfall','Gore','Bite','Hook','Bastion','Winch','Reaper','Judgment','The Crown'].includes(v.technique)||v.close)&&step.near(v.at,u.at);
 function amount(s,u,base,element,source={},bonus=0){
  if(!u?.hp)return 0;
  let n=damage(base,element,source,u)+bonus;
  if(n<=0||u.ward)return 0;
  if(under&&source.at)n=Math.max(1,n+depths.slope(b,source.at,u.at));
  if(under&&source.side==='hero'&&depths.shelled(b,s,u))n=Math.ceil(n*2/3);
  if(source.side==='hero')n+=u.shieldState==='broken'?3:u.shieldState==='stolen'?2:0;
  if(u.loadout&&source.side==='enemy')n=Math.max(0,n-reduction(s,u,!melee(source,u)));
  if(u.guard)n=Math.ceil(n*.38);
  if(u.side==='hero'){
   if(u.relic==='rampart')n-=3;
   if(b.cell(u.at).kind==='shelter')n-=2;
  }
  return clamp(n,0,u.hp-floor(s,u));
 }
 function hit(s,u,base,element,source,order){
  const effect=sky.adjust(s,order,u,element,source);
  if(effect)element=effect.element;
  const n=amount(s,u,base,element,source,effect?.bonus);
  const h={id:u.id,at:u.at,to:u.at,hp:u.hp-n,damage:n,guarded:!!(u.ward||u.guard),dead:u.hp<=n,element:attackElement(element,source)};
  u.ward=false;u.hp=h.hp;
  sky.resolve(s,u,h,effect);
  if(!u.hp){
   if(u.frozen)u.frozen=false;
   s.intents=s.intents.filter(x=>x.actor!==u.id);
   s.timeline=s.timeline.filter(key=>key!==u.id);
  }
  return h;
 }
 function heal(u,n){
  const amount=Math.min(n,u.max-u.hp);u.hp+=amount;
  return {id:u.id,at:u.at,to:u.at,hp:u.hp,damage:-amount,dead:false};
 }
 function brand(s,tiles){
  if(sky.raining(s))return;
  for(const q of tiles){
   if(s.ice[q]||wet(s,q)||b.crossings?.flat().includes(q)){
    delete s.ice[q];s.steam[q]=2;
   }else s.fire[q]=2;
  }
 }
 function settle(s,emit){
  if(s.result)return;
  if(under)depths.settle(b,s,emit,{hit,brand,scale:n=>endurance(s,n)});
  else if(b.heroic)settleLord(b,s,emit);
  else if(bird){
   for(const key of nests){
    const u=unit(s,key);
    if(!u.hp&&u.egg&&!u.cracked){
     u.cracked=true;
     emit({kind:'shatter',actor:key,from:u.at,to:u.at,tiles:[u.at],text:u.name+' broken'});
    }
   }
   const body=unit(s,'boss');
   if(body.hp===0){
    const egg=s.units.find(u=>u.egg&&u.hp);
    if(egg){
     egg.hp=0;egg.cracked=true;body.hp=endurance(s,22);s.eggsUsed++;
     if(!s.timeline.includes('boss')){
      // Rebirth cannot cut in front of a hero who has yet to act.
      const p=freeOrder(s)?s.timeline.findLastIndex(key=>!nests.includes(key)):s.timeline.indexOf(heroSlots(s).at(-1));
      if(p>=0)s.timeline.splice(p+1,0,'boss');
      else s.timeline.push('boss');
      s.intents.push(...declare(s).filter(x=>x.actor==='boss'));
     }
     emit({kind:'rebirth',actor:'boss',from:egg.at,to:body.at,tiles:[egg.at,body.at],hits:[{id:'boss',hp:body.hp,damage:-body.hp,at:body.at,to:body.at}],text:'The '+egg.name.toLowerCase()+' rekindles the phoenix'});
    }else s.result='win';
   }
  }else if(late){
   if(!step.sealed(s)&&unit(s,'boss').hp===endurance(s,limits[id])){
    if(id==='daybreak'){s.breached=true;emit({kind:'breach',actor:'boss',from:b.spawn.boss,to:b.home,tiles:[...b.controls],text:'The Crown opens'})}
    s.result='win';
   }
  }else if(b.contract){
   if(s.bells.includes(b.goal))s.result='win';
   else if(errand.loss(b,s))s.result='loss';
  }else if(step.remaining(s).length===0)s.result='win';
  if(!s.result&&lost(s))s.result='loss';
  if(s.result){
   s.undo=null;s.timeline=[];s.intents=[];
   const f=b.boss?b.spawn.boss:s.bells.at(-1)||b.home;
   const loss=b.contract&&errand.loss(b,s)||(s.round>s.limit?'Time ran out':'The company fell');
   const win=under?depths.victory(b):b.heroic?victory(id):id==='daybreak'?'The river is free':byId(id).title+' · Victory';
   emit({kind:s.result,actor:b.boss?'boss':s.active,from:f,to:f,text:s.result==='loss'?loss:win});
  }
 }
 function interact(s,a,q,emit){
  // Stay facing what was just worked, as after a blow or a spell.
  if(q!==a.at)a.face=b.aim(a.at,q);
  if(under)return depths.useSite(b,s,a,q,{hit,heal},emit);
  if(b.heroic)return useSite(b,s,a,q,{hit,heal,thaw},emit);
  const verb=step.verb(s,q),tiles=[q],hits=[];
  s.bells.push(q);
  let kind='use',text=b.cell(q).name+' · '+verb;
  if(b.contract)text=errand.interact(b,s,q);
  else if(id==='quarry'){
   kind='fracture';
   const site=b.cell(q);
   for(const c of b.cells)if(c.id!==q&&c.row===site.row&&Math.abs(c.level-site.level)<=1&&c.kind!=='shelter')tiles.push(c.id);
   for(const u of s.units)if(u.hp&&u.id!==a.id&&tiles.includes(u.at))hits.push(hit(s,u,u.side==='hero'?4:17,'physical',a));
   text='The fault opens · '+s.bells.length+'/3';
  }else if(id==='rimeway'){
   thaw(s);
   const index=b.sluices.indexOf(q);
   if(index>=0){tiles.push(...b.crossings[index]);text='Ice secured · '+q}
   else text='Cutter rescued · '+q;
  }else if(id==='stormlift'){
   s.charged.push(q);
   kind='charge';text=q===b.hoist?'The lift is grounded':'Relay lit · '+s.bells.length+'/3';
   if(q!==b.hoist){
    tiles.push(...b.cell(q).edges);
    for(const u of step.foes(s))if(tiles.includes(u.at))hits.push(hit(s,u,8,'physical',a));
   }
  }else if(id==='seedvault'){
   s.evacuated++;text='Ferry away · +3 HP at the dam';
  }else if(id==='daybreak'){
   const arm=unit(s,arms[b.controls.indexOf(q)]);
   if(arm.hp){tiles.push(arm.at);hits.push(hit(s,arm,12,'physical',a))}
   text='Keystone free · '+s.bells.length+'/2';
  }
  emit({kind,order:'use',actor:a.id,from:a.at,to:q,hits,tiles,text});
 }
 function pattern(s,a,order,q){
  const call=callFor(order);
  if(call){
   const allies=['bastion','harbour','deluge'].includes(order);
   const targets=allies?squad(s):step.foes(s);
   const base=({vesna:b.boss?4:5,harvest:b.boss?5:7,river:16,summon:11,kamen:12,iney:10,volnya:15,hunger:18})[order]||0;
   return {tiles:targets.map(x=>x.at),targets,base,element:call.element||(order==='summon'?'fire':'physical'),call};
  }
  const tiles=order==='storm'?network(b,s,q):['ember','frost','mend','hammer'].includes(order)?step.zone(q):[q];
  const base=({ember:12,pin:10,frost:11,mend:11,tonic:16,bash:8,hook:8,hammer:11,dressing:10,
   storm:wet(s,q)||s.steam[q]?10:7})[order]??a.power;
  const element=({ember:'fire',pin:'storm',frost:'ice',storm:'storm',bash:'physical',hook:'physical',hammer:'physical'})[order]||'basic';
  return {tiles,base,element};
 }
 function art(s,a,option,q,emit){
  const {id:order,label}=option;
  const {tiles,targets,base,element,call}=pattern(s,a,order,q);
  let hits=[],ap=0;
  const healing=['tonic','mend','harbour','dressing'].includes(order);
  if(call){
   s.calls=s.calls.filter(x=>x!==order);
   if(order==='summon')s.call=false;
   if(base)hits=targets.map(u=>school.echo(s,a,order,u,base,element));
  }
  if(order==='hunger'){
   const drain=hits.reduce((sum,h)=>sum+h.damage,0);
   if(drain>0){
    const need=v=>v.max-v.hp;
    const [hurt]=squad(s).sort((a,b)=>need(b)-need(a));
    if(hurt&&need(hurt))hits.push(heal(hurt,Math.min(24,drain)));
    a.ap+=1;ap=1;
   }
  }else if(call?.heroic){
   for(const v of squad(s)){
    if(order==='kamen')v.ward=true;
    if(order==='iney')hits.push(heal(v,10));
    if(order==='volnya'){
     const focus=Math.min(2,v.maxFocus-v.focus);
     v.focus+=focus;
     hits.push({id:v.id,at:v.at,to:v.at,damage:0,hp:v.hp,dead:false,focus});
    }
   }
  }else if(order==='deluge'){
   hits=squad(s).map(u=>heal(u,8));unit(s,'mara').ward=true;
  }else if(order==='veyrahour'){
   s.intents=s.intents.filter(x=>x.actor==='field'||x.kind==='launch'||x.kind==='dive');
   for(const x of s.intents)if(x.kind==='dive'&&x.actor==='boss'){x.power=0;x.tiles=[];x.name='Safe landing'}
  }else if(order==='vesna'){
   const mara=unit(s,'mara'),hp=a.uses?.vesna?7:5;
   if(mara.uses?.vesna)mara.uses.vesna=0;
   hits.push(...squad(s).map(u=>heal(u,hp)));
   mara.ward=true;
  }else if(healing){
   if(order==='tonic')s.supplies--;
   if(order==='harbour')s.fire={};
   hits=squad(s).filter(u=>tiles.includes(u.at)).map(u=>heal(u,order==='harbour'?15:base));
  }else if(order==='bastion'){
   for(const u of squad(s))u.ward=true;
  }else if(order==='oath'){
   standing(s,q).ward=true;
  }else{
   // Judge every splash target on the ground it occupied before this cast.
   if(!call)for(const u of step.foes(s))if(tiles.includes(u.at))hits.push(hit(s,u,strength(order,base,q,u),element,a,order));
   if(order==='ember')brand(s,tiles);
   if(order==='frost')for(const tile of tiles){
    if(s.fire[tile]){delete s.fire[tile];s.steam[tile]=2}
    s.ice[tile]=2;
   }
   if(order==='storm'&&tiles.includes(a.at))hits.push(hit(s,a,5,'physical'));
   if(interrupts(order)&&!b.boss){
    if(sky.applies(s,order))for(const h of hits)if(s.intents.some(x=>x.actor===h.id))h.interrupted=true;
    s.intents=s.intents.filter(x=>!hits.some(h=>h.id===x.actor));
   }
   if(order==='summon'){
    const fallen=s.units.find(u=>u.side==='hero'&&!u.hp);
    if(fallen){
     // A former position can have flooded or acquired a new occupant.
     const legal=b.cells.filter(c=>!step.blocks(s,c.id)&&!standing(s,c.id));
     legal.sort((p,r)=>b.dist(p.id,fallen.at)-b.dist(r.id,fallen.at));
     if(legal.length){
      fallen.at=legal[0].id;fallen.ap=0;
      hits.push(heal(fallen,Math.ceil(fallen.max/2)));
     }
    }
   }
   if(order==='strike')a.focus=Math.min(a.maxFocus,a.focus+1);
  }
  if(call&&base)school.recover(a,hits);
  if(q!==a.at)a.face=b.aim(a.at,q);
  const stopped=order==='veyrahour'?step.foes(s).map(u=>u.id):[];
  emit({stopped,kind:call?'summon':order,actor:a.id,order,from:a.at,to:q,hits,tiles,element:attackElement(element,a),
   ...(ap?{ap}:{}),text:ap?label+' · +1 AP':label});
 }
 function cast(s,a,option,to,emit){
  const id=option.id;
  if(plunder(id)){
   const result=collect(s,id,to,(u,n)=>hit(s,u,n,'physical',a,id));
   return emit({kind:id,order:id,actor:a.id,from:a.at,to,tiles:[to],...result});
  }
  const action=a.loadout&&id!=='tonic'&&!s.calls.includes(id)?school.cast:art;
  action(s,a,option,to,e=>{
   if(sky.applies(s,id))sky.describe(e);
   emit(e);
  });
 }
 function invoke(s,a,option,to,emit){
  if(!sky.applies(s,option.id)||option.id==='strike')return cast(s,a,option,to,emit);
  // Test the untouched terrain once. Give the caster its own impact
  // frame before the hovering spirit appears, even on a killing blow.
  const rolled={...s};
  const birth=summonSpirit(rolled,b,option.id,to,wet,[],a);
  cast(s,a,option,to,emit);
  if(birth){s.spirits=rolled.spirits;emit(birth)}
 }
 function spirits(s,emit){
  releaseSpirits(s,b,emit,(target,power,spirit,event)=>{
   event.power=power;
   return hit(s,target,power,spirit.element,spirit);
  },()=>settle(s,emit));
 }
 // Use the same armour, guards, health floors and retargeting as the
 // real neutral turn. Hovering never reserves a movement square.
 function spiritForecast(s){
  if(!s.spirits?.length||s.result)return [];
  const list=[];
  spirits(snap(s),e=>{
   if(e.kind==='spiritStrike')list.push({...e.spirit,from:e.from,to:e.to,
    target:e.target,power:e.power,damage:e.hits[0].damage});
  });
  return list;
 }
 function danger(s){
  const risk=hazard.danger(s);
  if(s.spirits?.length)for(const {to,damage,friendly} of spiritForecast(s))if(!friendly&&damage)risk[to]=(risk[to]||0)+damage;
  return risk;
 }
 function finishPreview(s,order,q,text,tiles){
  if(!s.spirits?.length)return {text,tiles};
  // An enemy can move closer, shove a hero or die before the neutral
  // turn. Forecast only the strikes this order would actually resolve.
  const resolved=apply(s,order,q).events.filter(e=>e.kind==='spiritStrike');
  return {text:[text,...resolved.map(e=>e.text)].join(' · '),tiles,spiritHits:resolved.flatMap(e=>e.hits)};
 }

 function enemy(s,x,emit){
  const u=unit(s,x.actor);
  if(u&&x.path?.length){
   // A hero can intercept an advancing foe by occupying its intended landing.
   const path=[];
   for(const key of x.path){
    if(standing(s,key)||step.blocks(s,key))break;
    path.push(key);
   }
   if(path.length){
    const from=u.at;u.at=path.at(-1);u.face=b.aim(from,u.at);
    emit({kind:'move',actor:u.id,from,to:u.at,path:[from,...path],tiles:path,text:u.name+' advances'});
   }
   if(x.kind==='advance'||u.at!==x.from&&b.dist(u.at,x.to)>u.range)return;
  }
  if(x.kind==='advance')return;
  const victims=squad(s).filter(h=>x.tiles.includes(h.at));
  const blast=x.kind==='gust',to=blast||x.kind==='hook'?hazard.force(s,x):{};
  const counters=[];
  const hits=[];
  for(const v of victims){
   const close=u&&melee(u,v);
   const reaction=u&&defend(v,!close,x.power);
   const h=reaction||hit(s,v,x.power,x.element,u);
   if(reaction)h.element=attackElement(x.element,u);
   // A trained fighter retains the usual adjacent riposte on later blows.
   if((close&&v.guard&&v.loadout)||(reaction&&step.range(v,v.at,u.at)))counters.push(v);
   if(to[v.id]&&!h.dead&&!reaction){
    h.to=to[v.id];v.at=h.to;
   }
   hits.push(h);
  }
  const collapse=id==='kiln'&&x.actor==='field';
  if(collapse)s.buried.push(x.to);
  if(x.kind==='launch')s.airborne=true;
  if(x.kind==='dive'&&x.actor==='boss'){
   s.airborne=false;
   brand(s,x.tiles);
  }
  if(x.brand)brand(s,x.tiles);
  if(blast)brand(s,unique([...x.tiles,...hits.map(h=>h.to)]));
  if(u&&!b.boss&&u.at!==x.to)u.face=b.aim(u.at,x.to);
  const text=collapse?x.name+' · '+b.cell(x.to).name+' cut off':x.name;
  emit({...x,from:u?.at||x.from,hits,text:text+(hits.length?' · '+hits.map(h=>h.reaction||(h.damage?'−'+h.damage:'Blocked')).join(' · '):x.power&&!collapse?' · Miss':'')});
  if(x.bite)swallow(s,hits,emit);
  if(x.aid&&u?.hp){
   const kin=unit(s,x.aid);
   if(kin?.hp){
    const h=heal(kin,u.power);kin.ward=true;
    emit({kind:'mend',order:'feed',actor:u.id,from:u.at,to:kin.at,tiles:[kin.at],hits:[h],text:u.name+' mends and wards '+kin.name});
   }
  }
  if(x.siphon&&u?.hp){
   const taken=hits.reduce((sum,h)=>sum+h.damage,0);
   if(taken&&u.hp<u.max){
    const h=heal(u,taken);
    emit({kind:'mend',order:'feed',actor:u.id,from:u.at,to:u.at,tiles:[u.at],hits:[h],text:u.name+' feeds · +'+(-h.damage)+' HP'});
   }
  }
  if(x.drain&&u?.hp){
   const drained=hits.reduce((sum,h)=>sum+h.damage,0);
   if(hits.every(h=>h.reaction==='Dodge')){
    const recoil=hit(s,u,x.drain,'physical');
    emit({kind:'interrupt',order:'starve',actor:u.id,from:u.at,to:u.at,tiles:[u.at],hits:[recoil],
     text:(under?'The King goes hungry':'The wolf starves')+' · −'+recoil.damage+' HP'});
   }else if(drained&&u.hp<u.max){
    const restored=heal(u,Math.min(drained,x.drain));
    emit({kind:'mend',order:'feed',actor:u.id,from:u.at,to:u.at,tiles:[u.at],hits:[restored],
     text:(under?'The King feeds':'The wolf feeds')+' · +'+(-restored.damage)+' HP'});
   }
  }
  for(const counter of counters){
   if(!u.hp||(s.reactions&&!step.foes(s).includes(u)))break;
   if(counter.hp&&!counter.swallowed)school.cast(s,counter,{id:'counter',label:'Counter'},u.at,emit);
  }
 }
 function beginTurn(u,emit){
  delete u.reaction;
  if(u.guard){u.guard=false;emit.lower?.(u.id)}
  if(u.light)u.light--;
  if(u.relic==='seedvault')heal(u,4);
  if(u.loadout?.job==='saint'&&u.hp<u.max){
   const h=heal(u,2);
   emit({kind:'mend',order:'recovery',actor:u.id,from:u.at,to:u.at,tiles:[u.at],hits:[h],text:'Icon Saint · +'+(-h.damage)+' HP'});
  }
 }
 function newRound(s,emit){
  for(const env of s.intents.filter(x=>x.actor==='field')){enemy(s,env,emit);settle(s,emit);if(s.result)return}
  if(s.spirits?.length){spirits(s,emit);if(s.result)return}
  trackWet(s,b,wet);
  age(s.fire);age(s.ice);age(s.steam);
  s.round++;s.tide=id==='seedvault'||id==='mooring'?Math.min(2,Math.floor(s.round/2)):(s.round-1)%3;
  conditions(s);
  if(lost(s)||b.contract&&errand.loss(b,s)){settle(s,emit);return}
  if(bird)for(const key of nests){
   const u=unit(s,key);
   if(u.hp&&u.egg&&--u.hatch===0){
    Object.assign(u,{egg:false,power:5,technique:'Spark',tactic:'A young firebird strikes from its perch.',name:u.name.replace('egg','chick')});
    emit({kind:'hatch',actor:key,from:u.at,to:u.at,tiles:[u.at],text:u.name+' hatches'});
   }
  }
  if(under){depths.newRound(b,s,emit);settle(s,emit);if(s.result)return}
  if(id==='rimeway'){
   const was=s.frozen;thaw(s);
   const vanished=was.filter(q=>s.broken.includes(q)),hits=[];
   for(const u of s.units.filter(u=>u.hp&&vanished.includes(u.at))){
    const bank=b.cells.filter(c=>!b.causeway.includes(c.id)&&!standing(s,c.id)&&c.kind!=='water').sort((a,c)=>b.dist(a.id,u.at)-b.dist(c.id,u.at))[0];
    const h=hit(s,u,5,'ice');h.to=u.at=bank.id;hits.push(h);
   }
   if(vanished.length)emit({kind:'thaw',actor:'field',from:vanished[0],to:vanished.at(-1),tiles:vanished,hits,text:'The ice gives way'});
   settle(s,emit);if(s.result)return;
  }
  for(const u of squad(s)){
   u.ap=u.maxAP;u.moved=false;u.acted=false;
   if(u.lunged)delete u.lunged;
   // The entire party readies once. Re-selecting a fighter cannot refresh
   // their relic, shorten Lantern or grant another start-of-turn heal.
   if(freeOrder(s))beginTurn(u,emit);
  }
  schedule(s);
 }
 function finishTurn(s,a,emit){
  a.ap=0;a.acted=true;s.undo=null;
  if(a.hp&&s.fire[a.at]&&!fireproof(a)&&!sky.raining(s)){
   const h=hit(s,a,4,'fire');
   emit({kind:'burn',actor:a.id,from:a.at,to:a.at,tiles:[a.at],hits:[h],text:'Burn · −'+h.damage});
   settle(s,emit);if(s.result)return;
  }
  s.timeline=s.timeline.filter(key=>key!==a.id);
 }
 function advance(s,emit,endRound){
  const round=s.round;
  finishTurn(s,unit(s,s.active),emit);
  // Dead actors leave the queue immediately. Turn order never grants two
  // activations to a revived hero in the same round.
  while(!s.result){
   if(!s.timeline.length){newRound(s,emit);if(s.result)return}
   const key=s.timeline[0],u=unit(s,key);
   if(!u?.hp){s.timeline.shift();continue}
   s.active=key;
   if(u.side==='hero'){
    if(endRound&&round===s.round){finishTurn(s,u,emit);continue}
    if(!freeOrder(s))beginTurn(u,emit);
    return;
   }
   const x=s.intents.find(x=>x.actor===key);
   s.intents=s.intents.filter(y=>y.actor!==key);
   if(u.frozen){
    u.frozen=false;
    emit({kind:'interrupt',order:'freeze',actor:key,from:u.at,to:u.at,tiles:[u.at],text:u.name+' · Frozen · turn skipped'});
   }else if(x)enemy(s,x,emit);
   s.timeline=s.timeline.filter(k=>k!==key);
   settle(s,emit);
  }
 }
 // Both the targeting card and Auto already have a legal option. Resolve
 // its hits on a copy before building any player-facing forecast text.
 function forecastCast(s,option,q){
  const copy=snap(s);
  let event;
  cast(copy,unit(copy,s.active),option,q,e=>{event=e});
  return event;
 }
 function preview(s,order,q){
  if(!s||s.result)return {text:'',tiles:[]};
  const a=unit(s,s.active),x=step.option(s,order);
  const blank=text=>({text,tiles:[]});
  if(!x?.enabled)return blank(x?.reason||step.hint(s));
  if(!q&&x.tiles.length===1)q=x.tiles[0];
  if(!x.tiles.includes(q))return blank(order==='move'?step.hint(s):x.label+' · Choose a target');
  const price=x.cost+' AP',at=b.cell(q);
  if(plunder(order)){
   const {text,hits}=forecastCast(s,x,q);
   const loss=hits.length?' · −'+hits[0].damage+' HP':'';
   return {text:text+loss+' · '+price,tiles:[q],hits};
  }
  if(order==='move'||order==='jump'){
   const risks=s.intents.filter(o=>o.tiles.includes(q)).map(o=>o.name);
   if(s.spirits?.length){
    const position={...s,units:s.units.map(u=>u===a?{...u,at:q}:u)};
    for(const x of spiritForecast(position))if(x.target===a.id){
     risks.push(spiritName(x.element)+(x.damage?' −'+x.damage+' HP':' · protected'));
    }
   }
   const burn=s.fire[q]&&!fireproof(a)&&!sky.raining(s);
   if(id==='rimeway'&&s.frozen.includes(q)&&!s.bells.includes(b.sluices[b.crossings.findIndex(row=>row.includes(q))]))risks.push('Thaws next round');
   const label=step.stations(s).find(c=>step.near(q,c));
   const desc=risks.length||burn?[...risks,...(burn?['Burn']:[])].join(' · '):label?step.verb(s,label)+' within reach':at.name;
   const tiles=order==='jump'?[q]:step.path(s,q);
   const dodge=s.reactions&&order==='move'&&tiles.length===1?'Dodge ready vs ranged · ':'';
   return {text:q+' · '+dodge+desc+' · '+price,tiles};
  }
  if(order==='guard')return finishPreview(s,order,q,s.reactions?guardTip:a.loadout?'Brace against wind, reduce damage and counter adjacent melee attacks.':'Brace against wind and reduce damage until your next turn.',[a.at]);
  if(order==='end')return finishPreview(s,order,q,freeOrder(s)?'End the party’s round. All remaining AP expire and enemies act.':'Pass to the next fighter. Unspent AP will expire.',[]);
  if(order==='undo')return blank('Return to '+q+' · Recover 1 AP');
  if(order==='use'){
   if(!b.heroic&&!under)return {text:x.label+' · '+at.name+' · '+price,tiles:[q]};
   // A sigil keeps its secret until it is touched.
   if(under?.answer.length)return {text:at.name+' · '+x.label+' · '+price,tiles:[q]};
   const copy=snap(s),events=[],emit=e=>events.push(e);
   interact(copy,unit(copy,a.id),q,emit);
   if(under)depths.settle(b,copy,emit,{hit,brand,scale:n=>endurance(copy,n)});
   else settleLord(b,copy,emit);
   return {...events[0],text:[...events.map(e=>e.text),price].join(' · ')};
  }
  if(sky.applies(s,order))return sky.preview(s,x,q,forecastCast(s,x,q));
  const {tiles,base,element,call}=pattern(s,a,order,q);
  if(call?.heroic){
   const copy=snap(s),caster=unit(copy,a.id);
   caster.focus-=x.focus;caster.ap-=x.cost;
   let event;
   art(copy,caster,x,q,e=>{event=e});
   const report=event.hits.filter(h=>h.damage>0).map(h=>h.at+' −'+h.damage+' HP');
   if(order==='hunger'){
    for(const h of event.hits)if(h.damage<0)report.push(unit(s,h.id).name+' +'+(-h.damage)+' HP');
    if(event.ap)report.push('+1 AP');
    return {...event,text:[...report,price].join(' · ')};
   }
   const aid=order==='kamen'?'Ward party':order==='iney'?'Heal party up to 10 HP':'Party +2 Focus';
   return {...event,text:[...report,aid,price].join(' · ')};
  }
  if(call&&base&&a.loadout){
   // A single echo can have different power at every distance. Include
   // the caster's net recovery and any ally returned by the Phoenix.
   const copy=snap(s);
   let hits;
   art(copy,unit(copy,a.id),x,q,e=>{hits=e.hits});
   const report=hits.filter(h=>h.damage||unit(s,h.id).side==='enemy').map(h=>{
    const v=unit(s,h.id);
    return (v.side==='hero'?v.name.split(' ')[0]:h.at)+' '+(h.damage>0?'−'+h.damage:h.damage<0?'+'+(-h.damage):'0')+' HP';
   });
   if(order==='vesna')report.push('Ward Mara');
   if(order==='river'&&!b.boss)report.push('Silence');
   if(report.length)return {text:report.join(' · '),tiles};
  }
  if(call)return {text:x.description||call.effect,tiles};
  if(a.loadout&&order!=='tonic')return school.preview(s,x,q);
  if(order==='oath')return {text:'Ward '+standing(s,q).name+' against the next hit · '+price,tiles};
  if(['mend','tonic','dressing'].includes(order)){
   return {text:'Restore up to '+base+' HP · '+price,tiles};
  }
  const affected=step.foes(s).filter(u=>tiles.includes(u.at));
  const target=affected.find(u=>u.at===q)||affected[0];
  if(!target)return {text:(s.fire[q]?'Douse the fire at ':'Freeze water at ')+q,tiles};
  const dealt=u=>amount(s,u,strength(order,base,q,u),element,a);
  const n=dealt(target);
  const text=n?target.name+' · −'+n+' HP · '+(n===target.hp?'Defeat':price):'Protected · '+step.objective(s);
  const others=affected.filter(u=>u!==target);
  const extra=others.map(u=>u.name+' −'+dealt(u));
  if(order==='storm'&&tiles.includes(a.at))extra.push(a.name+' −'+amount(s,a,5,'physical')+' HP');
  if(interrupts(order)&&!b.boss&&s.intents.some(x=>x.actor===target.id))extra.push('Interrupt');
  return {text:[text,...extra].join(' · '),tiles,damage:n,element:attackElement(element,a)};
 }
 function apply(original,order,to,frames=true){
  const fail=reason=>({ok:false,state:original,events:[],reason,summary:reason});
  if(!original||original.id!==id||!!original.heroic!==!!b.heroic||original.result)return fail('Battle over');
  if(order==='select'){
   if(!freeOrder(original))return fail('It’s '+unit(original,original.active).name+'’s turn.');
   const available=ready(original),hero=available.find(u=>u.id===to||u.at===to);
   if(!hero)return fail('Choose a hero with AP left.');
   // Keep the unselected heroes in formation order. Consecutive selections
   // can then be journalled as one, even when returning to the first hero.
   const state=snap(original);
   state.active=hero.id;state.undo=null;
   state.timeline=[hero.id,...available.filter(u=>u!==hero).map(u=>u.id),
    ...original.timeline.filter(key=>unit(original,key).side==='enemy')];
   return {ok:true,state,events:[],summary:hero.name};
  }
  const x=step.option(original,order);
  if(!x?.enabled)return fail(x?.reason||'Unknown order');
  const s=snap(original),a=unit(s,s.active),events=[];
  const emit=e=>{
   if((e.kind==='move'&&e.order!=='undo')||e.hits?.some(h=>h.at!==h.to)||e.order==='summon')trackWet(s,b,wet);
   const event={order:e.kind,hits:[],tiles:[],...e};
   if(frames)event.frame=snap(s);
   events.push(event);
  };
  // A guard runs out with no order of its own. The clip before it takes
  // the shield down, and the frame it leaves behind has it down already.
  emit.lower=id=>{
   const last=events.at(-1);
   if(!last)return;
   (last.lower??=[]).push(id);
   if(frames)last.frame.units.find(u=>u.id===id).guard=false;
  };
  if(!to)to=order==='tonic'&&x.tiles.includes(a.at)?a.at:x.tiles.length===1?x.tiles[0]:undefined;
  if(!x.tiles.includes(to))return fail('Choose a valid tile');
  const from=a.at;
  a.ap-=x.cost;a.focus-=x.focus;
  if(order!=='undo')s.undo=null;
  if(order==='move'||order==='jump'){
   const path=order==='jump'?[to]:step.path(original,to);
   s.undo={id:a.id,at:a.at,face:a.face,focus:a.focus,path};
   if(a.wetUntil!=null)s.undo.wetUntil=a.wetUntil;
   if(order==='jump')s.undo.jump=true;
   if(b.cell(to).kind==='rune')a.focus=Math.min(a.maxFocus,a.focus+1);
   readyReaction(s,a,order,path.length);
   a.moved=true;a.face=b.aim(path.at(-2)||a.at,to);a.at=to;
   emit({kind:'move',order,actor:a.id,from,to,path:[from,...path],tiles:path,text:a.name+' · '+to});
  }else if(order==='undo'){
   delete a.reaction;
   const prev=s.undo,path=[prev.at,...prev.path.slice(0,-1)].reverse();
   Object.assign(a,{at:prev.at,moved:false,face:prev.face,focus:prev.focus,ap:a.ap+1});s.undo=null;
   if(prev.wetUntil!=null)a.wetUntil=prev.wetUntil;
   else delete a.wetUntil;
   emit({kind:'move',order,actor:a.id,from,to,path:[from,...path],tiles:path,text:'Move undone'});
  }else if(order==='guard'||order==='end'){
   if(order==='guard'){readyReaction(s,a,order);a.guard=true;a.focus=Math.min(a.maxFocus,a.focus+1)}
   emit({kind:order,actor:a.id,from,to,text:order==='guard'?a.name+' braces':freeOrder(s)?'End round':'End turn'});
  }else if(order==='use')interact(s,a,to,emit);
  else invoke(s,a,x,to,emit);
  settle(s,emit);
  if(!s.result&&(!a.hp||a.ap<=0||order==='end'))advance(s,emit,order==='end'&&freeOrder(s));
  return {ok:true,state:s,events,summary:events.map(e=>e.text).join(' · ')};
 }
 // Comparing positions on a large siege board only needs outcomes. Avoid
 // copying every unit for every animation beat at every possible square.
 const project=(s,id,to)=>apply(s,id,to,false);
 return {start,apply,project,preview,forecastCast,wet,...step,...hazard,danger,targets,spiritForecast,board:b};
}
