import test from 'node:test';
import assert from 'node:assert/strict';
import {board as bridge} from './dist/shrine/foreshore-bridge.mjs';
import {board as quarry} from './dist/shrine/foreshore-quarry.mjs';
import {board as granary} from './dist/shrine/foreshore-granary.mjs';
import {start,goal,warning,targets,options,apply} from './dist/shrine/foreshore-orders.mjs';
import {routes} from './tools/qa/foreshore-routes.mjs';

const boards={bridge,quarry,granary};
const unit=(s,id)=>s.units.find(u=>u.id===id);
const freeze=o=>{
 if(o&&typeof o==='object'&&!Object.isFrozen(o)){
  Object.freeze(o);
  for(const item of Object.values(o))freeze(item);
 }
 return o;
};
function play(board,commands,s=start(board)){
 for(const command of commands){
  const turn=apply(board,s,...command);
  assert.equal(turn.ok,true,command.join(' ')+' · '+turn.reason);
  s=turn.state;
 }
 return s;
}
function through(battle,order,key){
 const route=routes[battle],i=route.findIndex(([id,at])=>id===order&&at===key);
 assert.ok(i>=0);
 return play(boards[battle],route.slice(0,i+1));
}

for(const [battle,board] of Object.entries(boards)){
 test(battle+' · the filmed route replays from a fresh board with complete, seekable frames',()=>{
  let s=start(board);
  const frames=[],cells=new Map(board.cells.map(c=>[c.id,c.p]));
  assert.equal(s.battle,battle);
  function check(frame){
   const taken=new Set();
   assert.ok(goal(board,frame).length<=55);
   for(const u of frame.units){
    assert.ok(cells.has(u.at));
    assert.ok(u.hp>=0&&u.hp<=u.max);
    if(u.hp&&!u.safe){
     assert.ok(!taken.has(u.at),'two units ended at '+u.at);
     taken.add(u.at);
    }
   }
  }
  for(const [id,key] of routes[battle]){
   freeze(s);
   check(s);
   const preview=warning(board,s);
   if(!['end','select'].includes(id)){
    const command=options(board,s).find(c=>c.id===id);
    assert.ok(command?.enabled,id+' disabled');
    if(key)assert.ok(targets(board,s,id).includes(key));
   }
   const next=apply(board,s,id,key);
   assert.ok(next.ok,next.reason);
   assert.deepEqual(apply(board,s,id,key),next);
   assert.equal(next.events.length===0,id==='select');
   if(id==='end'){
    const boss=next.events.find(e=>e.kind==='boss');
    assert.deepEqual(boss?.targets??[],preview.tiles);
    for(const hit of boss?.hits??[]){
     const victim=unit(s,hit.id);
     assert.equal(hit.damage,Math.min(victim.hp,Math.max(0,preview.damage-(victim.guard?6:0))));
    }
   }
   let before=s;
   for(const e of next.events){
    check(e.frame);
    assert.ok(e.text);
    assert.equal(e.frame.turn,s.turn);
    assert.ok(!('events' in e.frame));
    for(const id of [e.from,e.to,...e.targets,...e.path])assert.ok(cells.has(id),id+' outside board');
    if(e.kind==='move'){
     assert.equal(e.from,unit(before,e.actor).at);
     assert.equal(e.path[0],e.from);
     assert.equal(e.path.at(-1),e.to);
     assert.equal(e.to,unit(e.frame,e.actor).at);
     for(let i=1;i<e.path.length;i++){
      const [x,y,z]=cells.get(e.path[i-1]),[a,b,c]=cells.get(e.path[i]);
      assert.equal(Math.abs(x-a)+Math.abs(z-c),1);
      assert.ok(Math.abs(y-b)<=.7);
     }
    }
    for(const hit of e.hits){
     assert.ok(e.targets.includes(hit.at));
     assert.equal(unit(before,hit.id).hp-hit.damage+(hit.heal??0),hit.hp);
     assert.equal(unit(e.frame,hit.id).hp,hit.hp);
     assert.equal(hit.dead,hit.hp===0);
    }
    frames.push(freeze(e));
    before=e.frame;
   }
   s=next.state;
  }
  assert.equal(s.result,'win');
  assert.equal(s.turn,battle==='quarry'?6:4);
  assert.deepEqual(frames.at(-1).frame,s);
  assert.equal(frames.filter(e=>e.kind==='win').length,1);
  assert.ok(frames.some(e=>e.kind==='boss'&&e.hits.some(h=>h.damage>0)));
  for(const kind of ['move','attack','art','guard','interact']){
   assert.ok(frames.some(e=>e.kind===kind&&unit(e.frame,e.actor).side==='hero'),kind+' missing');
  }
  assert.deepEqual(new Set(s.done),new Set([...board.controls,...(board.supplies??[])]));
  if(battle==='bridge')assert.ok(s.units.filter(u=>u.safe&&u.at===board.exit).length===2);
  if(battle==='quarry')assert.equal(s.bearer,'archer');
  else{
   assert.equal(unit(s,'boss').hp,1);
   assert.ok(unit(s,'boss').yielded);
  }
  assert.deepEqual(options(board,s),[]);
  assert.deepEqual(warning(board,s).tiles,[]);
  for(const cmd of [['end'],['select','mage'],['undo']])assert.equal(apply(board,s,...cmd).ok,false);
 });

 test(battle+' · an idle company loses and cannot take orders beyond the deadline',()=>{
  let s=start(board);
  while(!s.result&&s.turn<=s.limit)s=play(board,[['end']],s);
  assert.equal(s.result,'loss');
  assert.ok(goal(board,s));
  assert.equal(apply(board,s,'end').ok,false);
  if(battle==='bridge')assert.match(s.outcome,/patient/);
  if(battle==='quarry')assert.equal(s.turn,7);
  if(battle==='granary')assert.equal(unit(s,'mara').hp,0);
 });
}

