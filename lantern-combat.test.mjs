import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {heroes,inventory,fit} from './dist/lantern/gems-core.mjs';
import {previous,prize,attach} from './dist/lantern/honours.mjs';
import {unit,squad,arms} from './dist/lantern/roster.mjs';
import {limits} from './dist/lantern/story.mjs';

const road=[...ids,...finalIds],prior=previous.map(c=>c.order);
const game=id=>rules(ids.includes(id)?board(id):finalBoard(id));
const hit=(e,id)=>e.hits.find(h=>h.id===id);
function play(r,s,order,to){
 const a=r.apply(s,order,to);
 assert.ok(a.ok,[s.id,s.round,s.active,order,to,a.reason].join(' '));
 return a;
}
function run(r,s,...orders){
 for(const [order,to] of orders)s=play(r,s,order,to).state;
 return s;
}

// Each activation has a finite AP budget. Auto never undoes a move. Even
// a final free End turn requires at least one unspent point to be possible.
function pilot(r,profile){
 const b=r.board,original=structuredClone(profile);
 let s=r.start(profile),n=0;
 const cap=s.limit*squad(s).reduce((sum,h)=>sum+h.maxAP,0);
 while(!s.result){
  const where=b.id+' round '+s.round+' · '+s.active;
  assert.ok(++n<=cap,'Stalled at '+where);
  assert.equal(s.timeline[0],s.active,where);
  assert.ok(squad(s).includes(unit(s,s.active)),where);
  const plan=nextOrder(s,r);
  assert.ok(plan&&plan.order!=='undo',where);
  const {order,to}=plan;
  const legal=r.menu(s).find(x=>x.id===order&&x.enabled);
  assert.ok(legal&&legal.tiles.includes(to??legal.tiles[0]),where+' · '+order);
  const {state:next,events}=play(r,s,order,to);
  assert.ok(events.length&&events[0].actor===s.active,where);
  for(const e of events){
   assert.ok(b.cell(e.from)&&b.cell(e.to)&&e.tiles.every(q=>b.cell(q)),where+' · '+e.kind);
   for(const h of e.hits){
    assert.ok(b.cell(h.at)&&b.cell(h.to)&&Number.isFinite(h.damage),where);
    assert.equal(unit(e.frame,h.id).hp,h.hp,where+' · '+h.id);
   }
  }
  const alive=next.units.filter(u=>u.hp);
  assert.equal(new Set(alive.map(u=>u.at)).size,alive.length,'Overlapping units at '+where);
  for(const u of next.units){
   assert.ok(u.hp>=0&&u.hp<=u.max&&u.ap>=0&&u.ap<=u.maxAP,where);
   assert.ok(b.cell(u.at)&&(!u.hp||!next.broken.includes(u.at)),where+' · '+u.at);
  }
  if(next.result){
   assert.equal(events.at(-1).kind,'win',where);
   if(b.id==='daybreak')assert.equal(events.at(-2).kind,'breach');
  }
  s=next;
 }
 assert.equal(s.result,'win',b.id);
 assert.equal(nextOrder(s,r),null);
 assert.deepEqual(s.timeline,[]);
 assert.deepEqual(s.intents,[]);
 assert.equal(s.undo,null);
 assert.equal(r.apply(s,'guard').ok,false);
 if(!b.boss)assert.deepEqual([...s.bells].sort(),[...b.controls].sort());
 if(b.id==='quarry')assert.deepEqual(s.bells,b.anchors);
 if(b.id==='rimeway')for(const [i,q] of b.sluices.entries())assert.ok(s.bells.indexOf(q)<s.bells.indexOf(b.workers[i]));
 if(b.id==='stormlift')assert.equal(s.bells.at(-1),b.hoist);
 if(b.id==='firebird')assert.equal(unit(s,'boss').hp,0);
 if(b.id==='rampart')assert.ok(arms.every(a=>unit(s,a).hp===0));
 if(b.id==='seedvault')assert.equal(s.evacuated,2);
 if(b.id==='daybreak')assert.equal(r.remaining(s).length,0);
 if(finalIds.includes(b.id))assert.equal(unit(s,'boss').hp,limits[b.id]);
 assert.deepEqual(profile,original);
 return s;
}

