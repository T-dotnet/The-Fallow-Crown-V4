import test from 'node:test';
import assert from 'node:assert/strict';
import {jobs,job,restoreCompany} from './dist/varda/gear.mjs';
import {board,ids,villageIds} from './dist/lantern/maps.mjs';
import {finalBoard,finalIds} from './dist/lantern/finale-maps.mjs';
import {rules} from './dist/lantern/combat.mjs';
import {unit,arms,nests} from './dist/lantern/roster.mjs';
import {details} from './dist/lantern/details.mjs';
import {glyph} from './dist/lantern/hud-signs.mjs';
import {soundCues} from './dist/lantern/sound.mjs';
import {limits} from './dist/lantern/story.mjs';
import {restore} from './dist/lantern/book.mjs';
import {inBattle} from './dist/lantern/progress.mjs';
import {nextOrder} from './dist/lantern/auto.mjs';

const game=id=>rules(finalIds.includes(id)?finalBoard(id):board(id));
const mara=s=>unit(s,'mara');
const option=(r,s,id)=>r.options(s).find(o=>o.id===id);
const trained=(job,active='',trait='',gear={})=>({training:{job,active,trait,learned:[active,trait].filter(Boolean),...gear}});
function play(r,s,id,to){
 const result=r.apply(s,id,to);
 assert.ok(result.ok,[s.id,s.active,id,to,result.reason].join(' '));
 for(const e of result.events)for(const h of e.hits)assert.equal(unit(e.frame,h.id).hp,h.hp,e.text);
 return result;
}
function refuse(r,s,id,to){
 const before=structuredClone(s),bad=r.apply(s,id,to);
 assert.equal(bad.ok,false);
 assert.equal(bad.state,s);assert.deepEqual(s,before);assert.deepEqual(bad.events,[]);
}

test('The 14 open and two secret jobs have castable signatures, real costs and finite charges',()=>{
 const r=game('quarry');
 assert.equal(jobs.length,16);
 assert.equal(jobs.filter(j=>j.secret).length,2);
 for(const j of jobs){
  const sig=j.skills[0],id=sig.id;
  const s=r.start(trained(j.id)),a=mara(s);
  a.at='C8';a.hp-=14;
  const o=option(r,s,id),q=r.targets(s,id)[0];
  assert.ok(o.enabled&&o.group==='art'&&q,j.id);
  assert.equal(o.label,sig.name);
  assert.equal(o.uses,sig.uses);
  assert.notEqual(glyph(id),glyph('info'));
  refuse(r,s,id,'Z9');
  const low=structuredClone(s);
  mara(low).focus=o.focus-1;refuse(r,low,id,q);
  mara(low).focus=3;mara(low).ap=o.cost-1;refuse(r,low,id,q);
  const before=structuredClone(s),preview=r.preview(s,id,q),run=play(r,s,id,q);
  assert.deepEqual(s,before);
  assert.deepEqual(play(r,s,id,q),run);
  const event=run.events.find(e=>e.order===id&&e.kind!=='move');
  assert.ok(event&&event.text.includes(sig.name),id);
  assert.ok(soundCues(event,s,r.board,1.9).length,id);
  const v=mara(event.frame);
  assert.equal(v.uses[id],sig.uses-1,id);
  assert.equal(v.ap,a.ap-o.cost,id);
  assert.equal(v.focus,a.focus-o.focus,id);
  assert.deepEqual(preview.tiles,event.tiles,id);
  if(preview.damage)assert.equal(preview.damage,event.hits.find(h=>h.at===q)?.damage??event.hits[0].damage,id);
  const drained=structuredClone(run.state);
  mara(drained).ap=3;mara(drained).focus=4;mara(drained).uses[id]=0;
  refuse(r,drained,id,q);
 }
});

test('Mara carries learned skills only. Bastion and the Gatekeeper remain independent',()=>{
 const r=game('quarry'),trainedMason=trained('mason','writ','valor');
 const s=r.start({...trainedMason,cleared:['rampart']});
 const before=r.options(s);
 assert.equal(new Set(before.map(x=>x.id)).size,before.length);
 assert.equal(option(r,s,'bastion').label,'The Gatekeeper');
 assert.equal(option(r,s,'masonward').label,'Bastion');
 assert.equal(mara(s).power,12);
 const {state}=play(r,s,'masonward');
 assert.equal(mara(state).light,4);
 assert.ok(mara(state).ward&&state.calls.includes('bastion'));
 assert.equal(mara(state).uses.masonward,1);
 const bare=r.start({training:{job:'mason',active:'writ',trait:'valor'}});
 assert.equal(mara(bare).power,11);refuse(r,bare,'writ');
 const repeat=r.start(trained('mason','masonward'));
 assert.deepEqual(mara(repeat).uses,{masonward:2});
 assert.equal(r.menu(repeat).filter(x=>x.id==='masonward').length,1);
});

