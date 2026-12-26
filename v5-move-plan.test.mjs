import test from 'node:test';
import assert from 'node:assert/strict';
import {initiative} from './dist/v2/acts/initiative.mjs';
import * as glass from './dist/v2/glassfen/rules.mjs';
import * as choir from './dist/v2/rules.mjs';
import {rules as city} from './dist/varda/combat.mjs';
import {board as district} from './dist/varda/maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {panel} from './dist/lantern/hud-orders.mjs';
import {nextOrder as autoOrder} from './dist/lantern/auto.mjs';
import {board} from './dist/lantern/maps.mjs';
import {hall} from './dist/dungeon/run.mjs';
import {openSiege} from './dist/siege/run.mjs';
import {unit} from './dist/lantern/roster.mjs';
import {planMove,planRound} from './dist/v5/move-plan.mjs';
import {browseTargets,movePreview,movementChoices,nextOrder,roundPreview} from './dist/v5/move-preview.mjs';

const glassfen=initiative(glass);
const profile={reactions:1};
const dungeon=query=>rules(hall(new URLSearchParams(query)));
function play(r,s,order,to){
 const out=r.apply(s,order,to);
 assert.ok(out.ok,out.reason);
 return out.state;
}
function edition(t){
 const dataset={cinema:'v5',edition:'v3',campaign:'true',illumination:'v4'};
 const old=globalThis.document;
 globalThis.document={documentElement:{dataset}};
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
 return dataset;
}

test('Glassfen compares Guard and Pass at the same round boundary without issuing either',t=>{
 edition(t);
 const r=glassfen,s=r.start(profile),before=structuredClone(s);
 const p=planMove(r,s,'move','F6');
 assert.equal(p.ap,2);
 assert.equal(p.handoff,false);
 assert.equal(p.pass.loss,13);
 assert.equal(p.guard.loss,2);
 assert.equal(p.guard.reaction,'Parry · Counter −5');
 const card=movePreview(r,s,'move','F6',()=>({ground:'Causeway'}));
 assert.match(card.notice,/Round end if allies pass.*Pass · 23 HP.*Guard 34 HP/);
 assert.match(card.html,/2 AP left/);
 assert.match(card.html,/data-do="confirm"[^>]*>Move</);
 assert.doesNotMatch(card.html,/data-do="guard"/);
 assert.deepEqual(s,before);
 const moved=play(r,s,'move','F6');
 for(const order of ['guard','end']){
  let state=play(r,moved,order);
  assert.equal(state.active,'ivo');
  if(order==='guard')assert.equal(unit(state,'mara').hp,36);
  while(!state.result&&state.round===s.round)state=play(r,state,'end');
  assert.equal(unit(state,'mara').hp,(order==='guard'?p.guard:p.pass).hp);
 }
 assert.deepEqual(play(r,moved,'undo'),before);
});

test('A last AP predicts only the forced reply, including a lethal hit',t=>{
 edition(t);
 const r=glassfen,s=r.start(profile),actor=unit(s,s.active);
 actor.ap=1;
 const p=planMove(r,s,'move','F6');
 assert.equal(p.handoff,true);
 assert.equal(p.ap,0);
 assert.equal(p.next,'Ivo');
 assert.equal(p.pass.hp,27);
 assert.equal(p.guard,null);
 assert.deepEqual(p.strike,[]);
 actor.hp=4;
 const q=movePreview(r,s,'move','F6',()=>({ground:'Causeway'}));
 assert.match(q.html,/aim v5-route lethal/);
 assert.match(q.notice,/After Move/);
 assert.doesNotMatch(q.notice,/allies pass|all pass|Guard/);
 assert.equal(unit(play(r,s,'move','F6'),'mara').hp,0);
});

test('Varda distinguishes landing with Leap from a one-step ranged dodge',()=>{
 const r=city(district('feast'),'2'),s=r.start({...profile,trait:'vault',learned:['vault']});
 const q=r.targets(s,'jump')[0],before=structuredClone(s);
 const p=planMove(r,s,'jump',q);
 assert.equal(p.ap,2);
 assert.equal(p.dodge,false);
 assert.deepEqual(s,before);
 const leap=play(r,s,'jump',q);
 assert.equal(p.pass.hp,unit(r.preview(leap,'round').state,s.active).hp);
 const other=city(district('lastkey'),'2'),start=other.start(profile);
 const step=planMove(other,start,'move','H8');
 assert.ok(step.dodge);
 assert.ok(step.pass.loss>0,'The dodge does not stop a melee attack');
 assert.equal(step.guard.reaction,'Parry');
});

