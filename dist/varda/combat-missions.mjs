import {cityWorks} from './city.mjs';
import {emit} from '../v2/acts/arts.mjs';
import {unit,occupant,party,patients,foes} from './combat-company.mjs';

const victories={
 feast:'Both gates stand open',witness:'All eighteen houses have answered',dye:'The dye is contained',
 cistern:'The great outlet is open',glass:'The ice gate gives way',hospice:'Two wards signal the boats',
 lastkey:'Both patients reach the chapel. Veyra yields.',courier:'The names reach the council',
 salvage:'Two loads are safe',toll:'The Penny Gate is open'
};
const deadlines={
 feast:'Rain has swallowed the square.',hospice:'The wards are under water.',
 lastkey:'The hospital road is lost.',salvage:'The river took the cargo.'
};
const verbs={feast:'Open gate',dye:'Stop leak',hospice:'Raise sheet',lastkey:'Turn winch',
 salvage:'Hoist cargo',toll:'Open gate'};
const livingCarrier=s=>unit(s,s.carrier)?.hp&&unit(s,s.carrier);
const join=tiles=>tiles.join(' · ');

export function mission(board,field){
 const {id,cell,controls,goal,dist,exit,charge}=board;
 const bridge=id==='lastkey',two=id==='salvage'||id==='hospice';
 const remaining=s=>controls.filter(p=>!s.bells.includes(p));
 const papers=controls[1],bonus=12;
 const paidCargo=s=>id==='salvage'&&s.contracts===2&&s.bells.includes(papers);
 function locked(s){
  if(id!=='toll')return false;
  const captain=unit(s,'mire');
  return captain.hp>0&&(s.contracts!==2||!captain.disarmed);
 }
 function leak(s){
  const open=remaining(s);
  return open.length?open[(s.round-1)%open.length]:null;
 }
 const limit=bridge?8:deadlines[id]?7:0;
 function setup(s){
  s.limit=limit;
  if(id==='witness')s.readings=0;
  if(id==='courier')s.carrier='';
  if(!bridge)return;
  s.bossId='boss';
  board.evacuees.forEach((at,i)=>s.units.push({
   id:'patient'+(i+1),kind:'patient',side:'neutral',at,name:'Patient '+(i+1),
   hp:16,max:16,move:3,range:0,power:0,focus:0,maxFocus:0,guard:false,ward:false,
   moved:false,acted:false,poison:0,safe:false,face:board.aim(at,exit)
  }));
 }
 function marks(s){
  if(s.result||id==='witness')return [];
  if(locked(s))return [];
  if(id==='courier'){
   const courier=unit(s,s.carrier);
   return [courier?.hp?goal:courier?.at||controls[0]];
  }
  if((id==='cistern'||id==='glass')&&s.bells.length<2)return remaining(s).filter(p=>p!==goal);
  return remaining(s);
 }
 function objectiveTiles(s){
  if(s.result)return [];
  if(id==='witness')return [goal];
  if(locked(s))return [unit(s,'mire').at];
  if(bridge&&patients(s).length)return [...marks(s),exit];
  return marks(s);
 }
 function actionLabel(s){
  if(!marks(s).length)return '';
  if(id==='courier')return livingCarrier(s)?'Deliver names':s.carrier?'Recover packet':'Take packet';
  if(id==='cistern')return s.bells.length===2?'Open outlet':'Turn valve';
  if(id==='glass')return s.bells.length===2?'Break seal':'Turn mirror';
  return verbs[id];
 }
 function reachable(s,u){
  if(id==='courier'&&livingCarrier(s)&&s.carrier!==u.id)return [];
  return marks(s).filter(p=>(p===u.at||cell(u.at).links.includes(p))&&!s.broken.includes(p)&&
   occupant(s,p)?.side!=='enemy');
 }
 function operate(s,events,u,p){
  let text=actionLabel(s)+' · '+p;
  if(id==='courier'&&!livingCarrier(s)){
   s.carrier=u.id;
   if(!s.bells.length)s.bells.push(controls[0]);
   text=u.name+' carries the packet to '+goal;
  }else s.bells.push(p);
  u.acted=true;
  if(u.at!==p)u.face=board.aim(u.at,p);
  const e=emit(events,'ring',u,p,[p],text,'beacon');
  e.order='beacon';e.signal={bells:s.bells.slice()};
  if(id==='courier')e.signal.carrier=s.carrier;
  if(p===papers&&paidCargo(s)){
   // This load can be taken only once. It stays with field loot until
   // the journal banks a victory, even if the party leaves the battle.
   s.loot.silver+=bonus;
   e.loot={silver:bonus};e.signal.loot={...s.loot};
   e.text+=' · Ship’s papers · +'+bonus+' silver on victory';
  }
  // The chain catches only the reins on its own side. The other file
  // keeps its original warning until the second wheel turns.
  if(bridge){
   const order=s.intents.find(i=>i.actor==='boss');
   if(!order)return;
   if(order.order==='charge'){
    order.tiles=lanes(s);
    if(order.tiles.length)order.to=order.tiles.at(-1);
   }else order.power=Math.max(1,order.power-2);
   if(s.bells.length===2&&!order.interrupted){
    order.interrupted=true;
    const boss=unit(s,'boss');
    emit(events,'interrupt',boss,boss.at,[boss.at],'The chains hold Veyra',boss.id);
   }
  }
 }
 const lanes=s=>charge.filter(p=>!s.bells.includes(controls[p[0]==='H'?0:1]));
 function hazards(s){
  if(s.result)return [];
  const zones=[];
  const warn=(label,tiles,power,effect)=>{if(tiles.length)zones.push({actor:'',kind:'burn',to:tiles[0],label,tiles,power,effect,interrupted:false})};
  if(id==='dye'){
   const vat=leak(s);
   if(vat)warn('Indigo fumes',field.cross(vat).filter(p=>!s.ice[p]),3,'poison');
  }
  if(id==='glass')for(const mirror of marks(s)){
   if(mirror===goal)continue;
   const source=cell(mirror);
   const column=board.cells.filter(c=>c.col===source.col&&c.row>=source.row).sort((a,b)=>a.row-b.row);
   const screen=column.findIndex(c=>s.steam[c.id]);
   const beam=screen<0?column:column.slice(0,screen);
   warn('Mirror beam',beam.map(c=>c.id),5,'sun');
  }
  return zones;
 }
 function escort(s,events){
  for(const patient of patients(s)){
   if(!party(s).some(u=>dist(u.at,patient.at)<=3))continue;
   const route=field.routes(s,patient,Infinity,false,charge).get(exit)?.path;
   if(!route)continue;
   let n=Math.min(patient.move,route.length-1);
   while(n&&route[n]!==exit&&occupant(s,route[n]))n--;
   if(!n)continue;
   const e=field.step(events,patient,route.slice(0,n+1));
   if(patient.at===exit){
    e.safe=patient.safe=true;
    e.text=patient.name+' reaches the chapel';
   }
  }
 }
 function round(s,events){
  if(bridge)escort(s,events);
  if(id==='witness'){
   const reader=occupant(s,goal);
   if(reader?.side==='hero'){
    s.readings++;
    if(s.readings===3)s.bells.push(goal);
    const e=emit(events,'ring',reader,goal,[goal],6*s.readings+' names answered','beacon');
    e.order='witness';e.signal={bells:s.bells.slice(),readings:s.readings};
   }
  }
 }
 function outcome(s){
  if(!party(s).length)return 'The company fell.';
  if(bridge&&s.units.some(u=>u.side==='neutral'&&!u.hp&&!u.safe))return 'A patient fell on the hospital road.';
  if(limit&&s.round>limit)return deadlines[id];
  if(bridge&&patients(s).length)return '';
  return s.bells.length===(two?2:controls.length)?'win':'';
 }
 function objective(s){
  if(s.result)return s.result==='win'?victories[id]+(paidCargo(s)?' · Papers +'+bonus+' silver':''):s.outcome;
  const open=marks(s),time=limit?' · Round '+s.round+'/'+limit:'';
  if(bridge){
   const text=open.length?'Winches '+join(open):'Escort to '+exit;
   return text+' · '+(board.evacuees.length-patients(s).length)+'/2 safe'+time;
  }
  if(id==='witness')return 'Hold '+goal+' · '+6*s.readings+'/18 names';
  if(id==='courier'&&livingCarrier(s))return livingCarrier(s).name+' must deliver at '+goal;
  if(id==='toll'&&unit(s,'mire').hp){
   if(!locked(s))return 'Open gate · '+goal+' · Captain still fights';
   return (s.contracts===2?'Defeat or disarm':'Defeat')+' the Toll Captain at '+unit(s,'mire').at;
  }
  const progress=two?' · '+s.bells.length+'/2':'';
  return actionLabel(s)+' · '+join(open)+progress+time;
 }
 function hint(s){
  if(s.result)return objective(s);
  const active=unit(s,s.active);
  const near=active.acted?[]:reachable(s,active);
  if(s.contracts===2&&id==='salvage'){
   if(paidCargo(s))return 'Papers aboard. Hoist one more load for victory and +'+bonus+' silver.';
   if(near.includes(papers))return 'Hoist the papers now for +'+bonus+' silver on victory.';
   if(near.length&&s.bells.length)return 'Hoist now to win or reach '+papers+' for +'+bonus+' silver.';
   return 'Hoist any two loads. The papers at '+papers+' pay +'+bonus+' silver on victory.';
  }
  if(s.contracts===2&&id==='toll'&&unit(s,'mire').hp){
   if(!locked(s))return 'Open the gate at '+goal+'. The captain still attacks at −3 power.';
   if(unit(s,'mire').shieldState==='intact')return 'Break his shield, then Steal his sword. A disarmed captain still fights.';
   return 'Use Steal beside the captain to unlock '+goal+'. He still fights at −3 power.';
  }
  if(s.tactics===2&&id==='dye')return 'Fumes at '+leak(s)+'. Seal up close or aim Frost at a vat. Watch where the fumes shift.';
  if(near.length)return actionLabel(s)+' now using the marked square.';
  if(bridge)return 'Keep a hero within 3 of each patient to guide them toward '+exit+'. Each winch stops one lane.';
  if(s.tactics===2&&id==='feast'){
   const fire=s.intents.find(i=>i.order==='firewheel'&&!i.interrupted);
   if(fire)return 'Open both gates. The Firewheel alternates rows and columns. Freeze '+fire.to+' to stop it.';
  }
  if(id==='witness'&&s.intents.some(i=>i.order==='blackwrit'&&!i.interrupted))
   return 'End three rounds on '+goal+'. Guard there to block Black Writ and regain 2 Focus.';
  if(id==='witness')return 'End three rounds on '+goal+'. Each reading calls six names. Guard to hold the step.';
  if(id==='dye')return 'Aim Frost into a vat to seal it from range, or close it from a nearby step.';
  if(id==='glass')return 'Turn a mirror to strike the nearest exposed foe. Steam blocks the ray.';
  if(id==='cistern')return 'Valves flood row 5. Enemies lose 6 HP and allies gain 1 Focus. Open the outlet at '+goal+'.';
  if(id==='courier'&&livingCarrier(s))return livingCarrier(s).name+' can pass the packet to a hero within 5 squares.';
  if(id==='toll'&&unit(s,'mire').hp)return 'Interrupt the captain to open his shield. Defeat him for the gate key.';
  if(id==='hospice')return 'B5 heals the party, G2 grants Focus and M3 wards every ally. Choose two.';
  if(two)return 'Reach any two markers before the flood. Stand on or beside each one.';
  return 'Stand on a marker or an adjacent step. Keep an action to '+actionLabel(s).toLowerCase()+'.';
 }
 function aiGoals(s,who=s.active){
  if(s.result)return [];
  const actor=unit(s,who),allies=party(s);
  const at=(at,role)=>({at,role});
  const attack=()=>foes(s).map(f=>at(f.at,'attack'));
  if(locked(s))return [at(unit(s,'mire').at,'attack')];
  if(id==='witness'){
   const reader=occupant(s,goal);
   if(reader?.side==='hero'&&reader!==actor)return attack().length?attack():[at(goal,'support')];
   return [at(goal,'hold')];
  }
  if(id==='courier'&&livingCarrier(s)&&s.carrier!==who)return attack().length?attack():[at(livingCarrier(s).at,'support')];
  const open=marks(s);
  if(bridge){
   const [west,east]=controls,group=patients(s);
   if(group.length){
    if(allies.length>1&&actor===allies.at(-1)&&open.includes(east))return [at(east,'use')];
    if(open.includes(west))return [at(west,'use')];
    if(actor===allies[0]||allies.length===1||!open.length){
     // Aim at a step just ahead of the patient, never at the patient.
     const rear=group.sort((a,b)=>dist(b.at,exit)-dist(a.at,exit))[0];
     const walk=field.routes(s,rear,Infinity,false,charge).get(exit)?.path;
     return walk?[at(walk[Math.min(walk.length-1,2)],'escort')]:attack();
    }
   }
  }
  return open.map(p=>at(p,'use'));
 }
 const works=cityWorks(board);
 function respond(s,events,u,o,to){
  works(s,events,u,o,to);
  if(s.contracts!==2)return;
  if(id==='dye'&&(o.id==='beacon'||events.some(e=>e.order==='seal'))){
   const next=leak(s);
   if(next)events[0].text+=' · Fumes at '+next;
  }
  if(id==='toll'&&events[0]?.target==='mire'&&unit(s,'mire').hp){
   if(events[0].loot?.blade)events[0].text+=' · '+goal+' unlocked · Captain still fights';
   else if(o.id==='sunder'||events[0].loot?.shield)events[0].text+=' · Steal his sword to unlock '+goal;
  }
 }
 return {respond,setup,lanes,reachable,operate,hazards,round,outcome,objective,objectiveTiles,actionLabel,hint,aiGoals};
}
