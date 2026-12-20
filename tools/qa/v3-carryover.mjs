// nice -n 8 node tools/qa/v3-carryover.mjs /absolute/path/to/previous/project [--trace]
// Import a trusted previous build in place. All writes go into separate
// in-memory Storage objects, including the manual slot and resume branches.
import assert from 'node:assert/strict';
import {realpathSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const current=realpathSync(new URL('../..',import.meta.url));
const [root,flag,...rest]=process.argv.slice(2);
if(!root||!isAbsolute(root)||flag&&flag!=='--trace'||rest.length){
 console.error('Usage: node tools/qa/v3-carryover.mjs /absolute/path/to/previous/project [--trace]');
 process.exit(2);
}
globalThis.document={documentElement:{dataset:{edition:'v3',campaign:'true'}}};
class Storage extends Map{
 getItem(key){return this.get(key)??null}
 setItem(key,value){this.set(key,String(value))}
 removeItem(key){this.delete(key)}
}
const modules={
 fen:'v2/glassfen/board',glassfen:'v2/glassfen/rules',boards:'v2/acts/boards',roads:'v2/acts/roads',
 bosses:'v2/acts/bosses',turns:'v2/acts/initiative',auto:'v2/autoplay',progress:'v2/acts/progress',
 company:'v2/acts/profile',records:'v2/menu/records',jobs:'shrine/jobs',market:'shrine/provisions',
 city:'varda/maps',patrol:'varda/combat',cityAuto:'varda/auto',save:'varda/save',gear:'varda/gear',
 maps:'lantern/maps',final:'lantern/finale-maps',survey:'lantern/survey',late:'lantern/combat',
 lateAuto:'lantern/auto',book:'lantern/book',ledger:'lantern/progress',gems:'lantern/gems-core',
 honours:'lantern/honours',legend:'v3/heroic/legend',rewards:'v3/heroic/rewards'
};
async function build(dir){
 return Object.fromEntries(await Promise.all(Object.entries(modules).map(async([name,path])=>
  [name,await import(pathToFileURL(join(dir,'dist',path+'.mjs')))])));
}
function campaign(m){
 return {
  roads:['glassfen',...m.boards.campaignIds],city:m.city.ids,
  late:[...m.maps.ids,...m.maps.villageIds,...m.final.finalIds],heroic:Object.keys(m.legend.legend)
 };
}
function openings(old,now,store){
 const fresh={profile:old.company.freshCompany(),victories:[],opening:'prologue'};
 assert.ok(old.records.replaceCampaign(fresh,store));
 const verify=scene=>{
  const expected=old.records.snapshot(store),actual=now.records.snapshot(store);
  assert.deepEqual(actual,expected);
  assert.equal(now.records.describe(actual).opening,scene);
 };
 verify('prologue');
 const finish=old.records.enterGlassfen(store);
 verify('glassfen');
 const resumed=new Storage(store);
 now.records.enterGlassfen(resumed)();
 finish();
 assert.equal(now.records.snapshot(resumed).opening,undefined);
 assert.deepEqual(now.records.snapshot(resumed),old.records.snapshot(store));
}
function field(m,area,id){
 const heroic=area==='heroic';
 let board,rules,choose;
 if(area==='roads'){
  board=id==='glassfen'?m.fen:m.boards.campaignBoard(id);
  rules=m.turns.initiative(id==='glassfen'?m.glassfen:(board.boss?m.bosses.bossRules:m.roads.roadRules)(board));
  choose=m.auto.autoOrder;
 }else if(area==='city'){
  board=m.city.board(id);rules=m.patrol.rules(board,'2');choose=m.cityAuto.autoOrder;
 }else{
  board=m.survey.survey(id,heroic);rules=m.late.rules(board);choose=m.lateAuto.nextOrder;
  assert.equal(!!board.heroic,heroic);
 }
 return {m,area,id,heroic,board,rules,choose};
}

// Use the three real journals. A manual load must work with its
// corresponding autosave removed, so a no-op cannot pass as a restore.
function journal({m,area,id,rules,heroic},store){
 if(area==='roads'){
  const log=m.progress.journal(id,rules,store,{company:true}),slot=m.company.prefix+'slot.1';
  return {
   start:()=>log.restore(),record:log.record,log,
   read:()=>m.records.snapshot(store),
   save(){store.setItem(slot,JSON.stringify({...this.read(),updated:Date.now()}))},
   load(){
    const data=JSON.parse(store.getItem(slot));
    assert.ok(m.records.replaceCampaign(null,store));
    assert.ok(m.records.replaceCampaign(data,store));
   },
   finish(){
    const finish=m.records.enterEnding(id,store);
    assert.equal(typeof finish,'function');
    assert.notEqual(finish(),false);
    assert.equal(store.getItem(m.company.prefix+'ending'),null);
   }
  };
 }
 if(area==='city'){
  const open=(screen='battle')=>m.save.openCampaign('?v=3&screen='+screen+'&battle='+id,store);
  const ctx=open(),log=m.save.journal(ctx,rules);
  return {
   start:()=>log.restore(),record:log.record,log,
   read:()=>({profile:ctx.profile,active:ctx.active,ending:ctx.ending,record:ctx.record,pending:ctx.pending}),
   save(){assert.ok(ctx.copy('1'))},
   load(){store.removeItem(ctx.key);assert.ok(open().load('1'))},
   finish(){assert.ok(open('closing').finishEnding())}
  };
 }
 const open=()=>{
  const training=m.save.openCampaign('?v=3',store).profile;
  return m.book.openBook(2,{memory:store,training,inherited:m.gear.summons(training),heroic});
 };
 const book=open(),held=book.current.battles[id];
 const formation=held?.formation??m.book.formation(book.profile,id,2),orders=held?.orders.slice()??[];
 return {
  start(){
   if(held)return m.book.restore(held,rules);
   const state=rules.start(formation);
   assert.ok(book.checkpoint(id,formation,orders,state));
   return state;
  },
  record(order,to,state){orders.push([order,to??null]);return book.checkpoint(id,formation,orders,state)},
  read(){
   // A manual load writes a new timestamp and revision.
   const {updated,revision,...data}=book.raw;
   return {...data,progress:m.ledger.progress(2,store)};
  },
  save(){assert.ok(book.save(0))},
  load(){store.removeItem(m.ledger.keyFor(2));assert.ok(open().load(0))},
  finish(){assert.ok(book.finish(id))},
  book
 };
}

let stage='opening releases';
const totals={normal:0,heroic:0,orders:0,autosaves:0,slots:0,endings:0};
function commit(game,log,s,order,to){
 const out=game.rules.apply(s,order,to);
 assert.ok(out.ok,out.reason||'Order rejected');
 assert.ok(log.record(order,to,out.state,out.events),'Checkpoint rejected');
 return out.state;
}
function play(game,store,label){
 const log=journal(game,store),steps=[];
 let s=log.start();
 assert.equal(s.weatherVersion,1);
 assert.equal(s.spiritVersion,1);
 while(!s.result&&steps.length<150){
  const q=game.choose(s,game.rules,game.board),order=q?.id??q?.order,to=q?.tile??q?.to;
  stage=label+' · source order '+(steps.length+1)+' '+order+' '+(to??'');
  assert.ok(order,'Auto found no order');
  s=commit(game,log,s,order,to);
  steps.push({s,order,to,store:new Storage(store),earned:log.log?.earned});
 }
 assert.equal(s.result,'win','Previous release did not win');
 assert.ok(steps.length>2);
 return {steps,rewards:log.log?.rewards};
}
function resume(source,target,step,slot){
 const store=new Storage(step.store),old=journal(source,store),expected=old.read();
 if(slot){
  old.save();
  journal(target,store).load();
  totals.slots++;
 }else totals.autosaves++;
 const log=journal(target,store);
 assert.deepEqual(log.read(),expected);
 const s=log.start();
 if(log.log)assert.ok(log.log.resumed,log.log.warning||'Lost order history');
 assert.deepEqual(s,step.s);
 assert.equal(log.log?.earned,step.earned);
 return {log,s};
}
function roadEnding(source,target,before,after,reopened,log,label){
 const {id,m}=target,previous=before.read();
 // V76 never recorded an early closing. Loading its finished save must
 // preserve that absence. Only a fresh V77 win earns this checkpoint.
 const recorded=typeof source.m.records.enterEnding==='function';
 if(recorded)assert.equal(previous.ending,id);
 else assert.ok(!Object.hasOwn(previous,'ending'));
 const earned=recorded?previous:{...previous,ending:id};
 function check(log){
  const state=log.read();
  assert.deepEqual(state,earned);
  const resume=m.records.describe(state);
  assert.equal(resume.ending,id);
  assert.equal(resume.dest.id,id);
  assert.equal(resume.complete,false);
  assert.equal(resume.href,'/v3/scene/?battle='+id+'&when=out');
 }
 check(log);
 stage=label+' · previous victory slot';
 journal(source,reopened).save();
 after.load();totals.slots++;
 assert.deepEqual(after.read(),previous);
 if(recorded){
  check(after);
  before.finish();after.finish();
 }else{
  assert.equal(m.records.describe(after.read()).ending,null);
  assert.equal(m.records.describe(after.read()).href,source.m.records.describe(previous).href);
 }
 const {ending,...closed}=earned;
 assert.equal(ending,id);
 assert.deepEqual(before.read(),closed);
 assert.deepEqual(after.read(),closed);
 stage=label+' · current closing, slot and Continue';
 log.save();
 log.finish();
 assert.deepEqual(log.read(),closed);
 log.load();totals.slots++;
 check(log);
 log.finish();
 assert.deepEqual(log.read(),closed);
 assert.equal(m.records.describe(log.read()).ending,null);
 totals.endings++;
}
function verify(source,target,store,label){
 const {steps,rewards}=play(source,store,label);
 const last=steps.length-1,mid=Math.floor(last/2);
 stage=label+' · pre-victory autosave after '+last+' orders';
 resume(source,target,steps[last-1],false);
 stage=label+' · manual slot after '+(mid+1)+' orders';
 const branch=resume(source,target,steps[mid],true),next=steps[mid+1];
 assert.deepEqual(commit(target,branch.log,branch.s,next.order,next.to),next.s);
 stage=label+' · first autosave';
 let {log,s}=resume(source,target,steps[0],false);
 for(const [i,x] of steps.entries()){
  if(i===0)continue;
  stage=label+' · current order '+(i+1)+' '+x.order+' '+(x.to??'');
  s=commit(target,log,s,x.order,x.to);
  assert.deepEqual(s,x.s);
 }
 stage=label+' · victory rewards and closing checkpoint';
 const reopened=new Storage(store),before=journal(source,store),after=journal(target,reopened),expected=before.read();
 assert.deepEqual(log.log?.rewards,rewards);
 assert.deepEqual(after.read(),expected);
 const {id,area,heroic}=source;
 const wins=heroic?expected.profile.heroic.cleared:area==='city'?expected.profile.varda:expected.profile.cleared;
 assert.ok(wins.includes(id),'Victory missing');
 if(area==='roads')roadEnding(source,target,before,after,reopened,log,label);
 else{
  assert.deepEqual(log.read(),expected);
  assert.equal(heroic?expected.heroic.ending:expected.ending,id);
  before.finish();after.finish();
  const closed=journal(source,store);
  assert.deepEqual(journal(target,reopened).read(),closed.read());
  if(area==='late'&&id==='daybreak'){
   stage=label+' · pending epilogue';
   const resumed=journal(target,new Storage(store));
   assert.ok(resumed.book.raw.pendingCoda);
   assert.ok(resumed.book.finishCoda()&&closed.book.finishCoda());
   assert.deepEqual(resumed.read(),closed.read());
  }
  totals.endings++;
 }
 totals[heroic?'heroic':'normal']++;
 totals.orders+=steps.length;
 if(flag)console.log(label,steps.length,'orders verified');
}

// Spend only in-game earnings, keeping the hired guard in reserve.
function fit(game,store){
 const {m,id,area,heroic}=game;
 if(area==='roads'&&id==='bell'){
  const p=m.company.readProfile(store);
  let next=m.market.trade(m.market.trade(p,'buy','tonic'),'hire','guard');
  next=m.jobs.equip(m.jobs.train(next,'riposte'),'trait','riposte');
  next=m.jobs.equip(m.jobs.equip(next,'weapon','vesper'),'shield','reliquary');
  assert.ok(next.roster.includes('guard')&&next.bag.tonic>p.bag.tonic&&next.trait==='riposte');
  assert.equal(next.weapon,'vesper');assert.equal(next.shield,'reliquary');
  assert.ok(m.company.saveProfile(next,p,store));
 }else if(area==='late'||heroic){
  const {book}=journal(game,store),p=book.profile;
  if(heroic){
   const heroic=m.rewards.equipReward(p.heroic,'mara','weapon',id);
   assert.equal(heroic.gear.mara.weapon,id);
   assert.ok(book.write({...p,heroic}));
  }else if(id==='quarry'){
   const gems=m.gems.fit(p.gems,'ivo','armor','earth2',p.cleared);
   assert.equal(gems.ivo.armor,'earth2');
   assert.ok(book.write({...p,gems}));
  }else if(id==='firebird'){
   const relics=m.honours.attach(p,'sela','firebird');
   assert.equal(relics.sela,'firebird');
   assert.ok(book.write({...p,relics}));
  }
 }
}

try{
 const previous=realpathSync(root);
 assert.notEqual(realpathSync(join(previous,'dist')),realpathSync(join(current,'dist')),'Use a separate previous release');
 const old=await build(previous),now=await build(current),store=new Storage();
 const route=campaign(old);
 assert.deepEqual(campaign(now),route);
 assert.equal(route.roads.length+route.city.length+route.late.length,37);
 assert.equal(route.heroic.length,4);
 stage='prologue and Glassfen opening checkpoints';
 openings(old,now,store);
 for(const [area,ids] of Object.entries(route)){
  for(const id of ids){
   const label=area+'/'+id;
   stage=label+' · reading boards';
   const source=field(old,area,id),target=field(now,area,id);
   verify(source,target,store,label);
   stage=label+' · fitting and reopening';
   fit(source,store);
   assert.deepEqual(journal(target,new Storage(store)).read(),journal(source,store).read());
  }
  console.log(area,ids.length,'battles verified');
 }
 console.log('PASS',totals.normal,'normal +',totals.heroic,'Heroic ·',totals.orders,'orders ·',
  totals.autosaves,'autosaves ·',totals.slots,'manual slots ·',totals.endings,'closing checkpoints');
}catch(error){
 console.error('FAIL',stage,'\n'+error.message);
 process.exitCode=1;
}