test('Vesna spends a single shared charge even when the Bellfounder trained it twice',()=>{
 const r=game('quarry');
 for(const [job,active] of [['founder','vesna'],['warden','vesna'],['warden','']]){
  const s=r.start({...trained(job,active),prior:['vesna']});
  for(const u of s.units)if(u.side==='hero')u.hp-=10;
  assert.equal(r.menu(s).filter(x=>x.id==='vesna').length,1);
  const {events:[e],state}=play(r,s,'vesna');
  assert.equal(e.kind,'summon');
  assert.ok(e.hits.filter(h=>h.damage<0).every(h=>h.damage===(active?-7:-5)));
  assert.ok(!state.calls.includes('vesna')&&mara(state).ward);
  refuse(r,state,'vesna');
 }
 const s=r.start({...trained('founder'),prior:['vesna']});
 s.active='ivo';
 const spent=play(r,s,'vesna').state;
 assert.equal(mara(spent).uses.vesna,0);
});

test('All four damaging echoes use the caster’s distance and restore Last Rites once per defeat',()=>{
 const r=game('quarry');
 const training=restoreCompany({job:'ranger',trait:'mercy',learned:['mercy'],
  xp:{warden:80,cantor:80,duelist:80,saint:80}});
 const book={training,prior:['harvest','vesna'],cleared:['firebird','daybreak']};
 for(const [id,base] of [['harvest',7],['vesna',5],['summon',11],['river',16]]){
  const s=r.start(book),a=mara(s);
  a.at='C8';a.hp=14;
  unit(s,'mire').hp=1;
  const before=structuredClone(s);
  const planned=r.preview(s,id),e=play(r,s,id).events[0];
  assert.deepEqual(s,before);
  assert.deepEqual(planned.tiles,e.tiles);
  assert.equal(e.hits.find(h=>h.id==='thorn').damage,base);
  assert.equal(e.hits.find(h=>h.id==='extra').damage,base+2);
  const gain=id==='vesna'?9:4;
  assert.deepEqual(e.hits.filter(h=>h.id===a.id).map(h=>h.damage),[-gain]);
  assert.equal(mara(e.frame).hp,14+gain);
  assert.ok(planned.text.includes('F2 −'+(base+2)+' HP'));
  assert.ok(planned.text.includes('Mara +'+gain+' HP'));
  const ally=structuredClone(s);
  ally.active='ivo';ally.timeline=ally.timeline.slice(ally.timeline.indexOf('ivo'));
  const other=play(r,ally,id).events[0];
  assert.equal(other.hits.find(h=>h.id==='extra').damage,base);
  assert.equal(mara(other.frame).hp,id==='vesna'?19:14);
 }
 const s=r.start(book);
 mara(s).hp=14;
 unit(s,'mire').hp=unit(s,'extra').hp=1;
 assert.equal(mara(play(r,s,'vesna').events[0].frame).hp,27);
});

test('Echo power precedes gem scaling, uses the ward before casting and leaves ordinary party calls intact',()=>{
 const r=game('quarry');
 const book={...trained('stargazer','','conjunction'),prior:['vesna','deluge'],
  cleared:['firebird'],gems:{mara:{weapon:'fire1'}}};
 const s=r.start(book),a=mara(s);
 const plain=play(r,s,'vesna').events[0];
 assert.equal(plain.hits.find(h=>h.id==='thorn').damage,5);
 assert.ok(mara(plain.frame).ward);
 a.ward=true;
 const phoenix=play(r,s,'summon').events[0];
 assert.equal(phoenix.hits.find(h=>h.id==='thorn').damage,Math.round((11+4+4)*1.5));
 const legacy=r.start({...book,training:undefined});
 assert.equal(play(r,legacy,'summon').events[0].hits.find(h=>h.id==='thorn').damage,Math.round(11*1.5));
 const rain=r.start(book);
 unit(rain,'ivo').hp=0;
 const targets=[mara(rain).at,unit(rain,'sela').at];
 assert.deepEqual(r.preview(rain,'deluge').tiles,targets);
 assert.deepEqual(play(r,rain,'deluge').events[0].hits.map(h=>h.at),targets);
});

