import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProfile,signature,rewardAmount} from './dist/shrine/jobs.mjs';
import {schools,rite,selfRite} from './dist/shrine/callings.mjs';
import * as glassfen from './dist/shrine/rules.mjs';
import * as fen from './dist/shrine/glassfen-board.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import * as nave from './dist/shrine/basilica-board.mjs';
import * as thresh from './dist/shrine/thresher-rules.mjs';
import * as granary from './dist/shrine/thresher-board.mjs';
import {roadBoard,roadIds} from './dist/shrine/road-board.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {winterBoard,winterIds} from './dist/shrine/winter-boards.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {autoOrder} from './dist/shrine/autoplay.mjs';
import {timeFor,stageEvent,casting,headings,samplePose} from './dist/shrine/director.mjs';
import {eventCues,cueSeconds} from './dist/shrine/audio.mjs';
import {battleSeconds} from './dist/shrine/timing.mjs';
import * as T from './dist/shrine/vendor/three.module.min.js';
import {miracles} from './dist/shrine/miracles.mjs';

const boards=[['glassfen',glassfen,fen],...roadIds.map(id=>[id,roadRules(id),roadBoard(id)]),
 ['bell',bell,nave],...winterIds.map(id=>[id,winterRules(id),winterBoard(id)]),['thresh',thresh,granary]];
const kit=(job,fields={})=>({...createProfile(),job,...fields});
const damaged=(e,id='mara')=>e.damage.find(hit=>hit.id===id)?.amount??0;
const fenState=(job,trait='',weapon='sword')=>{
 const s=glassfen.start(kit(job,{trait,weapon}));
 s.at='F6';
 return s;
};
function setFoes(s,positions){
 for(const f of s.foes){
  if(positions[f.id])f.at=positions[f.id];else f.hp=0;
 }
 return s;
}
const cast=(s,key,id)=>glassfen.issue(s,key,id).events[0];

test('All nine signatures preview, resolve, save and spend exactly once in every V1 encounter',()=>{
 assert.equal(schools.length,9);
 assert.equal(boards.length,18);
 for(const [name,r,b] of boards)for(const {id:job} of schools){
  const key=signature(job).id,art=rite(key),label=name+' / '+key;
  const s=r.start(kit(job));
  const target=s.foes.find(f=>f.hp&&f.id!=='heart').at;
  s.at=b.cell(target).edges.find(id=>!r.foeAt(s,id));
  const to=selfRite(key)?s.at:target;
  const before=structuredClone(s);
  assert.equal(r.reach(s,key),art.range,label);
  assert.ok(r.targets(s,key)[to],label);
  const forecast=r.preview(s,key,to),result=r.issue(s,key,to);
  const e=result.events[0],after=result.state;
  assert.deepEqual(s,before,label);
  assert.equal(e.kind,key,label);
  assert.equal(e.actor,'mara',label);
  assert.ok(rewardAmount(e)>=8,label);
  assert.ok(e.text,label);
  assert.deepEqual(forecast.tiles,e.tiles,label);
  assert.equal(forecast.remainingHp,after.result?after.hp:r.issue(after,'end').state.hp,label);
  assert.equal(after.charge[key],art.uses-1,label);
  assert.equal(after.acted,true,label);
  assert.equal(r.issue(after,key,to),null,label);
  const saved=r.restore(JSON.stringify(after));
  assert.equal(saved.loadout.job,job,label);
  assert.equal(saved.charge[key],after.charge[key],label);
  assert.deepEqual(saved.ice,after.ice,label);
  assert.deepEqual(saved.fire,after.fire,label);
  assert.equal(saved.light,after.light,label);
  assert.equal(saved.ward,after.ward,label);
  const locked=r.configure({...saved,acted:false},kit('warden'));
  assert.equal(r.issue(locked,key,to),null,label);
  const secondary=r.configure(locked,kit('warden',{active:key}));
  assert.equal(secondary.charge[key],art.uses-1,label);
  assert.equal(!!r.issue(secondary,key,to),art.uses>1&&(!art.power||selfRite(key)||!!r.foeAt(secondary,to)),label);
 }
});

