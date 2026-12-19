import test from 'node:test';
import assert from 'node:assert/strict';
import {rules} from './dist/varda/combat.mjs';
import {ids,board} from './dist/varda/maps.mjs';

// These are committed orders with the unmodified starting company. Keep
// the two routes independent. The interleaved timeline changes which lanes
// are safe, which enemies can be interrupted and when a goal can be used.
const routes={
 feast:[
  'move:D7 storm:F4 move:I7 ember:I3 move:J7 storm:I3 end move:B4 beacon:B4 move:L5 beacon:L4',
  'move:D7 storm:F4 move:I7 pin:I3 move:J7 storm:F6 move:B4 beacon:B4 lantern move:L5 beacon:L4'
 ],
 witness:[
  'move:E6 ember:E4 move:E7 ember:I6 move:E8 storm:E4 end move:G4 guard move:F8 strike:F7 strike:F7 move:D7 end guard move:E6 pin:E5 move:D4 strike:E5 end guard move:F2 ember:I2 move:F3 storm:I2 end',
  'move:E6 ember:E4 move:B4 ember:D5 move:D7 storm:D5 move:G4 guard move:D4 strike:F7 strike:F7 move:F8 guard ember:E7 guard move:E5 strike:D5 guard move:H2 ember:I2 move:H4 strike:I2'
 ],
 dye:[
  'move:E6 ember:D4 move:B3 beacon:C3 move:D6 storm:D4 end move:G5 beacon:G6 move:F3 ember:I2 move:D3 strike:C5 end move:J4 ember:I2 move:I3 pin:F6 move:F3 storm:F6 end move:L4 beacon:L4',
  'move:E6 ember:D4 move:B3 beacon:C3 guard move:D6 storm:C5 move:G5 beacon:G6 lantern move:F3 pin:I2 guard move:J4 ember:I2 move:J3 strike:I2 guard move:L4 beacon:L4'
 ],
 cistern:[
  'move:J8 strike:J7 move:E6 ember:G5 move:H6 storm:J7 end move:L5 beacon:L5 move:B5 beacon:B5 move:H4 strike:H2 end move:I3 ember:H2 move:E3 strike:H2 move:G3 beacon:G3',
  'move:J8 strike:J7 move:E6 ember:G7 move:H6 storm:J7 move:L5 beacon:L5 lantern move:B5 beacon:B5 guard move:G3 beacon:G3'
 ],
 glass:[
  'move:K8 ember:K6 move:D6 ember:E2 move:J8 storm:K6 end move:L5 beacon:L5 move:C4 beacon:C4 move:I6 strike:H6 end move:I3 ember:E2 move:G3 strike:F6 move:H3 beacon:H2',
  'move:K8 ember:K6 move:D6 ember:E2 move:J8 guard move:L5 beacon:L5 lantern move:C4 beacon:C4 guard move:I6 frost:I6 hour:F6 move:I3 guard move:F5 pin:J7 move:H3 beacon:H2'
 ],
 hospice:[
  'move:M6 ember:I6 move:L4 strike:I6 move:L7 storm:I6 end move:M3 beacon:M3 move:I2 ember:H3 move:I6 strike:K7 end move:J3 storm:K7 move:G2 beacon:G2',
  'move:M6 ember:I6 move:L4 strike:K7 move:M8 storm:K7 move:M3 beacon:M3 lantern move:I2 ember:H3 move:L5 strike:M7 move:J3 frost:I3 move:G2 beacon:G2'
 ],
 lastkey:[
  'move:D8 ember:E5 move:D7 beacon:D6 move:L8 storm:M5 end guard move:H8 ember:I4 move:M7 beacon:M7 end move:D5 bash:E5 move:D8 ember:E5 move:K5 strike:L5 end move:C3 lantern move:E4 strike:I4 move:I3 frost:L4 end',
  'move:D8 ember:E5 move:D7 beacon:D6 guard move:L8 storm:M5 guard move:H8 ember:I4 move:M7 beacon:M7 guard move:D5 bash:E5 move:D8 ember:E5 move:K5 strike:L5 move:C3 lantern guard move:E4 strike:I4 move:I3 strike:I4'
 ],
 courier:[
  'move:B3 beacon:B3 move:C4 ember:E3 move:D6 storm:F3 end move:D3 repair:E3 move:D4 strike:E6 move:D5 strike:E6 end move:E3 bash:F3 move:C5 strike:F3 move:C6 storm:E6 end move:J3 beacon:K3',
  'move:B3 beacon:B3 lantern move:D5 ember:D4 move:D6 storm:D4 move:G3 ember:D4 pin:E6 guard strike:E6 guard move:K4 beacon:K3'
 ],
 salvage:[
  'move:K7 ember:J3 move:C6 beacon:B6 move:J7 storm:J3 end move:K5 beacon:K5',
  'move:K7 frost:K3 move:C6 beacon:B6 guard move:J7 storm:H4 move:K5 beacon:K5'
 ],
 toll:[
  'move:D6 ember:F5 move:E6 ember:G5 move:E5 storm:H5 end ember:H5 move:D3 move:F3 ember:I5 move:F4 strike:F6 end move:F2 lantern move:I3 strike:J2 move:H4 storm:F6 end move:J3 strike:J2 move:K4 beacon:K4',
  'move:D6 storm:F5 ember:C5 guard storm:C5 guard move:D5 strike:C5 move:G5 ember:F6 move:E5 strike:G6 move:F4 storm:G6 move:J4 beacon:K4'
 ]
};
const get=(s,id=s.active)=>s.units.find(u=>u.id===id);
const heroes=s=>s.units.filter(u=>u.side==='hero'&&u.hp);
const valid=(r,s,id,to)=>{
 const result=r.apply(s,id,to);
 assert.ok(result.ok,[s.id,s.active,id,to,result.reason].join(' '));
 return result.state;
};

