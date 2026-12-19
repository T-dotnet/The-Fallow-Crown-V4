import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as fen from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import {sky} from './dist/shrine/weather.mjs';
import {createProfile} from './dist/shrine/jobs.mjs';

const team=(...party)=>({...createProfile(),party,bag:{tonic:2,salt:2,balm:2}});
const allied=(s,id)=>s.allies.find(a=>a.id===id);
const harm=(events,id)=>events.flatMap(e=>e.damage).reduce((total,hit)=>total+(hit.id===id?hit.amount:0),0);
function play(api,s,line){
 const events=[];
 for(const text of line.split(' ')){
  const [key,id]=text.split('.');
  const before=structuredClone(s),preview=api.preview(s,key,id),step=api.issue(s,key,id);
  assert.deepEqual(s,before,'Preview or order altered its source');
  assert.ok(preview&&step,'Illegal '+text+' on turn '+s.turn);
  const forecast=step.events.concat(key==='end'||step.state.result?[]:api.issue(step.state,'end').events);
  assert.equal(preview.risk,harm(forecast,'mara'));
  for(const a of s.allies){
   const loss=preview.allyRisk.find(r=>r.id===a.id);
   assert.equal(loss?.amount??0,harm(forecast,a.id));
   assert.equal(loss?.lethal??false,forecast.some(e=>e.defeated.includes(a.id)));
  }
  s=step.state;events.push(...step.events);
  const living=[s,...s.allies,...s.foes].filter(u=>u.hp>0);
  assert.equal(new Set(living.map(u=>u.at)).size,living.length,'Two units ended on the same tile');
  assert.deepEqual(api.restore(JSON.stringify(s)),s,'Reload changed '+text);
 }
 return {s,events};
}
const act=(api,s,line)=>play(api,s,line).s;

for(const [name,api] of [['Glassfen',fen],['Drowned Bell',bell]]){
 test(name+' deploys at most two unique companions and preserves fallen or wounded allies',()=>{
  const p=team('archer','bad','archer','healer','mage');
  const solo=api.start();
  assert.deepEqual(solo.allies,[]);
  const opening=api.configure(solo,p);
  assert.deepEqual(opening.allies.map(u=>u.id),['archer','healer']);
  assert.deepEqual(opening.allies.map(u=>u.charges),[null,3]);
  assert.deepEqual(opening.bag,p.bag);assert.notEqual(opening.bag,p.bag);
  const swapped=api.configure(opening,team('guard','mage'));
  assert.deepEqual(swapped.allies.map(u=>u.id),['guard','mage']);
  const s=api.start(p);
  s.allies[0].hp=0;s.allies[1].hp=9;s.allies[1].charges=1;
  const changed=api.configure(s,team('guard','mage'));
  assert.deepEqual(changed.allies,s.allies);
  assert.deepEqual(api.restore(JSON.stringify(changed)),changed);
  assert.deepEqual(api.targets(changed,'move-archer'),{});
  assert.deepEqual(api.targets(changed,'art-archer'),{});
  const forged=structuredClone(s);
  forged.allies[0].name='intruder';forged.allies[1].max=800;forged.allies[1].at=s.at;
  const clean=api.restore(forged);
  assert.equal(clean.allies[0].name,'Ivo Ash');
  assert.equal(clean.allies[1].max,15);assert.notEqual(clean.allies[1].at,clean.at);
  assert.equal(clean.allies[1].hp,9);
 });

 test(name+' supplies are free once per turn, survive reload and cannot be restored by changing kit',()=>{
  const p=team('guard');
  const s=api.start(p);
  assert.equal(api.issue(s,'use-tonic'),null);assert.equal(api.issue(s,'use-balm'),null);
  const salt=play(api,s,'use-salt');
  assert.equal(salt.events[0].kind,'renew');assert.equal(salt.events[0].item,'salt');
  assert.equal(salt.s.bag.salt,1);assert.equal(s.bag.salt,2);
  assert.equal(salt.s.charge.lightning,4);assert.equal(salt.s.charge.frost,3);
  assert.ok(salt.s.usedItem&&!salt.s.acted&&!salt.s.moved);
  assert.equal(api.issue(salt.s,'use-salt'),null);
  assert.equal(api.configure(salt.s,p).bag.salt,1);
  const hurt=act(api,salt.s,'end');
  hurt.hp=16;
  const tonic=act(api,hurt,'use-tonic');
  assert.equal(tonic.hp,26);assert.equal(tonic.bag.tonic,1);
  assert.equal(api.issue(tonic,'use-balm'),null);
  const sick=act(api,tonic,'end');sick.hp=22;sick.poison=2;
  const cured=act(api,sick,'use-balm');
  assert.equal(cured.hp,28);assert.equal(cured.poison,0);
  assert.equal(cured.bag.balm,1);
  assert.deepEqual(api.configure(cured,p).bag,cured.bag);
  assert.equal(api.issue(cured,'use-__proto__'),null);
 });

 test(name+' forecasts survive saves, clear after fog, then flood the crossing again',()=>{
  const s=api.start(team());
  const tile=s.boss?'F4':'E6';
  const nextStorm=s.boss?12:13;
  for(let turn=1;turn<=25;turn++){
   s.turn=turn;
   const w=sky(s),next=sky({...s,turn:turn+w.remaining});
   assert.ok(w.remaining>=1&&w.remaining<=3);
   assert.equal(w.next,next.weather);
   assert.equal(w.weather,api.weather(s).weather);
   assert.equal(w.storm,api.wet(s,tile));
   assert.deepEqual(sky(api.restore(s)),w);
   if(turn<=9)assert.equal(w.weather,turn<=3?'Clear':turn<=6?'Storm':'Fog');
   if(turn===10)assert.equal(w.weather,'Clear');
   if(turn===nextStorm)assert.equal(w.weather,'Storm');
  }
  s.turn=9;
  assert.equal(api.reach(s,'lightning'),4);
  const dawn=play(api,s,'end');
  assert.equal(api.reach(dawn.s,'lightning'),5);
  assert.ok(dawn.events.some(e=>e.kind==='weather'&&e.weather==='Clear'));
  const ready=api.start(team());ready.turn=nextStorm-1;ready.fire[tile]=nextStorm+1;
  const rain=play(api,ready,'end');
  assert.ok(!rain.s.fire[tile]&&rain.s.steam[tile]);
  assert.ok(rain.events.some(e=>e.kind==='weather'&&e.weather==='Storm'));
 });
}