test('Reedshot, Sun Pike and Salt Ransom distinguish full, wounded and exactly three tiles',()=>{
 const s=setFoes(fenState('ranger','keeneye','sceptre'),{thorn:'J6'});
 assert.equal(damaged(cast(s,'reedshot','J6'),'thorn'),12);
 s.foes.find(f=>f.id==='thorn').hp=17;
 assert.equal(damaged(cast(s,'reedshot','J6'),'thorn'),16);
 s.at='B6';
 assert.equal(glassfen.issue(s,'reedshot','J6'),null);
 const lance=setFoes(fenState('lancer'),{thorn:'I6',mire:'H6'});
 assert.equal(damaged(cast(lance,'sunpike','I6'),'thorn'),16);
 assert.equal(damaged(cast(lance,'sunpike','H6'),'mire'),11);
 const salt=setFoes(fenState('corsair','mercy'),{mire:'G6'});
 salt.hp=19;salt.foes[0].hp=9;
 const hit=cast(salt,'ransom','G6');
 assert.equal(damaged(hit,'mire'),9);
 assert.equal(hit.frame.hp,28);
 assert.equal(hit.heal,9);
 assert.ok(hit.text.includes('+9 HP'));
});

test('Processional Fire ignites its centre only. Whiteout reads wetness before freezing across a cliff',()=>{
 const positions={thorn:'G4',mire:'G3',extra:'H3'};
 assert.ok(!fen.cell('G4').links.includes('G3'));
 for(const [job,key,trait,primary,other] of [
  ['censer','pyre','incense',14,11],['scribe','whiteout','rimebite',16,10]
 ]){
  const s=setFoes(fenState(job,trait,'sceptre'),positions);
  s.steam.G4=2;
  const e=cast(s,key,'G4'),after=e.frame;
  assert.equal(damaged(e,'thorn'),primary);
  assert.equal(damaged(e,'mire'),other);
  assert.equal(damaged(e,'extra'),0);
  assert.deepEqual(new Set(e.tiles),new Set(['G4',...fen.cell('G4').edges]));
  assert.deepEqual(after.steam,{});
  if(key==='pyre'){
   assert.deepEqual(after.fire,{G4:3});
   const burn=glassfen.issue(after,'end').events.find(e=>e.kind==='burn');
   assert.equal(damaged(burn,'thorn'),4,'Burn stays independent of spell bonuses and is capped by remaining health');
  }else{
   assert.deepEqual(after.ice,Object.fromEntries(e.tiles.map(id=>[id,3])));
   assert.deepEqual(after.fire,{});
  }
 }
});

test('Only specialist terrain casts strike on contact, and their perks never leak to a recruit',()=>{
 for(const [job,trait,key,tile] of [['scribe','rimebite','frost','F5'],['censer','incense','ember','G6']]){
  const s=setFoes(fenState(job,trait),{mire:tile});
  assert.equal(damaged(cast(s,key,tile),'mire'),5);
  const plain=glassfen.configure(s,kit('lancer',{trait:'pointblank'}));
  assert.equal(damaged(cast(plain,key,tile),'mire'),0);
 }
 const party=glassfen.start(kit('scribe',{trait:'rimebite',party:['mage']}));
 setFoes(party,{mire:'C6'});
 assert.equal(damaged(cast(party,'art-mage','C6'),'mire'),4);
});

test('Remedy, Bastion and Midnight Reel heal or ward Mara once, and never shorten her existing lamp',()=>{
 const s=fenState('mender');
 s.hp=16;s.poison=2;
 const remedy=cast(s,'poultice').frame;
 assert.deepEqual([remedy.hp,remedy.poison,remedy.light],[28,0,4]);
 const wall=fenState('mason');
 assert.equal(cast(wall,'masonward').frame.light,5);
 wall.light=6;
 const lit=cast(wall,'masonward').frame;
 assert.ok(lit.ward);assert.equal(lit.light,6);
 const reel=setFoes(fenState('dancer','crescent'),{thorn:'G6',mire:'H6',extra:'I6'});
 const hit=cast(reel,'nightreel');
 assert.deepEqual(['thorn','mire','extra'].map(id=>damaged(hit,id)),[12,12,0]);
 assert.ok(hit.frame.ward);
 assert.ok(cast(fenState('dancer'),'nightreel').frame.ward);
});