for(const id of ids)for(const edition of ['1','2']){
 test('Varda '+edition+' · '+id+' · a reproducible victory with all three starters',()=>{
  const b=board(id),r=rules(b,edition);
  let s=r.start();
  assert.deepEqual(heroes(s).map(u=>u.id),['mara','ivo','sela']);
  for(const order of routes[id][edition-1].split(' ')){
   const [action,tile]=order.split(':'),prior=structuredClone(s);
   assert.ok(r.options(s).find(o=>o.id===action)?.enabled,order);
   if(tile)assert.ok(r.targets(s,action).includes(tile),order);
   if(action==='move')assert.equal(r.path(s,tile).at(-1),tile);
   assert.ok(r.objective(s)&&r.hint(s));
   const planned=r.preview(s,action,tile),out=r.apply(s,action,tile);
   assert.deepEqual(s,prior,'preview and application preserve input');
   assert.ok(out.ok,order+' '+out.reason);
   assert.deepEqual(out,planned,order);
   assert.ok(out.summary);
   for(const e of out.events){
    assert.ok(e.text&&b.cell(e.from)&&b.cell(e.to),e.text);
    assert.ok(e.tiles.every(p=>b.cell(p)));
    assert.ok(e.hits.every(h=>get(s,h.id)));
   }
   s=out.state;
   const live=s.units.filter(u=>u.hp&&!u.safe);
   assert.equal(new Set(live.map(v=>v.at)).size,live.length,'no collisions');
   assert.ok(live.every(v=>b.cell(v.at)&&!s.broken.includes(v.at)&&v.hp<=v.max));
   assert.equal(heroes(s).length,3);
   if(edition==='2'&&!s.result){
    assert.equal(s.active,s.timeline[0]);
    assert.ok(get(s).ap>0&&get(s).ap<=3);
   }
  }
  assert.equal(s.result,'win');
  if(id==='glass'&&edition==='2'){
   assert.ok(s.hourUsed);
   assert.equal(s.round,3);
   assert.ok(heroes(s).every(u=>u.hp===u.max));
  }
  assert.ok(!s.limit||s.round<=s.limit);
  assert.equal(r.apply(s,'end').ok,false);
  assert.deepEqual(r.options(s),[]);
  assert.deepEqual(r.danger(s),{});
  if(id==='lastkey'){
   assert.equal(s.units.filter(v=>v.safe&&v.at===b.exit).length,2);
   assert.ok(get(s,'boss').hp&&get(s,'boss').yielded);
  }
 });
}

