import test from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {board,ids} from './dist/varda/maps.mjs';
import {rules as districtRules} from './dist/varda/combat.mjs';
import {restoreCompany} from './dist/varda/gear.mjs';
import {orders} from './dist/varda/hud-orders.mjs';
import {hpForecast,impactBar} from './dist/v4/ui/impact.mjs';

function field(t,encounter){
 const dataset={edition:'v3',illumination:'v4',encounter};
 if(encounter!=='glassfen')dataset.campaign='true';
 const doc={documentElement:{dataset}};
 const old=globalThis.document;
 globalThis.document=doc;
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document});
 return doc;
}

test('Glassfen forecasts stopping on threatened ground, damage and healing without committing',async t=>{
 const doc=field(t,'glassfen');
 const {rules}=await import('./dist/v2/edition.mjs');
 const {createHud}=await import('./dist/v2/hud.mjs');
 // Standalone Glassfen reuses the early campaign prompt above its own rail.
 const node=()=>({dataset:{},ownerDocument:doc,addEventListener(){},append(){},
  setAttribute(){},insertAdjacentHTML(){},classList:{toggle(){}}});
 const dock=node();
 doc.createElement=node;
 doc.querySelector=q=>q==='#dock'?dock:node();
 const profile=freshCompany(),state=rules.start(profile),before=structuredClone(state);
 const hud=createHud(()=>assert.fail('Preview issued a command'));
 function aim(mode,target,s=state){
  hud.render({state:s,profile,mode,target,pending:true});
  return dock.innerHTML.split('<div class="stack')[0];
 }
 assert.doesNotMatch(aim('move','C6'),/v4-impact/);
 const danger=aim('move','F6');
 assert.match(danger,/−13 HP by round end if all pass.*v4-impact.*Mara.*36 → 23 HP/);
 assert.match(danger,/data-do="confirm"/);
 const storm=aim('storm','D3');
 assert.match(storm,/data-attack="storm".*Lightning.*Storm/s);
 assert.match(storm,/data-role="source".*mara\.webp.*Attacker.*B6.*Mara.*36 \/ 36 HP.*Storm.*−7 HP/s);
 assert.match(storm,/data-role="recipient".*glassfen-extra\.webp.*Target.*D3.*Ridge Sentry.*data-change="loss".*15 → 8 HP/s);
 assert.equal(storm.match(/Ridge Sentry/g).length,1);
 assert.match(storm,/v4-price.*2 AP.*3.*Focus/s);
 const empty=aim('ember','B3');
 assert.match(empty,/data-attack="fire".*Fire.*Ember.*No hit.*Tile B3/s);
 assert.doesNotMatch(empty,/Ridge Sentry/);
 const moved=rules.apply(state,'move','F6').state;
 const frost=aim('frost','D4',moved);
 assert.match(frost,/data-attack="ice".*Ice.*Frost/s);
 assert.match(frost,/Mara.*36 → 27 HP.*Frost.*−4 HP.*Ridge Sentry.*15 → 11 HP/s);
 assert.match(frost,/Aim D4.*Interrupted.*Next · Fen Warden → Ivo/s);
 const strike=structuredClone(state);
 strike.units.find(u=>u.id==='mire').at='C6';
 assert.match(aim('strike','C6',strike),/data-attack="melee".*Mara.*Melee.*Strike.*Fen Warden.*28 → 23 HP.*shield/s);
 const ranged=rules.apply(state,'end').state;
 const shot=rules.apply(ranged,'move','C7').state;
 assert.match(aim('strike','D3',shot),/data-attack="ranged".*Ivo.*Ranged.*sigil-arrow.*Strike.*15 → 10 HP/s);
 const ally=structuredClone(state);
 ally.units.find(u=>u.id==='ivo').hp=12;
 assert.match(aim('rally','B6',ally),/data-attack="support".*Caster.*Mara.*Rally.*\+8 HP.*Ally.*Ivo.*12 → 20 HP/s);
 const hurt=structuredClone(state);
 hurt.units[0].hp=28;
 assert.match(aim('tonic','B6',hurt),/data-change="gain".*--v4-to:100%.*28 → 36 HP/);
 hurt.units[0].hp=3;
 assert.match(aim('move','F6',hurt),/Fatal by round end if all pass.*--v4-to:0%.*3 → 0 HP/);
 delete doc.documentElement.dataset.illumination;
 assert.doesNotMatch(aim('move','F6'),/v4-impact/);
 assert.doesNotMatch(aim('storm','D3'),/v4-matchup/);
 assert.deepEqual(state,before);
});

