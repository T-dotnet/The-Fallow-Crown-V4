import {readyReaction} from '../../v5/reactions.mjs';
// Shared player transactions for roads and giants. Encounters supply their
// own live targets, currents and terrain effects. An animation alias is
// always recorded alongside the order that spent Focus or a provision.
import {protection,winterBonus} from '../../shrine/winter-gear.mjs';
import {vesnaHeal} from '../../shrine/jobs.mjs';
import {rite,selfRite,ritePower,addForce,armour} from '../../shrine/callings.mjs';
import {elemental,elementOf,raining,registerWeather,soaked,trackWet,weather} from '../../v3/weather.mjs';
import {sharpen,toughen} from '../../trials/hard.mjs';
import {releaseSpirits,resonance,spiritChance,spiritName,summonSpirit,disposition} from '../../v3/spirits.mjs';

const party=s=>s.units.filter(u=>u.hp&&u.side==='hero');
const occupant=(s,p)=>s.units.find(u=>u.hp&&u.at===p);
const trait=(u,id)=>u.loadout?.trait===id;
const self=['guard','lantern','sanctuary','tempest','vesna','harvest'];
const aliases={oath:'rally',dressing:'rally',hammer:'bash',hook:'strike',lantern:'rally',
 sanctuary:'rally',lunge:'strike',sunburst:'storm',tempest:'storm',vesna:'storm',harvest:'storm',
 tonic:'rally',balm:'rally',salt:'rally'};
export const movement=id=>id==='move'||id==='jump';
export const autoTarget=o=>o.group==='bag'||self.includes(o.id)||selfRite(o.id);
export const gain=(u,n=1)=>{u.focus=Math.max(0,Math.min(u.maxFocus,u.focus+n))};

export function emit(events,kind,u,to,tiles,text,target=to){
 const e={kind,actor:u?.id||'',from:u?.at||to,to,target,tiles:[...tiles],text,hits:[]};
 events.push(e);
 return e;
}
export function restore(e,u,power,focus=0){
 const heal=Math.min(power,u.max-u.hp),before=u.focus;
 u.hp+=heal;gain(u,focus);
 e.hits.push({id:u.id,at:u.at,damage:0,heal,hp:u.hp,dead:false,guarded:false,focus:u.focus-before});
}
export function reason(s,u,o){
 if(s.result)return 'This battle has ended.';
 if(!u?.hp||u.side!=='hero')return 'Choose a standing hero.';
 if(!o)return 'This hero does not know that order.';
 if(o.id==='undo')return s.undo&&s.active===u.id?'':'No move to undo.';
 if(o.id==='end')return '';
 if(movement(o.id))return u.moved?'Already moved.':'';
 if(o.group==='bag'){
  if(u.ap===0)return 'Turn over.';
  if(s.bagUsed)return 'Already used an item this round.';
  if(!(s.bag[o.id]>0))return 'Out of stock.';
  if(o.id==='salt')return u.focus===u.maxFocus?'Focus is full.':'';
  return u.hp===u.max&&!(o.id==='balm'&&u.poison)?'Health is full.':'';
 }
 if(u.acted)return 'Already acted.';
 if(o.uses===0)return 'No uses left this battle.';
 if(o.id==='lantern'&&u.light)return 'Lantern already lit.';
 return u.focus<o.cost?'Needs '+o.cost+' Focus.':'';
}

