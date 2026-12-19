import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campaignBoard,campaignIds} from './dist/v2/acts/boards.mjs';
import {roadRules} from './dist/v2/acts/roads.mjs';

// Player orders only. Start with the actual party, focus, patrol and clock.
// Keeping the exact routes also exercises auto-selection after a spent turn.
const victories={
 ford:'move:C4 bash:C3 move:D3 pin:H4 move:C5 storm:C3 end strike:C3 select:ivo move:F4 ember:F5 select:sela move:E6 strike:G5 end move:E5 repair:F5 move:F5 strike:G5 move:F6 frost:G5 end move:H6 bash:H5 move:G5 strike:H5 move:I5 strike:H5 end strike:H5',
 ferry:'move:H4 bash:H3 move:I3 pin:F6 move:G6 storm:H3 end move:F5 bash:F4 move:H4 strike:H3 move:G4 strike:F6 end move:D3 guard move:G6 pin:F4 storm:F4 end move:B2 beacon:B2',
 archive:'move:I6 guard move:D5 pin:E2 move:G5 frost:H3 end move:H2 guard move:D2 ember:E6 move:I4 frost:H3 end move:F2 beacon:F2 move:E3 strike:D6 move:H4 strike:H3 end move:I4 bash:I3 move:C3 pin:C4 move:F2 storm:I3 end move:G7 guard move:B4 strike:C4 strike:E2 end move:F8',
 kiln:'move:I6 guard move:C6 pin:F3 move:H6 frost:H5 end move:I2 beacon:I2 move:C2 beacon:C2',
 gate:'move:F6 guard move:D3 pin:D1 move:C4 frost:E3 end move:F3 bash:E3 move:E1 pin:D1 move:E2 strike:D1 end bash:E3 select:ivo move:D3 strike:F6 select:sela storm:F6 end',
 scales:'move:E7 guard move:F7 pin:E3 move:K7 frost:K3 end guard move:E8 pin:E3 frost:K3 end guard move:E6 strike:E3 guard end guard move:D7 pin:F4 frost:J5 end guard move:E8 pin:F4 frost:J5 end',
 furrow:'move:F7 guard move:G6 pin:J3 move:K8 frost:L7 end move:C5 beacon:C5 move:H2 beacon:H2',
 orchard:'select:sela move:C5 frost:D3 move:C4 guard move:F6 pin:I7 end select:sela move:E4 frost:D3 move:H4 bash:I4 move:I5 pin:I7 end select:sela move:G4 strike:I4 bash:I4 select:ivo move:J4 strike:I4 end select:sela frost:I4 select:mara strike:I4 select:ivo move:L2 beacon:L2',
 weir:'move:F6 bash:F5 move:D6 ember:F5 move:E5 storm:F5 end move:K6 guard move:F4 pin:F5 strike:F5 end move:N4 guard move:F7 strike:F8 move:D8 storm:F8 end move:N2 beacon:N2',
 mill:'move:M3 guard move:H7 pin:D7 move:K5 frost:K2 end move:H3 guard move:D8 pin:D7 move:J7 frost:J5 end move:D2 beacon:D2 move:D6 strike:D7 move:I5 strike:J5 end move:I2 guard move:E8 pin:D8 move:J7 storm:J6 end move:K1 bash:K2 move:C8 strike:D8 move:K5 strike:J5 end move:J2 strike:K2',
 letter:'move:J7 guard move:G5 pin:H5 move:I6 frost:K8 end move:L4 guard move:D3 pin:H2 move:J3 frost:H5 end move:M3 beacon:M3 move:C3 beacon:C3',
 rope:'move:D6 guard move:C6 pin:C4 move:C7 storm:C4 end move:I6 guard move:E3 pin:C4 move:D4 strike:C4 end move:L4 bash:L3 move:J3 strike:L3 move:G3 storm:C4 end move:M3 bash:L3 move:K3 ember:L3 move:J3 guard end move:L2 beacon:L2',
 honey:'select:ivo move:C8 pin:E7 move:I7 bash:I6 move:J8 storm:I6 end select:ivo move:C5 beacon:C5 move:M6 beacon:M6',
 saltroad:'move:F7 guard move:E7 pin:G4 move:F6 storm:G4 end bash:G7 select:ivo move:D7 pin:G4 select:sela strike:G7 end move:G6 bash:G7 move:F7 strike:G7 move:H6 strike:G7 end move:K6 guard move:H7 pin:F5 move:K5 frost:L3 end guard move:I6 pin:L3 strike:L3 end move:O5 guard move:L4 strike:L3 move:K6 frost:H6 end move:O4 guard move:M6 pin:H6 move:O6 guard end guard move:M4 guard move:N4 guard end',
 gorge:'move:H6 guard move:D9 pin:E6 move:J9 frost:K8 end move:K4 guard move:E5 pin:E6 move:L7 frost:K8 end move:L4 beacon:L4 move:D4 beacon:D4',
};
const hero=(s,id)=>s.units.find(u=>u.id===id);
const alive=s=>s.units.filter(u=>u.hp);
const foes=s=>alive(s).filter(u=>u.side==='enemy');
const party=s=>alive(s).filter(u=>u.side==='hero');
const outcome={
 ford:s=>!foes(s).length,
 ferry:s=>s.round<9&&s.bells.includes('B2'),
 archive:s=>hero(s,s.carrier).at==='F8'&&s.bells.includes('F2'),
 kiln:s=>s.bells.includes('C2')&&s.bells.includes('I2'),
 gate:s=>s.held===2&&party(s).some(u=>u.at==='F3'),
 scales:s=>s.stock>0&&s.round===6,
 furrow:s=>['C5','N5'].includes(s.bells[0])&&s.bells[1]==='H2',
 orchard:s=>!hero(s,'mire').hp&&s.bells.includes('L2'),
 weir:s=>s.bells.includes('N2'),
 mill:s=>s.bells.includes('D2')&&!foes(s).length,
 letter:s=>s.bells.includes('C3')&&s.bells.includes('M3'),
 rope:s=>!hero(s,'extra').hp&&s.bells.includes('L2'),
 honey:s=>s.round<9&&new Set(s.bells).size===2,
 saltroad:s=>s.wagon===campaignBoard('saltroad').convoy.length-1,
 gorge:s=>s.round<s.until&&s.bells.includes('D4')&&s.bells.includes('L4')
};

