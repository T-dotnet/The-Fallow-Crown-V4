import {test} from 'node:test';
import assert from 'node:assert/strict';
import {roadIds,roadBoard} from './dist/shrine/road-board.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {reward} from './dist/shrine/jobs.mjs';
import {purseVictory,trade} from './dist/shrine/provisions.mjs';
import {createVault,freshBook,resumeUrl} from './dist/shrine/vault.mjs';
import {reversal} from './dist/shrine/reversal.mjs';

// Travel with both support recruits from the first crossing to the basilica.
// Neither companion has a damaging art. At the kiln they have to withdraw
// together, which changes the patrol's route and the order of the attacks.
const crossings={
 ford:[
  'move.C4 strike.C3 art-guard.C4',
  'strike.C3 move.D5',
  'art-healer.D5 lightning.E5',
  'lightning.F5'
 ],
 ferry:[
  'move.H6 lightning.F6 art-guard.H6',
  'art-healer.H6 strike.G6 move.E6',
  'move.C5 strike.C4',
  'art-healer.J6 strike.C4 move.C2',
  'move.B2 beacon'
 ],
 archive:[
  'move.E6 lightning.C5 art-guard.E6',
  'move-healer.F7 art-healer.E6 strike.D6 move.C5',
  'move.C3 lightning.D2',
  'lightning.D2 move.E2',
  'move.F2 beacon',
  'move.C2','move.C5','move.D7','move.F8'
 ],
 kiln:[
  'move.D7 lightning.C4 move-healer.F8 art-guard.D7',
  'move.C7 lightning.D5 move-guard.E7',
  'move.C4 art-healer.E7 lightning.E6 move-guard.C7 move-healer.D7',
  'move.C2 art-healer.D7 beacon',
  'move-guard.C5 art-healer.D7 move-healer.C6 move.E3 use-salt lightning.H3',
  'move.H3 move-healer.C3',
  'move.I2 beacon'
 ],
 gate:[
  'move.C5 lightning.E3 art-guard.C5',
  'move.C4 counter',
  'move-healer.C6 art-healer.C4 strike.C3 move.D3',
  'jump.F3 parry','parry end'
 ]
};
const hire=(p,...ids)=>ids.reduce((p,id)=>trade(p,'hire',id),p);
const forecastDamage=(events,id)=>events.flatMap(e=>e.damage)
 .reduce((n,d)=>n+(d.id===id?d.amount:0),0);

function command(api,s,key,to){
 const tag=s.road+' turn '+s.turn+' '+key+' '+to;
 const before=structuredClone(s);
 const forecast=api.preview(s,key,to),result=api.issue(s,key,to);
 assert.ok(forecast&&result,tag);
 assert.deepEqual(result,api.issue(s,key,to),tag);
 assert.deepEqual(s,before,tag);
 const {state,events}=result;
 const response=key==='end'||state.result?null:api.issue(state,'end');
 const chain=events.concat(response?.events??[]);
 const outcome=response?.state??state;
 assert.equal(forecast.risk,forecastDamage(chain,'mara'),tag);
 assert.equal(forecast.remainingHp,outcome.hp,tag);
 assert.equal(forecast.lethal,outcome.result==='loss',tag);
 for(const a of s.allies){
  const risk=forecast.allyRisk.find(r=>r.id===a.id);
  assert.equal(risk?.amount??0,forecastDamage(chain,a.id),tag);
  assert.equal(risk?.lethal??false,chain.some(e=>e.defeated.includes(a.id)),tag);
 }
 if(key!=='end'){
  assert.deepEqual(forecast.tiles,events[0].tiles,tag);
  assert.deepEqual(forecast.path,events[0].path??[],tag);
 }
 return result;
}

test('Tovin and Ana reach the basilica through five wins, rotating four save slots after every order',()=>{
 const memory=new Map();
 const vault=createVault({getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)});
 let book=freshBook(),serial=0;
 // Start from the first Glassfen victory, then use one continuous purse.
 book.profile=hire(purseVictory(book.profile,'glassfen'),'guard','healer');
 assert.deepEqual(chapters.map(c=>c.id),['glassfen',...roadIds,'bell']);
 for(const id of roadIds){
  const api=roadRules(id);
  let state=api.start(book.profile);
  const commands=crossings[id].join(' end ').split(' ');
  const priorSilver=book.profile.silver;
  for(const [index,entry] of commands.entries()){
   const [key,dest]=entry.split('.'),to=dest??state.at;
   const profile=book.profile;
   const {state:next,events}=command(api,state,key,to);
   assert.equal(next.result,index===commands.length-1?'win':null,id+' '+entry);
   assert.ok(next.hp>0&&next.allies.every(a=>a.hp>0));
   const move=key==='move'||key==='jump'||key.startsWith('move-');
   const undo=move&&!next.result?{s:state,key,to,heads:{mara:0},profile}:null;
   let after={...events.reduce(reward,profile),bag:{...next.bag}};
   if(next.result)after=purseVictory(reward(after,{kind:'win'}),id);
   book.profile=after;book.map=id;book.where='battle';
   book.battles[id]={s:next,heads:{mara:1},...(undo?{undo}:{})};
   const slot=String(1+serial++%4);
   assert.ok(vault.put(book,slot));
   book=vault.load(slot);
   assert.equal(resumeUrl(book),'./glassfen-3d.html?battle='+id);
   const loaded=book.battles[id];
   const current=api.configure(api.restore(loaded),book.profile);
   assert.deepEqual(current,next);
   assert.deepEqual(after,book.profile);
   assert.deepEqual(api.objectiveTiles(current),api.objectiveTiles(next));
   assert.deepEqual(api.weather(current),api.weather(next));
   const vm={s:current,profile:book.profile,heads:loaded.heads};
   assert.deepEqual(reversal(loaded.undo,vm,api),undo);
   if(undo){
    // A town visit changes the common purse and invalidates a stale undo.
    const changed=trade(vm.profile,'buy','tonic');
    assert.equal(reversal(loaded.undo,{...vm,profile:changed},api),null);
   }
   state=current;
  }
  assert.equal(book.profile.silver,priorSilver+36);
  assert.equal(book.profile.cleared.at(-1),id);
  assert.equal(api.preview(state,'end'),null);
 }
 const restored=vault.get();
 assert.deepEqual(restored.profile.cleared,['glassfen',...roadIds]);
 assert.equal(restored.profile.bag.salt,0);
 for(const id of roadIds)assert.equal(roadRules(id).restore(restored.battles[id]).result,'win');
});

