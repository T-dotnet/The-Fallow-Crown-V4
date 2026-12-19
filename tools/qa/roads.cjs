// Serve dist/ locally and install Playwright with Chromium, then run
// node tools/qa/roads.cjs [base URL] [both|desktop|phone] [last chapter]
// Optional env: CHROMIUM (system binary), QA_OUT (screenshot directory).
// For a test server with an untrusted HTTPS certificate, QA_ALLOW_TEST_CERT=1
// applies only to the disposable browser contexts created by this script.
// Capture pauses the game's own clock. We issue normal orders through its
// controls, skip their animations, and seek one real action in each new fight.
// Never seed or edit a profile, battle, save file or list of unlocked chapters.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('playwright');
const routes=require('./road-playthroughs.json');
const ids=Object.keys(routes),party=['archer','mage'];
const [base='http://127.0.0.1:3000',device='both',through='bell']=process.argv.slice(2);
assert.ok(ids.includes(through),'Unknown chapter '+through);
assert.ok(['both','desktop','phone'].includes(device),'Choose desktop, phone or both');
const out=process.env.QA_OUT||os.tmpdir();
const desktop={width:1360,height:820},portrait={width:390,height:844},landscape={width:844,height:390};
fs.mkdirSync(out,{recursive:true});

const button=(key,value)=>'button[data-act="'+key+'"]'+(value?'[data-val="'+value+'"]':'');
const hud=(key,value)=>'button[data-do="'+key+'"]'+(value?'[data-value="'+value+'"]':'');
const dialog=(key,value)=>'dialog[open] button[data-order="'+key+'"]'+(value?'[data-id="'+value+'"]':'');
const gear=(key,value)=>'button[data-cp="'+key+'"]'+(value?'[data-value="'+value+'"]':'');

