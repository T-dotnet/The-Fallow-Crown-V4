import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 createProfile,restoreProfile,train,canTrain,equip,reward,unlocked,available,
 totalJP,jobs,allGear,activeSkills,mastered
} from './dist/shrine/jobs.mjs';
import {trade,purseVictory,candidates,supplies} from './dist/shrine/provisions.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {winterChapters} from './dist/shrine/winter-index.mjs';
import {freshBook,normalize} from './dist/shrine/vault.mjs';
import * as fen from './dist/shrine/rules.mjs';
import * as bell from './dist/shrine/boss-rules.mjs';
import {roadRules} from './dist/shrine/road-rules.mjs';
import {soldier} from './dist/shrine/figures.mjs';
import {wearGear} from './dist/shrine/gear.mjs';
import {animate} from './dist/shrine/motion.mjs';

const reload=p=>restoreProfile(JSON.stringify(p));
const mapRules=id=>id==='glassfen'?fen:id==='bell'?bell:roadRules(id);
const win={kind:'win'};

test('disconnected job progress stays saved but cannot open later branches or buy equipment',()=>{
 const raw={job:'storm',xp:{cantor:48,duelist:48},weapon:'sceptre',shield:'mirror',learned:['purity'],trait:'purity'};
 let p=restoreProfile(raw);
 assert.equal(p.job,'warden');
 assert.deepEqual(jobs.filter(j=>unlocked(p,j.id)).map(j=>j.id),['warden']);
 assert.deepEqual(p.learned,[]);
 assert.equal(p.trait,'');
 assert.equal(totalJP(p),0);
 assert.equal(p.weapon,'sword');
 assert.equal(p.shield,'sun');
 assert.equal(available(p,'mirror'),false);
 assert.equal(canTrain(p,'sunburst'),false);
 assert.equal(equip(p,'job','saint'),p);
 assert.equal(equip(p,'job','storm'),p);
 assert.deepEqual(reload(p),p);
 // Keep partial legacy balances. Each becomes usable after the Warden
 // actually meets the relevant branch's entry rank.
 p=reward(reward(p,win),win);
 assert.ok(unlocked(p,'cantor')&&unlocked(p,'storm'));
 assert.ok(!unlocked(p,'duelist')&&!unlocked(p,'saint'));
 assert.equal(totalJP(p),32+48);
 assert.equal(p.jp.cantor,48);
 p=reward(p,win);
 assert.ok(unlocked(p,'duelist')&&unlocked(p,'saint'));
 assert.equal(totalJP(p),48+48+48);
 assert.deepEqual(reload(p),p);
});

test('restore only credits fields owned by the save and its counters',()=>{
 const inherited={xp:{warden:120},trophies:['bell'],job:'duelist',weapon:'vesper',learned:['rally'],active:'rally'};
 assert.deepEqual(restoreProfile(Object.create(inherited)),createProfile());
 assert.deepEqual(restoreProfile(Object.create({profile:inherited})),createProfile());
 for(const key of ['xp','jp','ranks','rank']){
  assert.deepEqual(restoreProfile({[key]:Object.create({warden:120})}),createProfile());
 }
 assert.equal(available({...createProfile(),trophies:'unrung-bell'},'vesper'),false);
});

test('saturated earnings keep spent JP spent and still grant a first Bell trophy',()=>{
 const limit=Number.MAX_SAFE_INTEGER;
 const before=restoreProfile({xp:{warden:limit-1},learned:['rally']});
 const capped=reward(before,win);
 assert.equal(capped.xp.warden,limit);
 assert.equal(capped.jp.warden,before.jp.warden+1);
 assert.deepEqual(reload(capped),capped);
 const first=reward(capped,{...win,boss:true});
 assert.deepEqual(first.trophies,['bell']);
 assert.equal(first.jp.warden,capped.jp.warden);
 assert.deepEqual(reload(first),first);
});