test('Ivo and Sela walk through allies, act after Mara, break the ridge defense and clear Glassfen',()=>{
 const s=fen.start(team('archer','mage'));
 const companions=play(fen,s,'move-archer.C6 art-archer.D3 move-mage.D6 art-mage.D3');
 assert.deepEqual(companions.events[0].path,['A6','B6','C6']);
 assert.deepEqual(companions.events.map(e=>e.actor),['archer','archer','mage','mage']);
 assert.deepEqual(companions.events.map(e=>e.kind),['move','arrow','move','frost']);
 assert.equal(harm(companions.events,'extra'),8);
 assert.deepEqual(companions.events.at(-1).defeated,['extra']);
 const together=companions.s;
 assert.ok(!together.moved&&!together.acted);
 assert.deepEqual(fen.targets(together,'move').E6,['B6','C6','D6','E6']);
 assert.equal(fen.issue(together,'move','D6'),null);
 for(const id of ['archer','mage'])for(const order of ['move','art']){
  assert.deepEqual(fen.targets(together,order+'-'+id),{});
 }
 const win=act(fen,together,'move.E6 lightning.I6 use-salt end move.F6 parry end strike.G6 move.I6 end move.J7 dodge end move.K6 beacon');
 assert.equal(win.result,'win');assert.equal(win.hp,27);
 assert.equal(allied(win,'mage').charges,2);assert.equal(allied(win,'archer').charges,null);
 assert.equal(fen.issue(win,'use-tonic'),null);
 const afterMara=act(fen,s,'move.E6 lightning.I6');
 assert.ok(afterMara.acted&&afterMara.moved);
 const answer=act(fen,afterMara,'move-archer.C6 art-archer.D3 move-mage.D6 art-mage.D3');
 assert.deepEqual(answer.allies,together.allies);
});

test('enemies choose a reachable companion and venom, defeat, cover and danger belong to the correct actor',()=>{
 const s=fen.start(team('archer','healer'));
 const step=play(fen,s,'move-archer.C6 end');
 const ivo=allied(step.s,'archer');
 assert.equal(ivo.hp,11);assert.equal(ivo.poison,1);
 assert.equal(step.s.hp,35);assert.equal(step.s.poison,0);
 assert.ok(step.events.some(e=>e.kind==='arrow'&&e.hits.includes('archer')));
 const weak=step.s;ivo.hp=3;
 const preview=fen.preview(weak,'end');
 assert.ok(preview.allyRisk.some(a=>a.id==='archer'&&a.lethal));
 const fallen=play(fen,weak,'end');
 assert.equal(allied(fallen.s,'archer').hp,0);
 assert.equal(fallen.s.result,null);
 assert.ok(!fen.targets(fallen.s,'art-healer').C6);
 assert.ok(fen.targets(fallen.s,'move').C6);
 const saved=fen.restore(JSON.stringify(fallen.s));
 assert.equal(allied(fen.configure(saved,team('archer','healer')),'archer').hp,0);
 const sheltered=fen.start(team('guard'));
 sheltered.allies[0].at='B3';sheltered.at='A7';
 assert.ok(!fen.preview(sheltered,'end').allyRisk.length);
});

