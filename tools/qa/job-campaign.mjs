// Run with node tools/qa/job-campaign.mjs. No prepared profile, added JP,
// rank overrides, contract rewards or repeat clears. Auto chooses every order.
// The only decisions between battles are which job to train and which art to learn.
import assert from 'node:assert/strict';
import * as school from '../../dist/shrine/jobs.mjs';
import {createVault,freshBook} from '../../dist/shrine/vault.mjs';
import {isContract} from '../../dist/shrine/winter-index.mjs';
import {purseVictory} from '../../dist/shrine/provisions.mjs';
import {autoOrder as chooseOld} from '../../dist/shrine/autoplay.mjs';
import * as glassfen from '../../dist/shrine/rules.mjs';
import * as bell from '../../dist/shrine/boss-rules.mjs';
import * as thresh from '../../dist/shrine/thresher-rules.mjs';
import {roadIds} from '../../dist/shrine/road-board.mjs';
import {roadRules as southRules} from '../../dist/shrine/road-rules.mjs';
import {winterRules} from '../../dist/shrine/winter-rules.mjs';

import {autoOrder} from '../../dist/v2/autoplay.mjs';
import {initiative} from '../../dist/v2/acts/initiative.mjs';
import {campaignBoard} from '../../dist/v2/acts/boards.mjs';
import {roadRules} from '../../dist/v2/acts/roads.mjs';
import {bossRules} from '../../dist/v2/acts/bosses.mjs';
import {readProfile,saveProfile,battleIds} from '../../dist/v2/acts/profile.mjs';
import {journal} from '../../dist/v2/acts/progress.mjs';
import * as fen from '../../dist/v2/glassfen/rules.mjs';
import * as fenBoard from '../../dist/v2/glassfen/board.mjs';

import {autoOrder as cityOrder} from '../../dist/varda/auto.mjs';
import {rules as cityRules} from '../../dist/varda/combat.mjs';
import {openCampaign,journal as ledger} from '../../dist/varda/save.mjs';
import {story} from '../../dist/varda/story.mjs';
import {board as city} from '../../dist/varda/maps.mjs';
import * as royal from '../../dist/varda/gear.mjs';
import {openBook,formation,restore} from '../../dist/lantern/book.mjs';
import {chapters} from '../../dist/lantern/story.mjs';
import {survey} from '../../dist/lantern/survey.mjs';
import {rules as finalRules} from '../../dist/lantern/combat.mjs';
import {nextOrder} from '../../dist/lantern/auto.mjs';