for(const id of campaignIds){
 const board=campaignBoard(id);
 if(board.boss)continue;
 test('V2 '+id+' · a legal victory from the opening deployment',()=>{
  const rules=roadRules(board);
  let s=rules.start();
  assert.deepEqual(party(s).map(u=>u.id),['mara','ivo','sela']);
  assert.ok(rules.targets(s,'move').length&&s.intents.length);
  for(const order of victories[id].split(' ')){
   const [key,tile]=order.split(':');
   const before=structuredClone(s);
   const preview=rules.preview(s,key,tile);
   assert.ok(preview.ok,order+' '+preview.reason);
   assert.deepEqual(s,before);
   if(key!=='select')assert.ok(rules.options(s).some(o=>o.enabled&&o.id===key),order);
   if(key==='move')assert.deepEqual(rules.path(s,tile),preview.events[0].path);
   const result=rules.apply(s,key,tile);
   assert.deepEqual(preview,result);
   assert.deepEqual(s,before);
   s=result.state;
   assert.equal(new Set(alive(s).map(u=>u.at)).size,alive(s).length);
   assert.ok(alive(s).every(u=>board.cell(u.at)&&!s.broken.includes(u.at)));
   assert.ok(s.units.every(u=>u.hp>=0&&u.hp<=u.max&&u.focus>=0&&u.focus<=u.maxFocus));
   assert.ok(!Object.keys(s.ice).some(p=>s.fire[p]||s.steam[p]));
   assert.ok(!Object.keys(s.fire).some(p=>s.steam[p]));
   assert.ok([...rules.objectiveTiles(s),...Object.keys(rules.danger(s)),
    ...Object.keys(s.ice),...Object.keys(s.fire),...Object.keys(s.steam)].every(board.cell));
   assert.ok(rules.objective(s)&&rules.hint(s));
   for(const e of result.events){
    assert.ok([e.from,e.to,...e.tiles].every(board.cell),order+' '+e.kind);
    assert.ok(e.text&&e.target&&e.hits.every(h=>h.dead===!h.hp));
    if(e.kind==='move')for(let i=1;i<e.path.length;i++)assert.ok(board.cell(e.path[i-1]).links.includes(e.path[i]));
   }
  }
  assert.equal(s.result,'win');
  assert.ok(outcome[id](s));
  assert.deepEqual(rules.options(s),[]);
  assert.equal(rules.apply(s,'end').ok,false);
 });
}

test('Tavern and crossing deadlines fail even with the patrol gone',()=>{
 for(const id of ['ferry','honey']){
  const rules=roadRules(campaignBoard(id)),s=rules.start();
  s.round=8;s.intents=[];for(const f of foes(s))f.hp=0;
  assert.equal(rules.apply(s,'end').state.result,'loss');
 }
});

test('Unanswered raiders can steal the stores and leaving the gate resets its wheel',()=>{
 const scales=roadRules(campaignBoard('scales'));
 let s=scales.start();
 while(!s.result&&s.round<=5)s=scales.apply(s,'end').state;
 assert.equal(s.stock,0);assert.equal(s.result,'loss');
 const gate=roadRules(campaignBoard('gate'));
 s=gate.start();s.held=1;hero(s,'mara').at='F3';
 const move=gate.apply(s,'move','F4');
 assert.equal(move.state.held,0);
 assert.deepEqual(gate.apply(move.state,'undo').state,s);
});

test('A dead courier drops the original book, which another hero can rescue',()=>{
 const rules=roadRules(campaignBoard('archive')),s=rules.start();
 hero(s,'mara').at='F2';
 const loaded=rules.apply(s,'beacon').state;
 assert.equal(loaded.carrier,'mara');
 hero(loaded,'mara').hp=0;hero(loaded,'ivo').at='F2';loaded.active='ivo';
 assert.deepEqual(rules.objectiveTiles(loaded),['F2']);
 assert.equal(rules.apply(loaded,'beacon').state.carrier,'ivo');
});

test('Act II hazards and enemy plans react to Frost and overdue signals expire',()=>{
 const mill=roadRules(campaignBoard('mill')),s=mill.start();
 assert.ok(mill.danger(s).L6.some(i=>i.label==='Boiling spray'));
 const frost=mill.apply(mill.apply(s,'select','sela').state,'frost','L6').state;
 assert.ok(!mill.danger(frost).L6?.some(i=>i.label==='Boiling spray'));
 const gorge=roadRules(campaignBoard('gorge')),last=gorge.start();
 last.until=2;last.bells=['D4'];
 assert.deepEqual(gorge.apply(last,'end').state.bells,[]);
});
