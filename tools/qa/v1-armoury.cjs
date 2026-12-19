// Serve dist locally. Run node tools/qa/v1-armoury.cjs http://127.0.0.1:9044
// Add fresh or veteran to run just that fixture.
// Only the 3D draw stage is stubbed. Drive the real title, atlas, village,
// battle, catalogue, progression and save code in disposable browser contexts.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:9044').replace(/\/$/,'');
const stage=[
 "import {people,place} from './director.mjs';",
 'export async function makeStage(){',
 ' const view={span:16,yaw:0,pitch:.5,look:[0,0,0]};',
 ' return {resize(){},pick(){},view,tacticalView(){return view},',
 '  art:{project:([x,y,z])=>[innerWidth/2+x*20,innerHeight/2+(z-y)*15]},',
 '  draw(vm){window.tryOn=vm.trial||vm.profile;',
 '   const poses=Object.fromEntries(people(vm.s).map(u=>[u.id,{pos:place(vm.s,u.at)}]));',
 '   return {poses,view}}};',
 '}'
].join('\n');
const issues=new Set();
const cp=(k,v)=>'[data-cp="'+k+'"]'+(v?'[data-value="'+v+'"]':'');
const tab=v=>'.cp-tabs '+cp('tab',v);
const title='/crown.html?screen=title';
const modal='dialog.arm-index[open]';
const row='.arm-results button[data-entry]:not([hidden])';
const find=k=>'[data-arm-open="'+k+'"]';
const pressed='[aria-pressed=true]';
const frame=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
const viewports=[[320,568],[390,844],[568,267],[667,375],[844,390],[768,1024],[1024,768],[1440,900],[1920,1080],[2560,1440]];
const totals={layouts:0,jobs:0,learned:0,pieces:0};

// Check the actual text and button hit areas, excluding decorative crests,
// even for choices at the far end of a scrollable rail.
function geometry(tag){
 const root=document.querySelector('dialog.arm-index[open]')||document.querySelector('.fc-chapel');
 const faults=new Set(),prefix=innerWidth+'×'+innerHeight+' '+tag+' ';
 const fail=note=>faults.add(prefix+note);
 const box=e=>e.getBoundingClientRect(),on=e=>e.offsetWidth&&e.offsetHeight;
 const label=e=>e.dataset.value||e.dataset.ref||e.dataset.entry||e.dataset.kind||e.className;
 const panel=box(root);
 if(panel.left<0||panel.top<0||panel.right>innerWidth+1||panel.bottom>innerHeight+1)fail('panel outside viewport');
 for(const e of root.querySelectorAll('.arm-results,.arm-filters,.arm-page,.cp-head,.cp-bottom,.arm-bar,.cp-scroll,.arm-slots,.arm-compare,.cp-skill')){
  if(!on(e))continue;
  if(e.scrollWidth>e.clientWidth+2)fail(label(e)+' horizontal overflow '+(e.scrollWidth-e.clientWidth));
  if(e.matches('.cp-scroll,.arm-results')&&e.clientHeight<44)fail(label(e)+' too short '+e.clientHeight);
 }
 const range=document.createRange();
 for(const e of root.querySelectorAll('button,input')){
  if(!on(e))continue;
  const r=box(e),name=label(e);
  if(r.width<27||r.height<27)fail(name+' small '+Math.round(r.width)+'×'+Math.round(r.height));
  const nodes=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
  for(let n=nodes.nextNode();n;n=nodes.nextNode()){
   if(!n.nodeValue.trim()||n.parentElement.closest('svg'))continue;
   range.selectNodeContents(n);
   for(const t of range.getClientRects())if(t.width&&t.height&&
      (t.left<r.left-2||t.right>r.right+2||t.top<r.top-3||t.bottom>r.bottom+3)){
    fail(name+' text outside button '+n.nodeValue.trim());
   }
  }
  const area=e.closest('.cp-scroll,.arm-jobs,.arm-results');
  const at=(x,y)=>e.contains(document.elementFromPoint(x,y));
  if(!e.disabled&&!at(r.left+r.width/2,r.top+r.height/2)){
   if(!area){fail(name+' covered');continue}
   const before=[area.scrollLeft,area.scrollTop];
   const a=box(area);
   const inset=area.querySelector('.arm-gear[data-compare] .arm-compare')?.offsetHeight||0;
   area.scrollTop+=r.y+r.height/2-a.y-(a.height+inset)/2;
   area.scrollLeft+=r.x+r.width/2-a.x-a.width/2;
   const b=box(e);
   if(!at(b.left+b.width/2,b.top+b.height/2))fail(name+' unreachable');
   [area.scrollLeft,area.scrollTop]=before;
  }
 }
 return [...faults];
}

