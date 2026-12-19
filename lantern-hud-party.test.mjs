import test from 'node:test';
import assert from 'node:assert/strict';
import {makeHud} from './dist/lantern/hud.mjs';
import {details} from './dist/lantern/details.mjs';
import {board} from './dist/lantern/maps.mjs';
import {finalBoard} from './dist/lantern/finale-maps.mjs';
import {companions} from './dist/lantern/companions.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {glyph} from './dist/lantern/hud-signs.mjs';

// Keep the real HUD command dispatcher, phone tray and combat transactions.
// Only the elements used for measurement and the two callback sinks are stubs.
function fixture(edition,b,profile,width=390,height=844){
 const doc={documentElement:{clientWidth:width,clientHeight:height},body:{dataset:{}},addEventListener(){},removeEventListener(){}};
 const element=()=>({ownerDocument:doc,dataset:{},style:{setProperty(){}},querySelector(){},
  firstElementChild:{innerText:''},children:[{}],addEventListener(){},removeEventListener(){}});
 const top={...element(),getBoundingClientRect:()=>({bottom:80,left:6,right:width-6})};
 const stack={getBoundingClientRect:()=>({top:height-85})};
 const dock={...element(),querySelector:q=>q==='.stack'?stack:{innerText:''}};
 const tools={...element(),getBoundingClientRect:()=>({width:0,height:0})};
 const play={...element(),classList:{toggle(){}}};
 const root={...element(),closest:()=>play,querySelector:q=>({'#tools':tools,'#top':top,'#dock':dock}[q]||element())};
 const game=rules(b),ui={mode:'move'},log=[],seen=[];
 let state=game.start(profile);
 const draw=makeHud(root,{edition,board:b,rules:game,inspect:key=>seen.push(key),
  select(mode,target){Object.assign(ui,{mode,target});draw(state,ui)},
  toggle(key){ui[key]=!ui[key];draw(state,ui)},
  order(id,key){
   const result=game.apply(state,id,key);
   assert.ok(result.ok,result.reason);
   log.push([id,key]);state=result.state;
   Object.assign(ui,{mode:'move',target:''});draw(state,ui);
  }});
 draw(state,ui);
 return {run:draw.command,get state(){return state},log,seen,top,dock,tools,b,game};
}

for(const b of [board('quarry'),finalBoard('rampart')]){
 test(b.id+' · V1 offers any ready ally, marks spent AP and distinguishes Guard from End round',()=>{
  const h=fixture(1,b,{turnOrder:'party'});
  assert.match(h.top.innerHTML,/Choose a ready hero/);
  assert.match(h.top.innerHTML,/data-do="select" data-key="ivo"/);
  assert.match(h.top.innerHTML,/data-do="details" data-key="mara"/);
  assert.match(h.dock.innerHTML,/End round/);
  assert.ok(h.run('select','ivo'));
  assert.equal(h.state.active,'ivo');
  assert.equal(h.state.units.find(u=>u.id==='ivo').ap,3);
  const before=structuredClone(h.state);
  h.run('select','ivo');
  assert.deepEqual(h.seen,['ivo']);
  assert.deepEqual(h.state,before);
  h.run('guard');assert.equal(h.log.length,1);
  h.run('confirm');assert.equal(h.state.round,1);
  assert.match(h.top.innerHTML,/data-do="details" data-key="ivo" class="hero spent"/);
  h.run('select','ivo');
  assert.equal(h.seen.length,2);
  h.run('end');assert.match(h.dock.innerHTML,/All remaining AP expire/);
  h.run('confirm');assert.equal(h.state.round,2);
 });
 test(b.id+' · old V1 and V2 queues only inspect and preserve the preview',()=>{
  for(const edition of [1,2])for(const size of [[390,844],[844,390],[1440,900]]){
   const h=fixture(edition,b,{},...size),before=structuredClone(h.state);
   assert.equal(h.tools.dataset.phone,edition===2&&size[0]<900?size[0]<size[1]?'row':'side':undefined);
   assert.doesNotMatch(h.top.innerHTML,/data-do="select"/);
   assert.match(h.top.innerHTML,/>Now<.*>Next</s);
   assert.match(h.dock.innerHTML,/End turn/);
   const at=h.game.targets(h.state,'move')[0];
   h.run('tile',at);h.run('select','sela');
   assert.deepEqual(h.seen,['sela']);assert.deepEqual(h.state,before);
   assert.match(details(h.state,'sela',b,h.game),/Mara Venn remains in command/);
   h.run('confirm');assert.deepEqual(h.log,[['move',at]]);
   h.run('auto');
   for(const action of ['select','end','confirm','details'])assert.equal(h.run(action,'ivo'),false);
   h.run('stop-auto');assert.equal(h.log.length,1);
  }
 });
}

test('Every travelling companion keeps their own portrait, sigils and orders when selected',()=>{
 for(const ally of companions){
  const h=fixture(1,board('quarry'),{turnOrder:'party',fielded:[ally.recruit]});
  assert.ok(h.top.innerHTML.includes(ally.portrait));
  h.run('select',ally.id);
  assert.equal(h.state.active,ally.id);
  assert.ok(h.dock.innerHTML.includes(ally.portrait));
  h.run('arts');
  for(const art of ally.arts){
   assert.doesNotMatch(glyph(art.id),/sigil-info/);
   assert.ok(h.dock.innerHTML.includes(art.label),art.label);
  }
 }
});