test('Free selection and one action in V1, alternating activations and AP in V2',()=>{
 const b=board('feast'),one=rules(b,'1'),two=rules(b,'2');
 let a=one.start(),b2=two.start();
 assert.equal(a.timeline,undefined);
 a=valid(one,a,'select','sela');
 assert.equal(a.active,'sela');
 a=valid(one,a,'select','mara');
 a=valid(one,a,'lantern');
 assert.equal(one.apply(a,'guard').ok,false);
 assert.ok(one.targets(a,'move').length);
 assert.equal(one.apply(a,'end').state.round,2);
 assert.equal(two.apply(b2,'select','sela').ok,false);
 assert.deepEqual(b2.timeline,['mara','mire','ivo','extra','sela','thorn']);
 b2=valid(two,b2,'lantern');
 assert.equal(get(b2).ap,2);
 assert.equal(two.apply(b2,'lantern').ok,false);
 const step=valid(two,b2,'move','G8');
 assert.equal(get(step).ap,1);
 assert.equal(two.targets(step,'frost').length,0);
 assert.deepEqual(valid(two,step,'undo'),b2);
 const pass=two.apply(step,'end');
 assert.equal(pass.state.active,'ivo');
 assert.ok(pass.events.some(e=>e.kind==='cleave'&&e.actor==='mire'));
 assert.ok(!pass.events.some(e=>e.kind==='interrupt'&&e.actor==='mire'));
 const rest=valid(two,valid(two,pass.state,'end'),'end');
 assert.deepEqual(two.preview(step,'round').state,rest);
 assert.equal(rest.round,2);
});

test('Companion order, local training and equipment survive a battle snapshot',()=>{
 const r=rules(board('lastkey'),'2');
 const p={party:['torch','marshal'],job:'regent',weapon:'edict',shield:'rainshield',
  trait:'valor',learned:['valor'],trophies:['thresh'],varda:['glass'],bag:{tonic:2,salt:1}};
 const s=r.start(p);
 p.bag.salt=0;p.party.reverse();p.varda.length=0;
 assert.deepEqual(heroes(s).map(u=>[u.name,u.at]),[['Mara','H9'],['Lida','F10'],['Marko','J10']]);
 assert.deepEqual(r.options(s,'torch').filter(o=>o.group==='art').map(o=>o.id),['hour','ember','dressing','sunder','steal','skin']);
 assert.deepEqual(r.options(s,'marshal').filter(o=>o.group==='art').map(o=>o.id),['hour','bash','hook','sunder','steal','skin']);
 const mara=get(s);
 assert.deepEqual([mara.hp,mara.max,mara.power],[38,38,12]);
 assert.deepEqual(mara.uses,{writ:2,harvest:1,deluge:1});
 const hit=valid(r,valid(r,s,'move','H8'),'end');
 assert.equal(mara.hp-get(hit,'mara').hp,9);
 const solo=r.start({party:[],weapon:'keylance',trait:'raiment',active:'writ',learned:['writ','raiment']});
 assert.deepEqual(heroes(solo).map(u=>u.id),['mara']);
 assert.deepEqual([get(solo).hp,get(solo).power,get(solo).range],[39,10,2]);
 assert.deepEqual(get(solo).uses,{rally:2,writ:2});
 assert.equal(r.apply(solo,'harvest').ok,false);
});

test('A summon spends Focus and one charge, and a provision never spends AP',()=>{
 const r=rules(board('lastkey'),'2'),s=r.start({trophies:['thresh'],varda:['glass'],job:'regent'});
 const harvest=r.apply(s,'harvest');
 assert.equal(harvest.events[0].order,'harvest');
 assert.deepEqual(harvest.events[0].hits.map(h=>[h.id,h.damage]),[['boss',5],['mire',7],['extra',7]]);
 const used=get(harvest.state);
 assert.deepEqual([used.ap,used.focus,used.uses.harvest],[1,0,0]);
 const salted=valid(r,harvest.state,'salt');
 assert.deepEqual([get(salted).ap,get(salted).focus,salted.bag.salt],[1,2,0]);
 assert.equal(r.apply(salted,'salt').ok,false);
 assert.deepEqual(s.bag,{tonic:1,salt:1,balm:1});
 for(const v of s.units.filter(v=>v.side!=='enemy')){v.hp-=10;v.poison=2}
 const rain=valid(r,s,'deluge'),royal=valid(r,s,'writ');
 for(const v of rain.units.filter(v=>v.side!=='enemy')){
  assert.equal(v.hp,v.max-2);
  assert.equal(v.poison,0);
  assert.equal(get(royal,v.id).hp,v.max-4);
 }
 assert.equal(get(rain).ward,true);
 assert.equal(get(royal).uses.writ,1);
});