test('Quarry destinations expose only affordable follow-ups and real Focus gains',()=>{
 const r=rules(board('quarry')),s=r.start(profile);
 assert.ok(planMove(r,s,'move','C7').strike.length);
 assert.ok(planMove(r,s,'move','C9').dodge);
 assert.equal(planMove(r,s,'move','F8').focus,1);
 const a=unit(s,s.active);
 a.ap=2;
 assert.deepEqual(planMove(r,s,'move','C7').strike,[]);
 a.focus=a.maxFocus;
 assert.equal(planMove(r,s,'move','F8').focus,0);
});

test('A spent move suggests an available reply and names a ranged hero’s actual technique',t=>{
 edition(t);
 const r=rules(board('quarry')),s=r.start({...profile,turnOrder:'party'});
 const moved=play(r,s,'move','C7'),guard=nextOrder(r,moved,r.options(moved));
 assert.equal(guard.order,'guard');
 assert.doesNotMatch(r.hint(moved),/Move or/);
 const archer=play(r,s,'select',unit(s,'ivo').at);
 const p=planMove(r,archer,'move','B9');
 assert.equal(p.technique,'Arrow');
 const next=play(r,archer,'move','B9');
 const shot=nextOrder(r,next,r.options(next));
 assert.equal(shot.label,'Arrow');
 assert.deepEqual(r.targets(next,'strike'),[shot.at]);
 assert.equal(nextOrder(r,s,r.options(s)),undefined);
});

test('Early campaigns name the threat after moving and preserve quest prompts',t=>{
 const data=edition(t);
 const varda=city(district('lastkey'),'2');
 for(const [r,at,threat] of [[varda,'I5',/Royal charge · −10 HP/],[glassfen,'E6',/Cinder arrow · −4 HP/]]){
  const moved=play(r,r.start(profile),'move',at),before=structuredClone(moved);
  const items=r.options(moved),reply=nextOrder(r,moved,items);
  assert.equal(reply.order,'guard');
  assert.match(reply.text,threat);
  assert.equal(nextOrder(r,moved,[...items,{id:'beacon',group:'context',enabled:true}]),undefined);
  assert.deepEqual(moved,before);
 }
 delete data.cinema;
 const moved=play(glassfen,glassfen.start(profile),'move','E6');
 assert.equal(nextOrder(glassfen,moved,glassfen.options(moved)),undefined);
});

test('Siege destinations name the available gate order and keep animation state out of forecasts',()=>{
 const r=dungeon('siege=keep'),s=r.start(profile),before=structuredClone(s);
 assert.equal(planMove(r,s,'move','M19').action,'Ram gate');
 for(const [id,to] of [['move','M19'],['end'],['guard']]){
  const forecast=r.project(s,id,to),real=r.apply(s,id,to);
  assert.ok(real.ok);
  assert.deepEqual(forecast.state,real.state);
  assert.ok(real.events.every(e=>e.frame));
  assert.deepEqual(forecast.events,real.events.map(({frame,...e})=>e));
 }
 assert.deepEqual(s,before);
});

test('Tiles offers remaining orders after a move, with the nearby gate first and Undo still available',t=>{
 const data=edition(t);
 const r=dungeon('siege=keep'),start=r.start(profile),s=play(r,start,'move','M19');
 const before=structuredClone(s),items=r.options(s),u=unit(s,s.active);
 const current=items.find(o=>o.id==='move');
 const ctx={s,u,items,current,ui:{mode:'move'},targets:r.targets(s,'move'),rules:r,board:r.board,pane:'list'};
 const html=panel(ctx);
 assert.match(html,/Orders.*Already moved · 2 AP/);
 assert.match(html,/v5-orders[^>]*><button [^>]*data-do="use".*Ram gate · 1 AP/);
 assert.match(html,/End round · All unused AP/);
 assert.match(html,/Undo move · Back to M24/);
 const keys=[...html.matchAll(/data-do="([^"]+)" class="choice"/g)].map(m=>m[1]);
 assert.deepEqual(keys.sort(),items.filter(o=>o.enabled).map(o=>o.id).sort());
 assert.doesNotMatch(html,/data-do="confirm"|No available tiles/);
 assert.deepEqual(s,before);
 assert.deepEqual(play(r,s,'undo'),start);
 delete data.cinema;
 assert.doesNotMatch(panel(ctx),/v5-orders/);
});

