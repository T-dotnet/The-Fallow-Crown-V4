import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell,cells,aim,bells,bridges,dist,point,spawn} from './dist/v2/board.mjs';
import {start,apply,preview,path,options,targets,danger,wet,hint,objective} from './dist/v2/rules.mjs';

const unit = (s,id) => s.units.find(u=>u.id===id);
const heroHP = s => s.units.slice(0,3).map(u=>u.hp);
const opened = 'move F7,guard,move J7,pin J3,move D6,frost D3,end';
const rung = opened+',select sela,move D5,ring D4,select ivo,move J5,ring J4';
const ready = rung+',move F5,strike F4,end';

function issue(s,cmd) {
  const [action,tile] = cmd.split(' ');
  const before = JSON.stringify(s);
  const prediction = preview(s,action,tile);
  const order = apply(s,action,tile);
  assert.equal(order.ok,true,cmd+' · '+order.reason);
  assert.deepEqual(order,prediction);
  assert.equal(JSON.stringify(s),before);
  // A director should reach the returned positions and health by playing
  // events in order, even during a collapse, a flood or a counterattack.
  const trace = Object.fromEntries(s.units.map(u=>[u.id,{at:u.at,hp:u.hp}]));
  for (const e of order.events) {
    if (e.kind==='move') {
      assert.equal(trace[e.actor].at,e.from);
      trace[e.actor].at=e.to;
    }
    for (const h of e.hits) {
      assert.equal(trace[h.id].at,h.at);
      trace[h.id].hp+=h.heal-h.damage;
      assert.equal(trace[h.id].hp,h.hp);
    }
  }
  for (const {id,at,hp} of order.state.units) {
    assert.equal(trace[id].hp,hp);
    if (action!=='undo') assert.equal(trace[id].at,at);
  }
  return order;
}
function play(script,s=start()) {
  for (const cmd of script.split(',')) s=issue(s,cmd).state;
  return s;
}

test('Choir · the mesh, stairs and sealed wheels share one reachable graph even with both planks down',()=>{
  assert.equal(cells.length,115);
  assert.deepEqual(bridges,['D6','J6']);
  assert.deepEqual(bells,['D4','J4']);
  assert.deepEqual(point('G3'),[0,1.24,-3]);
  assert.deepEqual(point('G10'),[0,.15,4]);
  assert.equal(cell('E4'),undefined);
  assert.equal(cell('__proto__'),undefined);
  assert.equal(aim('G9','G10'),0);
  assert.equal(aim('G9','H9'),Math.PI/2);
  const reachable = new Set([spawn.mara]);
  for (const p of reachable) {
    for (const next of cell(p).links) if (!bridges.includes(next)) reachable.add(next);
  }
  for (const c of cells) {
    assert.ok(Object.isFrozen(c) && Object.isFrozen(c.links));
    assert.deepEqual(c.p,[c.col-6,c.y,c.row-5]);
    assert.equal(reachable.has(c.id),![...bridges,...bells].includes(c.id));
    if (bells.includes(c.id)) assert.deepEqual(c.links,[]);
    for (const id of c.links) {
      assert.ok(cell(id).links.includes(c.id));
      assert.equal(dist(c.id,id),1);
      assert.ok(Math.abs(c.y-cell(id).y)<=.37);
    }
  }
});

test('Choir · independent starts, legal previews, invalid orders and useful disabled reasons',()=>{
  const s=start();
  assert.equal(s.active,'mara');
  assert.match(objective(s),/0\/2/);
  assert.match(hint(s),/F7/);
  assert.deepEqual(targets(s,'select'),['G10','H10','E9']);
  assert.deepEqual(options(s,'ivo').filter(o=>o.group==='art').map(o=>o.id),['pin','ember']);
  assert.deepEqual(options(s,'knight'),[]);
  assert.deepEqual(targets(s,'constructor'),[]);
  for (const cmd of ['move H10','move E4','move __proto__','move J4','strike E9','repair D6',
    'bash G3','frost D3','undo','ring D4','select west','select G3','select','__proto__']) {
    const test=apply(s,...cmd.split(' '));
    assert.equal(test.ok,false,cmd);
    assert.ok(test.reason && test.summary);
    assert.equal(test.state,s);
    assert.deepEqual(test.events,[]);
  }
  for (const item of options(s)) {
    assert.ok(item.description && item.label);
    assert.equal(item.enabled,!!targets(s,item.id).length);
    assert.equal(!item.enabled,!!item.reason);
  }
  assert.notEqual(start().units,s.units);
  assert.deepEqual(start(),s);
});

