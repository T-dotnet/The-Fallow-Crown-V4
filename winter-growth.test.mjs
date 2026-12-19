import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProfile,restoreProfile,train,equip,reward,unlocked,available,allGear,activeSkills,mastered} from './dist/shrine/jobs.mjs';
import {trade,purseVictory} from './dist/shrine/provisions.mjs';
import * as fen from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import * as mill from './dist/shrine/thresher-rules.mjs';
import {winterRules} from './dist/shrine/winter-rules.mjs';
import {winterRoutes} from './tools/winter-routes.mjs';
import {winterChapters} from './dist/shrine/winter-index.mjs';
import {winterDrops,spoilsFor} from './dist/shrine/winter-gear.mjs';
import {wearJob} from './dist/shrine/vesture.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {wearGear} from './dist/shrine/gear.mjs';
import {icon} from './dist/shrine/icons.mjs';

const reload=p=>restoreProfile(JSON.stringify(p));
const crown='move.E6 lightning.F5 end move.H6 lightning.G5 end move.H4 strike.I4 end move.G3 lightning.C4 end move.G2 strike.F2 end strike.F2 end move.G3 strike.F3 end strike.F3 move.G2 end move.G3 strike.F3';
const granary='move.H9 lightning.H8 end move.G8 lightning.H8 end move.D8 ember.D5 end move.D6 strike.D5 end move.F5 lightning.F6 end move.G5 lightning.H5 end move.I4 ember.K5 end move.I2 strike.H2 end strike.H2 move.H2 end move.I3 strike.H3 end strike.H3 move.H2 end strike.H3 move.G3 end strike.H3 move.I2 end move.I3 strike.H3';
const fallenBell=()=>reward(createProfile(),{kind:'win',boss:true});
const kit=(p,fields)=>Object.entries(fields).reduce((p,[id,value])=>{
 const next=equip(p,id,value);assert.equal(next[id],value);return next;
},p);
const company=p=>trade(trade(p,'hire','smith'),'hire','scout');

test('Bellfounder and its signature survive both legacy Bell saves and reject unearned credit',()=>{
 for(const raw of [{cleared:['bell']},{trophies:['bell']},fallenBell()]){
  const p=kit(reload(raw),{job:'founder'});
  assert.deepEqual(activeSkills(p).map(s=>s.id),['vesna']);
  assert.equal(p.jp.founder,0);assert.equal(train(p,'vesna'),p);
  assert.equal(equip(p,'active','vesna'),p);
 }
 const locked=restoreProfile({job:'founder',active:'vesna',learned:['vesna'],xp:{warden:1000,founder:1000},trophies:['scales','unknown']});
 assert.equal(locked.job,'warden');assert.deepEqual(locked.learned,[]);assert.equal(locked.active,'');
 for(const fields of [{preview:true},{canceled:true},{undone:true},{committed:false},{kind:'loss'}]){
  const p=reward(locked,{kind:'win',boss:true,...fields});
  assert.equal(unlocked(p,'founder'),false);
  assert.ok(winterDrops.every(k=>!available(p,k.id)));
 }
 const solo=reward(locked,{kind:'win',boss:true,thresher:true});
 assert.deepEqual(solo.trophies,['thresh']);assert.ok(!available(solo,'vesper')&&available(solo,'sickle'));
 assert.equal(unlocked(solo,'founder'),false);
});

test('from the Bell to the Thresher, legal victories earn the whole winter wardrobe and JP to carry Vesna',()=>{
 let p=createProfile();
 function play(id,route){
  const api=id==='thresh'?mill:id==='bell'?bell:winterRules(id);
  const items=spoilsFor(id);
  if(id!=='bell')assert.equal(items.length,id==='thresh'?2:1);
  let s=api.start(p);
  for(const cmd of route.split(' ')){
   const result=api.issue(s,...cmd.split('.'));
   assert.ok(result,id+' · '+cmd);
   s=result.state;p=result.events.reduce(reward,p);
   assert.ok(items.every(item=>!available(p,item.id)));
  }
  assert.equal(s.result,'win');
  const before=p.silver;
  p=purseVictory(reward(p,{kind:s.result,boss:s.boss,thresher:s.thresher}),id);
  assert.equal(p.silver-before,id==='bell'?50:id==='thresh'?80:36);
  assert.deepEqual(reload(p),p);
  for(const item of items){
   const worn=kit(p,{[item.slot]:item.id});
   assert.deepEqual(reload(worn),worn);
   assert.equal(equip(p,item.slot==='shield'?'weapon':'shield',item.id),p);
  }
  return p;
 }
 play('bell',crown);
 p=kit(p,{job:'founder'});
 play('scales',winterRoutes.scales.solo.replace('lightning.K3','vesna'));
 const before=p.jp.founder;
 p=company(kit(train(p,'vesna'),{shield:'pavise'}));
 assert.equal(p.jp.founder,before-48);
 assert.deepEqual(p.party,['smith','scout']);
 play('furrow',winterRoutes.furrow.company.replace('lightning.H5','vesna'));
 p=kit(train(train(p,'aftertone'),'watchlight'),{active:'vesna',trait:'watchlight',job:'warden'});
 assert.ok(mastered(p,'founder'));
 assert.deepEqual(activeSkills(p).map(s=>s.id),['rally','vesna']);
 for(const id of ['orchard','weir','mill','letter','rope','honey','saltroad','gorge'])play(id,winterRoutes[id].company);
 p=kit(trade(trade(p,'bench','scout'),'bench','smith'),{job:'founder',shield:'chime'});
 play('thresh',granary);
 assert.deepEqual(p.trophies,['bell','thresh']);
 assert.equal(new Set(winterDrops.map(k=>k.id)).size,12);
 assert.ok(winterDrops.every(k=>available(p,k.id)));
 const again=purseVictory(reward(p,{kind:'win',boss:true,thresher:true}),'thresh');
 assert.equal(again.silver,p.silver+48);assert.deepEqual(again.trophies,p.trophies);
 assert.deepEqual(again.cleared,p.cleared);
});