test('Training never replaces sockets, relics or the active company. Inspect reports the actual equipment',()=>{
 const r=game('quarry');
 const p={...trained('regent','whiteout','raiment',{weapon:'hornblade',shield:'fenhide'}),
  goods:{grip:1},party:['mason'],roster:['mason'],gems:{mara:{weapon:'ice1',armor:'storm1'}},
  cleared:['firebird'],relics:{mara:'firebird'}};
 const s=r.start(p),u=mara(s);
 assert.equal(u.power,15);assert.equal(u.range,2);assert.equal(u.max,42+2+3+4+4+6);
 assert.equal(u.weapon,'ice1');assert.equal(u.armor,'storm1');assert.equal(u.relic,'firebird');
 const page=details(s,'mara',r.board,r);
 for(const label of ['Hour Regent','Royal Writ','Whiteout','Coronation Robe','Rainfang','Houndskin Mantle',
   'Rime Pearl','Violet Bell','Ashen Plume','Pavel Flint','Chalkskin grip'])assert.ok(page.includes(label),label);
 p.training.job='warden';
 assert.equal(mara(s).loadout.job,'regent');
 u.at='C8';
 assert.equal(r.preview(s,'strike','C6').damage,23);
 assert.equal(play(r,s,'strike','C6').events[0].hits[0].damage,23);
});

test('Vault can cross a fighter. A lunge needs a clear intermediate landing and one charge',()=>{
 const r=game('quarry'),s=r.start(trained('duelist','','vault'));
 assert.equal(mara(s).move,6);
 mara(s).at='C8';unit(s,'ivo').at='C7';
 refuse(r,s,'lunge','C6');refuse(r,s,'jump','C6');
 const jump=r.start(trained('duelist','','vault'));
 unit(jump,'ivo').at='C9';
 const leapt=play(r,jump,'jump','C8');
 assert.deepEqual(leapt.events[0].path,['C10','C8']);
 assert.equal(leapt.events[0].order,'jump');
 refuse(r,leapt.state,'move','C9');
 assert.deepEqual(play(r,leapt.state,'undo').state,jump);
 assert.ok(!inBattle({orders:[['jump','C8'],['undo',null]]}));
 unit(s,'ivo').at='B10';
 const a=play(r,s,'lunge','C6');
 assert.deepEqual(a.events.map(e=>[e.kind,e.order]),[['move','lunge'],['strike','lunge']]);
 assert.equal(a.events[0].aim,'C6');assert.equal(mara(a.state).at,'C7');
 assert.equal(mara(a.state).uses.lunge,1);
});

test('Guarded melee can defeat the last Dask phase from defence, with no extra turn or victory',()=>{
 const r=game('daybreak'),s=r.start(trained('warden','','riposte',{shield:'briar'}));
 s.bells=[...r.board.controls];
 for(const key of ['ivo','sela',...arms])unit(s,key).hp=0;
 s.timeline=['mara','boss'];mara(s).at='H4';unit(s,'boss').hp=limits.daybreak+13;
 s.intents=r.plan(s);
 const result=play(r,s,'guard');
 assert.equal(result.state.result,'win');
 assert.deepEqual(result.events.map(e=>e.kind),['guard','decree','parry','breach','win']);
 assert.equal(result.events[2].hits[0].damage,13);
 assert.deepEqual(result.state.timeline,[]);assert.deepEqual(result.state.intents,[]);
});

test('Large spells respect sealed parts and phase thresholds. No weapon can hit an airborne wing',()=>{
 for(const id of finalIds){
  const r=game(id),s=r.start({...trained('stargazer','','axis'),gems:{mara:{weapon:'storm1'}}});
  mara(s).at=r.board.cell(r.board.spawn.boss).links.find(q=>q.endsWith('4'));
  const to=unit(s,'boss').at;
  if(id!=='seedvault'){
   const e=play(r,s,'polestar',to).events[0];
   assert.equal(e.hits.find(h=>h.id==='boss').damage,0);
   assert.equal(r.preview(s,'polestar',to).damage,0);
   assert.ok(arms.every(k=>e.hits.some(h=>h.id===k&&h.damage>0)));
  }
  if(id==='daybreak')s.bells=[...r.board.controls];
  if(id==='rampart')for(const k of arms)unit(s,k).hp=0;
  unit(s,'boss').hp=limits[id]+1;
  assert.equal(r.preview(s,'polestar',to).damage,1);
  assert.equal(play(r,s,'polestar',to).state.result,'win');
 }
 const r=game('firebird'),s=r.start(trained('storm','polestar'));
 s.airborne=true;
 for(const key of ['boss',...arms])refuse(r,s,'polestar',unit(s,key).at);
 const e=play(r,s,'tempest').events[0];
 assert.deepEqual(e.hits.map(h=>h.id),nests);
 assert.ok(e.hits.every(h=>h.damage===6));
});

