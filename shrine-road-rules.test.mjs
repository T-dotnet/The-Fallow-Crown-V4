import {test} from 'node:test';
import assert from 'node:assert/strict';
import {roadIds,roadBoard} from './dist/shrine/road-board.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {createProfile,equip,reward} from './dist/shrine/jobs.mjs';
import {trade,purseVictory} from './dist/shrine/provisions.mjs';
import {createVault,freshBook,normalize,resumeUrl} from './dist/shrine/vault.mjs';
import {reversal} from './dist/shrine/reversal.mjs';
import {sky} from './dist/shrine/weather.mjs';

// End-to-end solutions are legal UI command sequences. No units, HP, gear or
// turn counters are inserted into the battle to make the victories possible.
const routes={
 "ford":{
  "solo":"move.C4 strike.C3 end strike.C3 move.D5 end lightning.E5 end lightning.F5",
  "party":"move-archer.C4 art-archer.C3 move-mage.D6 art-mage.C3 move.D5 lightning.H4 end art-archer.G5 art-mage.G5 lightning.H5 end lightning.E5"
 },
 "ferry":{
  "solo":"move.H6 lightning.F6 end strike.G6 move.E6 end move.C5 strike.C4 end strike.C4 move.C2 end move.B2 beacon",
  "party":"move.H6 lightning.F6 move-archer.I6 art-archer.F6 move-mage.I5 art-mage.H3 end art-mage.H4 move.E6 lightning.C4 end move.C5 strike.C4 end move.C2 end move.B2 beacon"
 },
 "archive":{
  "solo":"move.E6 lightning.C5 end strike.D6 move.C5 end move.C3 lightning.D2 end lightning.D2 move.E2 end move.F2 beacon end move.C2 end move.C5 end move.D7 end move.F8",
  "party":"move-archer.D6 art-archer.C5 move-mage.G6 art-mage.H3 move.E6 lightning.C5 end art-mage.C6 art-archer.E2 lightning.E2 move.C5 end move.D3 end art-archer.H6 art-mage.H6 move.F2 beacon end move.C2 end move.C5 end move.D7 end move.F8"
 },
 "kiln":{
  "solo":"move.D7 lightning.C4 end move.C7 lightning.D5 end move.C4 lightning.D5 end strike.D4 end strike.D4 end move.C2 beacon end move.D3 strike.E3 end strike.E3 move.G3 end move.I2 beacon",
  "party":"move.D7 lightning.C4 move-archer.E6 art-archer.C4 move-mage.G6 art-mage.H5 end move.C6 lightning.G5 art-archer.G5 art-mage.D5 end art-archer.F3 art-mage.F3 move.C3 end move.C2 beacon end move.E3 end move.H3 end move.I2 beacon"
 },
 "gate":{
  "solo":"move.C5 lightning.E3 end move.C4 counter end strike.C3 move.D3 end jump.F3 parry end parry end",
  "party":"move-archer.D7 art-archer.E3 move-mage.D6 art-mage.E3 move.C5 lightning.E3 end art-archer.D2 art-mage.D2 move.D3 strike.D2 end art-archer.E3 art-mage.E3 strike.E3 jump.F3 end art-archer.E3 end"
 }
};
const team=(...ids)=>ids.reduce((p,id)=>trade(p,'hire',id),createProfile());
const loss=(events,id)=>events.flatMap(e=>e.damage).reduce((n,d)=>n+(d.id===id?d.amount:0),0);
function step(api,s,cmd){
 const [key,to]=cmd.split('.');
 const result=api.issue(s,key,to);
 assert.ok(result,s.road+' · '+cmd+' from '+s.at+' on turn '+s.turn);
 return result.state;
}
function play(id,route,profile){
 const api=roadRules(id),board=roadBoard(id);
 let s=api.start(profile);
 const actors=new Set();
 for(const cmd of route.split(' ')){
  const [key,to]=cmd.split('.');
  const before=structuredClone(s),review=api.preview(s,key,to),order=api.issue(s,key,to);
  assert.deepEqual(s,before,'Preview or order mutated its input');
  assert.ok(order&&review,id+' · '+cmd+' from '+s.at+' on turn '+s.turn);
  assert.deepEqual(order,api.issue(s,key,to));
  const {events,state}=order;
  const forecast=key==='end'||state.result?events:events.concat(api.issue(state,'end').events);
  assert.equal(review.risk,loss(forecast,'mara'));
  for(const a of s.allies){
   assert.equal(review.allyRisk.find(r=>r.id===a.id)?.amount??0,loss(forecast,a.id));
  }
  for(const e of events){
   actors.add(e.actor);
   assert.equal(e.frame.road,id);
   assert.ok(board.cell(e.from)&&board.cell(e.to)&&e.tiles.every(tile=>board.cell(tile)));
   assert.deepEqual(e.hits,e.damage.map(d=>d.id));
   if(e.path&&e.kind!=='jump'){
    for(let i=1;i<e.path.length;i++)assert.ok(board.cell(e.path[i-1]).links.includes(e.path[i]),'Movement traversed a cliff');
   }
  }
  if(key==='beacon')assert.equal(review.title,api.actionLabel(s));
  if(profile)profile=events.reduce(reward,profile);
  const living=[state,...state.allies,...state.foes].filter(u=>u.hp>0);
  assert.equal(new Set(living.map(u=>u.at)).size,living.length);
  assert.ok(living.every(u=>board.cell(u.at)));
  // Continue *from* a serialized state. Half-complete objectives and the
  // next weather change have to survive throughout the route.
  s=api.restore(JSON.stringify({s:state}));
  assert.deepEqual(s,state,id+' · reload changed '+cmd);
  if(profile)assert.deepEqual(api.configure(s,profile),s);
 }
 assert.equal(s.result,'win');
 assert.ok(s.hp>0);assert.equal(api.issue(s,'end'),null);assert.equal(api.risk(s),0);
 if(profile){
  assert.ok(profile.jp.warden>0);
  const win=reward(profile,{kind:'win'});
  assert.equal(win.jp.warden,profile.jp.warden+16);
  const paid=purseVictory(win,id);
  assert.deepEqual(paid.cleared,[id]);assert.equal(paid.silver,profile.silver+36);
  for(const ally of profile.party)assert.ok(actors.has(ally));
 }
 return s;
}