const loadouts={
 'starter kit':{},
 'one earned summon and split starting stones':{prior:['harvest'],gems:{mara:{weapon:'earth1',armor:'ice1'},ivo:{weapon:'storm1'},sela:{weapon:'fire1'}}},
 'earlier campaign summons':{prior},
 'all trophies with a four-AP archer':{prior,cleared:road,relics:{mara:'firebird',ivo:'daybreak',sela:'rampart'},
  gems:{mara:{weapon:'fire1',armor:'ice2'},ivo:{weapon:'storm2',armor:'earth1'},sela:{weapon:'ice1',armor:'storm1'}}},
 'late relics with no earlier summons':{cleared:road,relics:{mara:'daybreak',ivo:'seedvault',sela:'firebird'},
  gems:{mara:{weapon:'ice1',armor:'earth2'},ivo:{weapon:'fire2',armor:'storm1'},sela:{weapon:'earth1',armor:'fire1'}}}
};
for(const [label,p] of Object.entries(loadouts))test('Auto completes all seven battles with '+label,()=>{
 for(const id of road)pilot(game(id),p);
});

test('A first journey can use each newly earned stone, summon and relic on the following road',()=>{
 const p={cleared:[],prior:[],gems:{},relics:{}};
 const earned=[];
 for(const [index,id] of road.entries()){
  const r=game(id),s=r.start(p);
  assert.deepEqual(s.calls,earned);
  const bag=inventory(p.cleared);
  assert.equal(bag.length,4+Math.min(4,index));
  for(const hero of heroes){
   const u=unit(s,hero);
   assert.equal(u.relic,p.relics[hero]??null);
   for(const key of ['weapon','armor'])assert.equal(u[key],p.gems[hero]?.[key]??null);
  }
  pilot(r,p);
  p.cleared.push(id);
  const stone=inventory(p.cleared).find(g=>g.district===id);
  if(stone)p.gems=fit(p.gems,heroes[index%3],index<3?'weapon':'armor',stone.id,p.cleared);
  const drop=prize(id);
  if(drop){
   earned.push(drop.order);
   p.relics=attach(p,heroes[index%3],id);
  }
 }
 assert.deepEqual(earned,['summon','bastion','harbour','river']);
 assert.equal(inventory(p.cleared).length,8);
 assert.deepEqual(game('quarry').start(p).calls,earned);
});

test('No timer or fallen company can leave Auto waiting for a turn',()=>{
 for(const id of road){
  const r=game(id),s=r.start();
  s.round=s.limit;
  let end=s;
  for(let i=0;i<3&&!end.result;i++)end=play(r,end,'guard').state;
  assert.equal(end.result,'loss',id);
  assert.equal(end.round,s.limit+1);
  assert.equal(nextOrder(end,r),null);
  assert.deepEqual(r.menu(end),[]);
  const last=r.start();
  for(const h of squad(last))h.hp=h.id==='mara'?1:0;
  last.fire[unit(last,'mara').at]=1;
  const wipe=play(r,last,'end');
  assert.deepEqual(wipe.events.map(e=>e.kind),['end','burn','loss']);
  assert.equal(nextOrder(wipe.state,r),null);
 }
});