test('Learned traits scale secondary art damage from the current attacker and each individual target',()=>{
 for(const [trait,hp,expected] of [['skirmish',35,10],['fervour',35,10],['coalheart',17,11],['pointblank',35,10]]){
  const s=setFoes(fenState('ranger',trait),{mire:'G6'});
  s.hp=hp;
  assert.equal(damaged(cast(s,'reedshot','G6'),'mire'),expected,trait);
 }
 const p=setFoes(fenState('stargazer','axis','sceptre'),{mire:'H6',thorn:'G6'});
 p.light=3;p.ward=true;
 Object.assign(p.foes.find(f=>f.id==='mire'),{hp:24,max:24});
 const hit=cast(p,'polestar','H6');
 assert.equal(damaged(hit,'thorn'),14);
 assert.equal(damaged(hit,'mire'),20);
 assert.equal(damaged(hit),0);
 assert.ok(hit.frame.ward);
 const q=glassfen.configure(p,kit('stargazer',{active:'reedshot',trait:'conjunction'}));
 assert.equal(damaged(cast(q,'reedshot','G6'),'thorn'),16);
 q.ward=false;
 assert.equal(damaged(cast(q,'reedshot','G6'),'thorn'),12);
 const c=setFoes(fenState('corsair','cutpurse'),{thorn:'H6'});
 const beast=c.foes.find(f=>f.id==='thorn');
 Object.assign(beast,{hp:16,max:32});
 assert.equal(damaged(cast(c,'ransom','H6'),'thorn'),12);
 beast.hp++;
 assert.equal(damaged(cast(c,'ransom','H6'),'thorn'),9);
});

test('Counter instructions include Mortar, adjacent damage, gear and the range to each colossus',()=>{
 const s=setFoes(fenState('dancer','mortar'),{mire:'G6'});
 const guard=cast(s,'counter');
 assert.match(guard.text,/deal 13 back/);
 const blow=glassfen.issue(guard.frame,'end').events.find(e=>e.kind==='counter');
 assert.equal(damaged(blow,'mire'),13);
 assert.equal(damaged(cast(s,'bash','G6'),'mire'),11);
 for(const r of [bell,thresh]){
  const q=r.start(kit('ranger',{shield:'briar',trait:'mortar'}));
  const ready=r.issue(q,'counter').events[0];
  const hit=r.issue(ready.frame,'end').events.find(e=>e.kind==='counter');
  assert.equal(damaged(hit,'hammer'),16);
  assert.match(ready.text,/for 16/);
 }
});

test('Armour precedes counter halving, distinguishes range, and never stops poison or fire',()=>{
 for(const [trait,light,n] of [['vigilance',0,2],['highwall',3,3],['veilstep',0,5],['veilstep',3,6]]){
  const direct=setFoes(fenState('mender',trait),{mire:'G6'});
  direct.light=light;
  assert.equal(glassfen.risk(direct),n,trait);
 }
 const s=setFoes(fenState('mason','phalanx'),{mire:'G6'});
 assert.equal(glassfen.risk(s),1);
 const ranged=setFoes(fenState('mason','snowblind'),{extra:'H6'});
 const shot=glassfen.issue(ranged,'end').events;
 assert.equal(damaged(shot.find(e=>e.kind==='arrow')),1);
 assert.equal(damaged(shot.find(e=>e.kind==='poison')),2);
 const wounded=setFoes(fenState('mender','brine'),{mire:'G6'});
 wounded.hp=17;wounded.fire.F6=2;
 assert.equal(glassfen.risk(wounded),4);
 for(const [r,n] of [[bell,3],[thresh,4]]){
  const guarded=r.issue(r.start(kit('mason',{trait:'phalanx'})),'counter').state;
  const e=r.issue(guarded,'end').events.find(e=>e.kind==='counter');
  assert.equal(damaged(e),n);
 }
});

