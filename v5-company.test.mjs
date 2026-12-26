import test from 'node:test';
import assert from 'node:assert/strict';
import * as rules from './dist/varda/gear.mjs';
import {titleDestinations} from './dist/v2/menu/resume.mjs';
import {keyFor} from './dist/lantern/progress.mjs';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {company} from './dist/v4/company/campaign.mjs';
import {availableJobs,memberTabs,canForge} from './dist/v4/diorama/company/access.mjs';
import {ledger,forge} from './dist/v4/company/traits.mjs';

const jobs=p=>availableJobs(p,rules).map(j=>j.id);
const roster=()=>({...freshCompany(),varda:[]});

test('V5 only lists jobs the save supports and the game can equip',()=>{
 const p=roster();
 assert.deepEqual(jobs(p),['warden']);
 p.xp.warden=rules.rankSteps[1]-1;
 assert.deepEqual(jobs(p),['warden']);
 p.xp.warden++;
 assert.deepEqual(jobs(p).sort(),['cantor','ranger','warden']);
 assert.equal(rules.equip(p,'job','duelist'),p);
 assert.equal(rules.equip(p,'job','cantor').job,'cantor');
 p.varda=['cistern'];
 assert.equal(jobs(p).includes('regent'),false);
 p.jp.regent=0;
 assert.ok(jobs(p).includes('regent'));
});
test('V5 job changes use the correct act and stale previews cannot overwrite progress',()=>{
 const records=new Map();
 const storage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)};
 const open=room=>company(new URLSearchParams({room}),storage);
 const early='/v4/jobs/',city='/v4/varda/?screen=jobs&v=3',late='/v4/lantern/?screen=jobs&battle=quarry';
 const first=open(early),p=first.profile;
 assert.ok(first.save({...p,xp:{...p.xp,warden:48},jp:{...p.jp,warden:48}}));
 const a=open(early),b=open(early);
 const preview=rules.equip(a.profile,'job','cantor');
 assert.equal(open(early).profile.job,'warden');
 assert.ok(a.save(preview));
 assert.equal(b.save(rules.equip(b.profile,'job','duelist')),false);
 assert.equal(open(early).profile.job,'cantor');
 const third=open(city);
 assert.ok(third.save(rules.equip(third.profile,'job','duelist')));
 assert.equal(open(city).profile.job,'duelist');
 assert.equal(open(early).profile.job,'cantor');
 const {camp}=open(late);
 assert.ok(camp.equip('job','warden'));
 assert.equal(open(late).profile.job,'warden');
 assert.equal(open(city).profile.job,'duelist');
});
test('V5 availability follows role, party status, story and earned calls',()=>{
 const early={captain:true,active:true,early:true,summons:false};
 assert.deepEqual(memberTabs(early),['jobs','gear','skills','colours']);
 const won=freshCompany(['bell']);
 assert.deepEqual(rules.summons(won),['vesna']);
 assert.deepEqual(memberTabs({...early,summons:true}),['jobs','gear','skills','summons','colours']);
 const companion={captain:false,active:true,early:false,summons:true};
 assert.deepEqual(memberTabs(companion),['skills','gems','summons','colours']);
 assert.deepEqual(memberTabs({...companion,active:false}),['skills','colours']);
 assert.deepEqual(memberTabs({...companion,summons:false}),['skills','gems','colours']);
});
test('V5 does not offer a gem workshop without a possible operation',()=>{
 const empty={spares:[0,0,0,0],shards:3};
 assert.equal(canForge(ledger(empty)),false);
 const paid={workbench:{...empty,shards:4}};
 assert.equal(canForge(ledger(paid.workbench)),true);
 const made=forge(paid,'create',0);
 assert.equal(canForge(made.workbench),true);
 assert.equal(canForge(forge(made,'shatter',0).workbench),false);
});

test('V5 bare Company links use the same autosave and chapter as Continue', t=>{
 const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const records=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>records.get(k)??null}});
 t.after(()=>{if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage});
 const current=()=>titleDestinations().company;
 assert.equal(current(),'/v4/jobs/?battle=glassfen');
 const data={version:1,edition:'2',profile:{varda:[],cleared:[]},battles:{}};
 records.set('fallow.varda.2',JSON.stringify({...data,active:'feast',updated:100}));
 assert.equal(current(),'/v4/varda/?battle=feast&v=3&screen=jobs');
 records.set(keyFor(2),JSON.stringify({...data,active:'quarry',updated:200}));
 assert.equal(current(),'/v4/lantern/?battle=quarry&v=3&screen=jobs');
 records.set('fallow.v2.victories',JSON.stringify(['glassfen']));
 records.set('fallow.varda.2.earlier','300');
 assert.match(current(),/^\/v4\/jobs\/\?battle=ford$/);
});