for(const id of roadIds){
 const api=roadRules(id),board=roadBoard(id);
 test(id+' · solo and recruited parties can win with every turn reloaded',()=>{
  const solo=play(id,routes[id].solo,createProfile());
  const bare=play(id,routes[id].solo,null);
  assert.equal(bare.turn,solo.turn);
  const company=play(id,routes[id].party,team('archer','mage'));
  assert.ok(company.allies.every(a=>a.hp>0));
  assert.equal(company.allies.length,2);
 });
 test(id+' · paths and deployments respect the terraces and occupied tiles',()=>{
  for(const pair of [['archer','mage'],['guard','healer']]){
   const s=api.start(team(...pair));
   assert.equal(s.at,board.home);assert.equal(s.road,id);
   assert.equal(api.issue(s,'beacon'),null);
   assert.deepEqual(s.allies.map(a=>a.id),pair);
   const occupied=new Set([s,...s.allies,...s.foes].map(a=>a.at));
   assert.equal(occupied.size,6);
   for(const a of [s,...s.allies]){
    assert.ok(!api.wet(s,a.at)&&!s.fire[a.at]);
    const moves=Object.values(api.targets(s,a===s?'move':'move-'+a.id));
    assert.ok(moves.length);
    for(const path of moves){
     assert.equal(path[0],a.at);assert.ok(path.length>1&&path.length<=4);
     assert.ok(!occupied.has(path.at(-1)));
     for(let i=1;i<path.length;i++){
      const from=path[i-1],to=path[i];
      assert.equal(board.dist(from,to),1);
      assert.ok(board.cell(from).links.includes(to)&&board.cell(to).links.includes(from));
      assert.ok(!api.wet(s,to)&&!api.foeAt(s,to));
     }
    }
   }
  }
  const seen=new Set([board.home]);
  for(const at of seen)for(const to of board.cell(at).links)if(board.cell(to).kind!=='~')seen.add(to);
  assert.deepEqual(seen,new Set(board.field.filter(t=>t.kind!=='~').map(t=>t.id)));
 });
 test(id+' · forecasts agree with sight, flooding and saved turns',()=>{
  const s=api.start();
  for(let turn=1;turn<=20;turn++){
   const now={...s,turn},w=api.weather(now);
   assert.equal(w,sky(now));
   assert.equal(w.next,api.weather({...s,turn:turn+w.remaining}).weather);
   assert.equal(api.weather(api.restore(now)),w);
   for(const tile of board.causeway)assert.equal(api.wet(now,tile),w.storm);
   assert.equal(api.reach(now,'lightning'),w.weather==='Clear'?5:4);
  }
  const wet=board.field.find(t=>t.kind==='~').id;
  assert.ok(api.wet(s,wet));
  assert.ok(!api.wet({...s,ice:{[wet]:3}},wet));
 });
 test(id+' · defeat is terminal and survives loading',()=>{
  const opening={ford:'D5',archive:'E6',kiln:'F6',gate:'C5'}[id];
  let s=api.start(createProfile());
  if(opening)s=step(api,s,'move.'+opening);
  for(let n=0;n<12&&!s.result;n++)s=step(api,s,'end');
  assert.equal(s.result,'loss');
  if(id==='ferry'){assert.equal(s.turn,9);assert.ok(s.hp>0)}
  else assert.equal(s.hp,0);
  assert.deepEqual(api.restore(s),s);
  for(const key of ['end','move','strike','beacon','rally','use-tonic'])assert.deepEqual(api.targets(s,key),{});
  assert.equal(api.preview(s,'end'),null);
 });
 test(id+' · manual slots preserve undo, gear, JP and the party without restoring consumed items',()=>{
  const memory=new Map(),vault=createVault({getItem:key=>memory.get(key),setItem:(key,value)=>memory.set(key,value)});
  let p=team('guard','healer');
  for(let i=0;i<3;i++)p=reward(p,{kind:'win'});
  p=equip(equip(p,'weapon','sceptre'),'shield','kite');
  const first=api.start(p),s=step(api,first,'use-salt');
  p={...p,bag:{...s.bag}};
  assert.equal(s.bag.salt,0);assert.equal(s.charge.frost,3);
  assert.equal(api.issue(s,'use-salt'),null);
  for(const key of ['move','move-guard']){
   const to=Object.keys(api.targets(s,key))[0],order=api.issue(s,key,to);
   const book=freshBook();book.map=id;book.where='battle';
   book.profile=order.events.reduce(reward,p);
   book.battles[id]={s:order.state,heads:{mara:1},undo:{s,key,to,heads:{mara:.2},profile:p}};
   assert.ok(vault.put(book,'1'));
   assert.ok(vault.put(freshBook()));
   const loaded=vault.load('1'),entry=loaded.battles[id];
   assert.equal(resumeUrl(loaded),'./glassfen-3d.html?battle='+id);
   const current=api.configure(api.restore(entry),loaded.profile);
   assert.deepEqual(current,order.state);assert.equal(current.loadout.weapon,'sceptre');
   assert.equal(current.loadout.shield,'kite');assert.equal(current.bag.salt,0);
   assert.deepEqual(loaded.profile,book.profile);
   const vm={s:current,heads:entry.heads,profile:loaded.profile};
   assert.deepEqual(reversal(entry.undo,vm,api),{s,key,to,heads:{mara:.2},profile:p});
   assert.equal(reversal(entry.undo,{...vm,s:step(api,current,'end')},api),null);
  }
 });
}