test('No cross or self-cast passes through the last seal into the Bell or the Thresher',()=>{
 for(const [r,b,at] of [[bell,nave,'E2'],[thresh,granary,'G2']])for(const job of ['censer','scribe','stargazer','dancer']){
  const s=r.start(kit(job)),key=signature(job).id;
  s.at=at;
  for(const f of s.foes)if(f.id!=='heart')f.hp=f.id==='halo'?1:0;
  assert.equal(r.issue(s,key,b.seats.heart),null);
  const {state,events:[hit]}=r.issue(s,key,selfRite(key)?s.at:b.seats.halo);
  assert.deepEqual(hit.defeated,['halo']);
  assert.ok(!hit.tiles.includes(b.seats.heart));
  assert.ok(!state.ice[b.seats.heart]&&!state.fire[b.seats.heart]);
  assert.equal(r.sealed(state),false);
  const core=r.foeAt(state,b.seats.heart);
  assert.equal(core.hp,core.max);
 }
});

test('All nine job orders retain their identity, with stable phone cuts, matched audio and combat tempo',()=>{
 for(const {id} of schools){
  const s=setFoes(fenState(id),{thorn:'G6'});
  const key=signature(id).id;
  const e=cast(s,key,selfRite(key)?s.at:'G6'),cue=stageEvent(e);
  assert.equal(stageEvent(e),cue);
  assert.equal(cue.kind,rite(key).motion);
  assert.equal(e.kind,key);
  assert.equal(cue.rite,key);
  assert.ok(casting(e.kind));
  assert.equal(timeFor(e),timeFor(cue));
  for(const opts of [{},{fast:true},{reduce:true}]){
   const seconds=battleSeconds(e,timeFor(e),opts);
   assert.equal(seconds,battleSeconds(cue,timeFor(cue),opts));
   const sounds=eventCues(e,seconds);
   const kind=key==='reedshot'?'arrow':key==='sunpike'?'spear':cue.kind;
   assert.deepEqual(sounds,eventCues({...cue,kind},seconds));
   assert.ok(sounds.length&&sounds.every(hit=>cueSeconds[hit.key]>0));
  }
  for(const t of [0,.46,1]){
   const pose=samplePose(s,cue,t,headings()).mara;
   assert.ok([...pose.pos,pose.yaw].every(Number.isFinite));
  }
 }
});

test('Gilded signature strokes fit the existing two batches at impact, on seeks and in reduced motion',()=>{
 const hidden=new T.Group();
 const u={hit:{value:0},spell:{value:new T.Vector3()},energy:{value:new T.Vector3()}};
 const draw=miracles({hidden,u},{mara:{root:{visible:true},sword:new T.Object3D()}});
 for(const {id} of schools){
  const s=setFoes(fenState(id),{thorn:'G6',mire:'G5',extra:'H6'});
  s.hp=16;
  const key=signature(id).id,e=stageEvent(cast(s,key,selfRite(key)?s.at:'G6'));
  for(const t of [.25,.363,.46,.511,.636,.81,1,.38,.46]){
   const frame=t>=.458?e.frame:s;
   draw(frame,e,t,t+2,false,samplePose(frame,e,t),{yaw:.58,pitch:.49,span:5});
   assert.equal(hidden.children.length,2);
   for(const {geometry} of hidden.children){
    const {array,stride}=geometry.attributes.position.data;
    const end=geometry.drawRange.count*stride;
    assert.ok(end<array.length,key+' exhausted its stroke budget');
    assert.ok(array.subarray(0,end).every(Number.isFinite),key);
   }
  }
  const view={yaw:1,pitch:.5,span:11},pose=samplePose(s,e,.46);
  draw(s,e,.46,0,true,pose,view);
  const reduced=hidden.children.map(m=>m.geometry.drawRange.count);
  draw(s,null,1,0,true,pose,view);
  assert.deepEqual(hidden.children.map(m=>m.geometry.drawRange.count),reduced,key);
 }
});

test('Auto can finish the Rope with a Scribe after both Whiteouts run out',()=>{
 const r=winterRules('rope');
 let s=r.start(kit('scribe'));
 for(let i=0;i<64&&!s.result;i++){
  const {id,tile}=autoOrder(s);
  assert.ok(r.targets(s,id)[tile]);
  s=r.issue(s,id,tile).state;
 }
 assert.equal(s.result,'win');
});
