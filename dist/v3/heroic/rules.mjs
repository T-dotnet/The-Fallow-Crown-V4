import {heroicSet} from './rewards.mjs';
import {lord} from './legend.mjs';

const lords={
 quarry:{
  name:'Kamen',hp:150,power:16,attack:'King’s quake',limit:11,
  part:'gauntlet',endurance:46,force:12,blow:'Hammerfall',
  instruction:'Fracture three faults and break both gauntlets. Then strike Kamen.',
  ward:'Fracture the fault below this fist to crack it and stop its next blow.'
 },
 rimeway:{
  name:'Iney',hp:156,power:15,attack:'Whiteout',limit:11,
  part:'antler',endurance:42,force:11,blow:'Rime lance',
  instruction:'Open both sluices, thaw both springs and shatter the antlers. Then strike Iney.',
  ward:'Thaw the spring below this antler to crack it and heal the party.'
 },
 stormlift:{
  name:'Volnya',hp:146,power:17,attack:'Crown tempest',limit:11,
  part:'coil',endurance:46,force:12,blow:'Forked arc',
  instruction:'Charge the lower relay. Ground both coils at the side relays or destroy them. Use the hoist to bring Volnya down.',
  ward:'Ground this coil at its relay to cut its power or destroy it outright.'
 },
 daybreak:{
  name:'The Gilded Hunger',hp:182,power:17,attack:'Devour',limit:13,
  part:'scythe claw',endurance:56,force:14,blow:'Reaping arc',
  instruction:lord('daybreak').objective,
  ward:'Turn the matching mill wheel to interrupt this claw and run lightning up the race.'
 }
};
const sides=['left','right'];
const find=(s,id)=>s.units.find(u=>u.id===id);
const down=(s,id)=>!find(s,id).hp;
const used=(s,q)=>s.bells.includes(q);
export const lordTrial=id=>lords[id];
export const victory=id=>id==='daybreak'?'Dask is free':lords[id].name+' defeated';

export function lordParts(b,add){
 const t=lords[b.id],set=heroicSet(b.id);
 add(['boss',set.title,t.hp,t.power,20,0,t.attack,t.instruction],set.element);
 for(const [i,key] of sides.entries()){
  add([key,(i?'East ':'West ')+t.part,t.endurance,t.force,16,0,t.blow,t.ward],set.element);
 }
}

// An intact relay can be bypassed by breaking the corresponding coil.
// The hoist itself always needs a fighter, even after both coils fall.
export const grounded=(b,s,i)=>used(s,b.relays[i+1])||down(s,sides[i]);
export function remaining(b,s){
 return b.controls.filter(q=>{
  if(used(s,q))return false;
  const i=b.id==='stormlift'?b.relays.indexOf(q)-1:-1;
  return i<0||!down(s,sides[i]);
 });
}
export function stations(b,s){
 const left=remaining(b,s);
 if(!left.length||s.phase)return [];
 if(b.id==='quarry')return left.length>1?left.slice(0,-1):left;
 if(b.races){
  const wheels=left.filter(q=>q!==b.goal);
  return wheels.length?wheels:sides.every(k=>down(s,k))?[b.goal]:[];
 }
 if(b.id==='rimeway')return b.sluices.map((q,i)=>used(s,q)?b.workers[i]:q).filter(q=>!used(s,q));
 if(!used(s,b.relays[0]))return [b.relays[0]];
 return left.length>1?left.filter(q=>q!==b.hoist):left;
}
export function verb(b,q){
 if(b.id==='quarry')return 'Fracture';
 if(b.races)return q===b.goal?'Release':'Turn';
 if(b.id==='rimeway')return b.sluices.includes(q)?'Sluice':'Thaw';
 return q===b.relays[0]?'Charge':'Ground';
}
export function objective(b,s){
 const t=lords[b.id],boss=find(s,'boss');
 if(s.result)return s.result==='win'?victory(b.id):s.round>s.limit?'Time ran out':'The company fell';
 if(s.phase)return (s.phase===2?'Enraged · ':'Exposed · ')+t.name+' · '+boss.hp+' HP';
 const parts=sides.filter(key=>down(s,key)).length;
 if(b.id==='quarry')return 'Faults '+s.bells.length+'/3 · Gauntlets '+parts+'/2';
 if(b.races)return s.bells.length===2&&parts===2?'Release the spillway at '+b.goal:
  'Wheels '+s.bells.length+'/2 · Scythe claws '+parts+'/2';
 if(b.id==='rimeway')return 'Sluices '+b.sluices.filter(q=>used(s,q)).length+'/2 · Springs '+
  b.workers.filter(q=>used(s,q)).length+'/2 · Antlers '+parts+'/2';
 if(!used(s,b.relays[0]))return 'Charge the lower relay at '+b.relays[0];
 const count=sides.filter((key,i)=>grounded(b,s,i)).length;
 return count===2?'Ground Volnya at '+b.hoist:'Ground or break coils · '+count+'/2';
}
export function hint(b,s){
 const t=lords[b.id],next=stations(b,s);
 if(b.races){
  if(s.phase){
   const bite=s.intents.find(x=>x.heroic==='devour');
   return (bite?'Dodge Devour. The wolf loses '+bite.drain+' HP on a miss. ':'')+
    'Strike from '+b.dais.join(', ')+' or at range.';
  }
  if(!next.length)return 'Shatter the scythe claws. Storm travels up each running mill race.';
  if(next[0]===b.goal)return 'Release the spillway at '+b.goal+' to interrupt Devour and expose the wolf.';
  return 'Turn '+next.join(' or ')+' to drench the matching claw and interrupt its swing.';
 }
 if(s.phase)return 'Strike '+t.name+' from '+b.dais.join(', ')+' or at range. '+({
  quarry:'Change terraces to evade the quake.',
  rimeway:'Leave the marked lane before Whiteout.',
  stormlift:'Keep off the live cables and leave the marked storm.'
 })[b.id];
 if(!next.length)return 'Shatter the remaining '+t.part+' to expose '+t.name+'.';
 return next.map(q=>verb(b,q)+' '+q).join(' · ')+' · Use from the site or a linked step.';
}

