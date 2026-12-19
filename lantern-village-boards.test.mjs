import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids,villageIds} from './dist/lantern/maps.mjs';
import {survey} from './dist/lantern/survey.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';
import {final} from './dist/lantern/roster.mjs';
import {byId} from './dist/lantern/story.mjs';

const rescue='move:D8 strike:D7 move:J8 pin:D7 move:J7 frost:H5 move:D6 use:C6 guard move:K6 use:K5 guard move:K3 frost:J5 move:D2 use:C2 guard move:I2 pin:F5 move:H2 use:G2';
const ferry='move:C9 use:C8 guard move:K9 use:K8 guard move:K8 frost:J5 move:C4 use:C3 guard move:K4 use:K3 guard move:J4 frost:I8 move:G5 ember:I5 move:H1 use:G1';
const field=s=>s.intents.find(x=>x.actor==='field');

function play(id,line='',wait=false){
 const b=survey(id),r=rules(b),events=[],orders=line.split(' ').filter(Boolean);
 let s=r.start();
 for(let n=0;n<64&&!s.result&&(wait||orders.length);n++){
  const [order,to]=(orders.shift()||'guard').split(':');
  if(order==='use'){
   assert.ok(r.stations(s).includes(to));
   assert.deepEqual(r.preview(s,order,to).tiles,[to]);
   assert.match(r.preview(s,order,to).text,/1 AP/);
  }
  const x=r.apply(s,order,to);
  assert.ok(x.ok,[s.round,s.active,order,to,x.reason].join(' '));
  events.push(...x.events);s=x.state;
 }
 assert.equal(orders.length,0);
 return {s,r,events};
}

for(const id of villageIds){
 test(id+' · a connected village board separate from the elemental route and Dask',()=>{
  const b=board(id);
  assert.ok(byId(id).contract&&b.contract&&!final(id)&&!b.boss&&!ids.includes(id));
  assert.equal(survey(id).id,id);
  assert.deepEqual(Object.keys(b.spawn),['mara','ivo','sela','mire','extra','thorn']);
  assert.equal(new Set(Object.values(b.spawn)).size,6);
  const reachable=(blocked=[])=>{
   const seen=new Set([b.home]);
   for(const key of seen)for(const q of b.cell(key).links)if(!blocked.includes(q))seen.add(q);
   return seen;
  };
  const all=reachable(),clear=reachable(Object.values(b.spawns));
  assert.equal(all.size,b.cells.length);
  for(const key of Object.values(b.spawn))assert.ok(all.has(key));
  for(const key of b.controls){
   assert.ok(clear.has(key));
   assert.equal(b.cell(key).kind,'beacon');
  }
  for(const [a,c] of b.stairs){
   assert.ok(b.cell(a).links.includes(c)&&b.cell(c).links.includes(a));
   assert.ok([1,2].includes(b.elevation(c,a)));
  }
  for(const t of b.cells){
   assert.equal(b.plan[t.row].length,b.width);
   assert.ok(t.p.every(Number.isFinite)&&t.name);
  }
 });
 test(id+' · Auto with a new or a returning crew follows legal, reproducible orders',()=>{
  const r=rules(survey(id));
  for(const profile of [{},{prior:['vesna','harvest','deluge','veyrahour'],
   cleared:['firebird','rampart','seedvault','daybreak'],pursuit:{rescued:2,broken:['left']},
   relics:{mara:'rampart',ivo:'daybreak',sela:'seedvault'}}]){
   let s=r.start(profile),copy=r.start(profile);
   assert.equal(s.rescued,0);
   assert.equal(s.limit,6);
   for(let i=0;i<64&&!s.result;i++){
    const {order,to}=nextOrder(s,r);
    const x=r.apply(s,order,to);assert.ok(x.ok,x.reason);s=x.state;
    copy=r.apply(copy,order,to).state;
   }
   assert.equal(s.result,'win');
   assert.deepEqual(copy,s);
   assert.equal(s.evacuated,0);
  }
 });
}

test('Kiln · rescuing Anya cancels the imminent fall. Two other ledges still give a path to victory.',()=>{
 const {s,r,events}=play('kiln',rescue);
 assert.equal(s.result,'win');assert.deepEqual(s.buried,[]);
 const key=events.findIndex(e=>e.order==='use'&&e.to==='C6');
 assert.equal(field(events[key-1].frame).to,'C6');
 assert.equal(field(events[key].frame),undefined);
 assert.equal(events.filter(e=>e.order==='use').length,4);
 assert.deepEqual(r.stations(s),[]);
 const missed=play('kiln',rescue.replace('use:C6 ',''));
 assert.equal(missed.s.result,'win');
 assert.deepEqual(missed.s.buried,['C6']);
 assert.deepEqual(missed.s.bells,['K5','C2','G2']);
 const fall=missed.events.find(e=>e.kind==='surge');
 assert.equal(fall.name,'Rockfall');assert.ok(fall.hits[0].guarded&&fall.hits[0].damage===4);
 assert.ok(!r.stations(fall.frame).includes('C6'));
 assert.equal(play('kiln',rescue.replace('use:C2 ','')).s.result,'win');
 const abandoned=play('kiln','',true);
 assert.equal(abandoned.s.result,'loss');
 assert.match(r.hint(abandoned.s),/ledges fell/);
});

test('Ferry · each push exposes the matching slip, each load protects one pier and the mooring stays locked until both board',()=>{
 const {s,r,events}=play('mooring',ferry);
 assert.equal(s.result,'win');assert.equal(s.tide,1);
 const [west,east,loaded,both,cut]=events.filter(e=>e.kind==='use').map(e=>e.frame);
 assert.deepEqual(r.stations(r.start()),['C8','K8']);
 assert.deepEqual(r.stations(west),['C3','K8']);
 assert.deepEqual(r.stations(east),['C3','K3']);
 assert.deepEqual(r.stations(loaded),['K3']);
 assert.ok(field(loaded).tiles.includes('K3'));
 assert.ok(!field(loaded).tiles.includes('C3'));
 assert.ok(!field(both));
 assert.deepEqual(r.stations(both),['G1']);
 assert.deepEqual(r.stations(cut),[]);
 assert.ok(!r.apply(r.start(),'use','G1').ok);
 for(const [line,reason] of [['',/both families/],[ferry.split(' guard move:K4')[0],/second family/],
  [ferry.split(' guard move:J4')[0],/Time ran out/]]){
  const fail=play('mooring',line,true);
  assert.equal(fail.s.result,'loss');
  assert.match(r.hint(fail.s),reason);
 }
});