test('Tovin draws a spear without spending Mara’s ward or exposing an occupied landing to a bash',()=>{
 const s=fen.start(team('guard'));
 s.foes=s.foes.slice(0,1);s.foes[0].at='G6';s.at='H6';s.allies[0].at='F6';
 const plan=fen.preview(s,'bash','G6');
 assert.ok(!plan.tiles.includes('F6'));
 const bash=act(fen,s,'bash.G6');
 assert.equal(bash.foes[0].at,'G6');
 const attack=play(fen,s,'art-guard.H6 end');
 assert.equal(attack.s.ward,true);
 assert.equal(attack.s.hp,35);assert.equal(attack.s.allies[0].hp,16);
 assert.deepEqual(attack.events.at(-1).hits,['guard']);
 assert.ok(!fen.targets(attack.s,'art-guard').H6);
});

test('Ana has three heals, can treat herself, and cannot restore a fallen companion',()=>{
 const s=fen.start(team('healer','mage'));s.foes=[];
 s.hp=22;s.allies[0].hp=7;s.allies[1].hp=6;
 const answer=play(fen,s,'art-healer.A6 end art-healer.B7 end art-healer.B6 end');
 const heals=answer.events.filter(e=>e.kind==='rally');
 assert.deepEqual(heals.map(e=>e.healedId),['healer','mage','mara']);
 assert.ok(heals.every(e=>e.heal===6));
 assert.equal(answer.s.hp,28);
 assert.equal(answer.s.allies[0].charges,0);
 assert.deepEqual(fen.targets(answer.s,'art-healer'),{});
});

test('Sela builds a usable bridge, and companions can be hurt by friendly lightning or burning planks',()=>{
 const s=fen.start(team('mage','guard'));s.foes=[];s.at='C6';
 s.allies[0].at='F6';s.allies[1].at='D6';
 const frost=act(fen,s,'art-mage.F5');
 assert.ok(frost.ice.F5&&frost.ice.G4);
 assert.ok(fen.targets(frost,'move-mage').F5);
 assert.equal(frost.allies[0].charges,2);
 const fire=act(fen,s,'ember.E6 end');
 assert.equal(allied(fire,'guard').hp,19);assert.equal(allied(fire,'mage').hp,11);
 const wet=structuredClone(s);wet.turn=4;
 const shock=play(fen,wet,'lightning.D6');
 assert.equal(harm(shock.events,'guard'),5);assert.equal(harm(shock.events,'mage'),5);
 assert.equal(shock.s.hp,35);
});

test('storm and fog cycles change actual enemy sight, not just the forecast label',()=>{
 const s=fen.start(team());s.at='E6';s.foes=s.foes.filter(f=>f.id==='extra');s.turn=9;
 assert.equal(fen.risk(s),0);
 const clear=act(fen,s,'end');
 assert.equal(sky(clear).weather,'Clear');assert.ok(fen.risk(clear)>0);
});

test('the Bell strikes marked companions even when Mara is warded or absent',()=>{
 const s=bell.start(team('guard','healer'));
 const opening=play(bell,s,'move-guard.E8 art-guard.F8 end');
 const impact=opening.events.find(e=>e.warded);
 assert.deepEqual(impact.hits,['guard']);assert.equal(impact.attack,'slam');
 assert.equal(opening.s.hp,35);assert.equal(allied(opening.s,'guard').hp,12);
 const second=play(bell,opening.s,'art-healer.E8 move.F7 end');
 assert.equal(allied(second.s,'guard').hp,18);
 assert.ok(second.events.some(e=>e.kind==='incense'&&e.hits.includes('mara')&&e.hits.includes('healer')));
 const third=play(bell,second.s,'use-tonic end');
 assert.equal(allied(third.s,'healer').hp,0);
 assert.ok(third.events.some(e=>e.kind==='toll'&&e.defeated.includes('healer')));
 const away=play(bell,s,'move-guard.E8 move.F6 end');
 assert.equal(away.s.hp,35);assert.equal(allied(away.s,'guard').hp,12);
 assert.deepEqual(away.events.at(-1).hits,['guard']);
});

test('allied attacks respect sealed parts, interrupt a windup and trigger the final collapse',()=>{
 const s=bell.start(team('archer','mage'));
 s.allies[0].at='E3';s.allies[1].at='G3';
 for(const key of ['art-archer','art-mage'])assert.equal(bell.issue(s,key,'F3'),null);
 s.foes.find(f=>f.id==='hammer').hp=5;
 const interrupted=act(bell,s,'art-archer.C4');
 assert.equal(bell.threat(interrupted),null);
 assert.equal(bell.issue(interrupted,'art-mage','F3'),null);
 const open=structuredClone(interrupted);
 for(const f of open.foes)f.hp=f.id==='heart'?4:0;
 const finish=play(bell,bell.restore(open),'art-mage.F3');
 assert.deepEqual(finish.events.map(e=>e.kind),['frost','ruin']);
 assert.equal(finish.events[0].actor,'mage');assert.equal(finish.s.result,'win');
});