test('Friendly units can pass each other, and illegal targets never spend a move or action',()=>{
 const s=freeze(start(bridge));
 assert.ok(targets(bridge,s,'move').includes('F11'));
 for(const cmd of [['move','F10'],['move','I4'],['move','F6'],['move','A1'],['attack','I4'],
  ['art'],['interact','D6'],['undo'],['select','boss'],['select','patient1'],['__proto__']]){
  const rejected=apply(bridge,s,...cmd);
  assert.equal(rejected.ok,false);
  assert.ok(rejected.reason);
  assert.deepEqual(rejected.events,[]);
  assert.equal(rejected.state,s);
 }
});

test('Undo only rolls back the latest walk. An action can precede movement and arts need a rest turn',()=>{
 const s=play(granary,[['move','H6']]);
 assert.equal(apply(granary,s,'move','H5').ok,false);
 assert.deepEqual(play(granary,[['undo']],s),start(granary));
 const hit=play(granary,[['art','H3']],s);
 assert.ok(!apply(granary,hit,'undo').ok);
 assert.deepEqual(targets(granary,hit,'art'),[]);
 const next=play(granary,[['end']],hit);
 assert.deepEqual(targets(granary,next,'art'),[]);
 const braced=play(granary,[['guard']],next);
 assert.ok(!apply(granary,braced,'guard').ok);
 assert.deepEqual(play(granary,[['move','H5'],['undo']],braced),braced);
 const rested=play(granary,[['end']],braced);
 assert.ok(targets(granary,rested,'art').includes('H3'));
 assert.equal(unit(rested,'mara').guard,false);
});

test('A key closes its own charge lane. A pin weakens the remaining charge for just one turn',()=>{
 const s=through('bridge','interact','D6');
 const hazard=warning(bridge,s);
 assert.deepEqual(hazard.tiles,['I5','I6','I7','I8']);
 const pinned=play(bridge,[['move','F8'],['end'],['select','archer'],['move','G6'],['art','I4']],s);
 assert.equal(warning(bridge,pinned).damage,hazard.damage-4);
 const next=play(bridge,[['end']],pinned);
 assert.equal(warning(bridge,next).damage,hazard.damage);
 const quiet=play(bridge,[['select','mage'],['move','M7'],['interact','M7']],next);
 assert.deepEqual(warning(bridge,quiet).tiles,[]);
 assert.equal(quiet.result,'');
});

test('The same bearer must answer the quarry. Losing the wire or missing stroke seven ends the battle',()=>{
 const spliced=through('quarry','interact','L4');
 const mage=play(quarry,[['select','mage'],['move','E7']],spliced);
 assert.deepEqual(targets(quarry,mage,'interact'),[]);
 assert.match(options(quarry,mage).find(b=>b.id==='interact').reason,/Ivo/);
 const lost=play(quarry,[['end']],mage);
 assert.equal(lost.result,'loss');
 assert.match(lost.outcome,/wire bearer/);
 const late=play(quarry,[...routes.quarry.slice(0,-1),['end'],['select','archer']]);
 assert.equal(late.turn,7);
 assert.equal(play(quarry,[['interact','C8']],late).result,'win');
 assert.equal(play(quarry,[['end']],late).result,'loss');
});