test('Auto accepts a manual handoff with a move to undo or a single surviving hero',()=>{
 for(const id of road){
  const r=game(id),s=r.start();
  const moved=run(r,s,['move',r.targets(s,'move')[0]]);
  assert.ok(moved.undo);
  const {order,to}=nextOrder(moved,r);
  assert.ok(!['move','undo'].includes(order));
  assert.equal(play(r,moved,order,to).state.undo,null);
 }
 const r=game('seedvault');
 const start=r.start({cleared:['quarry','rimeway','rampart'],prior:['harvest'],relics:{mara:'rampart'},
  pursuit:{broken:['left','right']},gems:{mara:{weapon:'ice1'},ivo:{weapon:'ice2'},sela:{weapon:'earth1',armor:'earth2'}}});
 let s=run(r,start,['bastion'],['end'],['end'],['guard'],['guard'],['end']);
 assert.deepEqual(squad(s).map(u=>u.id),['mara']);
 // A late handoff may legitimately end in a timeout. The surviving
 // fighter must still be able to finish each turn and leave the battle.
 const cap=(s.limit-s.round+1)*unit(s,'mara').maxAP;
 for(let n=0;n<cap&&!s.result;n++){
  const {order,to}=nextOrder(s,r);
  s=play(r,s,order,to).state;
 }
 assert.ok(['win','loss'].includes(s.result));
 if(s.result==='loss')assert.ok(s.round>s.limit||!squad(s).length);
 assert.equal(nextOrder(s,r),null);
});

test('A rune refunds one Focus and undo restores the actual approach, AP, facing and Focus',()=>{
 const r=game('quarry'),s=r.start(),mara=unit(s,'mara');
 const failed=r.apply(s,'move',unit(s,'ivo').at);
 assert.equal(failed.ok,false);
 assert.equal(failed.state,s);
 assert.deepEqual(failed.events,[]);
 const path=r.preview(s,'move',r.board.rune).tiles;
 const step=play(r,s,'move',r.board.rune);
 assert.equal(unit(step.state,'mara').focus,mara.focus+1);
 assert.equal(unit(step.state,'mara').ap,mara.ap-1);
 assert.deepEqual(step.events[0].path,[mara.at,...path]);
 assert.deepEqual(r.targets(step.state,'move'),[]);
 const rewind=play(r,step.state,'undo');
 assert.deepEqual(rewind.state,s);
 assert.deepEqual(rewind.events[0].path,[...step.events[0].path].reverse());
 assert.equal(r.apply(rewind.state,'undo').ok,false);
});

test('A first strike reflects both weapon attunement and the target affinity in its forecast',()=>{
 const r=game('quarry');
 for(const [weapon,damage] of [[null,11],['earth1',8],['storm1',25],['storm2',11]]){
  const s=run(r,r.start({gems:{mara:{weapon}}}),['move','C7']);
  const to=unit(s,'thorn').at;
  assert.equal(r.preview(s,'strike',to).damage,damage);
  const blow=play(r,s,'strike',to);
  assert.equal(hit(blow.events[0],'thorn').damage,damage);
  assert.equal(unit(blow.state,'thorn').hp,33-damage);
  assert.equal(unit(s,'thorn').hp,33);
  assert.equal(blow.state.undo,null);
 }
});

test('A guard that runs out is lowered by the clip before it does',()=>{
 const r=game('quarry');
 let s=r.start(),lowered=0;
 for(let i=0;i<14&&!s.result;i++){
  const before=s,{state,events}=play(r,s,'guard');
  const last=events.at(-1).frame;
  for(const u of squad(state)){
   assert.equal(unit(last,u.id).guard,u.guard,u.id+' playback ends on the resting guard');
   const ran=(u.id===before.active||unit(before,u.id).guard)&&!u.guard&&u.hp>0;
   assert.equal(events.filter(e=>e.lower?.includes(u.id)).length,+ran,u.id+' is lowered once');
   lowered+=ran;
  }
  s=state;
 }
 assert.ok(lowered>2);
});