async function room(browser,touch){
 const p=await browser.newPage({hasTouch:touch,reducedMotion:'reduce',
  viewport:touch?{width:390,height:844}:{width:1440,height:900}});
 p.setDefaultTimeout(30000);
 p.setDefaultNavigationTimeout(60000);
 p.on('pageerror',e=>issues.add(e.stack||e.message));
 p.on('response',r=>{if(r.status()>=400)issues.add(r.status()+' '+r.url())});
 await p.route('**/shrine/theatre.mjs',r=>r.fulfill({contentType:'application/javascript',body:stage}));
 const get=sel=>p.locator(sel);
 const click=sel=>touch?get(sel).tap():get(sel).click();
 const key=k=>p.keyboard.press(k);
 const text=sel=>get(sel).innerText();
 const active=async sel=>{
  await p.evaluate(frame);
  const error=await p.evaluate(sel=>{
   const e=document.activeElement,r=e.getBoundingClientRect();
   if(!e.matches(sel))return 'expected '+sel+', focused '+e.tagName+' '+JSON.stringify(e.dataset);
   if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))return 'focused offscreen '+sel;
  },sel);
  if(error)issues.add(error);
 };
 const layout=async tag=>{
  await p.evaluate(frame);
  for(const msg of await p.evaluate(geometry,tag))issues.add(msg);
  totals.layouts++;
 };
 const ledger=async screen=>get('body[data-ready=true][data-page="'+screen+'"]').waitFor();
 const snapshot=async(slot='auto')=>p.evaluate(slot=>JSON.parse(localStorage.getItem('fallow-crown:ledger:v3:'+slot)),slot);
 const open=async kind=>{
  await click(find(kind));await get(modal).waitFor();
  await active(touch?modal+' [data-back]':modal+' input');
 };
 const close=async(sel,escape=false)=>{
  if(escape)await key('Escape');else await click(modal+' [data-back]');
  await get('dialog.arm-index').waitFor({state:'detached'});await active(sel);
 };
 const filter=async(kind,n)=>{
  await click(modal+' [data-kind="'+kind+'"]');
  assert.equal(await get(row).count(),n,kind+' result count');
  assert.equal(await get(modal+' [data-kind]'+pressed).getAttribute('data-kind'),kind);
 };
 const search=async(q,n)=>{
  await get(modal+' input').fill(q);
  assert.equal(await get(row).count(),n,'search '+q);
 };
 const enter=async(sel,arrow='ArrowDown')=>{
  await key(arrow);await active(row);
  await key('Enter');await get('dialog.arm-index').waitFor({state:'detached'});
  await active(sel);
 };
 const fitting=async()=>{
  await click('[data-act=jobs]');
  await get('body[data-ready=true] .cp-tabs').waitFor();
  await active(tab('job'));
 };
 const atlas=async act=>{
  await p.goto(base+title,{waitUntil:'domcontentloaded'});await ledger('title');
  await click('[data-act=go][data-val=chapters]');await ledger('chapters');
  await click('[data-act=chapter-map][data-val="'+act+'"]');await ledger('map');
 };
 return {p,get,click,key,text,active,layout,ledger,snapshot,open,close,filter,search,enter,fitting,atlas};
}