test('the 45 travelling arts retain their owner balances and secondary slots after training, trade and reload',()=>{
 let p=createProfile();
 for(const role of jobs){
  if(role.id==='stargazer')p=reward(p,{...win,boss:true,thresher:true});
  if(role.id==='founder')p=reward(p,{...win,boss:true});
  p=equip(p,'job',role.id);
  assert.equal(p.job,role.id);
  for(let n=0;n<8;n++)p=reward(p,win);
  for(const a of role.skills){
   const bank=p.jp[role.id],earned=totalJP(p);
   p=train(p,a.id);
   assert.equal(p.jp[role.id],bank-a.cost);
   assert.equal(totalJP(p),earned);
   assert.equal(train(p,a.id),p);
   p=equip(p,a.type,a.id);
   assert.deepEqual(reload(p),p);
  }
  assert.ok(mastered(p,role.id));
 }
 p=trade(trade(p,'hire','mage'),'buy','salt');
 for(const role of jobs)for(const owner of jobs){
  const signature=owner.skills.find(e=>e.type==='active');
  const native=role.skills.find(e=>e.type==='active');
  const kit=reload(equip(equip(p,'job',role.id),'active',signature.id));
  assert.deepEqual(activeSkills(kit).map(a=>a.id),[...new Set([native.id,signature.id])]);
  assert.equal(kit.active,signature.id);
  assert.ok(mastered(kit));
 }
});

test('all ordered recruit pairs deploy with their advertised stats on every Act I map',()=>{
 for(const a of candidates)for(const b of candidates){
  if(a===b)continue;
  const p=reload(trade(trade(createProfile(),'hire',a.id),'hire',b.id));
  for(const {id} of chapters){
   const rules=mapRules(id),s=rules.start(p),label=id+' '+[a.id,b.id];
   assert.deepEqual(s.allies.map(u=>[u.id,u.name,u.hp,u.max,u.range,u.charges]),
    [a,b].map(u=>[u.id,u.name,u.hp,u.hp,u.range,u.uses]),label);
   const occupied=[s,...s.allies,...s.foes].map(u=>u.at);
   assert.equal(new Set(occupied).size,occupied.length,label);
   for(const ally of s.allies){
    assert.ok(!rules.wet(s,ally.at)&&!s.fire[ally.at],label);
    assert.ok(Object.keys(rules.targets(s,'move-'+ally.id)).length,label);
   }
   assert.deepEqual(rules.restore(JSON.stringify(s)),s,label);
  }
 }
});

test('the village walkthrough spends exactly 100 silver and a field item stays spent across visits',()=>{
 const book=freshBook();
 for(const [action,id,price] of [['hire','archer',38],['hire','mage',44],['buy','tonic',10],['buy','balm',8]]){
  const next=trade(book.profile,action,id);
  assert.equal(next.silver,book.profile.silver-price);
  book.profile=next;
 }
 assert.deepEqual(book.profile.bag,{tonic:2,salt:1,balm:2});
 assert.equal(book.profile.silver,0);
 const opening=fen.start(book.profile);
 const order=fen.issue(opening,'use-salt');
 book.profile={...book.profile,bag:{...order.state.bag}};
 book.battles.glassfen={s:order.state,heads:{}};
 const stored=normalize(JSON.parse(JSON.stringify(book)));
 let p=trade(stored.profile,'sell','salt');
 assert.equal(p,stored.profile);
 p=trade(trade(p,'sell','tonic'),'sell','tonic');
 p=trade(p,'buy','balm');
 assert.deepEqual(p.bag,{tonic:0,salt:0,balm:3});
 assert.equal(p.silver,2);
 const resumed=fen.configure({...fen.restore(stored.battles.glassfen),bag:{...p.bag}},p);
 assert.equal(resumed.usedItem,true);
 assert.equal(resumed.charge.lightning,opening.charge.lightning+1);
 assert.deepEqual(resumed.bag,p.bag);
 assert.deepEqual(resumed.allies,opening.allies);
 assert.deepEqual(bell.start(p).bag,p.bag);
});