test('Choir · either activation order works and one move can be undone until the next commitment',()=>{
  const s=start(), a=issue(s,'move F7');
  assert.equal(a.state.active,'mara');
  assert.equal(a.state.undo.undo,null);
  assert.deepEqual(a.events[0].path,path(s,'F7'));
  assert.equal(path(s,'F7').length,5);
  assert.deepEqual(path(s,'F6'),[]);
  assert.deepEqual(play('undo',a.state),s);
  assert.deepEqual(targets(a.state,'move'),[]);
  assert.equal(play('select H10',a.state).undo,null);
  assert.equal(play('guard',a.state).undo,null);
  const b=play('select E9,frost D6');
  assert.equal(b.active,'sela');
  assert.ok(path(b,'D6').length);
  assert.equal(play('move D6',b).active,'mara');
  assert.deepEqual(play('move D6,undo',b),b);
  assert.equal(play('move D6,select mara',b).undo,null);
  assert.equal(play('guard,guard,guard').round,1);
});

test('Choir · enemy arrows are locked to their warning, interruptions and deaths remove threats',()=>{
  const s=start();
  assert.equal(danger(s).G8[0].kind,'slam');
  assert.equal(danger(s).G10[0].kind,'volley');
  assert.equal(danger(s).D6[0].kind,'fire');
  const dodge=play('move F7,end');
  assert.deepEqual(heroHP(dodge),[36,19,24]);
  const interrupt=play('select ivo,move J7,pin J3,select sela,move D6,frost D3');
  assert.equal(danger(interrupt).D6,undefined);
  assert.equal(danger(interrupt).H10,undefined);
  assert.equal(interrupt.intents.filter(i=>i.interrupted).length,2);
  const end=issue(interrupt,'end');
  assert.deepEqual(heroHP(end.state),[36,25,24]);
  assert.deepEqual(end.state.broken,[]);
  assert.ok(!end.events.some(e=>['volley','fire'].includes(e.kind)));
  const kill=play(opened+',select ivo');
  unit(kill,'east').hp=5;
  const shot=issue(kill,'strike J3');
  assert.ok(shot.events[0].hits[0].dead);
  assert.equal(danger(shot.state).J6,undefined);
  assert.ok(!shot.state.intents.some(i=>i.actor==='east'));
});

test('Choir · plank collapse carries a stranded hero to safety, and repair restores the real path',()=>{
  const turn=issue(play('select sela,move D6'),'end');
  assert.deepEqual(turn.state.broken,['D6']);
  assert.deepEqual(turn.events.find(e=>e.forced).path,['D6','D7']);
  assert.equal(unit(turn.state,'sela').at,'D7');
  assert.equal(turn.events.find(e=>e.kind==='break').to,'D6');
  const s=play('select sela',turn.state);
  assert.deepEqual(targets(s,'repair'),['D6']);
  assert.deepEqual(path(s,'D6'),[]);
  assert.ok(!path(s,'C6').includes('D6'));
  const repaired=play('repair D6',s);
  assert.deepEqual(path(repaired,'D6'),['D7','D6']);
  assert.deepEqual(repaired.broken,[]);
  assert.deepEqual(targets(repaired,'repair'),[]);
  const ice=play('select sela,frost D6,end');
  assert.deepEqual(ice.broken,[]);
  assert.equal(ice.steam.D6,1);
  assert.equal(ice.ice.D6,undefined);
  assert.deepEqual(play('end',ice).steam,{});
});

test('Choir · flood changes movement, extinguishes flames and spares tiles frozen at the crest',()=>{
  const s=play('end');
  assert.equal(s.tide,1);
  assert.equal(s.nextTide,2);
  assert.equal(wet(s,'G8'),false);
  assert.match(preview(s,'move','F7').summary,/Flood risk/);
  const surge=issue(s,'end');
  const wave=surge.events.find(e=>e.kind==='tide');
  assert.equal(wave.tide,2);
  assert.deepEqual(wave.hits.map(h=>h.damage),[4,4,4]);
  assert.ok(wet(surge.state,'G8'));
  assert.deepEqual(path(surge.state,'F7'),[]);
  const ice=play('select sela,frost G10',s);
  const q=issue(ice,'end');
  assert.equal(wet(q.state,'G10'),false);
  assert.equal(wet(q.state,'H10'),false);
  assert.deepEqual(q.events.find(e=>e.kind==='tide').hits.map(h=>h.id),['sela']);
  const blaze=play('select ivo,ember G9,end',s);
  assert.equal(blaze.fire.G9,undefined);
});