test('Faults open in order. Shock travels across the ledge, except through shelter',()=>{
 const r=game('quarry'),s=r.start();
 assert.deepEqual(r.stations(s),['J8']);
 // A crowded terrace with two allies on the same fault, one in cover.
 for(const [id,q] of Object.entries({mara:'J9',ivo:'D8',sela:'C8',mire:'G8'}))unit(s,id).at=q;
 s.intents=r.plan(s);
 unit(s,'mara').face=0;
 assert.equal(r.apply(s,'use','C5').ok,false);
 const {events:[shock],state}=play(r,s,'use','J8');
 assert.equal(shock.kind,'fracture');
 // She stays turned to the fault, so she does not snap back after the clip.
 assert.equal(unit(state,'mara').face,r.board.aim('J9','J8'));
 assert.equal(hit(shock,'mire').damage,17);
 assert.equal(hit(shock,'sela').damage,4);
 assert.equal(hit(shock,'ivo'),undefined);
 assert.ok(!shock.tiles.includes('D8'));
 assert.deepEqual(r.stations(state),['C5']);
 assert.equal(r.apply(state,'use','J8').ok,false);
 const next=run(r,r.start(),['guard'],['guard'],['guard']);
 const rocks=next.intents.find(x=>x.actor==='field');
 assert.equal(rocks.name,'Rockfall');
 assert.ok(rocks.tiles.length&&rocks.tiles.every(q=>r.board.cell(q).kind!=='shelter'));
});

test('Rimeway warns of the thaw, hauls both sides to the bank, and keeps a secured crossing open',()=>{
 const r=game('rimeway'),s=r.start(),b=r.board;
 assert.deepEqual(r.stations(s),b.sluices);
 assert.ok(!r.targets(s,'use').includes('B2'));
 assert.match(r.preview(s,'move','F7').text,/thaw/i);
 const exposed=run(r,s,['move','F7'],['end'],['end']);
 const turn=play(r,exposed,'end');
 const thaw=turn.events.find(e=>e.kind==='thaw');
 assert.deepEqual(thaw.tiles,b.crossings[1]);
 assert.equal(hit(thaw,'mara').damage,5);
 assert.equal(hit(thaw,'thorn').damage,3);
 for(const h of thaw.hits){
  assert.equal(h.to,unit(turn.state,h.id).at);
  assert.ok(!b.causeway.includes(h.to)&&!r.blocks(turn.state,h.to));
 }
 assert.ok(b.crossings[1].every(q=>r.blocks(turn.state,q)));
 const held=run(r,s,['move','C4'],['use','C4']);
 assert.deepEqual(r.stations(held),['B2','K7']);
 assert.ok(b.crossings.flat().every(q=>held.frozen.includes(q)));
 const later=run(r,held,['guard'],['guard'],['guard'],['guard'],['guard'],['guard']);
 assert.equal(later.round,3);
 assert.ok(b.crossings[0].every(q=>later.frozen.includes(q)));
});

test('The harpoon follows a free path, respects armour and stops short of a companion',()=>{
 const r=game('rimeway');
 for(const blocked of [false,true])for(const armor of [null,'ice1']){
  let s=r.start({gems:{sela:{armor}}});
  if(blocked)s=run(r,s,['move','D8']);
  const {events,state}=play(r,s,'end');
  const hook=events.find(x=>x.kind==='hook');
  assert.equal(hit(hook,'sela').damage,armor?4:8);
  assert.equal(hit(hook,'sela').to,blocked?'D9':'D8');
  assert.equal(unit(state,'sela').at,blocked?'D9':'D8');
 }
});

test('Stormlift alternates live cables, keeps conductors dangerous and gates the hoist behind its three relays',()=>{
 const r=game('stormlift'),s=r.start(),b=r.board;
 const first=s.intents.find(x=>x.actor==='field');
 assert.deepEqual(r.stations(s),b.relays);
 assert.equal(r.apply(s,'use',b.hoist).ok,false);
 const moved=run(r,s,['move','G8']);
 const {state:lit,events:[charge]}=play(r,moved,'use','G8');
 assert.equal(charge.kind,'charge');
 assert.deepEqual(charge.tiles,['G8',...b.cell('G8').edges]);
 assert.deepEqual(lit.charged,['G8']);
 assert.deepEqual(r.stations(lit),['C5','K5']);
 const end=play(r,run(r,lit,['guard'],['guard']),'guard');
 assert.deepEqual(end.events.find(e=>e.kind==='surge').tiles,first.tiles);
 const next=end.state.intents.find(x=>x.actor==='field');
 for(const q of b.conductors)assert.ok(first.tiles.includes(q)&&next.tiles.includes(q));
 for(const q of b.bridges.filter(q=>!b.conductors.includes(q)))assert.notEqual(first.tiles.includes(q),next.tiles.includes(q));
});

