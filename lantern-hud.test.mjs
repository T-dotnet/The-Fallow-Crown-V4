import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {byId,names} from './dist/lantern/story.mjs';
import {unit,nests} from './dist/lantern/roster.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {spoils} from './dist/lantern/honours.mjs';
import {opposite} from './dist/lantern/gems-core.mjs';
import {makeHud} from './dist/lantern/hud.mjs';
import {heading,rail,panel,pending} from './dist/lantern/hud-orders.mjs';

const districts=[...ids,...finalIds];
const start=(id,cleared=[])=>{
 const map=ids.includes(id)?board(id):finalBoard(id);
 const r=rules(map);
 return {board:map,rules:r,s:r.start({cleared})};
};
function view(game,mode='move',target,pane='',modern=true){
 const {rules:r,s}=game;
 const items=r.options(s),current=items.find(o=>o.id===mode);
 return {...game,modern,items,current,u:unit(s,s.active),ui:{mode,target},targets:r.targets(s,mode),
  arts:items.filter(o=>o.group==='art'),pane};
}
const keys=(html,id)=>[...html.matchAll(new RegExp('data-do="'+id+'" data-key="([^"]+)"','g'))].map(m=>m[1]);

test('Both editions keep their command order, track the real initiative and show the correct weakness on all seven fields',()=>{
 assert.equal(typeof makeHud,'function');
 assert.equal(districts.length,7);
 for(const id of districts)for(const modern of [false,true]){
  const ctx=view(start(id),'move',null,'',modern),{s}=ctx;
  const top=heading(ctx),dock=rail(ctx),chapter=byId(id);
  assert.ok(top.includes(chapter.title));
  assert.ok(top.includes('Weak to '+names[opposite[chapter.element]]));
  assert.ok(top.includes(ctx.rules.objective(s)));
  assert.deepEqual(keys(top,'details'),s.timeline);
  assert.equal((top.match(/aria-current="step"/g)||[]).length,1);
  assert.match(dock,/3 \/ 3 AP/);
  assert.match(dock,/3 of 4 Focus/);
  assert.ok(dock.includes('class="stack '+(modern?'gilded':'classic')+'"'));
  const actions=[...dock.matchAll(/data-do="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(actions,['details','move','strike','arts',...(modern?['bag','guard']:['guard','bag']),'end']);
  assert.ok(!/undefined|NaN/.test(top+dock+panel(ctx)));
 }
});

test('Hatched firebirds stay inspectable even when they extend the normal six-fighter queue',()=>{
 const game=start('firebird');
 for(const id of nests){
  Object.assign(unit(game.s,id),{egg:false,technique:'Spark'});
  game.s.timeline.push(id);
 }
 const top=heading(view(game));
 assert.deepEqual(keys(top,'details'),game.s.timeline);
 assert.match(top,/ranks extended/);
});

test('The book mirrors live summon unlocks, resources, descriptions and availability',()=>{
 for(const id of ['firebird','rampart','daybreak']){
  const fresh=panel(view(start(id),'move',null,'arts'));
  const game=start(id,districts);
  const full=panel(view(game,'move',null,'arts'));
  for(const o of spoils){
   assert.ok(!fresh.includes('data-do="'+o.order+'"'));
   assert.ok(full.includes(o.label)&&full.includes(o.effect));
   const ctx=view(game,o.order,unit(game.s,'mara').at);
   assert.deepEqual(pending(ctx),{id:o.order,target:ctx.u.at});
   const confirm=panel(ctx);
   assert.ok(confirm.includes(o.effect)&&confirm.includes('3 AP · 2 Focus'));
   assert.ok(ctx.rules.apply(ctx.s,o.order,ctx.u.at).ok);
  }
  unit(game.s,'mara').focus=1;
  const muted=panel(view(game,'move',null,'arts'));
  assert.match(muted,/Need 2 Focus/);
  assert.equal(pending(view(game,'summon',unit(game.s,'mara').at)),undefined);
 }
});

test('Tiles enumerate the exact legal targets, identify danger and never confirm a stale square',()=>{
 for(const id of districts){
  const game=start(id),ctx=view(game);
  const list=panel({...ctx,pane:'list'});
  assert.deepEqual(keys(list,'tile'),ctx.targets);
  assert.match(list,/data-do="grid"/);
  assert.equal(pending(view(game,'move','Z99')),undefined);
  const target=ctx.targets[0];
  assert.ok(target);
  game.s.intents.push({name:'Warning & embers',tiles:[target]});
  const chosen=view(game,'move',target);
  assert.deepEqual(pending(chosen),{id:'move',target});
  const preview=panel(chosen);
  assert.match(preview,/aim warning/);
  assert.match(preview,/Warning &amp; embers/);
  assert.equal((preview.replace(/<[^>]*>/g,'').match(/1 AP/g)||[]).length,1);
  assert.match(preview,/data-do="confirm"/);
  assert.equal(pending({...chosen,message:'Out of reach'}),undefined);
  const moved=game.rules.apply(game.s,'move',target);
  assert.ok(moved.ok);
  const after=view({...game,s:moved.state});
  assert.match(panel(after),/data-do="undo"/);
 }
});

test('Guard and End turn need no target. Tonics never imply a healthy actor is a legal patient',()=>{
 const game=start('quarry'),s=game.s;
 for(const id of ['guard','end']){
  const c=view(game,id);
  assert.deepEqual(pending(c),{id});
  assert.ok(panel(c).includes(c.rules.preview(s,id).text));
 }
 assert.equal(pending(view(game,'tonic')),undefined);
 const ivo=unit(s,'ivo'),mara=unit(s,'mara');
 ivo.hp--;
 assert.equal(pending(view(game,'tonic')),undefined);
 assert.deepEqual(pending(view(game,'tonic',ivo.at)),{id:'tonic',target:ivo.at});
 mara.hp--;
 assert.deepEqual(pending(view(game,'tonic')),{id:'tonic',target:mara.at});
 assert.match(panel(view(game,'move',null,'bag')),/2 left/);
});