function before(id,stop){
 const api=roadRules(id),commands=routes[id].solo.split(' ');
 return commands.slice(0,commands.indexOf(stop)).reduce((s,cmd)=>step(api,s,cmd),api.start());
}

test('Alder Ford · the storm joins two targets, and a companion or counter can finish the patrol',()=>{
 const api=roadRules('ford'),flood=before('ford','lightning.E5');
 assert.equal(api.weather(flood).weather,'Storm');
 assert.deepEqual(api.objectiveTiles(flood),['E5','F5']);
 const strike=api.issue(flood,'lightning','E5');
 assert.deepEqual(strike.events[0].damage.map(d=>[d.id,d.amount]),[['mire',9],['thorn',9]]);
 assert.equal(strike.state.result,null);

 const s=api.start(team('archer'));
 for(const f of s.foes)f.hp=f.id==='extra'?5:0;
 const shot=api.issue(s,'art-archer','C3');
 assert.equal(shot.state.result,'win');
 assert.equal(shot.events[0].frame.result,'win');
 assert.deepEqual(api.objectiveTiles(shot.state),[]);
 for(const hp of [1,35]){
  const challenger=api.start();
  challenger.at='D5';challenger.hp=hp;
  for(const f of challenger.foes)f.hp=f.id==='mire'?7:0;
  challenger.foes[0].at='E5';
  const after=step(api,step(api,challenger,'counter'),'end');
  assert.equal(after.foes[0].hp,0);
  assert.equal(after.result,hp===1?'loss':'win');
  assert.deepEqual(api.restore(after),after);
 }
});