test('A wing drives a line down two linked steps, while Guard holds position in the same warning',()=>{
 const r=game('firebird'),s=run(r,r.start(),['move','G8']);
 const x=s.intents.find(i=>i.actor==='left');
 assert.deepEqual(r.force(s,x),{mara:'G10',ivo:'E10'});
 const blown=play(r,s,'end'),held=play(r,s,'guard');
 const gust=a=>a.events.find(e=>e.kind==='gust');
 assert.equal(hit(gust(blown),'mara').to,'G10');
 assert.equal(hit(gust(blown),'mara').damage,9);
 assert.equal(hit(gust(held),'mara').to,'G8');
 assert.equal(hit(gust(held),'mara').damage,4);
 for(const a of [blown,held]){
  assert.equal(hit(gust(a),'ivo').to,'E10');
  for(const h of gust(a).hits){
   assert.equal(unit(a.state,h.id).at,h.to);
   assert.ok(a.state.fire[h.to]>0);
  }
 }
});

test('Frost quenches a burning hero safely and can destroy an egg from the adjacent tile',()=>{
 const r=game('firebird'),s=run(r,r.start(),['end'],['end']);
 const q=unit(s,'sela').at;
 assert.ok(s.fire[q]);
 const clean=play(r,s,'frost',q);
 assert.equal(clean.events[0].hits.length,0);
 assert.equal(unit(clean.state,'sela').hp,unit(s,'sela').hp);
 assert.ok(!clean.state.fire[q]&&clean.state.steam[q]&&clean.state.ice[q]);
 assert.ok(r.preview(s,'frost','I7').tiles.includes('H7'));
 const shell=play(r,s,'frost','I7');
 assert.equal(hit(shell.events[0],'star').dead,true);
 assert.equal(r.preview(s,'frost','I7').damage,hit(shell.events[0],'star').damage);
 assert.equal(shell.events[1].kind,'shatter');
 assert.ok(unit(shell.state,'star').cracked);
 const forecast=r.preview(s,'frost',q);
 assert.equal(forecast.damage??0,0);
 assert.doesNotMatch(forecast.text,/Sela · −/);
});

test('A flight exposes the eggs, a dive ignites its warning, and Veyra can spare the landing',()=>{
 const r=game('firebird');
 const air=run(r,r.start({prior:['veyrahour']}),['guard'],['guard'],['guard']);
 assert.ok(air.airborne);
 assert.deepEqual(r.foes(air).map(u=>u.id),['sun','crescent','star']);
 const lane=air.intents.find(i=>i.kind==='dive').tiles;
 assert.ok(lane.includes('H10'));
 for(const shield of [false,true]){
  const s=shield?run(r,air,['veyrahour']):air;
  const end=play(r,run(r,s,['guard'],['guard']),'guard');
  const dive=end.events.find(e=>e.kind==='dive');
  assert.ok(!end.state.airborne);
  if(shield){
   assert.deepEqual(dive.hits,[]);
   assert.ok(!end.state.fire.H10);
  }else{
   assert.deepEqual(dive.tiles,lane);
   assert.equal(hit(dive,'mara').damage,7);
   assert.ok(end.state.fire.H10);
  }
  assert.ok(end.events.some(e=>e.kind==='hatch'&&e.actor==='star'));
  assert.ok(!unit(end.state,'star').egg&&end.state.timeline.includes('star'));
 }
});