test('End round counts ready AP once, reports losses to all heroes and marks deaths',t=>{
 edition(t);
 const r=dungeon('floor=1&party=archer,mage'),s=r.start(profile),before=structuredClone(s);
 const p=planRound(r,s);
 assert.equal(p.ap,9);
 assert.equal(p.ready,3);
 const end=play(r,s,'end');
 for(const u of p.heroes)assert.equal(u.hp,end.units.find(a=>a.name===u.name).hp);
 assert.ok(p.heroes.some(u=>u.loss));
 assert.deepEqual(s,before);
 const moved=play(r,s,'move',r.targets(s,'move')[0]);
 assert.equal(planRound(r,moved).ap,8);
 const guarded=play(r,moved,'guard');
 assert.equal(planRound(r,guarded).ap,6);
 assert.equal(planRound(r,guarded).heroes.length,3);
 assert.match(roundPreview(r,guarded),/6 AP unused.*2 heroes pass/);
 const target=p.heroes.find(u=>u.loss);
 s.units.find(a=>a.name===target.name).hp=1;
 assert.ok(planRound(r,s).lethal);
 assert.match(roundPreview(r,s),/aim v5-route v5-round lethal.*Falls.*End round anyway/);
 assert.equal(planRound(glassfen,glassfen.start(profile)),undefined);
});

test('Harrow Keep forecasts every rescued companion, including the full six-hero turn',t=>{
 edition(t);
 const r=dungeon('siege=keep');
 const kit=openSiege({...profile,weatherVersion:1,spiritVersion:1}).formation();
 let s=r.start(kit);
 for(let i=0;i<500&&!s.result;i++){
  const party=s.units.filter(u=>u.side==='hero'&&u.hp);
  if(party.length===6&&party.every(u=>u.ap===u.maxAP&&s.timeline.includes(u.id))){
   const p=planRound(r,s),after=play(r,s,'end'),card=roundPreview(r,s);
   assert.equal(p.ap,18);
   assert.equal(p.ready,6);
   assert.deepEqual(p.heroes.map(u=>u.hp),party.map(u=>unit(after,u.id).hp));
   assert.equal(card.match(/class="v5-health"/g).length,6);
   assert.match(card,/18 AP unused/);
   if(p.lethal)assert.match(card,/v5-fallen|Defeat/);
   return;
  }
  const step=autoOrder(s,r);
  s=play(r,s,step.order,step.to);
 }
 assert.fail('The three rescued heroes never reached a full turn');
});

test('Tiles list has counted filters, preview-only choices and no hidden cost',t=>{
 const data=edition(t);
 const r=glassfen,s=r.start(profile),before=structuredClone(s),legal=r.targets(s,'move');
 const describe=at=>({subject:'Path & <water>',suggested:at==='F6'});
 const tiles=()=>movementChoices(r,s,'move',legal,'F6',describe);
 const html=tiles();
 assert.equal(html.match(/data-do="preview"/g).length,legal.length);
 assert.match(html,/value="clear".*No loss <span>6</);
 assert.match(html,/value="dodge".*Dodge <span>2</);
 assert.match(html,/data-key="F6"[^>]*aria-pressed="true"[^>]*−13 HP/);
 assert.doesNotMatch(html,/data-do="confirm"|<water>|value="strike"/);
 assert.deepEqual(s,before);
 delete data.cinema;
 assert.equal(tiles(),'');
 assert.equal(movePreview(r,s,'move','F6',describe),undefined);
});

