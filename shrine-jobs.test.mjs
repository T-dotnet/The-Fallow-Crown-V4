import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 jobs,job,skill,skillJob,signature,activeSkills,rankSteps,rank,rankProgress,mastered,
 equipment,item,available,createProfile,restoreProfile,unlocked,train,canTrain,equip,
 reward,rewardAmount,totalJP
} from './dist/shrine/jobs.mjs';
import {start,issue} from './dist/shrine/rules.mjs';

const bridge='move.E6 lightning.I6 end move.F6 parry end strike.G6 move.I6 end move.J7 dodge end move.K6 beacon';
function replay(profile,route=bridge){
 let s=start(profile),p=profile;
 const steps=[];
 for(const text of route.split(' ')){
  const order=issue(s,...text.split('.'));
  assert.ok(order,'Illegal order '+text);
  s=order.state;
  p=order.events.reduce(reward,p);
  steps.push(p);
  assert.deepEqual(restoreProfile(JSON.stringify(p)),p);
 }
 if(s.result)p=reward(p,{kind:s.result});
 return {steps,p,s};
}
function earn(p,amount){
 assert.equal(amount%4,0);
 for(let i=0;i<amount;i+=4)p=reward(p,{kind:'move',actor:'mara'});
 return p;
}
function freeze(p){
 for(const key of ['learned','jp','xp'])Object.freeze(p[key]);
 return Object.freeze(p);
}

test('the fifteen travelling jobs have distinct native signatures and portable learned skills',()=>{
 const p=createProfile();
 const ids=jobs.flatMap(j=>j.skills.map(s=>s.id));
 assert.deepEqual(jobs.map(j=>j.id),['warden','cantor','duelist','storm','saint','founder','ranger','censer','scribe','mender','lancer','corsair','mason','dancer','stargazer']);
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(jobs.map(j=>signature(j.id).id),['rally','sunburst','lunge','tempest','sanctuary','vesna','reedshot','pyre','whiteout','poultice','sunpike','ransom','masonward','nightreel','polestar']);
 assert.deepEqual(jobs.filter(j=>unlocked(p,j.id)).map(j=>j.id),['warden']);
 for(const j of jobs){
  assert.ok(j.name&&j.description&&j.perk&&j.requirement);
  assert.equal(job(j.id),j);
  assert.equal(j.skills.filter(s=>s.type==='active').length,1);
  assert.ok(j.skills.length>=3&&j.skills.length<=4);
  for(const s of j.skills){
   assert.equal(skillJob(s.id),j);
   assert.equal(skill(s.id),s);
   assert.ok(Number.isInteger(s.cost)&&s.cost>0&&s.name&&s.description);
   if(s.type==='active')assert.ok(s.uses>0);
   else assert.equal(s.type,'trait');
  }
 }
 assert.deepEqual(activeSkills(p),[skill('rally')]);
 assert.deepEqual(p.learned,[]);
 assert.equal(p.weapon,'sword');assert.equal(p.shield,'sun');
 assert.notEqual(p.jp,p.xp);assert.notEqual(p.jp,createProfile().jp);
 assert.ok(!unlocked(p,'toString'));
});

test('the first authentic move and action pay for a skill, then jobs and gear open along the crossing',()=>{
 const first=createProfile(),{steps,p,s}=replay(first);
 assert.equal(s.result,'win');
 assert.deepEqual(first,createProfile());
 assert.equal(totalJP(steps[0]),4);
 assert.ok(!canTrain(steps[0],'riposte'));
 assert.equal(totalJP(steps[1]),12);
 assert.ok(canTrain(steps[1],'riposte')&&canTrain(steps[1],'rally'));
 assert.equal(totalJP(steps[2]),12,'enemy movement and poison must not grant JP');
 assert.ok(available(steps[3],'sabre'));
 assert.ok(unlocked(steps[4],'cantor')&&!unlocked(steps[4],'duelist'));
 assert.ok(available(steps[5],'kite'));
 assert.ok(available(steps[6],'sceptre'));
 assert.ok(unlocked(steps[9],'duelist'));
 assert.ok(available(steps[10],'mirror'));
 assert.equal(totalJP(p)-totalJP(steps.at(-1)),16);
 assert.equal(totalJP(p),88);
});

