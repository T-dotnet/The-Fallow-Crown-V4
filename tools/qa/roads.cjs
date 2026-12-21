// Serve dist/ locally and install Playwright with Chromium, then run
// node tools/qa/roads.cjs [base URL] [both|desktop|phone] [last chapter|preview|interrupt]
// The separate preview run starts from public northern links before Act I.
// The interrupt run leaves during a move, a victory and a timed defeat.
// The full route runs from New game to the earned diary, with all three
// contracts before the Thresher. QA_SHOTS=all keeps the full camera shot
// list. The default saves a representative set. QA_SHOTS=none saves errors only.
// Optional env: CHROMIUM (system binary), QA_OUT (screenshot directory).
// QA_METAL=1 runs with hardware acceleration in Google Chrome on macOS.
// QA_CHECKPOINT=1 saves the isolated browser's local storage between battles
// in QA_OUT. QA_RESUME=1 continues from that checkpoint on the same origin
// and device via the real title screen, including missing travel and hiring.
// QA_ALLOW_TEST_CERT=1 accepts an untrusted HTTPS certificate on a test
// server only in the temporary browser contexts created here.
// Capture pauses the game's own clock. Playwright clicks (or taps) the real
// controls. We skip the intervening animations and seek one shot per road.
// Never seed or edit a profile, battle, save file or list of unlocked chapters.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium}=require('playwright');
const [base='http://127.0.0.1:3000',device='both',through='thresh']=process.argv.slice(2);
assert.ok(['both','desktop','phone'].includes(device),'Choose desktop, phone or both');
const shots=process.env.QA_SHOTS||'sample';
assert.ok(['sample','all','none'].includes(shots),'Choose sample, all or none');
const out=process.env.QA_OUT||os.tmpdir();
const desktop={width:1360,height:820},portrait={width:390,height:844},landscape={width:844,height:390};
fs.mkdirSync(out,{recursive:true});

const button=(key,value)=>'button[data-act="'+key+'"]'+(value?'[data-val="'+value+'"]':'');
const hud=(key,value)=>'button[data-do="'+key+'"]'+(value?'[data-value="'+value+'"]':'');
const dialog=(key,value)=>'dialog[open] button[data-order="'+key+'"]'+(value?'[data-id="'+value+'"]':'');
const gear=(key,value)=>'button[data-cp="'+key+'"]'+(value?'[data-value="'+value+'"]':'');

