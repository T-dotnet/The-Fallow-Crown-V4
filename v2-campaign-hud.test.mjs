import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshCompany} from './dist/v2/acts/profile.mjs';
import {initiative} from './dist/v2/acts/initiative.mjs';
import * as board from './dist/v2/glassfen/board.mjs';
import * as crossing from './dist/v2/glassfen/rules.mjs';
import {dossier} from './dist/v2/dossier.mjs';
import {actionPoints,companyLinks,destinations,earnings,fieldLinks,handoff,mapURL,nextChapter,orders,timeline} from './dist/v2/campaign-hud.mjs';
import {chapters} from './dist/shrine/chronicle.mjs';
import {northernChapters} from './dist/shrine/winter-story.mjs';

const rules=initiative(crossing),context={board,rules};
const price=(s,id)=>rules.options(s).find(o=>o.id===id);
const draw=(s,mode)=>orders({state:s,mode},rules.options(s),()=> '');
const field=(details,key)=>details.sections.flatMap(p=>p.rows).find(row=>row.label===key)?.value;
const keys=html=>[...html.matchAll(/data-key="([^"]+)"/g)].map(m=>m[1]);

test('Campaign map pins the battle and reveals the next story road without advancing on a contract',()=>{
 const all=[...chapters,...northernChapters];
 for(const {id} of all)assert.equal(mapURL(id),'/v2/map/?battle='+id+'&amp;back=battle');
 for(const [id,next] of [['glassfen','ford'],['bell','scales'],['rope','thresh']]){
  const link=nextChapter(all,id);
  assert.equal(link.href,'/v2/map/?battle='+next+'&amp;from='+id);
  assert.equal(link.title,all.find(c=>c.id===next).title);
 }
 for(const id of ['honey','gorge','saltroad','choir'])assert.equal(nextChapter(all,id),null);
 assert.equal(nextChapter(all,'thresh').href,'/varda/?v=2');
});

test('The portrait rail follows remaining turns and inspects every type of recruit without switching heroes',()=>{
 for(const party of [[],['mage'],['guard','healer'],['smith','scout'],['archer','mage']]){
  const state=rules.start({...freshCompany(),party});
  const before=structuredClone(state);
  const row=timeline(state,u=>u.name);
  assert.deepEqual(keys(row),state.timeline);
  assert.match(row,/Inspect Now · Mara/);
  assert.doesNotMatch(row,/data-do="select"/);
  for(const u of state.units.filter(u=>u.side==='hero')){
   const details=dossier(state,u,context);
   assert.doesNotMatch(details.subtitle,/undefined|Enemy/);
   assert.equal(field(details,'Action points'),'3 / 3 AP');
   assert.match(field(details,'Move'),/1 AP/);
   assert.match(field(details,'Strike'),/2 AP/);
  }
  assert.deepEqual(state,before);
  const passed=rules.apply(state,'end').state;
  assert.deepEqual(keys(timeline(passed,u=>u.name)),passed.timeline);
  if(party.length)assert.equal(passed.active,passed.units[1].id);
 }
});

test('Command sheets read AP, Focus, limited arts and bag counts from the deployed formation',()=>{
 const profile={...freshCompany(['bell']),job:'founder',weapon:'vesper',shield:'reliquary',
  learned:['vault','sanctuary'],trait:'vault',active:'sanctuary',bag:{tonic:0,balm:1,salt:2}};
 const state=rules.start(profile);
 const arts=rules.options(state).filter(o=>o.group==='art');
 assert.equal(actionPoints('arts',null,arts),'1–2 AP');
 assert.equal(actionPoints('arts',null,arts,price(state,'lantern')),'1 AP');
 assert.equal(actionPoints('guard',price(state,'guard')),'3 AP');
 const menu=draw(state,'arts');
 assert.equal((menu.match(/data-do=/g)||[]).length,9); // eight orders and close
 assert.match(menu,/Vesna’s Reprieve/);
 assert.match(menu,/2 AP · 3 ◆ · 1 left/);
 assert.match(menu,/Leap/);
 const details=dossier(state,'mara',context);
 assert.match(details.subtitle,/Bellfounder/);
 assert.match(field(details,'Weapon'),/Vesperbrand/);
 assert.match(field(details,'Shield'),/Heart Reliquary/);
 assert.match(field(details,'Trait'),/Vault/);
 assert.match(field(details,'Secondary'),/Sanctuary/);
 const opened=rules.apply(state,'lantern').state;
 assert.equal(actionPoints('guard',price(opened,'guard')),'2 AP');
 assert.match(draw(opened,'bag'),/Storm Salt<\/strong><small>×2/);
 const spent=rules.apply(opened,'salt').state;
 const bag=draw(spent,'bag');
 assert.match(bag,/Storm Salt<\/strong><small>×1/);
 assert.match(bag,/Used this round/);
 assert.equal((bag.match(/aria-disabled="true"/g)||[]).length,3);
 assert.equal(spent.units[0].ap,opened.units[0].ap);
 assert.equal(opened.bag.salt,2);
 const ally=rules.apply(state,'end').state;
 assert.match(draw(ally,'bag'),/Use on Mara’s turn/);
 assert.doesNotMatch(draw(ally,'bag'),/data-do="salt"/);
});

test('A handoff names the actual attacker and next ally, including a skipped attack',()=>{
 const state=rules.start({...freshCompany(),party:['guard','healer']});
 assert.equal(handoff(state,{enemy:'mire',next:'guard'}),'Next · Fen Warden → Tovin');
 assert.equal(handoff(state,{next:'healer'}),'Next · Ana');
 assert.equal(handoff(state,{}),'');
});

test('Village links preserve the battle, and earnings use its job even after a wardrobe change',()=>{
 const profile=freshCompany(),state=rules.start(profile),vm={state,earned:12,profile:{...profile,job:'cantor'}};
 const north=destinations('thresh'),south=destinations('glassfen');
 assert.match(fieldLinks(vm,north),/jobs\/\?battle=thresh&amp;back=battle/);
 assert.match(fieldLinks(vm,south),/town\/\?battle=glassfen&amp;back=battle/);
 assert.match(companyLinks(vm,north),/Loafbridge/);
 assert.match(companyLinks(vm,south),/Reedmarket/);
 assert.match(companyLinks(vm,south),/Crown Warden/);
 assert.match(companyLinks(vm,south),/\+12 JP earned this battle/);
 assert.equal(earnings(null),'');
 const won=earnings({job:'warden',jp:36,silver:50,items:['vesper','reliquary'],jobs:['founder']});
 for(const text of ['+36 JP','+50','Vesperbrand','Heart Reliquary','Bellfounder'])assert.ok(won.includes(text));
 assert.doesNotMatch(earnings({job:'warden',jp:4,silver:0}),/Silver|New gear/);
});