test('Glassfen replays open both original branches and their new specialties, keeping the Bellfounder locked',()=>{
 const first=replay(createProfile()).p;
 const cantor=replay(equip(first,'job','cantor')).p;
 assert.ok(unlocked(cantor,'storm'));
 assert.ok(!unlocked(cantor,'saint'));
 const duelist=replay(equip(first,'job','duelist')).p;
 assert.ok(!unlocked(duelist,'storm')&&!unlocked(duelist,'saint'));
 const veteran=replay(equip(cantor,'job','duelist')).p;
 assert.deepEqual(jobs.filter(j=>unlocked(veteran,j.id)).map(j=>j.id),['warden','cantor','duelist','storm','saint','ranger','censer','mender','lancer','mason']);
 const winner=reward(veteran,{kind:'win',boss:true});
 const ranger=replay(equip(winner,'job','ranger')).p;
 const founder=replay(equip(ranger,'job','founder')).p;
 const storm=replay(equip(founder,'job','storm')).p;
 const scribe=replay(equip(storm,'job','scribe')).p;
 const all=reward(scribe,{kind:'win',boss:true,thresher:true});
 for(const j of jobs){
  const entered=equip(all,'job',j.id);
  assert.equal(entered.job,j.id);
  assert.deepEqual(activeSkills(entered),[signature(j.id)]);
  const result=replay(entered);
  assert.equal(result.s.result,'win');
  assert.ok(j.skills.every(s=>canTrain(result.p,s.id)));
 }
});

test('training draws only from the owner, keeps lifetime rank, and allows one cross-job art and trait',()=>{
 const warden=freeze(earn(createProfile(),48));
 const switched=freeze(equip(warden,'job','cantor'));
 const trained=freeze(train(train(switched,'rally'),'riposte'));
 assert.deepEqual(trained.learned,['rally','riposte']);
 assert.equal(trained.jp.warden,24);assert.equal(trained.jp.cantor,0);
 assert.equal(switched.jp.warden,48);
 assert.equal(rank(trained,'warden'),3);
 assert.equal(rank(trained,'cantor'),1);
 assert.ok(unlocked(trained,'duelist'));
 assert.ok(available(trained,'sceptre'));
 assert.equal(train(trained,'rally'),trained);
 assert.equal(train(trained,'longlight'),trained);
 assert.equal(train(trained,'fireproof'),trained);
 assert.equal(equip(trained,'active','riposte'),trained);
 assert.equal(equip(trained,'trait','rally'),trained);
 assert.equal(equip(trained,'trait','vault'),trained);
 const equipped=freeze(equip(equip(trained,'active','rally'),'trait','riposte'));
 assert.deepEqual(activeSkills(equipped).map(s=>s.id),['sunburst','rally']);
 assert.equal(equipped.trait,'riposte');
 const home=equip(equipped,'job','warden');
 assert.deepEqual(activeSkills(home),[skill('rally')]);
 assert.equal(home.active,'rally','switching jobs preserves the secondary selection');
 assert.deepEqual(equip(equip(home,'active',''),'trait','').learned,trained.learned);
 assert.deepEqual(restoreProfile({profile:equipped}),equipped);
});

test('rank thresholds and mastery count lifetime earnings independently of spending',()=>{
 let p=createProfile();
 for(let i=0;i<rankSteps.length;i++){
  const floor=rankSteps[i];
  p=earn(p,floor-p.xp.warden);
  assert.deepEqual(rankProgress(p,'warden'),{rank:i+1,xp:floor,floor,next:rankSteps[i+1]??null});
  assert.equal(mastered(p,'warden'),false);
 }
 const complete=job('warden').skills.reduce((q,s)=>train(q,s.id),p);
 assert.ok(mastered(complete,'warden'));
 assert.ok(!mastered(complete,'cantor'));
 assert.equal(complete.xp.warden,120);
 assert.ok(complete.jp.warden<complete.xp.warden);
 assert.deepEqual(restoreProfile(JSON.stringify(complete)),complete);
 assert.equal(rank(earn(complete,52),'warden'),5);
});