async function fresh(browser){
 const {p,get,click,text,layout,ledger,snapshot,open,close,filter,search,enter,fitting,atlas}=await room(browser,true);
 await atlas(1);await fitting();
 const before=await snapshot();
 assert.equal(before.profile.job,'warden');
 assert.equal(await get('.arm-job').count(),16);
 assert.equal(await get('.arm-job[data-locked]').count(),15);
 await layout('new');
 await click(tab('skills'));
 assert.equal(await get('.cp-skill button:disabled').count(),3,'insufficient JP should render the three prices');
 assert.match(await get(cp('train','rally')).getAttribute('aria-label'),/12.*JP/);
 await click(tab('job'));
 await open('job');await layout('directory');
 await filter('ready',1);await filter('learn',0);
 await click('[data-clear]');assert.equal(await get(row).count(),16);
 await filter('locked',15);await search('Pole Star',0); // Undiscovered skills stay secret.
 await search('secret',2);await click(row+'[data-entry="j14"]');
 assert.equal(await get('.arm-results .arm-clue').count(),1);
 await close(find('job'));
 await click('[data-ref="j13"]');
 assert.match(await text('.arm-results .arm-clue'),/Hour Regent/);
 await close('[data-ref="j13"]',true);
 await open('job');await search('freeze whiteout',1);
 await enter(cp('job','scribe'));
 assert.equal(await get('.arm-needs span').count(),2);
 assert.equal(await get(cp('equip')).count(),0);
 await click(tab('skills'));await layout('locked skills');
 assert.equal(await get('.cp-skill button:disabled').count(),3);
 await click(tab('job'));await click(cp('revert'));
 assert.equal(await get('.fc-chapel').getAttribute('data-job'),'warden');
 await click(tab('gear'));await open('gear');
 const weapons=await get(row).count();
 await filter('ready',1);await filter('locked',weapons-1);
 await search('night star',1);await enter(cp('item','nightstar'),'Enter');
 assert.match(await text('.arm-compare'),/locked preview/i);
 assert.equal(await get(cp('equip')).count(),0);
 await layout('locked gear');
 await click(cp('revert'));await click(cp('gear','shield'));
 await click(cp('item','mirror'));
 assert.ok(await get('.cp-requirement').isVisible());
 await click('.cp-close');await ledger('map');
 assert.deepEqual(await snapshot(),before,'browsing may not commit a trial or create a battle');
 await p.close();console.log('Fresh map, locked jobs, hidden clues, search and gear preview passed.');
}

async function booked(p){
 return p.evaluate(async()=>{
  const {createVault,freshBook}=await import('/shrine/vault.mjs');
  const {jobs,allGear}=await import('/shrine/jobs.mjs');
  const {start,issue,targets}=await import('/shrine/rules.mjs');
  const {winterRules}=await import('/shrine/winter-rules.mjs');
  const {headings}=await import('/shrine/director.mjs');
  const b=freshBook(),profile=b.profile;
  profile.trophies=['bell','thresh'];
  profile.cleared=[...new Set(allGear.map(g=>g.drop).filter(Boolean))];
  profile.roster=['archer','mage'];profile.party=['archer','mage'];
  profile.bag.tonic=0;profile.silver=317;
  for(const j of jobs)profile.xp[j.id]=profile.jp[j.id]=240;
  b.where='battle';
  let s=start(profile);
  s=issue(s,'lantern').state;
  s=issue(s,'end').state;
  s=issue(s,'move',Object.keys(targets(s,'move'))[0]).state;
  b.battles.glassfen={s,heads:{...headings(),mara:.47}};
  b.battles.scales={s:winterRules('scales').start(profile),heads:{mara:1.6}};
  const v=createVault();
  if(!v.put(b)||!v.put(b,'1'))throw Error('slot not writable');
  return {jobs,allGear};
 });
}

