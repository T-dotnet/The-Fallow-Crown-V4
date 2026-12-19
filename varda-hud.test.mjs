import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ids} from './dist/varda/maps.mjs';
import {chapters} from './dist/varda/story.mjs';
import {rules} from './dist/varda/combat.mjs';
import {rewardCompany,restoreCompany} from './dist/varda/gear.mjs';
import {labelPoint} from './dist/varda/hud.mjs';
import {page,rewards} from './dist/varda/hud-pages.mjs';
import {after,forecast,initiative,orders} from './dist/varda/hud-orders.mjs';

function battle(edition,id='feast',party=['torch','marshal']){
 const profile=restoreCompany({job:'regent',roster:party,party,trophies:['bell','thresh']},ids);
 const ctx={profile,edition,id,chapters,wins:[],chapter:chapters.find(ch=>ch.id===id),
  link:(screen,selected=id)=>'?v='+edition+'&screen='+screen+'&battle='+selected,menu:'/'};
 const map=board(id),api=rules(map,edition),state=api.start(profile);
 const vm={state,profile,mode:'move',earned:4};
 return {state,vm,api,map,ctx,open:(name,key)=>page(name,vm,ctx,map,api,key)};
}

test('Varda presents one move and action in V1 and the actual activation queue in V2',()=>{
 for(const edition of ['1','2']){
  const {state,vm,map,api}=battle(edition);
  const rail=initiative(state);
  const ui=orders(vm,map,api).html;
  const ids=Array.from(rail.matchAll(/data-key="([^"]+)"/g),m=>m[1]);
  if(edition==='1'){
   assert.deepEqual(ids,['mara','torch','marshal']);
   assert.match(rail,/data-do="select" data-key="marshal"/);
   assert.doesNotMatch(ui,/ AP/);
   assert.match(ui,/End round/);
  }else{
   assert.deepEqual(ids,state.timeline);
   assert.doesNotMatch(rail,/data-do="select"/);
   assert.match(ui,/3 \/ 3 AP/);
   assert.match(ui,/End turn/);
   const end=after({...vm,mode:'end'},api,map);
   assert.ok(end.line.includes('Lida'));
  }
 }
});