// Damage reductions apply before Guard. A blocked or evaded blow cannot
// drain Focus, inflict venom or push the defender. Hazards bypass wards.
export function hurt(s,e,u,power,{ranged,dodge=false,shield=false,source=e.kind}={}){
 const attack=ranged!==undefined;
 // A Varda guard without his shield loses frontal cover. Only a fighter's
 // direct blow exploits that opening, never the tide or city machinery.
 if(s.loot&&u.id==='mire'&&(u.shieldState==='broken'||u.shieldState==='stolen')&&
    e.order!=='prism'&&e.order!=='spill'&&s.units.some(v=>v.id===e.actor&&v.side==='hero')){
  shield=false;
  power+=u.shieldState==='broken'?3:2;
 }
 let force=shield?Math.max(0,power-3):power;
 if(u.loadout){
  const {shield:gear,job}=u.loadout;
  // Guard also sets "moved" when a hero stayed put. Equipment such as the
  // Baker's Pavise depends on movement itself, not the remaining order.
  force-=protection({...u,moved:u.travelled,ice:s.ice},attack?(ranged?'arrow':'spear'):source);
  if(s.loot&&gear==='fenhide'&&source==='poison')force=0;
  if(source==='burn'&&trait(u,'fireproof')||source==='lightning'&&trait(u,'grounded'))force=0;
  if(attack){
   force-=armour(u.loadout,{ranged,hp:u.hp,max:u.max,light:u.light});
   if(s.loot&&gear==='watchshield')force--;
   if(s.loot&&ranged&&gear==='ringguard')force-=3;
   if(job==='warden')force--;
   if(gear===(ranged?'mirror':'kite'))force-=2;
  }
 }
 const warded=attack&&force>0&&!dodge&&u.ward;
 if(warded)u.ward=false;
 const amount=Math.max(0,u.guard?Math.floor(force/2):force);
 const damage=dodge||warded?0:Math.min(u.hp,amount);
 u.hp-=damage;
 const h={id:u.id,at:u.at,damage,heal:0,hp:u.hp,dead:!u.hp,guarded:shield||u.guard||!!warded,dodged:dodge};
 if(warded)h.warded=true;
 e.hits.push(h);
 return h;
}

export const immune=(u,s)=>trait(u,'purity')||u.loadout?.shield==='comb'||!!s?.loot&&u.loadout?.shield==='fenhide';
export function venom(s,events){
 const sick=party(s).filter(u=>u.poison);
 if(!sick.length)return;
 const e=emit(events,'burn',null,sick[0].at,sick.map(u=>u.at),'Venom');
 e.order='venom';
 for(const u of sick){
  u.poison--;
  hurt(s,e,u,2,{source:'poison'});
 }
}
export function renew(s,events){
 if(s.bag)s.bagUsed=false;
 for(const u of party(s)){
  u.moved=u.acted=u.guard=false;
  delete u.reaction;
  gain(u);
  if(!u.loadout)continue;
  u.travelled=false;
  if(u.light)u.light--;
  if(u.loadout.job==='saint'&&u.hp<u.max){
   const e=emit(events,'rally',u,u.at,[u.at],'Icon Saint · Recovery',u.id);
   e.order='recovery';restore(e,u,2);
  }
 }
}

export function callingBonus(u,kind,distance,target){
 return u.loadout?addForce(u.loadout,{kind,distance,hp:u.hp,max:u.max,
  targetHP:target.hp,targetMax:target.max,ward:u.ward,light:u.light}):0;
}
function bonus(u,id,to,target,distance){
 if(!u.loadout)return 0;
 const kind=id==='storm'?'lightning':id==='parry'?'counter':id;
 const extra=winterBonus({...u,moved:u.travelled},{kind,actor:u.id,to},target)+callingBonus(u,kind,distance,target);
 const {weapon}=u.loadout;
 if(id==='strike'&&['sabre','vesper'].includes(weapon))return extra+2;
 if(id==='parry')return extra+(trait(u,'vengeance')?5:trait(u,'riposte')?4:0);
 if(['storm','ember','frost','sunburst','tempest','pyre','whiteout','polestar'].includes(id)&&weapon==='sceptre')return extra+2;
 return extra;
}
function recover(e,u){
 if(!u.hp||u.hp===u.max||!u.loadout)return;
 const rites=trait(u,'mercy')?4*e.hits.filter(h=>h.dead&&h.id!==u.id).length:0;
 const brand=u.loadout.weapon==='vesper'&&e.kind==='strike'&&!e.order&&e.hits.some(h=>h.damage)?2:0;
 if(rites+brand)restore(e,u,rites+brand);
}
export function counter(s,events,u,foe,distance=1){
 const e=emit(events,'parry',u,foe.at,[foe.at],u.name+(s.boss||s.reactions?' counters':' parries'),foe.id);
 hurt(s,e,foe,5+(u.guard?bonus(u,'parry',foe.at,foe,distance):0));
 recover(e,u);
}