test('All 16 jobs have distinct heraldry and map shortcuts keep their battle',async()=>{
 const {icon}=await import('./dist/shrine/icons.mjs');
 const {jobControl}=await import('./dist/v5/map-company.mjs');
 const images=rules.jobs.map(({id})=>{
  const svg=icon('job-'+id);
  assert.ok(svg.includes('sigil-job-'+id),id);
  return svg.replace(/class="[^"]+"/g,'');
 });
 assert.equal(images.length,16);
 assert.equal(new Set(images).size,images.length);
 assert.match(jobControl('/v4/lantern/?screen=jobs&battle=rampart'),/screen=jobs&amp;battle=rampart#mara"/);
});

test('V5 distinguishes the native signature, a transfer and a job bonus',async()=>{
 const {skillPanel}=await import('./dist/v4/diorama/company/skills.mjs');
 const p=roster(),ui={learn:true,path:0,node:0};
 const start=skillPanel(p,{},null);
 assert.match(start.html,/Always equipped/);
 assert.doesNotMatch(start.html,/data-act="slot"/);
 const fresh=skillPanel(p,ui,null);
 assert.match(fresh.hint,/other jobs/);
 assert.equal(fresh.run,null);
 p.jp.warden=p.xp.warden=24;
 let next;
 const camp={train(id){next=rules.train(p,id)}};
 const transferable=skillPanel(p,ui,camp);
 assert.equal(transferable.label,'Learn · 12 JP');
 transferable.run();
 assert.equal(next.jp.warden,12);
 assert.equal(next.job,'warden');
 assert.equal(next.active,'');
 assert.equal(skillPanel(next,ui,camp).run,undefined);
 const moved=rules.equip(next,'job','ranger');
 const slot=skillPanel(moved,{},camp);
 assert.equal(slot.slot,'active');
 assert.equal(slot.label,'Equip Rally');
 const bonus=skillPanel(p,{...ui,node:1},camp);
 assert.equal(bonus.label,'Learn · 12 JP');
 assert.match(bonus.hint,/Automatic as Crown Warden/);
});

test('Training from another school only offers eligible learned skills and uses that job’s JP',async()=>{
 const {skillPanel}=await import('./dist/v4/diorama/company/skills.mjs');
 const p=roster(),ui={learn:true,path:0,node:0,school:'cantor'};
 assert.doesNotMatch(skillPanel(p,ui,null).html,/Vesper Cantor/);
 p.jp.warden=p.xp.warden=24;
 p.jp.cantor=p.xp.cantor=24;
 let next;
 const camp={train(id){next=rules.train(p,id)},equip(slot,id){next=rules.equip(next,slot,id)}};
 const school=skillPanel(p,ui,camp);
 assert.equal(school.label,'Learn · 24 JP');
 school.run();
 assert.equal(next.jp.cantor,0);
 assert.equal(next.jp.warden,24);
 assert.equal(next.job,'warden');
 const learned=skillPanel(next,ui,camp);
 assert.equal(learned.label,'Equip Sunburst');
 learned.run();
 assert.equal(next.active,'sunburst');
 assert.equal(next.jp.warden,24);
 assert.equal(next.jp.cantor,0);
 assert.equal(skillPanel(next,ui,camp).run,undefined);
});

test('Every skill path and companion move has artwork in the company sheet',async()=>{
 const {artIcon,skillPanel}=await import('./dist/v4/diorama/company/skills.mjs');
 const {heroes}=await import('./dist/v2/show/rehearsal.mjs');
 for(const hero of heroes)for(const {id} of hero.arts)assert.doesNotMatch(artIcon(id),/sigil-info/,id);
 const p=roster();
 for(const path of [0,1,2]){
  const panel=skillPanel(p,{learn:true,path,node:0},null);
  assert.doesNotMatch(panel.html,/sigil-info/);
 }
 for(const job of rules.jobs)for(const {id} of job.skills)assert.doesNotMatch(artIcon(id),/sigil-info/,id);
});