test('Mara can inspect the four summons, Royal Writ and remaining supplies without spending them',()=>{
 for(const edition of ['1','2']){
  const {state,vm,map,api,open}=battle(edition);
  const before=structuredClone(state);
  const art=orders({...vm,mode:'arts'},map,api).html;
  assert.match(art,/Royal Writ/);
  assert.deepEqual([...art.matchAll(/class="choice[^"]*" data-do="([^"]+)"/g)].slice(0,2).map(m=>m[1]),['hour','veyrahour']);
  for(const id of ['vesna','harvest','deluge','veyrahour']){
   assert.ok(art.includes('class="choice summon" data-do="'+id+'"'));
   assert.ok(after({...vm,mode:id,target:state.units[0].at},api,map).title);
  }
  const bag=orders({...vm,mode:'bag'},map,api).html;
  for(const item of ['tonic','salt','balm'])assert.ok(bag.includes('data-do="'+item+'"'));
  assert.match(open('details','mara'),/Hour Regent/);
  assert.match(open('details','marshal'),/Bridge watch/);
  assert.deepEqual(state,before);
 }
});

test('Evacuees are included in the forecast and never selectable as heroes',()=>{
 for(const edition of ['1','2']){
  const {state,api,open}=battle(edition,'lastkey',[]);
  const original=structuredClone(state);
  const q=api.preview(state,'round');
  const lines=forecast(state,api);
  assert.deepEqual(lines.map(r=>r.u.id),['mara','patient1','patient2']);
  for(const r of lines)assert.deepEqual(r.to,q.state.units.find(u=>u.id===r.u.id));
  assert.match(open('forecast'),/Patient 1/);
  assert.match(open('details','patient2'),/three squares/);
  assert.doesNotMatch(initiative(state),/data-do="select" data-key="patient/);
  assert.deepEqual(state,original);
 }
});

test('The hourglass previews the last move, its cost and interruptions before spending the company’s one use',()=>{
 for(const edition of ['1','2']){
  const {state,vm,map,api,open}=battle(edition);
  assert.match(open('guide'),/Once per battle/);
  const start=state.units[0].at;
  const at=api.targets(state,'move')[0];
  vm.state=api.apply(state,'move',at).state;
  const actor=vm.state.units[0];
  assert.ok(orders(vm,map,api).html.includes('data-do="hour"'));
  vm.mode='arts';
  const list=orders(vm,map,api).html;
  assert.ok(list.indexOf('data-do="hour"')<list.indexOf('data-do="bash"'));
  assert.match(list,edition==='2'?/0 AP · 0 Focus · 1 left/:/Free · 0 Focus · 1 left/);
  vm.mode='hour';
  assert.ok(open('list').includes(at+' → '+start));
  assert.ok(open('details','mara').includes(at+' → '+start));
  vm.target=at;vm.pending=true;
  const preview=orders(vm,map,api).html;
  assert.ok(preview.includes('Mara '+at+' → '+start));
  assert.match(preview,/data-do="confirm"/);
  assert.equal(vm.state.hourUsed,false);
  const moved=api.apply(vm.state,'hour',at).state;
  assert.equal(moved.units[0].at,start);
  assert.equal(moved.units[0].ap,actor.ap);
  assert.match(orders({...vm,state:moved,mode:'arts',pending:false},map,api).html,/0 Focus · 0 left/);

  const foe=state.units.find(u=>u.id===state.intents[0].actor);
  foe.echo=at;
  const enemy={...vm,state,target:foe.at};
  const before=structuredClone(state);
  const q=after(enemy,api,map);
  assert.ok(q.title.includes(foe.at+' → '+at));
  assert.match(q.detail,/Cancel attack/);
  assert.deepEqual(state,before);
 }
});

test('A main victory returns to the first uncleared road and a contract keeps its own pin',()=>{
 for(const [id,next] of [['witness','dye'],['courier','courier']]){
  const {open,vm,ctx}=battle('2',id);
  ctx.wins=['feast','witness',id];
  vm.state.result='win';
  assert.ok(open('conclusion').includes('screen=atlas&amp;battle='+next));
  assert.ok(open('conclusion').includes('screen=closing&amp;battle='+id));
  assert.doesNotMatch(open('conclusion'),/\/lantern\//);
 }
});

test('Victory at the Last Key offers both the film and the matching edition of Act IV',()=>{
 for(const edition of ['1','2']){
  const {open,vm}=battle(edition,'lastkey');
  vm.state.result='loss';
  assert.doesNotMatch(open('conclusion'),/\/lantern\//);
  vm.state.result='win';
  const html=open('conclusion');
  assert.ok(html.includes('screen=closing&amp;battle=lastkey'));
  assert.ok(html.includes('/lantern/?v='+edition+'&amp;screen=map&amp;battle=quarry&amp;back=chapters'));
 }
});

test('All ten chapters support both editions, including solo deploy and every inspection page',()=>{
 for(const id of ids)for(const edition of ['1','2']){
  const {state,open,vm,map,api}=battle(edition,id,edition==='1'?[]:['archer','healer']);
  const before=structuredClone(state);
  for(const key of ['menu','guide','controls','list','forecast','restart-check']){
   const body=open(key);
   assert.match(body,/id="page-title"/);
   assert.doesNotMatch(body,/undefined|NaN/);
  }
  for(const u of state.units)assert.doesNotMatch(open('details',u.id),/undefined|NaN/);
  const to=api.targets(state,'move')[0];
  const pre=orders({...vm,pending:true,target:to},map,api).html;
  assert.ok(pre.includes(to));assert.match(pre,/data-do="confirm"/);
  assert.deepEqual(state,before);
 }
});

test('Results name all learned rewards and preserve the edition in campaign links',()=>{
 const profile=restoreCompany({});
 const r=rewardCompany(profile,'lastkey','win','warden',12).rewards;
 assert.match(rewards(r),/Veyra’s Hour/);
 assert.match(rewards(r),/Veyra’s Lance/);
 assert.match(rewards(r),/\+28 JP/);
 const {open,vm}=battle('1','lastkey');
 vm.state.result='win';vm.rewards=r;
 assert.match(open('conclusion'),/v=1&amp;screen=closing/);
 assert.match(open('conclusion'),/v=1&amp;screen=jobs&amp;battle=lastkey#summons/);
 assert.match(open('conclusion'),/v=1&amp;screen=jobs&amp;battle=lastkey#gear-keylance/);
 assert.match(open('menu'),/v=1&amp;screen=jobs/);
});

test('Crowded markers retain their own hit areas, or hide until the tray closes',()=>{
 const tight={left:10,right:430,top:95,bottom:182},taken=[];
 for(let n=0;n<6;n++){
  const p=labelPoint([213,130],tight,40,22,taken,[]);
  assert.ok(p);
  assert.ok(p[1]>=106&&p[1]<=171);
 }
 for(const [i,[x,y]] of taken.entries())for(const [u,v] of taken.slice(i+1))assert.ok(Math.abs(x-u)>=40||Math.abs(y-v)>=22);
 assert.equal(labelPoint([180,101],{...tight,bottom:113},46,22,[],[]),undefined);
});