test('Choir · thawed ice conceals heroes from a volley, then conducts a Storm around a corner',()=>{
  const mist=play('select sela,frost H9,select ivo,ember H9');
  assert.equal(Object.keys(mist.ice).length,0);
  assert.equal(Object.keys(mist.steam).length,5);
  const turn=issue(mist,'end');
  assert.ok(turn.events.find(e=>e.kind==='volley').hits.find(h=>h.id==='ivo').dodged);
  assert.deepEqual(heroHP(turn.state),[30,25,24]);
  // Two archers on opposite arms of the same steam cloud.
  const s=play('select sela',turn.state);
  unit(s,'sela').focus=3;
  unit(s,'west').at='G9';
  unit(s,'east').at='H8';
  const arc=issue(s,'storm I9').events[0];
  assert.deepEqual(arc.hits.map(h=>[h.id,h.damage]),[['west',10],['east',10]]);
  delete s.steam.H9;
  assert.ok(!targets(s,'storm').includes('I9'));
  assert.equal(issue(s,'storm G9').events[0].hits.length,1);
});

test('Choir · linked water carries Storm, ice breaks the circuit, allies never take the charge',()=>{
  const s=play('select sela');
  unit(s,'west').at='E6';
  unit(s,'east').at='I6';
  unit(s,'mara').at='F7';
  assert.ok(targets(s,'storm').includes('G7'));
  assert.deepEqual(issue(s,'storm G7').events[0].hits.map(h=>h.id),['west','east']);
  s.ice.G7=1;
  assert.ok(!targets(s,'storm').includes('G7'));
  assert.deepEqual(issue(s,'storm F7').events[0].hits.map(h=>h.id),['west']);
});

test('Choir · a physical flank bypasses the shield, both seals prevent a premature kill',()=>{
  const front=play(ready);
  assert.equal(issue(front,'strike F4').events[0].hits[0].damage,4);
  const flank=play('move G4',front);
  assert.equal(issue(flank,'strike F4').events[0].hits[0].damage,8);
  const opened=play('bash F4',front);
  assert.ok(opened.intents.find(i=>i.actor==='knight').interrupted);
  assert.ok(!danger(opened).F5);
  for (const lit of [[],['D4']]) {
    const s=start();
    s.bells=lit;
    unit(s,'knight').hp=2;
    unit(s,'mara').at='G4';
    const protectedKnight=play('bash G3',s);
    assert.equal(unit(protectedKnight,'knight').hp,1);
    assert.equal(protectedKnight.result,null);
  }
  const both=play(rung);
  assert.deepEqual(both.bells,['D4','J4']);
  assert.ok(both.intents.every(i=>i.interrupted));
  assert.deepEqual(danger(both),{});
  assert.equal(unit(both,'knight').hp,40);
  assert.match(objective(both),/Defeat/);
});

test('Choir · Rally heals a cross, restores companion focus and respects the maximum',()=>{
  const s=play('end');
  unit(s,'ivo').focus=1;
  const rally=issue(s,'rally G10');
  assert.deepEqual(rally.events[0].hits.map(h=>h.heal),[6,6]);
  assert.deepEqual(heroHP(rally.state),[36,25,24]);
  assert.equal(unit(rally.state,'mara').focus,0);
  assert.equal(unit(rally.state,'ivo').focus,2);
  assert.equal(apply(rally.state,'guard').ok,false);
  const next=play('end',rally.state);
  assert.equal(unit(next,'mara').focus,1);
  assert.match(options(next).find(o=>o.id==='rally').reason,/focus/);
  assert.equal(unit(play('guard',next),'mara').focus,2);
});