test('reserves and every buy or sale conserve funds and possessions through a chapter replay',()=>{
 let p=createProfile(),balance=100;
 for(const [id,payout] of [['glassfen',36],['ford',36],['ford',24],['bell',50],['bell',32]]){
  p=reload(purseVictory(p,id));
  balance+=payout;
  assert.equal(p.silver,balance);
 }
 for(const ally of candidates){
  p=reload(trade(p,'hire',ally.id));
  balance-=ally.cost;
  assert.equal(p.silver,balance);
 }
 for(const a of candidates)for(const b of candidates){
  if(a===b)continue;
  for(const id of p.party)p=trade(p,'bench',id);
  p=reload(trade(trade(p,'deploy',a.id),'deploy',b.id));
  assert.deepEqual(p.party,[a.id,b.id]);
  assert.equal(p.silver,balance);
  for(const x of candidates)assert.equal(trade(p,'hire',x.id),p);
 }
 for(const item of supplies){
  const stock=p.bag;
  p=reload(trade(trade(p,'buy',item.id),'sell',item.id));
  balance+=item.sell-item.cost;
  assert.equal(p.silver,balance);
  assert.deepEqual(p.bag,stock);
 }
});

test('each weapon and shield keeps its hand anchor and clears the floor as Mara drops her kit',()=>{
 const ids=slot=>allGear.filter(i=>i.slot===slot).map(i=>i.id);
 const shields=ids('shield');
 let p=createProfile();
 for(let i=0;i<3;i++)p=reward(p,win);
 p=reload(reward(p,{...win,boss:true}));
 p=reload(winterChapters.reduce(purseVictory,p));
 assert.equal(ids('weapon').length,10);
 assert.equal(shields.length,10);
 for(const [i,weapon] of ids('weapon').entries()){
  const shield=shields[i];
  const kit=equip(equip(p,'weapon',weapon),'shield',shield);
  assert.equal(kit.weapon,weapon);
  assert.equal(kit.shield,shield);
  const a=soldier('mara',{}),{sword,guard}=a;
  const handPose=()=>[sword,guard].map(part=>[...part.position,...part.quaternion,...part.scale]);
  const anchors=handPose();
  wearGear(a,{},kit);
  assert.equal(a.sword,sword);
  assert.equal(a.guard,guard);
  assert.equal(sword.parent,a.arms[1].hand);
  assert.equal(guard.parent,a.arms[0].hand);
  assert.deepEqual(handPose(),anchors);
  const blade=sword.geometry.attributes.position;
  let tipError=Infinity;
  for(let n=0;n<blade.count;n++){
   tipError=Math.min(tipError,Math.hypot(blade.getX(n),blade.getY(n)-.844,blade.getZ(n)));
  }
  assert.ok(tipError<.00001,weapon+' missed the strike and spell origin');
  for(const part of [sword,guard])for(const attr of Object.values(part.geometry.attributes)){
   assert.ok(attr.array.every(Number.isFinite));
  }
  const event={kind:'burn',actor:'mara',hits:['mara'],defeated:['mara']};
  for(const t of [.46,.62,.65,.667,.68,.682,.69,.713,.74,.8,.9,1]){
   animate(a,1.5,event,t,{dead:true});
   a.root.updateMatrixWorld(true);
   for(const part of [sword,guard]){
    const attr=part.geometry.attributes.position,m=part.matrixWorld.elements;
    let low=Infinity;
    for(let n=0;n<attr.count;n++)low=Math.min(low,m[1]*attr.getX(n)+m[5]*attr.getY(n)+m[9]*attr.getZ(n)+m[13]);
    assert.ok(low>=-.001,(part===sword?weapon:shield)+' below the platform at '+t);
   }
  }
 }
});