test('Only an intact egg rekindles a fallen phoenix, without creating a second turn',()=>{
 const r=game('firebird'),s=r.start();
 unit(s,'mara').at='H4';
 unit(s,'boss').hp=1;
 const revived=play(r,s,'strike','H3');
 const a=revived.state;
 assert.equal(a.result,null);
 assert.equal(a.eggsUsed,1);
 assert.equal(unit(a,'boss').hp,22);
 assert.equal(unit(a,'sun').hp,0);
 assert.ok(unit(a,'sun').cracked);
 assert.equal(revived.events.at(-1).kind,'rebirth');
 assert.equal(a.timeline.filter(id=>id==='boss').length,1);
 assert.equal(a.intents.filter(x=>x.actor==='boss').length,1);
 for(const obj of s.units)if(obj.egg)obj.egg=false;
 const final=play(r,s,'strike','H3');
 assert.equal(final.state.result,'win');
 assert.equal(final.state.eggsUsed,0);
 assert.deepEqual(final.events.map(e=>e.kind),['strike','win']);
});

test('The four relics confer distinct battle effects and the Ferryman clears all standing fire',()=>{
 const r=game('firebird');
 const p={cleared:road,relics:{mara:'daybreak',ivo:'rampart',sela:'firebird'}};
 const initial=r.start(p);
 assert.equal(unit(initial,'mara').ap,4);
 assert.equal(unit(initial,'sela').max,36);
 const s=run(r,initial,['end'],['end']);
 assert.equal(unit(s,'ivo').hp,31-(9-3)-(4-3));
 const rest=play(r,s,'end');
 assert.ok(s.fire[unit(s,'sela').at]);
 assert.ok(!rest.events.some(e=>e.kind==='burn'&&e.actor==='sela'));
 assert.equal(unit(rest.state,'mara').ap,4);
 const washed=play(r,s,'harbour');
 assert.deepEqual(washed.state.fire,{});
 assert.ok(squad(washed.state).every(h=>h.hp===h.max));
 const sheaf=run(r,r.start({cleared:road,relics:{ivo:'seedvault'}}),['end']);
 assert.equal(unit(sheaf,'ivo').hp,31-9+4);
});

test('The Phoenix restores a fallen ally on the nearest free landing without a bonus turn',()=>{
 const r=game('rampart'),s=r.start({cleared:['firebird']});
 const fallen=unit(s,'ivo');
 fallen.hp=0;
 s.timeline=s.timeline.filter(k=>k!=='ivo');
 // Mara now occupies the square on which Ivo fell.
 unit(s,'mara').at=fallen.at;
 const {state,events:[call]}=play(r,s,'summon');
 // The west shield can hit the revived archer immediately after the
 // three-point cast. Measure his health at the instant of revival.
 const saved=unit(call.frame,'ivo');
 assert.equal(saved.hp,Math.ceil(fallen.max/2));
 assert.equal(hit(call,'ivo').damage,-saved.hp);
 assert.equal(r.board.dist(saved.at,fallen.at),1);
 assert.equal(saved.ap,0);
 assert.ok(!state.timeline.includes('ivo')&&!state.calls.includes('summon'));
 assert.equal(new Set(squad(state).map(h=>h.at)).size,3);
});

test('A shielded Dask ignores the spillway. Damage stops at each retreat, then breaches the dam once',()=>{
 for(const id of finalIds){
  const r=game(id),s=r.start({cleared:['daybreak']});
  if(id!=='seedvault'){
   assert.ok(r.sealed(s));
   const salvo=play(r,s,'river').events[0];
   assert.equal(hit(salvo,'boss').damage,0);
   for(const k of arms)assert.equal(hit(salvo,k).damage,16);
  }
  // Reproduce the final point before a retreat, to check overkill and
  // the order in which the battle releases the water and ends the scene.
  if(id==='rampart')for(const k of arms)unit(s,k).hp=0;
  if(id==='daybreak')s.bells=[...r.board.controls];
  unit(s,'boss').hp=limits[id]+1;
  assert.ok(!r.sealed(s));
  const {state,events}=play(r,s,'river');
  assert.equal(hit(events[0],'boss').damage,1);
  assert.equal(unit(state,'boss').hp,limits[id]);
  assert.equal(state.result,'win');
  assert.deepEqual(events.map(e=>e.kind),id==='daybreak'?['summon','breach','win']:['summon','win']);
 }
});