test('Damaging Veyra cannot replace turning winches or bringing the patients home',()=>{
 const b=board('lastkey'),r=rules(b,'1'),s=r.start({trophies:['thresh']});
 get(s,'boss').hp=4;
 const out=r.apply(s,'harvest'),veyra=get(out.state,'boss');
 assert.ok(veyra.yielded&&veyra.hp===1);
 assert.equal(out.events[0].hits.find(h=>h.id==='boss').dead,false);
 assert.ok(!out.state.intents.some(i=>i.actor==='boss'));
 assert.equal(out.state.result,null);
 assert.deepEqual(r.objectiveTiles(out.state),['D6','M7','B3']);
 assert.equal(r.apply(s,'select','patient1').ok,false);
 assert.ok(r.danger(s).H8.some(i=>i.order==='charge'));
 const west=valid(r,valid(r,valid(r,s,'select','ivo'),'move','D7'),'beacon','D6');
 assert.ok(!r.danger(west).H8?.some(i=>i.order==='charge'));
 assert.ok(r.danger(west).I8.some(i=>i.order==='charge'));
 get(west,'sela').at='M7';
 const both=valid(r,valid(r,west,'select','sela'),'beacon','M7');
 assert.equal(both.result,null);
 assert.ok(!r.danger(both).I8?.some(i=>i.order==='charge'));
 const still=valid(r,r.start({party:[]}),'end');
 assert.deepEqual(still.units.filter(v=>v.side==='neutral').map(v=>v.at),b.evacuees);
 const walk=valid(r,valid(r,s,'move','D8'),'end');
 assert.ok(walk.units.filter(v=>v.side==='neutral').every(v=>!b.evacuees.includes(v.at)));
});

test('Mara can guide both patients and turn both winches even when deployed alone',()=>{
 const routes=[
  'move:D8 ember:E5 end move:D7 beacon:D6 end move:D5 bash:E5 end strike:E5 end move:F3 guard end move:K3 guard end move:M6 beacon:M7',
  'move:D8 ember:E5 move:D7 beacon:D6 guard move:D5 bash:E5 strike:E5 guard move:F3 guard move:K3 guard move:M6 beacon:M7'
 ];
 for(const edition of ['1','2']){
  const r=rules(board('lastkey'),edition);
  let s=r.start({party:[]});
  for(const token of routes[edition-1].split(' '))s=valid(r,s,...token.split(':'));
  assert.equal(s.result,'win');
  assert.equal(s.round,7);
  assert.equal(s.units.filter(v=>v.safe).length,2);
  assert.deepEqual(s.bells,['D6','M7']);
 }
});

test('The dossier follows the carrier and can be recovered where that hero fell',()=>{
 const b=board('courier'),r=rules(b,'1'),s=r.start();
 let carried=valid(r,valid(r,s,'move','B3'),'beacon','B3');
 assert.equal(carried.carrier,'mara');
 assert.deepEqual(r.objectiveTiles(carried),[b.goal]);
 get(carried,'ivo').at=b.goal;
 assert.equal(r.apply(carried,'beacon',b.goal).ok,false);
 Object.assign(get(carried,'mara'),{at:'E6',hp:0});
 get(carried,'ivo').at='E6';
 assert.deepEqual(r.objectiveTiles(carried),['E6']);
 carried=valid(r,carried,'beacon','E6');
 assert.equal(carried.carrier,'ivo');
 assert.deepEqual(carried.bells,['B3']);
});