test('Legacy journals replay exactly without school actions. Current journals own an independent kit',()=>{
 const r=game('quarry');
 const old={formation:{},orders:[['move','C7'],['strike','C6']]};
 const initial=r.start();
 assert.ok(!Object.hasOwn(mara(initial),'loadout'));
 assert.deepEqual(r.options(initial).map(o=>o.id),['move','strike','ember','tonic','use','guard','end']);
 const legacy=restore(old,r);
 assert.equal(legacy.active,'ivo');
 assert.equal(unit(legacy,'thorn').hp,22);
 assert.deepEqual(restore({...old,formation:{training:undefined}},r),legacy);
 const training=restoreCompany({job:'duelist',active:'rally',trait:'vault',learned:['rally','vault'],xp:{warden:74,duelist:24}});
 assert.equal(training.job,'duelist');
 const p={training},s=r.start(p),orders=[['jump','C8'],['lunge','C6']];
 let expected=s;
 for(const [o,q] of orders)expected=play(r,expected,o,q).state;
 const log=JSON.parse(JSON.stringify({formation:p,orders}));
 training.job='warden';training.learned=[];
 assert.deepEqual(restore(log,r),expected);
 assert.equal(restore({...log,formation:{}},r),null);
 assert.deepEqual(restore(old,r),legacy);
});

test('A lightning circuit can cost the caster her last HP. Grounding and Rimeglass prevent it',()=>{
 const r=game('seedvault');
 for(const p of [trained('storm'),trained('storm','','grounded'),trained('storm','','',{shield:'rime'})]){
  const s=r.start(p),a=mara(s),safe=!!a.loadout.trait||a.loadout.shield==='rime';
  a.at='F7';a.hp=4;
  s.steam.F4=2;s.steam.G4=1;s.steam.G3=1;
  const preview=r.preview(s,'storm','F5');
  const result=play(r,s,'storm','F5'),e=result.events[0];
  assert.ok(e.tiles.includes('G3')&&e.tiles.includes('F7'));
  assert.equal(e.hits[0].id,'left');
  assert.equal(e.hits[0].damage,12);
  assert.equal(mara(result.state).hp,safe?4:0);
  assert.equal(preview.text.includes('Mara Venn −4 HP'),!safe);
  assert.equal(result.state.active,safe?'mara':'ivo');
  assert.equal(result.state.timeline[0],result.state.active);
  assert.ok(r.menu(result.state).some(o=>o.enabled));
 }
});

test('Ice follows the real channels. A lantern extends the three elementary spells and ages on activation',()=>{
 const r=game('seedvault');
 for(const trait of ['','deepfreeze']){
  const s=r.start(trained('scribe','',trait));
  const e=play(r,s,'frost','F7').events[0];
  assert.equal(e.tiles.includes('E5'),!!trait);
  assert.equal(!!e.frame.ice.E5,!!trait);
 }
 const g=game('quarry'),s=g.start(trained('cantor','','longlight'));
 const lit=play(g,s,'lantern').state;
 assert.equal(mara(lit).light,5);
 for(const [key,range] of [['ember',6],['frost',7],['storm',7]])assert.equal(option(g,lit,key).range,range);
 refuse(g,lit,'lantern');
 let next=lit;
 for(let i=0;i<3;i++)next=play(g,next,'end').state;
 assert.equal(mara(next).light,4);
});