test('Opening the hospital road can force a surrender without hurting Veyra',()=>{
 const s=play(bridge,[
  ['move','D8'],['art','E5'],['select','archer'],['move','D7'],['attack','E5'],['select','mage'],['move','J5'],['attack','M5'],['end'],
  ['move','D6'],['interact','D6'],['select','mage'],['move','M7'],['interact','M7'],['end'],
  ['select','mage'],['attack','M5'],['end'],['end'],['end'],['end']
 ]);
 const captain=unit(s,'boss');
 assert.equal(s.result,'win');
 assert.equal(captain.hp,captain.max);
 assert.ok(captain.yielded);
});

test('The angel alternates between the stone spans and the frozen race. Frost shields both heroes',()=>{
 const s=through('quarry','art','F7');
 assert.deepEqual(warning(quarry,s).tiles,quarry.swing);
 const end=apply(quarry,s,'end');
 const strike=end.events[0];
 assert.deepEqual(strike.hits.map(h=>[h.id,h.damage]),[['mara',3],['mage',3]]);
 assert.deepEqual(warning(quarry,end.state).tiles,quarry.frost);
 const healed=through('quarry','art','L4');
 assert.equal(unit(healed,'archer').hp,13);
 assert.ok(unit(healed,'archer').guard);
});

test('Dask marks the previous position. Lightning chains to both guards and the mark stays put',()=>{
 const s=play(granary,[['move','H6']]);
 const cast=apply(granary,s,'art','H3');
 assert.deepEqual(cast.events[0].hits.map(h=>[h.id,h.damage]),[['boss',7],['mire',4],['extra',4]]);
 const marked=play(granary,[['end']],cast.state);
 assert.equal(marked.mark,'H6');
 const clear=play(granary,[['move','H4']],marked);
 assert.deepEqual(warning(granary,clear),warning(granary,marked));
 assert.ok(!warning(granary,clear).tiles.includes('H4'));
 assert.equal(apply(granary,clear,'end').events[0].hits.length,0);
});

test('Each lock drains a section. Neither seed pier nor Dask’s key can be skipped for the final release',()=>{
 const drained=through('granary','interact','L4');
 const tiles=warning(granary,drained).tiles;
 assert.ok(tiles.includes('G6')&&!tiles.includes('L6'));
 const last=play(granary,routes.granary.slice(0,-1));
 assert.deepEqual(targets(granary,last,'interact'),['J4']);
 for(const id of granary.supplies){
  const docked={...last,done:last.done.filter(at=>at!==id)};
  assert.equal(apply(granary,docked,'interact','J4').ok,false);
 }
 const armed=structuredClone(last);
 Object.assign(unit(armed,'boss'),{hp:9,yielded:false});
 assert.ok(!apply(granary,armed,'interact','J4').ok);
 assert.match(options(granary,armed).find(c=>c.id==='interact').reason,/Dask/);
});

test('Mara can carry the wire back across the frozen race with both allies standing',()=>{
 const s=play(quarry,[
  ['move','J10'],['select','archer'],['move','G6'],['art','H5'],['end'],
  ['move','J5'],['art','L3'],['select','archer'],['attack','H5'],['end'],
  ['move','L4'],['interact','L4'],['select','archer'],['move','H4'],['attack','L3'],['select','mage'],['move','E7'],['attack','G5'],['end'],
  ['move','J7'],['guard'],['end'],
  ['move','H10'],['select','archer'],['guard'],['select','mage'],['guard'],['end'],
  ['move','D9'],['end'],
  ['move','C8'],['interact','C8'],
 ]);
 assert.equal(s.bearer,'mara');
 assert.equal(s.turn,7);
 assert.equal(s.result,'win');
 assert.ok(s.units.filter(u=>u.side==='hero').every(u=>u.hp));
});

test('Opening the western lock first still leaves time to save both seed cargos',()=>{
 const s=play(granary,[
  ['move','H5'],['interact','G5'],['select','archer'],['move','D7'],['attack','F3'],['select','mage'],['move','K6'],['attack','J3'],['end'],
  ['art','H3'],['select','archer'],['move','B6'],['interact','B6'],['select','mage'],['move','N8'],['interact','N8'],['end'],
  ['attack','H4'],['move','G4'],['select','archer'],['move','D4'],['art','H3'],['select','mage'],['move','L5'],['interact','L4'],['end'],
  ['move','I3'],['attack','H3'],['select','archer'],['attack','H3'],['select','mage'],['move','J4'],['end'],
  ['attack','H3'],['select','mage'],['interact','J4'],
 ]);
 assert.equal(s.result,'win');
 assert.deepEqual(s.done,['G5','B6','N8','L4','J4']);
});