test('Three Lanterns · light on turn eight or lose the boats alive on turn nine',()=>{
 const api=roadRules('ferry');
 let s=before('ferry','beacon');
 while(s.turn<8)s=step(api,s,'end');
 assert.equal(s.at,'B2');
 assert.match(api.objective(s),/Last turn/);
 assert.equal(api.issue(s,'beacon','B3'),null);
 const win=step(api,s,'beacon');
 assert.equal(win.turn,8);assert.equal(win.result,'win');
 assert.match(api.preview(s,'end').warning,/ninth bell/);
 const lost=step(api,s,'end');
 assert.equal(lost.turn,9);assert.equal(lost.result,'loss');assert.ok(lost.hp>0);
 assert.equal(api.issue(lost,'beacon'),null);
 assert.deepEqual(api.restore({...lost,result:'win'}),lost);
 assert.deepEqual(api.restore({...s,result:'win'}),s);
});

test('Archive · the return objective survives a save and the ledger can only be taken once',()=>{
 const api=roadRules('archive'),start=api.start(),s=before('archive','beacon');
 assert.equal(start.at,'F8');assert.equal(start.result,null);
 assert.equal(s.at,'F2');assert.equal(s.ledger,false);
 assert.deepEqual(api.objectiveTiles(s),['F2']);
 const carried=api.restore(step(api,s,'beacon'));
 assert.ok(carried.ledger&&carried.acted);assert.equal(carried.result,null);
 assert.deepEqual(api.objectiveTiles(carried),['F8']);
 assert.equal(api.actionLabel(carried),'');
 const later=step(api,carried,'end');assert.equal(later.acted,false);
 assert.equal(api.issue(later,'beacon'),null);
 assert.equal(api.restore({...later,result:'win'}).result,null);
});