async function veteran(browser){
 const {p,get,click,key,text,active,layout,ledger,snapshot,open,close,filter,search,enter,fitting,atlas}=await room(browser,false);
 await p.goto(base+title,{waitUntil:'domcontentloaded'});await ledger('title');
 const {jobs,allGear}=await booked(p);
 assert.equal(jobs.length,15);
 const manual=await snapshot('1');
 await atlas(2);await click('.world-foot .town');await ledger('town');
 const before=await snapshot(),origin=p.url();
 await fitting();
 assert.equal(new URL(p.url()).searchParams.get('battle')||'glassfen','glassfen');
 // The footer also has a View skills shortcut. It isn't a fourth tab.
 await key('ArrowLeft');await active(tab('gear'));
 await key('ArrowRight');await active(tab('job'));
 await click(tab('job'));
 await key('ArrowRight');await active(tab('skills'));
 await key('ArrowRight');await active(tab('gear'));
 await key('ArrowLeft');await active(tab('skills'));
 await key('ArrowLeft');await active(tab('job'));
 await open('job');
 await filter('ready',15);await filter('learn',15);await filter('locked',1);
 await filter('all',16);
 await search('rimebite',1);await enter(cp('job','scribe'));
 await p.waitForFunction(()=>window.tryOn?.job==='scribe');
 await key('Home');await active(cp('job','warden'));
 await key('End');await active(cp('job','stargazer'));
 await key('ArrowLeft');await active(cp('job','dancer'));
 await key('ArrowRight');await active(cp('job','stargazer'));
 await key('ArrowRight');await active(cp('job','warden'));
 const cols=await get('.arm-jobs').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
 await key('ArrowDown');await active('[data-ref="j'+cols+'"]');
 await key('ArrowUp');await active(cp('job','warden'));
 assert.deepEqual(await snapshot(),before,'preview changed autosave');
 console.log('Menu, arrows, directory search and preview isolation checked.');
 for(const j of jobs){
  await click(cp('job',j.id));await active(cp('job',j.id));
  assert.equal(await text('.cp-name h3'),j.name);
  if(j.id!=='warden')await click(cp('equip',j.id));
  const save=await snapshot();
  assert.equal(save.profile.job,j.id);
  assert.equal(save.battles.glassfen.s.loadout.job,j.id);
  totals.jobs++;
 }
 await click(tab('skills'));
 for(const j of jobs){
  await click(cp('job',j.id));
  let remaining=before.profile.jp[j.id];
  for(const k of j.skills){
   await click(cp('train',k.id));
   await active(cp('apply',k.id));
   const {profile}=await snapshot();
   remaining-=k.cost;
   assert.equal(profile.jp[j.id],remaining,k.name);
   assert.equal(profile.xp[j.id],before.profile.xp[j.id],j.name);
   assert.equal(profile.learned.filter(id=>id===k.id).length,1,k.name);
   totals.learned++;
  }
 }
 await open('job');await filter('learn',0);
 await close(find('job'),true);
 await click(cp('job','ranger'));await click(cp('apply','reedshot'));
 await click(cp('job','mason'));await click(cp('apply','mortar'));
 await click(cp('slot','active'));await active(cp('remove','reedshot'));
 await click(cp('remove','reedshot'));await active(cp('apply','reedshot'));
 assert.equal((await snapshot()).profile.active,'');
 await click(cp('apply','reedshot'));await click(cp('slot','trait'));await active(cp('remove','mortar'));
 await click('.cp-bank');await active('.cp-help summary');
 await click(tab('gear'));
 for(const slot of ['weapon','shield']){
  await click(cp('gear',slot));
  const other=slot==='weapon'?'shield':'weapon';
  await key('ArrowRight');await active(cp('gear',other));
  await key('ArrowLeft');await active(cp('gear',slot));
  assert.match(await text('.arm-chapter:first-of-type h3'),/The Price of Bread/);
  const list=allGear.filter(g=>g.slot===slot);
  assert.equal(await get('.arm-piece').count(),list.length);
  await open('gear');await filter('ready',list.length);
  await filter('locked',0);await click('[data-clear]');
  const id=slot==='weapon'?'quill':'pavise';
  await search(slot==='weapon'?'jade quill':"baker's pavise",1);
  await enter(cp('item',id));await layout('compare '+slot);
  await p.waitForFunction(({slot,id})=>window.tryOn?.[slot]===id,{slot,id});
  const saved=await snapshot();
  const ids=await get('.arm-piece').evaluateAll(nodes=>nodes.map(e=>e.dataset.value));
  await key('Home');await active(cp('item',ids[0]));
  await key('End');await active(cp('item',ids.at(-1)));
  await key('ArrowRight');await active(cp('item',ids[0]));
  const columns=await get('.arm-pieces').first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
  await key('ArrowDown');await active(cp('item',ids[columns]));
  await key('ArrowUp');await active(cp('item',ids[0]));
  for(const g of list){
   await click(cp('item',g.id));
   await active(cp('item',g.id)+pressed);
   assert.ok(await get(g.id===saved.profile[slot]?'.arm-equipped':'.arm-compare').isVisible(),g.id);
   totals.pieces++;
  }
  await click(cp('item',id));await click(cp('revert'));
  assert.deepEqual(await snapshot(),saved);
  await click(cp('item',id));await click(cp('equip',id));
  assert.equal((await snapshot()).profile[slot],id);
 }
 await click('.arm-summons summary');
 assert.equal(await get('.arm-summons[open] .cp-gift').count(),2);
 console.log('All jobs, skills, gear previews, assignments, shortcuts and JP checks complete.');

 const device=await p.context().newCDPSession(p);
 for(const [width,height] of viewports){
  await p.setViewportSize({width,height});
  const insets=width===390?{left:0,right:0,top:47,bottom:34}:
   [568,844].includes(width)?{left:35,right:35,top:0,bottom:21}:{left:0,right:0,top:0,bottom:0};
  await device.send('Emulation.setSafeAreaInsetsOverride',{insets});
  await click(tab('job'));await layout('jobs');
  await open('job');await layout('jobs search');await close(find('job'),true);
  await click(tab('skills'));await layout('skills');
  await click(tab('gear'));await click(cp('item','reliquary'));
  await active(cp('item','reliquary')+pressed);await layout('gear');
  await open('gear');await layout('gear search');await close(find('gear'));
 }
 await p.setViewportSize({width:1440,height:900});
 await click('.cp-close');await ledger('town');
 assert.equal(p.url(),origin);
 const after=await snapshot();
 assert.equal(after.map,before.map);
 assert.equal(after.where,before.where);
 assert.deepEqual(after.battles.scales,before.battles.scales);
 assert.deepEqual(after.battles.glassfen.heads,before.battles.glassfen.heads);
 const state=s=>{const {loadout,...board}=s.battles.glassfen.s;return board};
 assert.deepEqual(state(after),state(before));
 for(const k of ['bag','party','roster','silver','xp','trophies','cleared'])assert.deepEqual(after.profile[k],before.profile[k],k);
 const kit={job:'stargazer',active:'reedshot',trait:'mortar',weapon:'quill',shield:'pavise'};
 for(const [slot,id] of Object.entries(kit)){
  assert.equal(after.profile[slot],id);
  assert.equal(after.battles.glassfen.s.loadout[slot],id);
 }
 assert.deepEqual(await snapshot('1'),manual);
 await p.goto(base+title,{waitUntil:'domcontentloaded'});await ledger('title');
 await click('[data-act=resume]');
 await get('body[data-ready=true] .bh-jobs').waitFor();
 await click('.bh-jobs');await active(tab('job'));
 assert.equal(await text('.cp-name h3'),'Star Witness');
 await click(tab('skills'));assert.equal(await get('.cp-skill [data-cp=apply]').count(),3);
 await key('Escape');await active('.bh-jobs');
 assert.deepEqual(state(await snapshot()),state(before));
 assert.deepEqual(await snapshot('1'),manual);
 await p.close();console.log('Saved encounter, manual slot, inventory, return path and Continue passed.');
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',
  args:['--disable-gpu','--disable-3d-apis','--disable-webgl','--disable-dev-shm-usage','--renderer-process-limit=1']});
 try{
  const cases=[fresh,veteran].filter(test=>!process.argv[3]||process.argv[3]===test.name);
  assert.ok(cases.length,'Expected fresh or veteran');
  for(const check of cases){
   try{await check(browser)}
   catch(e){issues.add(check.name+' '+e.stack)}
   finally{for(const context of browser.contexts())await context.close()}
  }
 }finally{await browser.close()}
 console.log(totals);
 for(const issue of issues)console.error(issue);
 assert.equal(issues.size,0,'Fitting room errors');
})().catch(e=>{console.error(e);process.exitCode=1});