test('the queen heals the living, protects only Mara and stops at sealed hearts without a charge exploit',()=>{
 const p=kit(company(fallenBell()),{job:'founder'});
 for(const api of [fen,winterRules('scales'),bell,mill]){
  const s=api.start(p);
  s.hp-=6;s.allies[0].hp-=7;s.allies[1].hp=0;
  const before=structuredClone(s),hint=api.preview(s,'vesna'),cast=api.issue(s,'vesna');
  assert.deepEqual(s,before);
  const next=cast.state,e=cast.events[0];
  assert.equal(hint.note,e.text);
  assert.ok(next.ward);assert.equal(next.charge.vesna,0);
  assert.equal(next.hp,next.max);
  assert.equal(next.allies[0].hp,s.allies[0].hp+7);
  assert.equal(next.allies[1].hp,0);
  assert.deepEqual(e.restored.map(h=>h.id),['mara','smith']);
  assert.equal(e.damage.length,3);assert.ok(e.damage.every(d=>d.amount===(s.boss?4:5)&&d.id!=='heart'));
  const other=api.configure(api.restore(next),equip(p,'job','warden'));
  const back=api.configure(other,p);
  assert.equal(back.charge.vesna,0);
  assert.equal(api.issue(api.issue(back,'end').state,'vesna'),null);
 }
});

const earned=restoreProfile({...winterChapters.reduce(purseVictory,fallenBell()),xp:{warden:120,founder:120},learned:['aftertone','watchlight']});
function arena(loadout,setup={}){
 const s=fen.start(kit(earned,{job:'founder',...loadout}));
 s.at='F6';s.foes=s.foes.slice(0,1);s.foes[0].at='G6';
 return Object.assign(s,setup);
}
test('winter weapons and shields have distinct damage, ward, lantern, ice and movement conditions',()=>{
 const dealt=(s,cmd='strike')=>fen.issue(s,cmd,'G6').events[0].damage.find(d=>d.id==='mire').amount;
 const wounded=arena({weapon:'hook'});
 assert.equal(dealt(wounded),8);wounded.foes[0].hp--;assert.equal(dealt(wounded),12);
 for(const [weapon,still,moved] of [['lance',8,12],['mallet',13,8],['sickle',11,11]]){
  assert.equal(dealt(arena({weapon})),still);
  assert.equal(dealt(arena({weapon},{moved:true})),moved);
 }
 assert.equal(dealt(arena({weapon:'quill'}),'lightning'),10);
 assert.equal(dealt(arena({weapon:'nightstar'}),'lightning'),7);
 assert.equal(dealt(arena({weapon:'nightstar'},{light:3}),'lightning'),11);
 assert.equal(dealt(arena({weapon:'nightstar',trait:'aftertone'},{ward:true,light:3})),14);
 assert.equal(dealt(arena({shield:'chime'}),'bash'),11);
 assert.equal(dealt(arena({shield:'sheaf'}),'bash'),9);
 assert.equal(fen.risk(arena({shield:'pavise'})),3);
 assert.equal(fen.risk(arena({shield:'pavise'},{moved:true})),6);
 assert.equal(fen.risk(arena({shield:'sheaf',trait:'watchlight'},{light:3})),2);
 assert.equal(fen.risk(arena({shield:'rime'},{ice:{F6:3}})),2);
 assert.equal(fen.risk(arena({shield:'comb'},{poison:2})),5);
 const counter=fen.issue(arena({shield:'briar'}),'counter').state;
 assert.equal(fen.issue(counter,'end').state.foes[0].hp,3);
});

test('Bellfounder preserves Mara’s painted portrait and all 12 new pieces have bespoke geometry and icons',()=>{
 const a=soldier('mara',{}),head=a.neck.children[0],portrait=head.geometry;
 wearJob(a,{},'founder');
 assert.equal(a.neck.children[0].geometry,portrait);
 assert.equal(a.neck.children.length,2);
 assert.deepEqual(a.neck.children[1].scale,head.scale);
 a.root.traverse(n=>{
  if(n.isMesh)for(const attr of Object.values(n.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
 });
 const seen=new Set();
 for(const k of winterDrops){
  const m=k.slot==='weapon'?a.sword:a.guard;
  const before=m.geometry;
  wearGear(a,{},{[k.slot]:k.id});
  assert.notEqual(m.geometry,before);
  seen.add(m.geometry.attributes.position.count);
  assert.ok(icon(k.id).includes('sigil-'+k.id));
 }
 assert.equal(allGear.length,20);
 assert.ok(seen.size>=10);
 for(const id of ['job-founder','vesna','aftertone','watchlight'])assert.ok(icon(id).includes('sigil-'+id));
});