test('Kiln · the east seal can go first and cutting fuel only disables that side',()=>{
 const api=roadRules('kiln'),s=api.start();
 assert.deepEqual(Object.keys(s.fire),['C5','I5']);
 const cooled=step(api,{...s,at:'C6'},'frost.C5');
 assert.ok(cooled.steam.C5&&!cooled.fire.C5&&cooled.fire.I5);
 assert.deepEqual(api.restore(cooled),cooled);

 const east=step(api,{...s,at:'I2'},'beacon');
 assert.deepEqual(api.objectiveTiles(east),['C2']);
 assert.deepEqual(east.seals,['I2']);
 assert.ok(east.steam.I5&&!east.fire.I5&&east.fire.C5);
 assert.deepEqual(api.restore({...east,seals:['I2','I2','???']}),east);
 const next=step(api,east,'end');
 assert.equal(api.issue(next,'beacon'),null);
 const flare=api.issue(next,'end');
 assert.deepEqual(flare.events.at(-1).tiles,['E3']);
 assert.deepEqual(Object.keys(flare.state.fire),['E3']);
 const west=step(api,{...flare.state,at:'C2'},'beacon');
 assert.equal(west.result,'win');assert.deepEqual(api.objectiveTiles(west),[]);
 assert.deepEqual(west.fire,{});
 assert.deepEqual(api.restore(west),west);
});

test('Lantern Gate · leaving the wheel resets the hold, and fatal damage preempts victory',()=>{
 const api=roadRules('gate'),p=createProfile();
 const partial=routes.gate.solo.split(' ').slice(0,-2);
 const hold=partial.reduce((s,cmd)=>step(api,s,cmd),api.start(p));
 assert.equal(hold.at,'F3');assert.equal(hold.held,1);
 assert.equal(api.issue(hold,'beacon'),null);
 const off=api.issue(hold,'move','F4');
 assert.equal(off.state.held,0);
 assert.equal(api.restore({...off.state,held:1}).held,0);
 const undo={s:hold,key:'move',to:'F4',heads:{},profile:p};
 const vm={s:off.state,heads:{},profile:off.events.reduce(reward,p)};
 assert.equal(reversal(undo,vm,api).s.held,1);
 const undefended=api.restore({...hold,hp:1});
 const death=step(api,undefended,'end');
 assert.equal(death.result,'loss');assert.equal(death.held,1);
 const win=step(api,step(api,hold,'parry'),'end');
 assert.equal(win.result,'win');assert.equal(win.held,2);
});

test('Road saves refuse unknown boards, missing patrols and progress from other roads',()=>{
 for(const id of ['__proto__','glassfen','bell','constructor'])assert.throws(()=>roadRules(id),RangeError);
 const api=roadRules('gate'),other=roadRules('archive').start(),s=api.start();
 for(const bad of ['{',other,{...s,foes:[],turn:4},{...s,at:'__proto__',turn:4},{...s,boss:true,turn:4}])
  assert.deepEqual(api.restore(bad),s);
 const book=normalize({...freshBook(),where:'battle',map:'gate',battles:{gate:{s:other}}});
 assert.equal(book.where,'map');assert.deepEqual(book.battles,{});
});

test('Duelist · a lunge after walking only crosses real, empty landings and spends one art',()=>{
 let p=createProfile();
 for(let i=0;i<3;i++)p=reward(p,{kind:'win'});
 p=equip(p,'job','duelist');
 const approaches={
  ford:'move.C5',ferry:'move.H6',archive:'move.D6',kiln:'move.G6',gate:'move.C7 end move.C5'
 };
 for(const id of roadIds){
  const api=roadRules(id),board=roadBoard(id);
  const s=approaches[id].split(' ').reduce((s,cmd)=>step(api,s,cmd),api.start(p));
  const options=Object.entries(api.targets(s,'lunge'));
  assert.ok(options.length,id);
  for(const [to,path] of options){
   const landing=path[1],order=api.issue(s,'lunge',to);
   assert.ok(board.cell(s.at).links.includes(landing)&&board.cell(landing).links.includes(to));
   assert.ok(!api.foeAt(s,landing)&&!api.wet(s,landing));
   assert.deepEqual(api.preview(s,'lunge',to).path,path);
   assert.equal(order.state.at,landing);
   assert.equal(order.state.charge.lunge,s.charge.lunge-1);
   assert.deepEqual(api.restore(order.state),order.state);
   assert.equal(api.issue(order.state,'lunge',to),null);
  }
 }
});