test('Varda reuses the existing movement and pass previews and preserves the handoff',t=>{
 const doc=field(t,'varda'),map=board('feast'),api=districtRules(map,'2');
 const profile=restoreCompany({job:'regent',roster:['torch','marshal'],party:['torch','marshal'],trophies:['bell','thresh']},ids);
 const state=api.start(profile),before=structuredClone(state),calls=[];
 const observed={...api,preview(s,id,to){calls.push(id);return api.preview(s,id,to)}};
 const aim=(s,mode,target)=>orders({state:s,profile,mode,target,pending:true},map,observed).html;
 const risk=aim(state,'move','G6');
 assert.deepEqual(calls,['move','round']);
 assert.match(risk,/Mara −8 HP if all pass.*v4-impact.*38 → 30 HP/);
 const moved=api.apply(state,'move','G6').state;
 assert.match(aim(moved,'end'),/v4-impact.*38 → 30 HP.*Next ·/);
 assert.deepEqual(calls,['move','round','end']);
 assert.doesNotMatch(aim(state,'move','G8'),/v4-impact/);
 const splash=aim(state,'storm','F5');
 const expected=api.preview(state,'storm','F5').events[0].hits[0];
 assert.match(splash,/Attacker.*Mara.*Storm.*Target.*Gate Sergeant.*Aim F5/s);
 assert.ok(splash.includes('24 → '+expected.hp+' HP'));
 assert.match(aim(state,'harvest','G9'),/data-attack="summon".*Summon.*Gilded Thresher.*Gate Sergeant.*Torch Bearer −7.*Pageant Hound −7/s);
 delete doc.documentElement.dataset.illumination;
 assert.doesNotMatch(aim(state,'move','G6'),/v4-impact/);
 assert.deepEqual(state,before);
});

test('Quarry shows the single legal Ember target and its actual HP outcome before confirmation',async t=>{
 const doc=field(t,'lantern');
 const {board}=await import('./dist/lantern/maps.mjs');
 const {rules}=await import('./dist/lantern/combat.mjs');
 const {panel}=await import('./dist/lantern/hud-orders.mjs');
 const map=board('quarry'),api=rules(map),s=api.start({cleared:[]}),before=structuredClone(s);
 const items=api.options(s),current=items.find(o=>o.id==='ember');
 const targets=api.targets(s,current.id),[target]=targets;
 assert.equal(targets.length,1);
 const ctx={s,u:s.units.find(u=>u.id===s.active),items,current,targets,board:map,rules:api,ui:{mode:current.id}};
 assert.ok(panel(ctx).includes('Preview '+target));
 ctx.ui.target=target;
 const foe=s.units.find(u=>u.at===target);
 const after=api.apply(s,current.id,target).state.units.find(u=>u.id===foe.id);
 const exchange=panel(ctx);
 assert.match(exchange,/data-attack="fire".*Fire.*Ember/s);
 assert.ok(exchange.includes(foe.hp+' → '+after.hp+' HP'));
 assert.match(exchange,/Attacker.*Mara.*Ember.*−12 HP.*Target.*Geode aurochs/s);
 assert.deepEqual(s,before);
 delete doc.documentElement.dataset.illumination;
 assert.doesNotMatch(panel(ctx),/v4-impact/);
});

test('Quarry keeps the summon crest and follows the resolved element of a weapon',async t=>{
 field(t,'lantern');
 const {board}=await import('./dist/lantern/maps.mjs');
 const {rules}=await import('./dist/lantern/combat.mjs');
 const {panel}=await import('./dist/lantern/hud-orders.mjs');
 const map=board('quarry'),api=rules(map);
 function preview(s,mode,target){
  const items=api.options(s),u=s.units.find(u=>u.id===s.active);
  const current=items.find(o=>o.id===mode),targets=api.targets(s,mode);
  assert.ok(targets.includes(target));
  return panel({s,u,items,current,targets,board:map,rules:api,ui:{mode,target}});
 }
 const summons=api.start({cleared:['firebird','daybreak']});
 const before=structuredClone(summons);
 assert.match(preview(summons,'summon','C10'),/data-attack="summon".*Summon.*The Phoenix.*−11 HP/s);
 assert.match(preview(summons,'river','C10'),/data-attack="summon" data-motif="water".*The Open River.*−16 HP/s);
 assert.deepEqual(summons,before);
 for(const element of ['fire','ice','storm','earth']){
  const s=api.start({gems:{mara:{weapon:element+'1'}}});
  s.units.find(u=>u.id==='mire').at='C9';
  assert.ok(preview(s,'strike','C9').includes('data-attack="'+element+'"'));
  if(element==='fire'){
   s.sky='rain';
   assert.match(preview(s,'strike','C9'),/data-attack="melee".*Strike.*Rain · physical strike/s);
  }
 }
});

test('A changed target takes priority over return damage, even when it moves',t=>{
 field(t,'campaign');
 const state={active:'a',units:[
  {id:'a',at:'A1',name:'Mara',hp:9,max:10,side:'hero'},
  {id:'b',at:'A2',name:'<Knight & guard>',hp:8,max:12,side:'enemy'}
 ]};
 const after=structuredClone(state);
 after.units[0].hp=5;
 Object.assign(after.units[1],{at:'A3',hp:0});
 const html=impactBar(hpForecast(state,after,'strike','A2'));
 assert.match(html,/&lt;Knight &amp; guard&gt;.*8 → 0 HP/);
 assert.doesNotMatch(html,/Mara|<Knight/);
 assert.match(impactBar(hpForecast(state,after,'end')),/Mara.*9 → 5 HP/);
 after.units[0].hp=9;
 assert.equal(impactBar(hpForecast(state,after,'move','B1')),'');
});