for(const edition of ['1','2']){
 const ap=edition==='2';
 test('Turn the Hour '+edition+' · no refund, no cost and no undo',()=>{
  const r=rules(board('feast'),edition),start=r.start({trait:'vault',learned:['vault']});
  assert.equal(start.hourUsed,false);
  assert.ok(start.units.every(u=>u.echo===null));
  assert.deepEqual(r.targets(start,'hour'),[]);
  const landing=r.targets(start,'jump')[0],s=valid(r,start,'jump',landing);
  const o=r.options(s).find(o=>o.id==='hour'),hero=get(s);
  assert.equal(hero.echo,'G9');
  assert.ok(o.enabled&&o.uses===1&&o.cost===0);
  if(ap)assert.equal(o.ap,0);
  assert.ok(s.undo);
  const before=structuredClone(s),q=r.preview(s,'hour',landing);
  assert.deepEqual(q,r.apply(s,'hour',landing));
  assert.deepEqual(s,before);
  assert.ok(q.ok&&q.state.hourUsed);
  assert.deepEqual([q.tile,q.echo,q.target,q.cancelled],[landing,'G9','mara',false]);
  assert.match(q.summary,/G9/);
  const [e]=q.events;
  assert.deepEqual([e.kind,e.order,e.actor,e.from,e.to,e.path],['move','hour','mara',landing,'G9',[landing,'G9']]);
  assert.equal(q.state.active,s.active);
  assert.equal(get(q.state).at,'G9');
  for(const key of ['ap','moved','acted','hp','focus','travelled'])assert.equal(get(q.state)[key],hero[key]);
  assert.deepEqual(q.state.bag,s.bag);
  assert.equal(q.state.bagUsed,s.bagUsed);
  assert.equal(q.state.undo,null);
  assert.ok(!r.apply(q.state,'undo').ok&&!r.apply(q.state,'hour','G9').ok);
  assert.deepEqual(r.targets(q.state,'move'),[]);
  const next=valid(r,q.state,'guard');
  assert.equal(next.active,'ivo');
  assert.equal(r.options(next).find(v=>v.id==='hour').uses,0);
 });

 test('Turn the Hour '+edition+' · enemy warning removed before the next activation',()=>{
  const r=rules(board('feast'),edition);
  let s=r.start();
  do{s=valid(r,s,'end')}while(s.round===1);
  const foe=get(s,'mire');
  assert.ok(foe.echo&&foe.echo!==foe.at);
  assert.ok(s.intents.some(i=>i.actor===foe.id&&!i.interrupted));
  const out=r.apply(s,'hour',foe.at);
  assert.deepEqual(r.preview(s,'hour',foe.at),out);
  assert.ok(out.ok&&out.cancelled);
  assert.match(out.summary,/Attack cancelled/);
  assert.equal(out.events[0].caster,'mara');
  assert.equal(out.events[0].actor,foe.id);
  assert.equal(get(out.state,foe.id).at,foe.echo);
  assert.equal(get(out.state,foe.id).hp,foe.hp);
  assert.equal(out.state.active,'mara');
  assert.ok(!out.state.intents.some(i=>i.actor===foe.id));
  assert.ok(!out.state.timeline?.includes(foe.id));
  assert.ok(!r.apply(out.state,'end').events.some(e=>e.actor===foe.id));
 });

 test('Turn the Hour '+edition+' · only open, intact origins of standing fighters',()=>{
  const r=rules(board('lastkey'),edition),s=r.start();
  const patient=get(s,'patient1'),boss=get(s,'boss'),ivo=get(s,'ivo');
  patient.echo=boss.echo=ivo.echo='D7';boss.yielded=true;
  get(s,'sela').echo='D7';get(s,'sela').hp=0;
  get(s).echo=ivo.at;
  assert.deepEqual(r.targets(s,'hour'),[ivo.at]);
  assert.ok(!r.apply(s,'hour',patient.at).ok&&!r.apply(s,'hour',boss.at).ok);
  const out=r.apply(s,'hour',ivo.at);
  assert.ok(out.ok);
  assert.deepEqual([out.events[0].caster,out.events[0].actor],['mara','ivo']);
  assert.equal(get(out.state,'ivo').at,'D7');
  const roof=rules(board('courier'),edition);
  const drop=valid(roof,valid(roof,roof.start(),'move','B3'),'ember','E3');
  const rider=get(drop,'mire');
  assert.ok(drop.broken.includes('E3')&&rider.echo==='E3'&&rider.at!=='E3');
  assert.ok(!roof.targets(drop,'hour').includes(rider.at));
 });

 test('Pass packet '+edition+' · the scout delivers a full round before Mara could arrive',()=>{
  const b=board('courier'),r=rules(b,edition);
  let s=r.start({party:['archer','scout']});
  assert.ok(!r.options(s).some(o=>o.id==='relay'));
  const first=ap?'move:C3 beacon:B3 guard guard move:H6 guard':'move:C3 beacon:B3 guard move:H6 guard end';
  for(const token of first.split(' '))s=valid(r,s,...token.split(':'));
  assert.equal(s.round,2);
  assert.ok(b.dist(get(s).at,b.goal)>get(s).move+1);
  assert.ok(!r.targets(s,'relay').includes('H6'),'out of range');
  s=valid(r,s,'move','G3');
  const active=get(s);
  assert.deepEqual(r.targets(s,'relay'),['H6']);
  assert.ok(!r.apply(s,'relay',active.at).ok);
  const q=r.preview(s,'relay','H6');
  assert.deepEqual(q,r.apply(s,'relay','H6'));
  const [e]=q.events;
  assert.deepEqual([e.kind,e.order,e.actor,e.target,e.from,e.to,e.signal.carrier],
   ['ring','relay','mara','scout','G3','H6','scout']);
  assert.equal(q.state.carrier,'scout');
  assert.match(q.summary,/Zora/);
  if(ap)assert.equal(get(q.state).ap,active.ap-1);
  else assert.ok(get(q.state,'mara').acted);
  s=q.state;
  assert.ok(!r.options(s).some(o=>o.id==='relay'));
  const delivery=ap?'guard guard move:K4 beacon:K3':'select:scout move:K4 beacon:K3';
  for(const token of delivery.split(' '))s=valid(r,s,...token.split(':'));
  assert.ok(s.result==='win'&&s.round===2);
 });
}

