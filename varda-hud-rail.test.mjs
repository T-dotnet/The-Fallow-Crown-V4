import test from 'node:test';
import assert from 'node:assert/strict';
import {halo,hinge,rim,panel,endFrame,turnBanner,tome,purse} from './dist/v2/command-art.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {rules} from './dist/varda/combat.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {orders} from './dist/varda/hud-orders.mjs';
import {likeness,esc} from './dist/varda/hud-art.mjs';

function setup(edition){
 const roster=['torch','marshal'],profile=restoreCompany({job:'regent',roster,party:roster},ids);
 const map=board('feast'),api=rules(map,edition),state=api.start(profile);
 const render=(s=state,mode='move')=>orders({state:s,profile,mode},map,api).html.split('class="stack ').at(1);
 return {api,state,render};
}

for(const edition of ['1','2']){
 const turns=edition==='2';
 test(turns?'Act III V2 shows five enamel seals and each active hero':'Act III V1 preserves the classic portrait, flat orders and End round control',()=>{
  const {render,state}=setup(edition);
  for(const u of state.units.filter(u=>u.side==='hero')){
   const html=render({...state,active:u.id});
   if(!turns){
    assert.ok(html.startsWith('classic"'));
    assert.ok(html.includes('src="'+(u.id==='mara'?'/shrine/art/combat-mara.webp':esc(likeness(u)))+'"'));
    assert.ok(html.includes('bh-order-frame')&&html.includes('End round'));
    assert.ok(!html.includes(rim)&&!html.includes(turnBanner));
    assert.ok(html.indexOf('data-do="guard"')<html.indexOf('data-do="bag"'));
    continue;
   }
   assert.ok(html.includes(halo)&&html.includes('src="'+esc(likeness(u))+'"'));
   assert.ok(html.includes('data-do="details" data-key="'+u.id+'"'));
   assert.ok(html.includes('aria-label="'+u.focus+' of '+u.maxFocus+' Focus"'));
   assert.ok(html.includes(turnBanner)&&html.includes(endFrame));
   assert.ok(html.includes('End turn'));
   assert.equal(html.split(hinge).length-1,5);
   assert.equal(html.split(rim).length-1,5);
   assert.equal(html.split(panel).length-1,1);
   assert.ok(html.includes(tome)&&html.includes(purse));
   const keys=Array.from(html.matchAll(/aria-keyshortcuts="([A-Z])"/g),m=>m[1]);
   assert.equal(keys.join(''),'MXCVG');
  }
 });

 test('Act III V'+edition+' shows the spent Move and the free hourglass without spending an action',()=>{
  const {render,state,api}=setup(edition);
  const step=api.targets(state,'move')[0];
  const moved=api.apply(state,'move',step).state;
  const before=structuredClone(moved);
  const html=render(moved,'hour');
  assert.match(html,/data-do="move"[^>]*aria-disabled="true"/);
  assert.match(html,/data-do="arts"[^>]*aria-pressed="true"/);
  if(turns)assert.match(html,/data-do="arts"[^>]*Turn the Hour/);
  assert.match(html,/sigil-hour/);
  if(turns){
   assert.match(html,/2 \/ 3 AP/);
   assert.match(html,/Arts<\/span><small>0 AP<\/small>/);
   assert.match(html,/Guard<\/span><small>2 AP<\/small>/);
  }else{
   assert.match(html,/Action left/);
   assert.doesNotMatch(html,/ AP/);
  }
  assert.deepEqual(moved,before);
 });
}