export function settleLord(b,s,emit){
 const boss=find(s,'boss'),t=lords[b.id];
 const change=(heroic,text)=>emit({kind:'breach',heroic,actor:'boss',from:boss.at,to:boss.at,tiles:[boss.at],text});
 if(!s.phase&&(b.id==='stormlift'?used(s,b.hoist):
    s.bells.length===b.controls.length&&sides.every(k=>down(s,k)))){
  s.phase=1;
  change('expose',t.name+' exposed · Strike '+boss.at);
 }
 if(!boss.hp){s.result='win';return}
 if(s.phase===1&&boss.hp*2<=boss.max){
  s.phase=2;
  change('enrage',t.name+' enraged · Stronger attacks next round');
 }
}

// Draw a fresh event from the same transaction for the aim card and the
// committed interaction. Interruptions change already marked warnings only.
export function useSite(b,s,a,q,{hit,heal,thaw},emit){
 const tiles=[q],hits=[],stopped=[];
 let kind='use',text=b.cell(q).name;
 function cancel(key){
  if(s.intents.some(x=>x.actor===key)){
   s.intents=s.intents.filter(x=>x.actor!==key);
   stopped.push(key);
  }
 }
 function weaken(key,amount){
  const u=find(s,key);
  if(!u.hp)return;
  cancel(key);
  tiles.push(u.at);
  hits.push(hit(s,u,amount,'physical',a));
 }
 s.bells.push(q);
 if(b.id==='quarry'){
  kind='fracture';
  const i=b.anchors.indexOf(q);
  if(i<2)weaken(sides[i],16);
  else{for(const key of sides)weaken(key,12);cancel('boss')}
  text+=' · Fractured';
 }else if(b.races){
  const i=b.wheels.indexOf(q);
  if(i>=0){
   const course=b.races[i];
   tiles.push(...course);
   for(const at of course){
    delete s.fire[at];delete s.ice[at];
    for(const u of s.units)if(u.at===at&&u.hp)u.wetUntil=s.round+1;
   }
   weaken(sides[i],18);
   text+=' · Race flowing · Conducts Storm';
  }else{
   const boss=find(s,'boss');
   cancel('boss');tiles.push(boss.at);
   delete s.fire[boss.at];
   boss.wetUntil=s.round+1;
   text+=' · Wolf drenched';
  }
 }else if(b.id==='rimeway'){
  const i=b.sluices.indexOf(q);
  if(i>=0){
   thaw(s);tiles.push(...b.crossings[i]);
   text+=' · Crossing secured';
  }else{
   weaken(sides[b.workers.indexOf(q)],12);
   for(const u of s.units)if(u.side==='hero'&&u.hp){
    tiles.push(u.at);hits.push(heal(u,7));
   }
   text+=' · Party recovers up to 7 HP';
  }
 }else{
  kind='charge';s.charged.push(q);
  if(q===b.hoist){cancel('boss');text+=' · Volnya descends'}
  else if(q===b.relays[0])text+=' · Side relays live';
  else{
   const i=b.relays.indexOf(q)-1;
   weaken(sides[i],15);
   text+=' · Coil grounded';
  }
 }
 for(const h of hits)if(h.damage>0)text+=' · '+find(s,h.id).name+' −'+h.damage+' HP';
 if(stopped.length)text+=' · Interrupt';
 emit({kind,order:'use',heroic:b.id,actor:a.id,from:a.at,to:q,hits,tiles:[...new Set(tiles)],stopped,text});
}