test('weapon and shield unlocks use lifetime earnings across jobs and reject mismatched slots',()=>{
 assert.equal(equipment.length,6);
 const p=createProfile();
 for(const entry of equipment){
  assert.equal(item(entry.id),entry);
  assert.ok(entry.name&&entry.description&&entry.requirement);
  if(entry.threshold){
   const below=earn(p,entry.threshold-4);
   assert.ok(!available(below,entry.id));
   assert.equal(equip(below,entry.slot,entry.id),below);
  }
  const eligible=earn(p,entry.threshold);
  assert.equal(equip(eligible,entry.slot,entry.id)[entry.slot],entry.id);
 }
 let q=earn(equip(earn(p,24),'job','cantor'),28);
 q=equip(equip(q,'weapon','sceptre'),'shield','mirror');
 assert.equal(q.weapon,'sceptre');assert.equal(q.shield,'mirror');
 assert.deepEqual(restoreProfile(q),q);
 assert.equal(equip(q,'weapon','mirror'),q);
 assert.equal(equip(q,'shield','sabre'),q);
 assert.equal(equip(q,'job','storm'),q);
 assert.equal(equip(q,'__proto__','sabre'),q);
 assert.equal(equip(q,'weapon','').weapon,'sword');assert.equal(equip(q,'shield','').shield,'sun');
});

test('only committed actions, defensive reactions and outcomes earn JP',()=>{
 const p=freeze(createProfile());
 const move={actor:'mara',kind:'move'};
 for(const event of [null,{}, {kind:'undo'},{kind:'cancel'},{kind:'end'},
  {kind:'enemy-move',actor:'thorn'},{kind:'poison',actor:'mara'},
  {...move,actor:'mire'},{...move,preview:true},{...move,cancelled:true},
  {...move,undone:true},{...move,committed:false}]){
  assert.equal(reward(p,event),p);
 }
 const after=reward(p,move);
 assert.equal(totalJP(after),4);
 assert.equal(totalJP(p),0,'an undo can restore the untouched previous profile');
 assert.deepEqual(reward(p,move),after);
 for(const j of jobs)assert.equal(rewardAmount({kind:signature(j.id).id,actor:'mara'}),8);
 for(const kind of ['parry','counter','dodge'])assert.equal(rewardAmount({kind,actor:'mara'}),4);
 assert.equal(rewardAmount({actor:'mara',kind:'tempest',defeated:['thorn','extra','thorn','mara']}),16);
 assert.equal(rewardAmount({kind:'loss'}),4);assert.equal(rewardAmount({kind:'win'}),16);
});

test('legacy saves preserve earned rank and do not charge learned skills twice',()=>{
 const legacy={job:'cantor',ranks:{warden:3},jp:{warden:36,cantor:12},learned:['rally'],active:'rally'};
 const restored=restoreProfile(legacy);
 assert.equal(restored.xp.warden,48);assert.equal(restored.jp.warden,36);
 assert.equal(restored.xp.cantor,12);assert.equal(restored.active,'rally');
 assert.equal(restored.job,'cantor');
 assert.deepEqual(restoreProfile(restored),restored);
 const earned=restoreProfile({xp:{warden:80},learned:['riposte','rally','rally'],trait:'riposte'});
 assert.equal(earned.jp.warden,56);assert.equal(rank(earned,'warden'),4);
 assert.deepEqual(earned.learned,['riposte','rally']);
 for(const raw of [null,false,'{bad json','{}',[],{
  xp:{warden:-3,cantor:NaN},jp:{saint:Infinity},job:'saint',weapon:'bogus',
  learned:['mercy','unknown','__proto__'],active:'tempest',trait:'mercy'
 }])assert.deepEqual(restoreProfile(raw),createProfile());
});