// Ordinary interruptions leave the queue immediately. A weather stop
// lives until the affected actor's own slot so it can play exactly once.
export const weatherStop=i=>i.frozen||i.doused;
export function skipWeather(s,events,i){
 if(!i||!weatherStop(i))return false;
 const f=s.units.find(u=>u.id===i.actor);
 if(f?.hp&&!f.yielded){
  if(i.frozen)f.frozen=false;
  const text=i.frozen?f.name+' frozen · Turn lost':i.label+' extinguished by rain';
  emit(events,'interrupt',f,f.at,[f.at],text,f.id).order=i.frozen?'freeze':'doused';
 }
 return true;
}
export function weatherReport(events){
 return events.filter(e=>e.order==='freeze'||e.order==='doused'||e.order==='spiritStrike').map(e=>e.text);
}
function iceWarning(i){
 if(!i||i.interrupted)return;
 i.frozen=i.interrupted=true;
 i.description='Frozen · Loses this turn.';
}

// The standalone Choir resolves its own seals and armour. It uses the
// same weather, hit markers and turn losses as the travelling company.
export function battleClimate(board,wet,finish,damage){
 const track=s=>trackWet(s,board,wet);
 const register=(s,profile)=>registerWeather(toughen(s,profile),board,profile);
 function blocked(s,u,id){
  if(elementOf(id)!=='fire')return '';
  const cast=elemental(s,board,id,u,wet);
  return cast.blocked?cast.note||'Rain puts out fire.':'';
 }
 function effect(s,id,f){
  if(elementOf(id)&&weather(s,board))return {...elemental(s,board,id,f,wet),soaked:soaked(s,board,f,wet)};
 }
 function resonate(s,events,u,id,e){
  const element=resonance(s,board,id,e.to,wet);
  if(!element)return;
  e.resonance=element;
  if(s.spiritVersion===1)e.spiritChance=spiritChance(element,s,u,id);
  summonSpirit(s,board,id,e.to,wet,events,u);
 }
 function release(s,events){
  if(!s.spirits?.length)return;
  const bolt=(v,n,spirit,e)=>{
   if(damage)return damage(s,e,v,n);
   // The marshal can yield to incidental damage, but must always survive.
   if(v.id===s.bossId)n=Math.min(n,v.hp-1);
   return hurt(s,e,v,n,{ranged:true});
  };
  releaseSpirits(s,board,events,bolt,()=>finish(s,events));
  return s.result;
 }
 // Resolve all spirits on the same copy. The first strike can use up
 // a ward, defeat a fighter, expose a heart or end the battle entirely.
 function spiritStrikes(s){
  if(!s.spirits?.length||s.result)return [];
  const events=[];
  release(structuredClone({...s,undo:null}),events);
  return events.filter(e=>e.kind==='spiritStrike');
 }
 function spiritForecast(s){
  return spiritStrikes(s).map(e=>({...e.spirit,from:e.from,to:e.to,target:e.target,
   power:e.power,damage:e.hits[0].damage}));
 }
 function threats(s,zones={}){
  for(const e of spiritStrikes(s))if(!e.spirit.friendly&&e.hits[0].damage){
   (zones[e.to]??=[]).push({kind:e.kind,from:e.from,to:e.to,target:e.target,tiles:e.tiles,
    power:e.hits[0].damage,label:spiritName(e.element),spirit:e.spirit,
    description:'Strikes the nearest fighter on either side at round end.'});
  }
  return zones;
 }
 function report(out){
  const first=out.events[0],element=first?.resonance;
  if(element){
   const spawn=out.events.find(e=>e.kind==='spiritSpawn');
   const note=(first.spiritChance||spiritChance(element))+(spawn?' · '+spawn.to+' · 3 rounds · '+disposition(spawn.spirit):'');
   return {...out,resonance:element,summary:out.summary+' · '+note};
  }
  if(first?.kind==='move'&&out.state.spirits?.length){
   for(const risk of threats(out.state)[first.to]||[]){
    if(risk.target===first.actor)out.summary+=' · '+risk.label+' −'+risk.power+' HP if nearest';
   }
  }
  return out;
 }
 function forecast(s){
  sharpen(s,s.intents);
  const sky=weather(s,board);
  if(!sky)return;
  track(s);
  const rain=raining(sky);
  if(rain)for(const p of Object.keys(s.fire))delete s.fire[p];
  for(const i of s.intents){
   if(i.interrupted)continue;
   // A furnace casts pure flame. A damp bow still fires a real arrow.
   if(rain&&(i.kind==='incense'||i.order==='firewheel')){
    i.doused=i.interrupted=true;
    i.description='Rain puts out the flames.';
    continue;
   }
   if(rain&&i.kind==='fire'){
    i.kind='volley';i.damp=true;
    i.label='Damp arrow';
    i.description='Rain puts out the flame. '+(i.order==='cinders'?i.description:'The arrow can still hit.');
   }
   if(s.units.some(f=>f.id===i.actor&&f.frozen))iceWarning(i);
  }
 }
 return {track,register,blocked,effect,forecast,resonate,release,spiritForecast,threats,report};
}
export function markWeatherHit(s,f,hit,effect){
 if(!effect)return;
 if(effect.bonus)hit.bonus=effect.bonus;
 if(effect.soaked)hit.soaked=true;
 // The core and the mounted marshal keep their special interrupt
 // rules. A late frost on an ordinary foe holds for its next warning.
 if(effect.freeze&&f.hp&&!['heart','boss'].includes(f.id)){
  f.frozen=hit.frozen=true;
  iceWarning(s.intents.find(i=>i.actor===f.id));
 }
}
export function describeWeather(e){
 const boosts=[...new Set(e.hits.filter(h=>h.bonus).map(h=>h.bonus>0?'+'+h.bonus:'−'+-h.bonus))];
 if(boosts.length)e.text+=' · '+boosts.join('/')+' damage';
 if(e.hits.some(h=>h.frozen))e.text+=' · Frozen';
}