test('Choir · all three heroes can win in four rounds by responding to the first volley',()=>{
  const s=play(ready);
  assert.deepEqual(heroHP(s),[36,25,24]);
  const final=play('bash F4,select ivo,strike F4,select sela,storm F4,end,strike F4,select ivo,strike F4,select sela',s);
  const win=issue(final,'strike F4');
  assert.equal(win.state.result,'win');
  assert.equal(win.state.round,4);
  assert.deepEqual(heroHP(win.state),[36,19,16]);
  assert.equal(win.events.at(-1).kind,'win');
  assert.equal(win.events[0].hits[0].dead,true);
  assert.match(win.summary,/Victory/);
  assert.deepEqual(options(win.state),[]);
  assert.deepEqual(danger(win.state),{});
  assert.equal(apply(win.state,'end').ok,false);
});

test('Choir · recover from losing both bridges, parry the sweep and finish from high ground',()=>{
  let s=play('end,move F7,guard,move J7,guard,move D7,repair D6,end');
  assert.deepEqual(s.broken,['J6']);
  s=play('move F5,guard,repair J6,move J5,move D5,ring D4',s);
  const parry=issue(s,'end');
  assert.equal(parry.events.find(e=>e.kind==='parry').hits[0].damage,3);
  assert.deepEqual(parry.state.broken,[]);
  const high=play('select ivo,ring J4,select mara',parry.state);
  assert.equal(issue(high,'strike F6').events[0].hits[0].damage,10);
  const win=play('strike F6,select sela,storm F6,end,bash F6,select ivo,strike F6,select sela,strike F6',high);
  assert.equal(win.result,'win');
  assert.equal(win.round,5);
  assert.deepEqual(heroHP(win),[23,15,14]);
});

test('Choir · surviving allies keep command and a lethal forecast matches defeat',()=>{
  const s=play('end,end,end,end');
  assert.equal(s.active,'sela');
  assert.deepEqual(targets(s,'select'),['E9']);
  const loss=issue(s,'end');
  assert.equal(loss.state.result,'loss');
  assert.deepEqual(heroHP(loss.state),[0,0,0]);
  assert.equal(loss.events.at(-1).kind,'loss');
  assert.match(loss.summary,/Defeat/);
  assert.deepEqual(targets(loss.state,'end'),[]);
  assert.deepEqual(path(loss.state,'E8'),[]);
  assert.equal(play('end').round,2);
});

test('Choir · a parry can end the encounter before the remaining arrows fire',()=>{
  const s=play(ready+',guard');
  assert.equal(s.active,'ivo');
  unit(s,'knight').hp=5;
  const q=issue(s,'end');
  assert.equal(q.state.result,'win');
  assert.equal(q.state.active,'mara');
  assert.deepEqual(q.events.map(e=>e.kind),['cleave','parry','win']);
  assert.equal(q.events.at(-1).actor,'mara');
  assert.equal(q.events[1].hits[0].dead,true);
});

test('Choir · seeded play keeps positions distinct, all routes legal and the animation log well formed',()=>{
  let seed=217, turns=0;
  const pick=list=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return list[seed%list.length];
  };
  for (let run=0;run<8;run++) {
    let s=start();
    while (!s.result && s.round<=10) {
      for (let i=0;i<7;i++) {
        const act=pick(options(s).filter(a=>a.enabled && !['undo','end'].includes(a.id)));
        if (!act) break;
        const to=pick(targets(s,act.id));
        const result=issue(s,act.id+' '+to);
        if (act.id==='move') {
          const way=path(s,to);
          assert.deepEqual(result.events[0].path,way);
          for (let j=1;j<way.length;j++) assert.ok(cell(way[j-1]).links.includes(way[j]));
        }
        s=result.state;
        if (s.result) break;
      }
      if (s.result) break;
      const next=issue(s,'end');
      turns++;
      for (const e of next.events) {
        assert.ok(e.kind && e.text && cell(e.from) && cell(e.to));
        assert.ok(e.tiles.every(p=>cell(p)));
        assert.ok(e.hits.every(h=>h.hp>=0 && h.dead===(h.hp===0)));
        if (e.actor) assert.ok(unit(s,e.actor));
      }
      s=next.state;
      const live=s.units.filter(u=>u.hp>0);
      assert.equal(live.length,new Set(live.map(u=>u.at)).size);
      assert.ok(live.every(u=>cell(u.at) && !bells.includes(u.at) && !s.broken.includes(u.at)));
      assert.ok(s.units.every(u=>u.focus>=0 && u.focus<=u.maxFocus && u.hp>=0 && u.hp<=u.max));
      assert.ok(s.intents.every(i=>unit(s,i.actor).hp>0 && i.tiles.length));
    }
  }
  assert.ok(turns>=25);
});