test('A shove replaces the previous origin, and spending the V1 action does not block the hour',()=>{
 const r=rules(board('witness'),'1'),s=r.start();
 const mara=get(s),bailiff=get(s,'mire');
 Object.assign(mara,{at:'E4',echo:'C9'});
 bailiff.at='D4';
 const events=[];
 r.turns.resolve(s,events,{actor:'mire',to:'E4',path:[],tiles:['E4'],kind:'cleave',label:'Repelling blow',power:8,order:'shove'});
 assert.equal(mara.at,'F4');
 assert.equal(mara.echo,'E4');
 const spent=valid(r,s,'lantern'),turned=valid(r,spent,'hour','F4');
 assert.equal(get(turned).at,'E4');
 assert.equal(get(turned).hp,mara.hp);
 assert.equal(get(turned).focus,get(spent).focus);
 assert.ok(get(turned).acted&&!get(turned).moved);
});

test('Frost, steam, valves and the clock change actual risks',()=>{
 const dye=rules(board('dye'),'1'),spill=dye.start();
 assert.ok(dye.danger(spill).C3.some(i=>i.label==='Indigo fumes'));
 const ice=valid(dye,valid(dye,spill,'move','C6'),'frost','C3');
 assert.ok(!dye.danger(ice).C3?.some(i=>i.label==='Indigo fumes'));
 const glass=rules(board('glass'),'1'),beam=glass.start();
 assert.ok(glass.danger(beam).C7.some(i=>i.label==='Mirror beam'));
 beam.steam.C6=2;
 assert.ok(glass.danger(beam).C4.some(i=>i.label==='Mirror beam'));
 assert.ok(!glass.danger(beam).C6?.some(i=>i.label==='Mirror beam'));
 assert.ok(!glass.danger(beam).C7?.some(i=>i.label==='Mirror beam'));
 const wells=rules(board('cistern'),'1'),high=wells.start();
 high.tide=2;
 assert.ok(wells.wet(high,'D6')&&wells.wet(high,'I6'));
 high.bells=['B5'];
 assert.ok(!wells.wet(high,'D6')&&wells.wet(high,'I6'));
 high.bells.push('L5');
 assert.ok(!wells.wet(high,'I6'));
 assert.deepEqual(wells.objectiveTiles(high),['G3']);
 const race=rules(board('salvage'),'1'),late=race.start();
 late.round=late.limit;
 const failed=valid(race,late,'end');
 assert.equal(failed.result,'loss');
 assert.match(failed.outcome,/cargo/);
});