export function arts(board,{wet,conducts,circuit,foes,interrupt,ignite,freeze,visit,finish,attackPower}){
 const {cell,cells,dist,aim}=board;
 const open=(s,p)=>!s.broken.includes(p)&&!occupant(s,p);
 const cross=p=>[p,...cell(p).edges];
 const landing=(s,u,to)=>cell(u.at).links.find(p=>open(s,p)&&cell(p).links.includes(to));
 const climate=battleClimate(board,wet,finish);
 const {track,register,forecast,release,report,threats,spiritForecast}=climate;
 const blocked=(s,u,o)=>reason(s,u,o)||climate.blocked(s,u,o.id);
 function legal(s,u,o){
  const {id,range}=o;
  const within=p=>dist(u.at,p)<=range;
  if(id==='jump')return cells.map(c=>c.id).filter(p=>dist(u.at,p)===2&&open(s,p));
  if(autoTarget(o))return (id==='tempest'||id==='harvest')&&!foes(s).length?[]:[u.at];
  if(['rally','oath','dressing'].includes(id)){
   return party(s).filter(v=>within(v.at)&&(id==='rally'||(id==='oath'?!v.ward:v.hp<v.max||v.poison))).map(v=>v.at);
  }
  if(id==='frost'||id==='ember')return cells.map(c=>c.id).filter(p=>
   within(p)&&!s.broken.includes(p)&&!(s.sealed&&p===board.goal)&&(id==='frost'||occupant(s,p)?.side!=='hero'));
  const targets=foes(s).map(f=>f.at);
  if(id==='storm'){
   // The boss inlets conduct in one direction only. A sweep of the water
   // from a source tile is required to establish which limbs it can hit.
   if(s.boss)return cells.map(c=>c.id).filter(p=>within(p)&&
    (targets.includes(p)||conducts(s,p)&&circuit(s,p).some(q=>targets.includes(q))));
   return [...new Set(targets.flatMap(p=>circuit(s,p)))].filter(within);
  }
  if(id==='lunge')return targets.filter(p=>dist(u.at,p)===2&&landing(s,u,p));
  if(range===1)return targets.filter(p=>cell(u.at).links.includes(p));
  return targets.filter(within);
 }
 function move(s,events,u,path,id){
  const to=path.at(-1),e=emit(events,'move',u,to,path.slice(1),u.name+' → '+to);
  e.path=path;
  if(!s.boss)e.forced=false;
  if(id!=='move')e.order=id;
  if(id!=='lunge')u.moved=true;
  readyReaction(s,u,id,path.length-1);
  if(u.loadout)u.travelled=true;
  u.face=aim(path.at(-2),to);u.at=to;
  track(s);
  if(id!=='lunge')visit?.(s,events,u);
  return e;
 }
 function area(s,u,id,to){
  const call=rite(id);
  if(call?.area==='ring')return foes(s).filter(f=>dist(u.at,f.at)<=2).map(f=>f.at);
  if(call?.area==='cross')return cross(to).filter(p=>!s.broken.includes(p));
  if(id==='storm')return circuit(s,to);
  if(id==='tempest'||id==='harvest')return foes(s).map(f=>f.at);
  if(id==='vesna')return [...foes(s),...party(s)].map(v=>v.at);
  if(['rally','sunburst','hammer'].includes(id))return cross(to);
  if(id!=='frost')return [to];
  const tiles=new Set(cross(to).filter(p=>!s.broken.includes(p)));
  if(trait(u,'deepfreeze')&&wet(s,to)){
   const distance=new Map([[to,0]]);
   for(const [p,d] of distance)if(d<3)for(const q of cell(p).edges){
    if(!distance.has(q)&&!s.broken.includes(q)&&wet(s,q)){
     distance.set(q,d+1);tiles.add(q);
    }
   }
  }
  return [...tiles];
 }
 function attack(s,events,u,o,e){
  const {id}=o,{to}=e;
  climate.resonate(s,events,u,id,e);
  const call=rite(id);
  const charged=id==='storm'&&conducts(s,to);
  if(id==='strike')gain(u);
  for(const f of foes(s))if(e.tiles.includes(f.at)){
   const distance=dist(u.at,f.at);
   const effect=climate.effect(s,id,f);
   let power;
   if(call)power=ritePower(id,{primary:f.at===to,distance,wet:effect?.soaked||wet(s,f.at),wounded:f.hp<f.max});
   else switch(id){
    case 'strike':power=u.power+(cell(u.at).y>cell(to).y+.2?2:0);break;
    case 'bash':case 'ember':power=6;break;
    case 'pin':power=5;break;
    case 'frost':case 'hook':power=4;break;
    case 'hammer':power=f.at===to?7:3;break;
    case 'sunburst':power=f.at===to?6:4;break;
    case 'tempest':power=wet(s,f.at)?10:6;break;
    case 'vesna':power=s.boss?4:5;break;
    case 'harvest':power=s.boss?5:7;break;
    case 'lunge':power=10;break;
    case 'storm':
     power=!charged?7:!s.boss?10:f.id==='heart'?9:5;
     if(u.loadout?.job==='storm')power+=charged?2:3;
     break;
    default:throw new Error('Unknown art '+id);
   }
   const physical=['pin','hammer','hook','lunge'].includes(id)||id==='strike'&&!['sela','healer'].includes(u.id);
   const shield=physical&&f.id==='mire'&&!s.intents.find(i=>i.actor===f.id)?.interrupted&&
    Math.cos(aim(f.at,e.from)-f.face)>.7;
   const base=power+bonus(u,id,to,f,distance)+(effect?.bonus||0);
   const hit=hurt(s,e,f,attackPower?attackPower(base,u,id):base,{shield});
   markWeatherHit(s,f,hit,effect);
   if(!hit.frozen&&['pin','bash','frost','hook'].includes(id))interrupt(s,events,f);
  }
  if(elementOf(id))describeWeather(e);
  recover(e,u);
  if(charged)for(const v of party(s))if(e.tiles.includes(v.at)&&(s.boss||v.id==='mara'&&u===v)){
   hurt(s,e,v,5,{source:v===u?'lightning':'current'});
  }
  if(id==='frost'||id==='whiteout')freeze(s,events,e);
  if(id==='ember'||id==='pyre'){
   // Ember may replace its footprint with the melting ice. Keep the
   // damage cross of Processional Fire and record thaw separately.
   const footprint=e.tiles;
   ignite(s,events,e);
   track(s);
   if(call)e.tiles=footprint;
  }
  if(call){
   // Only the caster receives these boons, once per order, even when a
   // ring catches no enemies. A shorter light must not cut a vigil short.
   if(call.heal&&u.hp<u.max)restore(e,u,call.heal);
   if(call.cure&&u.poison){u.poison=0;e.text+=' · Venom cleared'}
   if(call.ward){u.ward=true;e.text+=' · Ward'}
   if(call.light){u.light=Math.max(u.light||0,call.light);e.text+=' · Lantern for '+u.light+' rounds'}
  }
  if(id==='vesna'){
   for(const v of party(s))restore(e,v,s.legacyVesna?5:vesnaHeal(u.loadout));
   u.ward=true;
  }
  if(id==='lunge')visit?.(s,events,u);
 }
 function order(s,events,u,o,to){
  const {id}=o;
  if(id==='jump')return move(s,events,u,[u.at,to],id);
  if(id==='lunge')move(s,events,u,[u.at,landing(s,u,to)],id).aim=to;
  const who=occupant(s,to);
  const motion=rite(id)?.motion;
  const kind=motion==='lightning'?'storm':aliases[motion]||motion||aliases[id]||id;
  const e=emit(events,kind,u,to,area(s,u,id,to),o.label+' · '+to,who?.id||to);
  if(motion||aliases[id])e.order=id;
  if(o.group==='bag'){
   s.bagUsed=true;s.bag[id]--;
   restore(e,u,id==='tonic'?10:id==='balm'?6:0,id==='salt'?2:0);
   if(id==='balm')u.poison=0;
   return;
  }
  u.acted=true;u.focus-=o.cost;
  if(o.uses)u.uses[id]--;
  if(to!==u.at)u.face=aim(u.at,to);
  if(id==='guard'){
   readyReaction(s,u,id);
   u.guard=true;u.moved=true;gain(u);e.text=u.name+' guards';
  }else if(id==='rally'){
   for(const v of party(s))if(e.tiles.includes(v.at)){
    restore(e,v,8,v===u?0:1);
    if(v.poison)v.poison=0;
   }
  }else if(id==='oath'){
   who.ward=true;e.text+=' · '+who.name+' warded';
  }else if(id==='dressing'){
   restore(e,who,6);who.poison=0;
  }else if(id==='lantern'){
   u.light=trait(u,'longlight')?5:3;e.text+=' · +1 spell range for '+u.light+' rounds';
  }else if(id==='sanctuary'){
   restore(e,u,12);u.ward=true;e.text+=' · Ward';
  }else attack(s,events,u,o,e);
 }
 return {legal,move,order,blocked,track,register,forecast,release,report,threats,spiritForecast};
}
