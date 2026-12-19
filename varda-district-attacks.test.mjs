import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {openCampaign,journal} from './dist/varda/save.mjs';

const signatures={
 feast:['firewheel'],witness:['blackwrit'],dye:['vial'],cistern:['sluiceram'],
 glass:['sunshaft'],hospice:['cinders'],lastkey:['westpike','eastbow'],
 courier:['chase'],salvage:['harpoon'],toll:['scatter']
};
const get=(s,id='mara')=>s.units.find(u=>u.id===id);
const intent=(s,order)=>s.intents.find(i=>i.order===order);
const seeks=(r,s,order)=>Object.values(r.danger(s)).some(zone=>zone.some(i=>i.order===order));
function play(r,s,order,to){
 const before=structuredClone(s),forecast=r.preview(s,order,to);
 assert.deepEqual(s,before);
 const q=r.apply(s,order,to);
 assert.ok(q.ok,order+' '+q.reason);
 assert.deepEqual(q,forecast);
 return q;
}
function resolve(r,s,order){
 const events=[];
 r.turns.resolve(s,events,intent(s,order));
 return events.find(e=>e.order===order);
}

for(const v of ['1','2']){
 test('Varda '+v+' · each advertised opening attack hits exactly its declared squares',()=>{
  for(const id of ids){
   const b=board(id),r=rules(b,v),s=r.start();
   assert.equal(s.tactics,2);
   const q=r.preview(s,'round');
   let next=s;
   do{next=r.apply(next,'end').state}while(!next.result&&next.round===s.round);
   assert.deepEqual(q.state,next);
   for(const order of signatures[id]){
    const i=intent(s,order),e=q.events.find(e=>e.order===order);
    assert.ok(i?.label&&i.description&&i.tiles.length,order);
    assert.ok(e&&e.actor===i.actor&&e.kind===i.kind,order);
    assert.equal(e.to,i.to);
    assert.equal(e.device,i.device);
    assert.deepEqual(e.tiles,i.tiles);
    assert.ok(e.hits.every(h=>i.tiles.includes(h.at)));
    if(i.device)assert.ok(b.cell(i.device));
    assert.ok(i.tiles.every(at=>r.danger(s)[at]?.includes(i)));
   }
  }
 });

 test('Varda '+v+' · interacting with a marked device or carrier cancels its warning',()=>{
  for(const [id,order,at,key,to] of [
   ['feast','firewheel','G9','frost','H9'],['dye','vial','C6','frost','C3'],
   ['cistern','sluiceram','L5','beacon','L5'],['glass','sunshaft','C4','beacon','C4'],
   ['hospice','cinders','B5','beacon','B5'],['lastkey','westpike','D7','beacon','D6'],
   ['lastkey','eastbow','M7','beacon','M7'],['courier','chase','B3','relay','B8'],
   ['toll','scatter','J2','steal','K2']
  ]){
   const r=rules(board(id),v),s=r.start();
   get(s).at=at;
   if(id==='courier'){s.carrier='mara';s.bells.push('B3')}
   assert.ok(seeks(r,s,order),order);
   const q=play(r,s,key,to),stop=q.events.find(e=>e.kind==='interrupt'&&e.order===order);
   assert.ok(stop,order);
   assert.equal(stop.device,intent(s,order).device);
   assert.ok(!seeks(r,q.state,order),order);
   assert.ok(!r.preview(q.state,'round').events.some(e=>e.order===order&&e.kind!=='interrupt'));
   if(id==='glass')assert.ok(q.events.find(e=>e.order==='prism').hits.length);
   if(id==='toll'){
    assert.equal(q.state.loot.silver,12);
    r.turns.plan(q.state);
    assert.ok(!intent(q.state,'scatter'));
   }
  }
 });
}

test('The Firewheel rotates and water insulates the marked centre',()=>{
 const r=rules(board('feast'),1),s=r.start();
 assert.equal(intent(s,'firewheel').axis,'row');
 s.round++;r.turns.plan(s);
 const i=intent(s,'firewheel');
 assert.equal(i.axis,'column');
 assert.ok(i.tiles.every(p=>p[0]===i.to[0]));
 get(s).at='H4';
 assert.ok(r.wet(s,'H4'));
 r.turns.plan(s);
 assert.ok(!seeks(r,s,'firewheel'));
});

test('A guarded reader recovers Focus instead of losing it under the Black Writ',()=>{
 const r=rules(board('witness'),1);
 for(const guard of [false,true]){
  const s=r.start(),u=get(s);
  Object.assign(u,{at:'G4',guard,focus:guard?1:3});
  const [h]=resolve(r,s,'blackwrit').hits;
  assert.equal(h.focus,guard?2:-2);
  assert.equal(u.focus,guard?3:1);
  assert.equal(h.damage===0,guard);
 }
});