test('Company recovery, elemental gear, Bastion and job defences resolve once in the right order',()=>{
 const r=game('quarry');
 const s=r.start(trained('warden','writ','reservoir'));
 for(const u of s.units.filter(u=>u.side==='hero'))u.hp-=10;
 assert.equal(mara(s).focus,4);
 const roll=play(r,s,'rally',mara(s).at).events[0];
 assert.equal(roll.hits.length,3);assert.ok(roll.hits.every(h=>h.damage===-8));
 assert.equal(unit(roll.frame,'ivo').focus,4);
 const declared=play(r,s,'writ').events[0];
 assert.equal(declared.hits.length,3);assert.ok(declared.hits.every(h=>h.damage===-6));
 const stone=r.start(trained('founder','','mortar',{shield:'chime'}));
 mara(stone).at='C7';
 assert.equal(r.preview(stone,'bash','C6').damage,15);
 const stunned=play(r,stone,'bash','C6');
 assert.ok(!stunned.state.intents.some(x=>x.actor==='thorn'));
 const healer=r.start(trained('saint','','mercy',{weapon:'vesper'}));
 mara(healer).at='C7';mara(healer).hp-=10;unit(healer,'thorn').hp=1;
 const restored=play(r,healer,'strike','C6');
 assert.equal(mara(restored.state).hp,mara(healer).hp+6);
 let next=restored.state;
 for(let i=0;i<3;i++)next=play(r,next,'end').state;
 assert.equal(mara(next).hp,mara(healer).hp+8);
 const f=game('firebird');
 const armored=f.start({...trained('warden','','snowblind',{shield:'mirror'}),gems:{mara:{armor:'fire1'}}});
 mara(armored).at='G8';
 const gust=play(f,armored,'end').events.find(e=>e.kind==='gust');
 assert.equal(gust.hits.find(h=>h.id==='mara').damage,0);
 const covered=f.start(trained('warden','','fireproof'));
 covered.fire[mara(covered).at]=1;
 assert.ok(!play(f,covered,'end').events.some(e=>e.kind==='burn'));
});

test('Rain Glass carries its protection into both later acts and stacks once with Warden and High Wall',()=>{
 for(const [id,tile,kind,base] of [['firebird','G8','gust',9],['daybreak','H4','decree',15]]){
  const r=game(id);
  for(const shield of ['sun','rainshield'])for(const lit of [false,true]){
   const training=restoreCompany({shield,xp:{warden:80,mason:32},trait:'highwall',learned:['highwall']},['salvage']);
   const s=r.start({training}),a=mara(s);
   assert.equal(a.loadout.shield,shield);
   assert.equal(a.loadout.trait,'highwall');
   a.at=tile;a.light=lit?3:0;
   if(id==='daybreak'){
    for(const key of ['ivo','sela',...arms])unit(s,key).hp=0;
    s.timeline=['mara','boss'];
   }
   s.intents=r.plan(s);
   const attack=play(r,s,'end').events.find(e=>e.kind===kind);
   const loss=attack.hits.find(h=>h.id===a.id).damage;
   assert.equal(loss,base-1-(shield==='rainshield'?2:0)-(lit?3:0),id+' '+shield+' '+lit);
  }
 }
 const r=game('quarry'),s=r.start({training:restoreCompany({shield:'rainshield'},['salvage'])});
 s.fire[mara(s).at]=2;
 assert.equal(play(r,s,'end').events.find(e=>e.kind==='burn').hits[0].damage,4);
});

test('Both villages still demand their own goals and the complete route stays winnable with a school',()=>{
 for(const [i,id] of [...ids,...villageIds,...finalIds].entries()){
  const r=game(id),p=trained(jobs[(i*5)%jobs.length].id,'masonward','vault',{weapon:'keylance'});
  let s=r.start(p);
  if(r.board.contract){
   const cleared=structuredClone(s);
   for(const u of cleared.units)if(u.side==='enemy')u.hp=0;
   assert.ok(!play(r,cleared,'lantern').state.result);
  }
  for(let n=0;n<140&&!s.result;n++){
   const {order,to}=nextOrder(s,r);
   s=play(r,s,order,to).state;
  }
  assert.equal(s.result,'win',id);
  if(r.board.contract)assert.ok(s.bells.includes(r.board.goal));
 }
});

test('A full short-screen spellbook keeps charge counts, names and full descriptions',async()=>{
 const {panel}=await import('./dist/lantern/hud-orders.mjs');
 const {echoes}=await import('./dist/lantern/honours.mjs');
 const r=game('quarry');
 for(const {id} of jobs){
  const s=r.start({...trained(id,id==='scribe'?'writ':'whiteout','vault'),prior:echoes.map(o=>o.order)});
  mara(s).at='C8';
  const items=r.options(s),arts=items.filter(o=>o.group==='art');
  const html=panel({s,u:mara(s),items,arts,pane:'arts'});
  assert.ok(arts.length>=15&&arts.length<=16);
  assert.equal((html.match(/class="choice/g)||[]).length,arts.length+1);
  assert.match(html,/class="uses"> · 2 left/);
  assert.doesNotMatch(html,/NaN|undefined/);
  for(const art of arts){
   assert.ok(html.includes(art.label),art.id);
   if(art.enabled&&art.description)assert.ok(html.includes(art.description),art.id);
  }
 }
});