async function campaign(browser,phone){
 const {south,southParty,north,ids,routes,team,trophies}=await import('./roads-fixture.mjs');
 const {winterStory,winterContracts,isContract,isWinter,contractKey}=await import('../../dist/shrine/winter-index.mjs');
 const {winterDrops,spoilsFor}=await import('../../dist/shrine/winter-gear.mjs');
 const {roundsPlayed}=await import('../../dist/shrine/round-count.mjs');
 assert.ok(['preview','interrupt'].includes(through)||ids.includes(through),'Unknown chapter '+through);
 const site=base.replace(/\/$/,'');
 const label=phone?'phone':'desktop';
 const checkpoint=path.join(out,'roads-'+label+'.json');
 const prior=process.env.QA_RESUME==='1'?JSON.parse(fs.readFileSync(checkpoint,'utf8')):null;
 if(prior){
  assert.equal(prior.site,site,'Resume on the same server as the checkpoint');
  assert.equal(prior.label,label);
  assert.ok(ids.includes(prior.last)&&ids.indexOf(prior.last)<=ids.indexOf(through),'Checkpoint beyond target');
 }
 const ctx=await browser.newContext({
  storageState:prior?.storage,
  viewport:phone?portrait:desktop,
  deviceScaleFactor:1,isMobile:phone,hasTouch:phone,reducedMotion:'no-preference',
  ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'
 });
 const p=await ctx.newPage(),errors=[];
 // Each campaign travels through many documents. A long run on a live
 // checkout must not pair yesterday's module cache with a new import.
 const network=await ctx.newCDPSession(p);
 await network.send('Network.setCacheDisabled',{cacheDisabled:true});
 const log=(...args)=>console.log(label,Math.round(performance.now()/1000)+'s',...args);
 p.setDefaultTimeout(90000);p.setDefaultNavigationTimeout(180000);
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
 let inputs=prior?.inputs??0,orders=prior?.orders??0,films=prior?.films??0;
 async function checkpointAfter(last){
  if(process.env.QA_CHECKPOINT!=='1'&&!prior)return;
  assert.deepEqual(errors,[]);
  const {origins}=await ctx.storageState();
  const storage={cookies:[],origins:origins.filter(v=>v.origin===new URL(site).origin)};
  assert.equal(storage.origins.length,1);
  fs.writeFileSync(checkpoint+'.tmp',JSON.stringify({site,label,last,storage,inputs,orders,films}),{mode:0o600});
  fs.renameSync(checkpoint+'.tmp',checkpoint);
 }
 const click=async selector=>{
  const loc=p.locator(selector);
  if(phone)await loc.tap();else await loc.click();
  inputs++;
 };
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
 async function title(){
  await wait('title');
  assert.equal(await p.locator('.cover-foot, .cover [data-act="volume"], .cover [data-act="challenge"], .cover [data-val="story"]').count(),0);
  assert.equal(await p.locator(button('go','diary')).count(),1);
 }
 async function newGame(){
  await tap('new');
  await p.waitForURL(site+'/prologue/?v=1');
  assert.equal((await record()).where,'prologue');
  await click('dialog[open][data-film-id="prologue"]:not([inert]) #skip');
  await wait('intro');
  assert.equal((await record()).where,'intro');
 }
 const shot=async(id,suffix='')=>{
  if(id!=='failure'&&shots!=='all'&&(shots==='none'||suffix||![
   'archive','relics','scales','furrow','recruits-north','mill','gorge','thresh','complete','diary'
  ].includes(id)))return;
  const file='road-qa-'+id+suffix+(phone?'-phone':'')+'.jpg';
  await p.screenshot({path:path.join(out,file),type:'jpeg',quality:shots==='all'?95:78,animations:'disabled',timeout:180000});
  log(file);
 };
 async function battle(id,company=team(id)){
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
  assert.deepEqual(state.s.allies.map(a=>a.id),company);
  assert.deepEqual(state.profile.party,company);
  assert.equal(state.s.road??(state.s.thresher?'thresh':state.s.boss?'bell':'glassfen'),id);
  assert.ok(state.objective&&state.title);
  return state;
 }
 async function recruit(){
  const party=southParty;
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
 // Each spoken scene has its own modal. Wait for it before using Skip or
 // the underlying illustrated dialogue can race the async player import.
 async function story(id,ending=false){
  const reel=id+(ending?'-out':'-in');
  const film='dialog.cinema[open][data-film-id="'+reel+'"]';
  await click(film+' [data-film="exit"]');films++;
 }
 async function uiOrder(cmd){
  const [key,to]=cmd.split('.');
  if(key==='end'){
   const turn=await p.evaluate(()=>window.glassfen.vm.s.turn);
   const defeat=await p.locator(hud('end')+'[data-lethal]').count();
   await click(hud('end'));
   if(defeat){
    assert.equal(await p.locator('.bh-ending').count(),1);
    await click(hud('confirm'));
   }
   // Once the last patrol falls, some objective maps have no enemy
   // animation to play and advance to the next turn immediately.
   assert.ok(await p.evaluate(turn=>{
    const {vm}=window.glassfen;
    return vm.busy||vm.s.turn===turn+1||!!vm.s.result;
   },turn),'End turn did not resolve');
   orders++;return;
  }
  if(key.startsWith('move-')||key.startsWith('art-')){
   await click('button[data-person="'+key.split('-')[1]+'"]');
   if(await p.evaluate(()=>window.glassfen.vm.mode)!==key)
    await click('.bh-commands '+hud('choose',key));
  }else{
   const group=['parry','counter','dodge'].includes(key)?'guard':
    ['lightning','ember','frost','lantern'].includes(key)?'magic':key==='vesna'?'arts':'';
   if(group&&await p.locator(hud('submenu',group)).count())await click(hud('submenu',group));
   await click(hud('choose',key));
  }
  if(to){await click(hud('targets'));await click(dialog('tile',to))}
  const review=await p.evaluate(()=>{
   const {vm}=window.glassfen;
   return vm.review&&{mode:vm.mode,target:vm.selected};
  });
  assert.equal(review?.mode,key,cmd+' did not reach review');
  if(to)assert.equal(review.target,to);
  await click(hud('confirm'));
  const started=await p.evaluate(()=>{
   const e=window.glassfen.play()?.event;
   return e&&{kind:e.guard||e.kind,actor:e.actor};
  });
  const [action,ally]=key.split('-');
  const anim={archer:'arrow',mage:'frost',smith:'strike',scout:'spear'};
  assert.deepEqual(started,{kind:action==='art'?anim[ally]:action,actor:ally||'mara'},cmd+' did not start');
  orders++;
 }
 // Restore an acquired ledger and then a boss turn after a spent summon.
 // Both autosave and manual load must agree on progress, skill charges,
 // warnings, the company roster and the purse.
 async function restoreTurn(id,number){
  const before=await record(),entry=before.battles[id];
  assert.ok(entry.s.acted);
  if(id==='archive'){assert.ok(entry.s.ledger);assert.equal(entry.s.at,'F2')}
  else{assert.ok(entry.s.ward&&entry.s.thresher);assert.equal(entry.s.charge.vesna,0)}
  await click(hud('options'));await click(dialog('book','save'));await wait('save');
  await tap('save',number,'save');
  const slot=await record(number);
  assert.equal(slot.where,'battle');assert.equal(slot.map,id);
  assert.deepEqual(slot.profile,before.profile);assert.deepEqual(slot.battles,before.battles);
  await tap('back');
  const resumed=await battle(id);
  assert.deepEqual(resumed.s,entry.s);
  if(id==='archive')assert.match(resumed.objective,/F8/);
  await click(hud('end'));await p.evaluate(()=>window.glassfen.skip());
  assert.equal((await record()).battles[id].s.turn,entry.s.turn+1);
  await click(hud('options'));await click(dialog('book','load'));await wait('load');
  await tap('load',number);await click('#question[open] [value="yes"]');
  const restored=await battle(id);
  assert.deepEqual(restored.s,entry.s);assert.deepEqual(restored.profile,before.profile);
  assert.equal(restored.objective,resumed.objective);assert.deepEqual(await record(number),slot);
  log('Loaded the',id,'manual save on turn',restored.s.turn);
 }
 const tab=id=>click('.cp-tabs '+gear('tab',id));
 async function equipPiece(slot,id){
  await click(gear('gear',slot));
  await click(gear('item',id));await click(gear('equip',id));
  assert.equal((await record()).profile[slot],id);
 }
 async function equipJob(id){
  await tab('job');await click(gear('job',id));await click(gear('equip',id));
  assert.equal((await record()).profile.job,id);
 }
 async function rewards(id){
  const loot=id==='bell'?['Vesperbrand','Heart Reliquary']:spoilsFor(id).map(k=>k.name);
  const names=await p.locator('dialog[open] .ch-relics strong').allTextContents();
  assert.deepEqual(names,loot);
  if(!['bell','scales','furrow','gorge','thresh'].includes(id))return;
  await click(dialog('jobs','gear'));
  if(id==='bell'){
   await equipPiece('weapon','vesper');await equipPiece('shield','reliquary');
   await p.evaluate(()=>window.glassfen.paint());await shot('relics');
   if(through!=='bell'){
    // Keep the original damage curve while testing the new class.
    await equipPiece('weapon','sword');await equipPiece('shield','sun');
    await equipJob('founder');
   }
   log('Both relics equipped and Bellfounder unlocked');
  }else if(id==='scales'){
   await equipPiece('shield','pavise');await tab('skills');
   const points=(await record()).profile.jp.founder;
   await click(gear('train','vesna'));
   assert.equal((await record()).profile.jp.founder,points-48);
  }else if(id==='furrow'){
   await tab('skills');
   for(const skill of ['aftertone','watchlight'])await click(gear('train',skill));
   for(const skill of ['watchlight','vesna'])await click(gear('apply',skill));
   assert.match(await p.locator(gear('job','founder')).getAttribute('aria-label'),/Mastered/i);
   await equipJob('warden');
   const {profile}=await record();
   assert.equal(profile.trait,'watchlight');assert.equal(profile.active,'vesna');
   log('Mastered Bellfounder and carried Vesna and Watchlight to Warden');
  }else if(id==='gorge'){
   await equipPiece('shield','chime');await equipJob('founder');
  }else{
   for(const slot of ['weapon','shield']){
    await click(gear('gear',slot));
    for(const piece of winterDrops.filter(k=>k.slot===slot)){
     const row=p.locator(gear('item',piece.id));
     assert.equal(await row.locator('.cp-locked').count(),0,piece.id+' is still locked');
     assert.ok((await row.innerText()).toLowerCase().includes(piece.name.toLowerCase()),piece.name+' missing');
    }
    await equipPiece(slot,slot==='weapon'?'sickle':'sheaf');
   }
   log('All 12 Act II rewards unlocked, Harvest Moon and Last Sheaf equipped');
  }
  await click(gear('leave')+'.cp-close');
 }
 async function loafbridge(hire){
  await tap('go','town','town');await tap('go','tavern','tavern');
  for(const id of hire?north:southParty){
   await tap('candidate',id,'tavern');await tap(hire?'hire':'bench',id,'tavern');
  }
  const {profile}=await record();
  assert.deepEqual(profile.party,hire?north:[]);
  assert.deepEqual(profile.roster,hire?[...southParty,...north]:southParty);
  assert.equal(profile.silver,hire?226:284);
  if(hire){await shot('recruits-north');log('Recruited Borin and Zora at Loafbridge')}
  if(!hire){
   await tap('go','contracts','contracts');
   await contracts();
   await tap('back',null,'tavern');
  }
  await tap('back',null,'town');await tap('go','map','map');
 }
 async function contracts(){
  const {profile}=await record();
  for(const id of winterContracts){
   const b=p.locator(button('begin',id));
   assert.equal(await b.isEnabled(),profile.cleared.includes(contractKey[id]));
   const text=profile.cleared.includes(id)?'Replay':profile.cleared.includes(contractKey[id])?'Accept contract':'Locked';
   assert.equal((await b.textContent()).trim(),text);
  }
 }
 async function mapCheck(){
  const {profile}=await record();
  const act=profile.cleared.includes('bell')?winterStory:Object.keys(south);
  const next=act.find(c=>!profile.cleared.includes(c))||act.at(-1);
  const revealed=await p.locator('[data-anchor]:not([data-anchor="town"])').evaluateAll(nodes=>nodes.map(n=>n.dataset.anchor));
  assert.deepEqual(revealed,act.slice(0,act.indexOf(next)+1),'Atlas did not reveal the next destination');
  assert.equal(await p.locator('body').getAttribute('data-chapter'),next);
  assert.equal(await p.locator(button('begin',next)).count(),1);
  return next;
 }
 async function fight(id,index){
  const route=routes[id],actions=(route.party||route.solo).split(' ');
  const opening=await battle(id);
  log(opening.title,opening.objective);
  assert.equal(opening.s.turn,1);assert.equal(opening.s.result,null);
  assert.deepEqual(opening.profile.cleared,ids.slice(0,index));
  assert.deepEqual(opening.profile.trophies,trophies(ids.slice(0,index)));
  if(!team(id).length){
   const label='Hire or assign companions in '+(isWinter(id)?'Loafbridge':'Reedmarket');
   assert.equal(await p.locator('.bh-hire').getAttribute('aria-label'),label);
   assert.equal(await p.locator('.bh-hire').getAttribute('title'),label);
  }
  assert.equal(await p.locator('button[data-person]').count(),opening.s.allies.length);
  await shot(id);
  if(route.action){
   if(!phone&&shots==='all'){
    await p.setViewportSize({width:1280,height:720});
    await p.evaluate(()=>{window.glassfen.resize(true);window.glassfen.paint()});
    await shot(id,'-film');
    await p.setViewportSize(desktop);
    await p.evaluate(()=>window.glassfen.resize(true));
   }
  }
  let captured=false;
  for(const [i,cmd] of actions.entries()){
   try{await uiOrder(cmd)}catch(error){log(id,'order',i+1,cmd);throw error}
   if(cmd===route.action&&!captured){
    await p.evaluate(progress=>{
     const app=window.glassfen;
     if(!app.play()||document.querySelector('#cinematic').hidden)throw Error('Missing live shot');
     app.play().progress=progress;app.paint();
    },route.progress);
    await shot(id,'-action');captured=true;
   }
   await p.evaluate(()=>window.glassfen.skip());
   if(id==='archive'&&cmd==='beacon')await restoreTurn(id,'1');
   if(id==='thresh'&&cmd==='vesna')await restoreTurn(id,'2');
  }
  assert.equal(captured,!!route.action);
  const win=await record(),s=win.battles[id].s;
  assert.equal(s.result,'win',id+' did not end in a victory');
  assert.ok(s.hp>0&&s.allies.every(a=>a.hp>0),'A companion was lost at '+id);
  assert.deepEqual(win.profile.cleared,ids.slice(0,index+1));
  const job=opening.profile.job;
  assert.ok(win.profile.jp[job]>opening.profile.jp[job]);
  assert.equal(win.profile.silver-opening.profile.silver,id==='thresh'?80:id==='bell'?50:36);
  assert.deepEqual(win.profile.trophies,trophies(ids.slice(0,index+1)));
  if(id==='ford'||s.boss)assert.ok(s.foes.every(f=>!f.hp));
  if(id==='ferry')assert.ok(s.at==='B2'&&s.turn<9);
  if(id==='archive')assert.ok(s.ledger&&s.at==='F8');
  if(id==='kiln')assert.deepEqual(s.seals,['C2','I2']);
  if(id==='gate')assert.equal(s.held,2);
  assert.equal(await p.locator('dialog[open][data-page="result"]').count(),1);
  assert.equal(await p.locator('dialog[open] .ch-result dl dd').first().textContent(),String(roundsPlayed(s)));
  log(id,'won on turn',roundsPlayed(s),'HP',s.hp,'allies',s.allies.map(a=>a.hp),job,'JP',win.profile.jp[job],'silver',win.profile.silver);
  await rewards(id);
  await click(dialog('continue'));await wait('closing');
  await story(id,true);await wait(isContract(id)?'contracts':'map');
  if(isContract(id)){
   assert.equal((await record()).where,'contracts');
   await contracts();
  }else if(id==='thresh'){
   assert.match(new URL(p.url()).pathname,/^\/varda\/?$/);
   assert.equal((await record()).map,'thresh');
   assert.equal(await p.locator('body').getAttribute('data-version'),'1');
  }else{
   assert.equal((await record()).map,await mapCheck());
  }
  assert.deepEqual(errors,[]);
 }
 // Leave the actual tab with a confirmed order still animating. Headless
 // Chromium can keep both tabs visible, so also exercise pagehide on reload.
 async function interrupt(){
  const home=site+'/crown.html';
  await p.goto(home);await title();
  await tap('go','diary','diary');await click('[data-d="chronicles"]');
  assert.equal(await p.locator('.di-era').count(),5);
  await click('.di-era[data-key="4"]');
  assert.equal(await p.locator('.di-chronicles .di-label').textContent(),'Act V');
  await click('.di-back');await click('.di-back');await title();
  assert.equal(await record(),null,'Opening the diary created campaign progress');
  await newGame();await story('glassfen');await battle('glassfen');
  const [move,...rest]=routes.glassfen.solo.split(' ');
  await uiOrder(move);
  const other=await ctx.newPage();await other.bringToFront();
  const native=await p.evaluate(()=>{
   if(document.hidden)return true;
   // Chromium automation can keep both tabs visible. Exercise the listener
   // separately in that case, before a genuine reload exercises pagehide.
   Object.defineProperty(document,'hidden',{configurable:true,value:true});
   try{document.dispatchEvent(new Event('visibilitychange'))}
   finally{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}
   return false;
  });
  assert.ok(await p.evaluate(()=>!!window.glassfen.play()));
  assert.equal((await record()).battles.glassfen.s.at,move.split('.')[1]);
  log('Saved movement on',native?'tab switch':'simulated visibilitychange');
  await other.close();await p.bringToFront();await p.reload();
  const resumed=await battle('glassfen');
  assert.equal(resumed.s.at,move.split('.')[1]);
  assert.equal(await p.locator(hud('undo')).count(),1);
  const terminal=async(id,status,turns)=>{
   assert.ok(await p.evaluate(()=>!!window.glassfen.play()),'No animation to interrupt');
   await p.goto(home);await title();
   assert.ok((await p.locator(button('resume')+' small').textContent()).endsWith(' · '+status));
   await tap('go','load','load');
   assert.ok((await p.locator(button('load','auto')).textContent()).includes(' · '+status+' · '));
   if(status==='Victory')await tap('load','auto');
   else{await tap('back');await title();await tap('resume')}
   const state=await battle(id,[]);
   assert.equal(await p.locator('dialog[open] .ch-result h2').textContent(),status);
   assert.equal(await p.locator('dialog[open] .ch-result dl dd').first().textContent(),String(turns));
   assert.equal(roundsPlayed(state.s),turns);
   return state;
  };
  for(const [i,cmd] of rest.entries()){
   await uiOrder(cmd);
   if(i<rest.length-1)await p.evaluate(()=>window.glassfen.skip());
  }
  const win=await terminal('glassfen','Victory',5);
  assert.equal(win.profile.silver,136);assert.deepEqual(win.profile.cleared,['glassfen']);
  await click(dialog('continue'));await wait('closing');await story('glassfen',true);await wait('map');
  assert.equal(await mapCheck(),'ford');
  await tap('back');await title();await tap('resume',null,'map');assert.equal(await mapCheck(),'ford');
  log('Restored victory and continued to Alder Ford');
  await p.goto(site+'/glassfen-3d.html?battle=scales');await battle('scales');
  for(let i=0;i<2;i++){await uiOrder('end');await p.evaluate(()=>window.glassfen.skip())}
  assert.equal(await p.locator(hud('end')+'[data-lethal]').count(),1);
  assert.match(await p.locator('.bh-cost').textContent(),/defeat/i);
  await click(hud('choose','move'));await click(hud('targets'));
  // J8 receives no damage but loses the last sack. G8 protects it at a cost.
  assert.equal(await p.locator(dialog('tile','J8')+' .ch-risk').textContent(),'Defeat');
  assert.equal(await p.locator(dialog('tile','G8')+' .ch-risk').textContent(),'−5 HP');
  await click(dialog('close')+'.ch-close');
  const before=await record();
  await click(hud('end'));
  assert.match(await p.locator('.bh-ending').innerText(),/defeat/i);
  assert.equal(await p.evaluate(()=>window.glassfen.vm.busy),false);
  await click(hud('cancel'));assert.deepEqual(await record(),before);
  await uiOrder('end');
  const lost=await terminal('scales','Defeat',3);
  assert.ok(lost.s.hp>0);assert.deepEqual(lost.profile.cleared,['glassfen']);
  assert.deepEqual(errors,[]);log('PASS interrupted orders and mission warnings',{orders,inputs,films});
 }
 async function preview(){
  await p.goto(site+'/crown.html?screen=map&chapter=scales');await wait('map');
  assert.match(await p.locator('.world-foot').innerText(),/Drowned Bell/i);
  await tap('volume','1','map');
  assert.equal(await mapCheck(),'glassfen');
  assert.equal((await record()).map,'glassfen');
  for(const id of ['thresh','honey']){
   log('Direct link',id);
   await p.goto(site+'/glassfen-3d.html?battle='+id);
   await battle(id,[]);
   for(const [i,cmd] of routes[id].solo.split(' ').entries()){
    await uiOrder(cmd);await p.evaluate(()=>window.glassfen.skip());
    if(id==='thresh'&&!i){
     const before=await record();
     await click(hud('options'));await click(dialog('book','map'));await wait('map');
     assert.equal(await p.locator(button('battle',id)).count(),1);
     assert.deepEqual(await p.locator('.atlas .site:not(.quay)').evaluateAll(rows=>rows.map(r=>r.dataset.anchor)),['scales','thresh']);
     await tap('volume','1','map');
     assert.equal(await mapCheck(),'glassfen');
     await tap('back',null,'title');await tap('resume');
     const resumed=await battle(id,[]);
     assert.deepEqual(resumed.s,before.battles[id].s);
     log('Preserved the unfinished direct battle when returning to Act I');
    }
   }
   assert.equal((await record()).battles[id].s.result,'win');
   await click(dialog('continue'));await wait('closing');
   await story(id,true);await wait('map');
   const book=await record();
   assert.equal(book.where,'map');assert.equal(book.map,'glassfen');
   assert.deepEqual(book.profile.trophies,['thresh']);
   assert.deepEqual(book.profile.cleared,id==='thresh'?['thresh']:['thresh','honey']);
   assert.equal(await mapCheck(),'glassfen');
   log('Direct victory',id,'returned to the first Act I objective');
  }
  assert.deepEqual(errors,[]);log('PASS direct previews',{orders,inputs,films});
 }
 try{
  if(through==='preview')return await preview();
  if(through==='interrupt')return await interrupt();
  await p.goto(site+'/crown.html');await title();
  const start=prior?ids.indexOf(prior.last)+1:0;
  if(prior){
   const {profile,where}=await record();
   assert.deepEqual(profile.cleared,ids.slice(0,start),'Checkpoint missed a victory');
   assert.ok(['map','contracts','town'].includes(where));
   log('Continuing after',prior.last,'with',orders,'completed orders');
   await tap('resume',null,where);
   // Recruiting in Reedmarket autosaves in town. Opening the map for
   // inspection does not overwrite that saved location.
   if(where==='town')await tap('go','map','map');
   if(prior.last!==through&&(prior.last==='bell'||prior.last==='scales'))await loafbridge(prior.last==='scales');
  }else{
   log('New game');await newGame();
  }
  for(const [i,id] of ids.entries()){
   if(i<start||prior?.last===through)continue;
   if(i){
    if(phone)await p.setViewportSize(i%2?landscape:portrait);
    if(id==='honey'){
     await tap('go','tavern','tavern');await tap('go','contracts','contracts');await contracts();
    }else if(id==='thresh'){
     await tap('back',null,'tavern');await tap('back',null,'town');await tap('go','map','map');
     assert.equal(await mapCheck(),'thresh');
    }
    await tap('begin',id,'intro');
   }
   log('Entering',id);await story(id);await fight(id,i);
   if(!i)await recruit();
   await checkpointAfter(id);
   if(id===through)break;
   if(id==='bell'||id==='scales')await loafbridge(id==='scales');
  }
  if(through==='bell'||through==='thresh'){
   const book=await record(),complete=through==='thresh';
   const victories=complete?ids:Object.keys(south);
   assert.deepEqual(book.profile.cleared,victories);assert.deepEqual(book.profile.trophies,trophies(victories));
   assert.equal(book.profile.silver,complete?630:284);assert.equal(book.where,'map');
   await shot('complete');
   if(complete){
    const {films:reels}=await import('../../dist/shrine/cinema-catalog.mjs');
    const {campaignPages}=await import('../../dist/shrine/diary-pages.mjs');
    const total=campaignPages(reels).length;
    assert.equal(films,ids.length*2);
    await click('[data-page-link="menu"]');await title();await tap('go','diary','diary');
    assert.equal(await p.locator('.di-progress strong').textContent(),String(total));
    assert.equal(new URL(p.url()).searchParams.has('edition'),false);
    assert.deepEqual(await record(),book);
    await shot('diary');log('Earned diary '+total+'/'+total);
   }
  }
  assert.deepEqual(errors,[]);log('PASS through',through,{orders,inputs,films});
 }catch(e){
  console.error(label,p.url(),errors);
  console.error(await p.evaluate(()=>document.body.innerText.slice(0,1200)).catch(()=>''));
  await shot('failure').catch(()=>{});
  throw e;
 }finally{await ctx.close()}
}

(async()=>{
 const headless=!process.env.DISPLAY||process.env.HEADLESS==='1';
 const metal=process.env.QA_METAL==='1';
 const browser=await chromium.launch({
  channel:metal&&!process.env.CHROMIUM?'chrome':undefined,
  executablePath:process.env.CHROMIUM||undefined,headless,
  args:metal?['--enable-gpu','--use-angle=metal']:['--disable-dev-shm-usage','--enable-unsafe-swiftshader',
    ...(headless?['--use-angle=swiftshader']:['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl'])]
 });
 try{
  if(device!=='desktop')await campaign(browser,true);
  if(device!=='phone')await campaign(browser,false);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