// The next rank to pursue comes from the real paths. Try unused outfits
// once every available prerequisite is met.
const priorities=['warden','cantor','ranger','duelist','founder','storm','scribe'];
const target=id=>Math.max(...school.jobs.flatMap(j=>j.need.filter(([key])=>key===id).map(([,rank])=>rank)));
function chooseJob(p){
 return priorities.find(id=>school.rank(p,id)<target(id)&&school.unlocked(p,id))||
  school.jobs.find(j=>!j.secret&&!p.xp[j.id]&&school.unlocked(p,j.id))?.id||p.job;
}
function learn(p){
 const art=school.signature(p.job);
 if(!school.canTrain(p,art.id))return p;
 const next=school.train(p,art.id);
 assert.ok(next.learned.includes(art.id));
 assert.equal(next.xp[p.job],p.xp[p.job]);
 assert.equal(next.jp[p.job],p.jp[p.job]-art.cost);
 return next;
}
function playOld(memory,id){
 const save=createVault(memory),book=save.get()||freshBook();
 const job=chooseJob(book.profile);
 let p=school.equip(book.profile,'job',job);
 assert.equal(p.job,job);
 const r=({glassfen,bell,thresh})[id]||(roadIds.includes(id)?southRules:winterRules)(id);
 let s=r.start(p),orders=0;
 assert.equal(s.loadout.job,job,id+' must field the chosen outfit');
 while(!s.result&&orders<110){
  const q=chooseOld(s);
  assert.ok(q&&r.targets(s,q.id)[q.tile],id+' legal order');
  const result=r.issue(s,q.id,q.tile);
  s=result.state;
  // Mirror the event settlement in shrine/main.mjs before opening the next map.
  p=result.events.reduce(school.reward,p);
  if(s.result)p=school.reward(p,{kind:s.result,boss:s.boss,thresher:s.thresher});
  p={...p,bag:{...s.bag}};
  orders++;
 }
 assert.equal(s.result,'win',id);
 const profile=learn(purseVictory(p,id));
 assert.ok(save.put({...book,map:id,profile}));
 assert.deepEqual(save.get().profile,profile);
 return {orders,profile};
}
function playJournal(b,r,log,choose,job){
 let state=log.restore(),orders=0;
 assert.equal(state.units.find(u=>u.id==='mara').loadout.job,job);
 while(!state.result&&orders<110){
  const q=choose(state,r,b),out=r.apply(state,q.id,q.tile);
  assert.ok(out.ok,out.reason);
  assert.ok(log.record(q.id,q.tile,out.state,out.events));
  state=out.state;
  orders++;
 }
 assert.equal(state.result,'win',b.id);
 return orders;
}
function playNew(memory,id){
 const p=readProfile(memory),job=chooseJob(p),equipped=school.equip(p,'job',job);
 assert.equal(equipped.job,job);
 assert.ok(saveProfile(equipped,p,memory));
 const b=id==='glassfen'?fenBoard:campaignBoard(id);
 const r=initiative(id==='glassfen'?fen:(b.boss?bossRules:roadRules)(b));
 const orders=playJournal(b,r,journal(id,r,memory,{company:true}),autoOrder,job);
 const after=readProfile(memory),profile=learn(after);
 assert.ok(saveProfile(profile,after,memory));
 assert.deepEqual(readProfile(memory),profile);
 return {orders,profile};
}
function campaign(v){
 const data=new Map();
 const memory={getItem:k=>data.get(k)??null,setItem:(k,val)=>data.set(k,val),removeItem:k=>data.delete(k)};
 const seen=new Set(),used=new Set();
 let count=0,profile;
 function note(id,p,n){
  assert.ok(!seen.has(id),'No repeat battles');
  seen.add(id);used.add(p.job);count+=n;
  const visible=royal.jobs.filter(j=>royal.unlocked(p,j.id));
  console.log('V'+v,id,school.job(p.job)?.secret?'hidden job':p.job,n,'orders,',visible.length,'jobs unlocked');
  return visible.length;
 }
 for(const id of battleIds.filter(id=>!isContract(id))){
  const result=(v===1?playOld:playNew)(memory,id);
  profile=result.profile;
  const open=note(id,{...profile,varda:[]},result.orders);
  assert.ok(profile.cleared.includes(id));
  if(id==='thresh')assert.equal(open,15);
 }
 const travel=id=>openCampaign('?v='+v+'&screen=battle&battle='+id,memory);
 for(const {id} of story){
  const c=travel(id);
  const pick=royal.jobs.find(j=>royal.unlocked(c.profile,j.id)&&!c.profile.xp[j.id]);
  if(pick)assert.ok(c.save(royal.equip(c.profile,'job',pick.id)));
  const b=city(id),r=cityRules(b,c.edition);
  const n=playJournal(b,r,ledger(c,r),cityOrder,c.profile.job);
  profile=travel(id).profile;
  assert.ok(profile.varda.includes(id));
  const open=note(id,profile,n);
  if(id==='cistern')assert.equal(open,16);
 }
 const later=()=>openBook(v,{memory,training:profile,inherited:royal.summons(profile)});
 for(const [i,{id}] of chapters.entries()){
  const c=later(),r=finalRules(survey(id));
  const job=royal.jobs.filter(j=>!used.has(j.id))[0]?.id||priorities[i%priorities.length];
  if(c.profile.training.job!==job)assert.ok(c.equip('job',job));
  const start=formation(c.profile,id,v),orders=[];
  let state=r.start(start);
  assert.equal(state.units.find(u=>u.id==='mara').loadout.job,job);
  assert.ok(c.checkpoint(id,start,orders,state));
  while(!state.result&&orders.length<140){
   const {order,to}=nextOrder(state,r),out=r.apply(state,order,to);
   assert.ok(out.ok,out.reason);
   state=out.state;
   orders.push([order,to??null]);
   assert.ok(c.checkpoint(id,start,orders,state));
   if(orders.length===4&&!state.result)assert.deepEqual(restore(later().current.battles[id],r),state);
  }
  assert.equal(state.result,'win',id);
  const earned=later().profile;
  assert.ok(earned.cleared.includes(id));
  assert.equal(earned.training.job,job);
  assert.equal(note(id,earned.training,orders.length),16);
  assert.deepEqual(earned.training.learned,profile.learned);
 }
 assert.equal(used.size,16);
 assert.deepEqual(used,new Set(royal.jobs.map(j=>j.id)));
 console.log('V'+v,seen.size,'wins,',count,'orders. All 16 jobs unlocked and deployed.');
}
for(const edition of [1,2])campaign(edition);