for(const [id,path,tile] of [
 ['ford','move.D5 end ember.E5 end','E5'],
 ['ferry','end end end end ember.G6 end move.H6','G6']
]){
 test(id+' · Mara and Sela both clear the storm steam when refreezing a burned bridge',()=>{
  const api=roadRules(id);
  let s=api.start(hire(freshBook().profile,'guard','mage'));
  for(const step of path.split(' '))s=api.issue(s,...step.split('.')).state;
  assert.ok(api.weather(s).storm);
  assert.equal(api.cover(s,tile),'Steam');
  const casts=['frost','art-mage'].map(key=>{
   const {events,state}=command(api,s,key,tile);
   for(const at of events[0].tiles){
    assert.equal(api.wet(state,at),false);
    assert.equal(api.cover(state,at),null);
    assert.equal(state.ice[at],state.turn+2);
    assert.equal(state.fire[at],undefined);
   }
   assert.deepEqual(api.restore(state),state);
   return state.ice;
  });
  assert.deepEqual(casts[0],casts[1]);
  // An older slot may contain the erroneous overlapping surfaces.
  const frozen=api.issue(s,'frost',tile).state;
  assert.deepEqual(api.restore({...frozen,steam:s.steam}),frozen);
 });
}

test('Three Lanterns · arriving on the last turn still permits a rescue before ending the round',()=>{
 const api=roadRules('ferry');
 let s=api.start(hire(freshBook().profile,'guard','healer'));
 for(const part of crossings.ferry.slice(0,-1)){
  for(const entry of part.split(' '))s=api.issue(s,...entry.split('.')).state;
  s=api.issue(s,'end').state;
 }
 while(!s.result&&s.turn<8)s=api.issue(s,'end').state;
 assert.equal(s.turn,8);
 const detour=command(api,s,'move','C3').state;
 assert.match(api.preview(detour,'end').note,/out of reach/);
 const last=command(api,s,'move','B2').state;
 const loaded=api.restore(JSON.stringify(last));
 const closing=api.preview(loaded,'end');
 assert.equal(closing.lethal,true);
 assert.ok(closing.remainingHp>0);
 assert.match(closing.note,/before ending/);
 assert.match(closing.warning,/ninth bell/);
 assert.equal(command(api,loaded,'end').state.result,'loss');
 const spent=command(api,loaded,'parry').state;
 assert.equal(api.preview(spent,'beacon'),null);
 assert.match(api.preview(spent,'end').note,/No action left/);
 const signal=api.preview(loaded,'beacon');
 assert.equal(signal.lethal,false);
 assert.equal(signal.risk,0);
 assert.equal(command(api,loaded,'beacon').state.result,'win');
});

test('Every dry and flooded pool has an exit after thaw, without a spell charge or a leap',()=>{
 for(const id of roadIds){
  const api=roadRules(id),board=roadBoard(id);
  // Isolate terrain from enemy body blocking. Assume each weather condition
  // persists indefinitely, so this cannot pass by simply waiting for dawn.
  const base={...api.start(),foes:[],charge:{}},phases=new Map();
  for(let turn=1;turn<=8;turn++){
   const snapshot={...base,turn};
   phases.set(api.weather(snapshot).storm,snapshot);
  }
  assert.equal(phases.size,2);
  for(const s of phases.values()){
   const safe=new Set(board.field.filter(t=>!api.wet(s,t.id)).map(t=>t.id));
   const exits=new Map();
   for(const {id:at} of board.field){
    if(safe.has(at))continue;
    const thawed={...s,at};
    const moves=api.targets(thawed,'move');
    for(const [to,path] of Object.entries(moves)){
     if(api.wet(s,to))assert.deepEqual(path,[at,to]);
     for(let i=1;i<path.length;i++)assert.ok(board.cell(path[i-1]).links.includes(path[i]));
    }
    exits.set(at,Object.keys(moves));
   }
   let size;
   do{
    size=safe.size;
    for(const [at,moves] of exits)if(moves.some(to=>safe.has(to)))safe.add(at);
   }while(size!==safe.size);
   const trapped=board.field.filter(t=>!safe.has(t.id)).map(t=>t.id);
   assert.deepEqual(trapped,[],id+' '+api.weather(s).weather);
  }
 }
});