test('A vial poisons, glancing ice insulates, and only the marked valve stops the ram',()=>{
 const dye=rules(board('dye'),1),s=dye.start();
 get(s).at='B2';
 resolve(dye,s,'vial');
 assert.equal(get(s).poison,2);
 const frost=dye.start();
 get(frost).at='C6';
 const q=play(dye,frost,'frost','C4');
 assert.deepEqual(q.state.bells,[]);
 assert.ok(!seeks(dye,q.state,'vial'));
 const r=rules(board('cistern'),1),wrong=r.start();
 get(wrong).at='B5';
 assert.ok(seeks(r,play(r,wrong,'beacon','B5').state,'sluiceram'));
 const right=r.start();
 get(right).at='H8';
 resolve(r,right,'sluiceram');
 assert.equal(get(right).at,'H9');
 assert.equal(get(right).echo,'H8');
});

test('A harpoon pulls one open step toward the shooter unless braced or covered',()=>{
 const r=rules(board('salvage'),1);
 for(const cover of ['open','guard','steam','shelter']){
  const s=r.start(),v=get(s,'sela');
  if(cover==='guard')v.guard=true;
  if(cover==='steam')s.steam[v.at]=1;
  if(cover==='shelter'){v.at='J4';r.turns.plan(s)}
  const from=v.at;
  const e=resolve(r,s,'harpoon');
  assert.ok(e.hits.some(h=>h.id===v.id));
  assert.equal(v.at,cover==='open'?'H7':from);
  assert.equal(v.echo,cover==='open'?from:null);
 }
});

test('A winch used after the pikeman acts still staggers his next strike',()=>{
 const r=rules(board('lastkey'),'2');
 const s=play(r,play(r,r.start(),'end').state,'end').state;
 assert.equal(s.active,'sela');
 assert.ok(!intent(s,'westpike'));
 get(s,'sela').at='D7';
 const q=play(r,s,'beacon','D6');
 assert.ok(get(q.state,'mire').staggered);
 const next=play(r,q.state,'end').state;
 assert.equal(next.round,2);
 assert.ok(!seeks(r,next,'westpike'));
 assert.ok(!r.preview(next,'round').events.some(e=>e.kind==='cleave'&&e.actor==='mire'));
 assert.ok(!get(next,'mire').staggered);
});

for(const v of ['1','2'])for(const terrain of [1,2]){
 test('V'+v+' · terrain '+terrain+' · unfinished battles and slots replay the original patrol until restart',()=>{
  const data=new Map(),memory={getItem:k=>data.get(k)??null,setItem:(k,val)=>data.set(k,val)};
  const open=(id='feast')=>openCampaign('?v='+v+'&screen=battle&battle='+id,memory);
  const ctx=open(),orders=Array.from({length:v==='1'?1:3},()=>['end',null]);
  assert.ok(ctx.writeBattle({formation:ctx.profile,orders,terrain}));
  // Actual earlier books have no patrol marker. The oldest edition also
  // omitted the terrain marker. Save slots can hold a different revision.
  const book=JSON.parse(data.get(ctx.key));
  delete book.battles.feast.tactics;
  if(terrain===1)delete book.battles.feast.terrain;
  for(const suffix of ['','.1'])data.set(ctx.key+suffix,JSON.stringify(book));
  function resume(){
   const c=open(),r=rules(board('feast',c.record?.terrain===1),v),log=journal(c,r),s=log.restore();
   assert.equal(log.warning,'');
   return {c,r,log,s};
  }
  const old=resume();
  const replay=tactics=>orders.reduce((s,[key])=>old.r.apply(s,key).state,old.r.start({...ctx.profile,tactics}));
  assert.equal(old.s.tactics,1);
  assert.deepEqual(old.s,replay(1));
  assert.notEqual(get(old.s,'ivo').hp,get(replay(2),'ivo').hp);
  const tile=old.r.targets(old.s,'move')[0],move=play(old.r,old.s,'move',tile);
  assert.ok(old.log.record('move',tile,move.state,move.events));
  assert.deepEqual(resume().s,move.state);
  assert.equal(old.c.record.tactics,1);
  assert.equal(old.c.record.terrain,terrain);
  const other=open('witness'),side=journal(other,rules(board('witness'),v));
  const start=side.restore(),pass=rules(board('witness'),v).apply(start,'end');
  assert.ok(side.record('end',null,pass.state,pass.events));
  assert.equal(open('witness').record.tactics,2);
  assert.equal(open().record.tactics,1);
  assert.ok(resume().log.reset());
  const fresh=resume();
  assert.equal(fresh.s.tactics,2);
  const next=play(fresh.r,fresh.s,'end');
  assert.ok(fresh.log.record('end',null,next.state,next.events));
  assert.deepEqual(resume().s,next.state);
  assert.equal(fresh.c.record.tactics,2);
  assert.equal(fresh.c.record.terrain,2);
  assert.ok(fresh.c.copy('2'));
  assert.ok(fresh.c.load('1'));
  assert.deepEqual(resume().s,old.s);
  assert.ok(fresh.c.load('2'));
  assert.deepEqual(resume().s,next.state);
 });
}