test('A filtered preview cycles only through matching legal destinations and reopens on the same filter',t=>{
 edition(t);
 const r=dungeon('siege=keep'),s=r.start(openSiege(profile).formation()),legal=r.targets(s,'move');
 const filter={id:'action',label:'Interact',keys:['M19','N19','Z99']};
 assert.deepEqual(browseTargets(legal,'M19',filter),['M19','N19']);
 const first=movePreview(r,s,'move','M19',()=>({ground:'Drawbridge'}),filter);
 assert.match(first.html,/data-do="list".*Interact<small>1 \/ 2/);
 assert.match(first.html,/data-do="next-target"/);
 const list=movementChoices(r,s,'move',legal,'N19',()=>({subject:'Bridge'}),true,filter);
 assert.match(list,/value="action"[^>]* checked/);
 assert.doesNotMatch(list,/value="all"[^>]* checked/);
 const other=legal.find(k=>!filter.keys.includes(k));
 assert.equal(browseTargets(legal,other,filter),legal);
 assert.doesNotMatch(movePreview(r,s,'move',other,()=>({}),filter).html,/v5-filter/);
 assert.equal(browseTargets(legal,'M19'),legal);
});

test('Choir retains its action economy and invalid previews are ignored',t=>{
 edition(t);
 const s=choir.start(profile),at=choir.targets(s,'move')[0];
 assert.equal(planMove(choir,s,'move',at).ap,null);
 const card=movePreview(choir,s,'move',at,()=>({ground:'Stone'}));
 assert.doesNotMatch(card.notice,/AP/);
 for(const [id,target] of [['strike',at],['move',null],['move','Z99'],['end',at]])
  assert.equal(planMove(choir,s,id,target),undefined);
});

test('Reopening Tiles reuses costs only while the same hero and turn remain in play',t=>{
 edition(t);
 const r=dungeon('floor=1&party=archer,mage'),s=r.start(profile);
 let calls=0;
 const game={...r,project(...args){calls++;return r.project(...args)}};
 function list(state,selected){
  const legal=game.targets(state,'move');
  const text=movementChoices(game,state,'move',legal,selected,()=>({subject:'Stone'}),true);
  assert.equal(text.match(/data-do="tile"/g).length,legal.length);
  return text;
 }
 const first=list(s),count=calls;
 assert.ok(count>0);
 const selected=list(s,game.targets(s,'move')[0]);
 assert.notEqual(selected,first);
 assert.match(selected,/aria-pressed="true"/);
 assert.equal(calls,count);
 const ivo=play(r,s,'select',unit(s,'ivo').at);
 assert.match(list(ivo),/Ivo’s HP/);
 assert.ok(calls>count);
 const nextCount=calls;
 const moved=play(r,ivo,'move',r.targets(ivo,'move')[0]);
 const undone=play(r,moved,'undo');
 assert.match(list(undone),/Ivo’s HP/);
 assert.ok(calls>nextCount);
 const later=play(r,undone,'end');
 assert.ok(later.round>s.round);
 const countBefore=calls;
 list(later);
 assert.ok(calls>countBefore);
});

test('One-step paths, spell areas and support colours agree between battle views',async()=>{
 const {fieldPreview}=await import('./dist/v3/command/inlay.mjs');
 const b=board('quarry'),r=rules(b),s=r.start(profile),before=structuredClone(s);
 const region={lantern:true};
 const c=fieldPreview(b,r,region,s,'move','C9');
 assert.deepEqual(c.path,['C10','C9']);
 assert.deepEqual(r.path(s,'C9'),['C9']);
 const ember=fieldPreview(b,r,region,s,'ember','C6');
 assert.ok(ember.area.size>1);
 assert.deepEqual([...ember.area],r.preview(s,'ember','C6').tiles);
 assert.ok(ember.enemies.has('C6'));
 assert.deepEqual(s,before);
 const g=glassfen.start(profile);
 const early=await import('./dist/v2/glassfen/board.mjs');
 assert.deepEqual(fieldPreview(early,glassfen,{},g,'move','C6').path,['B6','C6']);
 const support=fieldPreview(early,glassfen,{},g,'rally','B6');
 assert.ok(support.support);
 assert.ok(support.area.has('B7'));
 assert.deepEqual([...support.harm],[]);
});