async function campaign(browser,phone){
 const label=phone?'phone':'desktop';
 const ctx=await browser.newContext({
  viewport:phone?portrait:desktop,
  deviceScaleFactor:1,isMobile:phone,hasTouch:phone,reducedMotion:'no-preference',
  ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'
 });
 const p=await ctx.newPage(),errors=[];
 const log=(...args)=>console.log(label,Math.round(performance.now()/1000)+'s',...args);
 p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(180000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 // Hub and battle URLs are chosen by the game. Keep capture enabled through
 // each navigation without intercepting requests or changing chapter IDs.
 await p.addInitScript(()=>{
  const url=new URL(location.href);
  // Static hosting may canonicalize /crown.html to /crown before this runs.
  if(!/\/(crown|glassfen-3d)(?:\.html)?\/?$/.test(url.pathname))return;
  url.searchParams.set('capture','1');history.replaceState(null,'',url);
 });
 const record=(slot='auto')=>p.evaluate(slot=>JSON.parse(localStorage.getItem('fallow-crown:ledger:v3:'+slot)),slot);
 const click=selector=>phone?p.locator(selector).tap():p.locator(selector).click();
 const wait=async page=>{
  await p.waitForFunction(page=>{
   const body=document.body;
   if(document.querySelector('#rescue')?.hidden===false)return true;
   return body?.dataset.ready==='true'&&(page==='battle'?window.glassfen&&document.querySelector('#veil')?.hidden:body.dataset.page===page);
  },page,{timeout:180000,polling:100});
  assert.equal(await p.locator('#rescue:visible').count(),0,'WebGL failed. '+errors.join('\n'));
  assert.deepEqual(errors,[]);
 };
 const tap=async(key,value,page)=>{
  await click(button(key,value));if(page)await wait(page);
 };
 const shot=async(id,suffix='')=>{
  const file='road-qa-'+id+suffix+(phone?'-phone':'')+'.jpg';
  await p.screenshot({path:path.join(out,file),type:'jpeg',quality:95,animations:'disabled',timeout:120000});
  log(file);
 };
 async function battle(id){
  await wait('battle');
  const url=new URL(p.url());
  assert.equal(url.searchParams.get('battle')||'glassfen',id);
  const state=await p.evaluate(()=>{
   const {vm,stage}=window.glassfen;
   const gl=stage.art.gl.getContext();
   if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL error at '+vm.chapter.title);
   return {id:vm.chapter.id,s:vm.s,profile:vm.profile,title:vm.chapter.title,objective:vm.objective};
  });
  const saved=await record();
  assert.equal(state.id,id);assert.equal(saved.map,id);assert.equal(saved.where,'battle');
  assert.deepEqual(saved.battles[id].s,state.s);assert.deepEqual(saved.profile,state.profile);
  assert.deepEqual(state.s.allies.map(a=>a.id),id==='glassfen'?[]:party);
  assert.equal(state.s.road??(state.s.boss?'bell':'glassfen'),id);
  assert.ok(state.objective&&state.title);
  return state;
 }
 async function recruit(){
  log('Reedmarket');await tap('go','town','town');await tap('site','tavern','tavern');
  for(const id of party){
   if(!(await p.locator(button('hire',id)).count()))await tap('candidate',id,'tavern');
   await tap('hire',id,'tavern');
  }
  const {profile}=await record();
  assert.deepEqual(profile.party,party);assert.deepEqual(profile.roster,party);
  assert.equal(profile.silver,54); // 100 + 36 for Glassfen − 38 for Ivo − 44 for Sela
  await shot('recruits');
  await tap('back',null,'town');await tap('go','map','map');
  log('Recruited Ivo and Sela');
 }
 // Exercise real touch/click handling for each opening move and objective.
 async function uiOrder(cmd){
  const [key,to]=cmd.split('.');
  if(key.startsWith('move-'))await click('button[data-person="'+key.slice(5)+'"]');
  else await click(hud('choose',key));
  if(to){await click(hud('targets'));await click(dialog('tile',to))}
  await click(hud('confirm'));
  const started=await p.evaluate(()=>window.glassfen.play()?.event.kind);
  assert.equal(started,key.startsWith('move-')?'move':key,cmd+' did not start');
 }
 async function fastOrder(cmd){
  await p.evaluate(cmd=>{
   const {vm,send,play}=window.glassfen;
   const [key,to]=cmd.split('.');
   if(vm.s.result||vm.busy)throw Error('Unexpected end or busy before '+cmd);
   if(key==='end')send('end');
   else{
    send('choose',key);if(to)send('tile',to);
    if(!vm.review||vm.mode!==key||to&&vm.selected!==to)
     throw Error('Rejected '+cmd+' on turn '+vm.s.turn+' from '+vm.s.at);
    send('confirm');
    if(!play())throw Error('Missing animation for '+cmd);
   }
  },cmd);
 }
 async function restoreLedger(){
  // Save just after the pickup. Resume, advance a turn, then load the manual
  // slot. All three views must agree on the return objective, charges and JP.
  const before=await record(),entry=before.battles.archive;
  assert.ok(entry.s.ledger&&entry.s.acted);assert.equal(entry.s.at,'F2');
  await click(hud('options'));await click(dialog('book','save'));await wait('save');
  await tap('save','1','save');
  const slot=await record('1');
  assert.equal(slot.where,'battle');assert.equal(slot.map,'archive');
  assert.deepEqual(slot.profile,before.profile);assert.deepEqual(slot.battles,before.battles);
  await tap('back');
  const resumed=await battle('archive');
  assert.deepEqual(resumed.s,entry.s);assert.match(resumed.objective,/F8/);
  await click(hud('end'));await p.evaluate(()=>window.glassfen.skip());
  assert.equal((await record()).battles.archive.s.turn,entry.s.turn+1);
  await click(hud('options'));await click(dialog('book','load'));await wait('load');
  await tap('load','1');await click('#question[open] [value="yes"]');
  const restored=await battle('archive');
  assert.deepEqual(restored.s,entry.s);assert.deepEqual(restored.profile,before.profile);
  assert.match(restored.objective,/F8/);assert.deepEqual(await record('1'),slot);
  log('Loaded the Salt Archive manual save on turn',restored.s.turn);
 }
 async function relics(){
  const result=await p.locator('dialog[open]').innerText();
  assert.match(result,/Vesperbrand/i);assert.match(result,/Heart Reliquary/i);
  await click(dialog('jobs','gear'));
  await click(gear('item','vesper'));await click(gear('equip','vesper'));
  await click(gear('gear','shield'));
  await click(gear('item','reliquary'));await click(gear('equip','reliquary'));
  await p.evaluate(()=>window.glassfen.paint());await shot('relics');
  await click(gear('leave')+'.cp-close');
  const after=await record();
  assert.equal(after.profile.weapon,'vesper');assert.equal(after.profile.shield,'reliquary');
  assert.deepEqual(after.profile.trophies,['bell']);
  log('Both relics equipped');
 }
 async function fight(id,index){
  const route=routes[id],actions=(route.party||route.solo).split(' ');
  const opening=await battle(id);
  log(opening.title,opening.objective);
  assert.equal(opening.s.turn,1);assert.equal(opening.s.result,null);
  assert.deepEqual(opening.profile.cleared,ids.slice(0,index));
  assert.deepEqual(opening.profile.trophies,[]);
  assert.equal(await p.locator('button[data-person]').count(),opening.s.allies.length);
  await shot(id);
  if(route.action){
   if(!phone){
    await p.setViewportSize({width:1280,height:720});
    await p.evaluate(()=>{window.glassfen.resize(true);window.glassfen.paint()});
    await shot(id,'-film');
    await p.setViewportSize(desktop);
    await p.evaluate(()=>window.glassfen.resize(true));
   }
  }
  let captured=false;
  for(const [i,cmd] of actions.entries()){
   if(!i||cmd==='beacon')await uiOrder(cmd);else await fastOrder(cmd);
   if(cmd===route.action&&!captured){
    await p.evaluate(progress=>{
     const app=window.glassfen;
     if(!app.play()||document.querySelector('#cinematic').hidden)throw Error('Missing live shot');
     app.play().progress=progress;app.paint();
    },route.progress);
    await shot(id,'-action');captured=true;
   }
   await p.evaluate(()=>window.glassfen.skip());
   if(id==='archive'&&cmd==='beacon')await restoreLedger();
  }
  assert.equal(captured,!!route.action);
  const win=await record(),s=win.battles[id].s;
  assert.equal(s.result,'win',id+' did not end in a victory');
  assert.ok(s.hp>0&&s.allies.every(a=>a.hp>0),'A companion was lost at '+id);
  assert.deepEqual(win.profile.cleared,ids.slice(0,index+1));
  assert.ok(win.profile.jp.warden>opening.profile.jp.warden);
  assert.equal(win.profile.silver-opening.profile.silver,id==='bell'?50:36);
  assert.deepEqual(win.profile.trophies,id==='bell'?['bell']:[]);
  if(id==='ford'||id==='bell')assert.ok(s.foes.every(f=>!f.hp));
  if(id==='ferry')assert.ok(s.at==='B2'&&s.turn<9);
  if(id==='archive')assert.ok(s.ledger&&s.at==='F8');
  if(id==='kiln')assert.deepEqual(s.seals,['C2','I2']);
  if(id==='gate')assert.equal(s.held,2);
  assert.equal(await p.locator('dialog[open][data-page="result"]').count(),1);
  log(id,'won on turn',s.turn,'HP',s.hp,'JP',win.profile.jp.warden,'silver',win.profile.silver);
  if(id==='bell')await relics();
  await click(dialog('continue'));await wait('closing');
  await tap('skip',null,'map');
  const next=ids[index+1]||'bell';
  assert.equal((await record()).map,next);
  const revealed=await p.locator('[data-anchor]:not([data-anchor="town"])').evaluateAll(nodes=>nodes.map(n=>n.dataset.anchor));
  assert.deepEqual(revealed,ids.slice(0,index+2),'Atlas did not reveal the next destination');
  assert.deepEqual(errors,[]);
 }
 try{
  log('New game');await p.goto(base.replace(/\/$/,'')+'/crown.html');await wait('title');
  await tap('new',null,'intro');
  for(const [i,id] of ids.entries()){
   if(i){
    if(phone)await p.setViewportSize(i%2?landscape:portrait);
    await tap('begin',id,'intro');
   }
   log('Entering',id);await tap('skip');await fight(id,i);
   if(!i)await recruit();
   if(id===through)break;
  }
  if(through==='bell'){
   const book=await record();
   assert.deepEqual(book.profile.cleared,ids);assert.deepEqual(book.profile.trophies,['bell']);
   assert.equal(book.profile.silver,284);assert.equal(book.where,'map');
   await shot('complete');
  }
  assert.deepEqual(errors,[]);log('PASS through',through);
 }catch(e){
  console.error(label,p.url(),errors);
  await shot('failure').catch(()=>{});
  throw e;
 }finally{await ctx.close()}
}

(async()=>{
 const headless=!process.env.DISPLAY||process.env.HEADLESS==='1';
 const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM||undefined,headless,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader',
    ...(headless?['--use-angle=swiftshader']:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]
 });
 try{
  if(device!=='desktop')await campaign(browser,true);
  if(device!=='phone')await campaign(browser,false);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
