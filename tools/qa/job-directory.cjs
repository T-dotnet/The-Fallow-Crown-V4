// Serve dist at BASE. Run node tools/qa/job-directory.cjs [http://127.0.0.1:3000].
// Only the fitting renderer is stubbed. Jobs, equipment, dialogs, local saves,
// eligibility and rank calculations are exercised in an actual browser.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.argv[2]||process.env.BASE||'http://127.0.0.1:3000').replace(/\/$/,'');
const url=base+'/v2/jobs/?battle=glassfen&back=town';
const placeholder='export function portrait(c){return p=>c.dataset.fitting=[p.job,p.weapon,p.shield].join("-")}';
const profile='fallow.v2.profile',diary='fallow-crown:diary:v1';
const errors=[],failures=[];
const desktop={width:1440,height:900},phone={width:390,height:844};
const directory='dialog.arm-index[open]';
const entry='.arm-results [data-entry]:not([hidden])';
const key=(id,kind='job')=>'[data-do="'+kind+'"][data-value="'+id+'"]';
const openButton=kind=>'[data-arm-open="'+kind+'"]';

async function run(context,viewport,touch){
 const page=await context.newPage();
 page.setDefaultTimeout(12000);
 context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const $=q=>page.locator(q),click=q=>touch?$(q).tap():$(q).click();
 const press=k=>page.keyboard.press(k);
 const count=q=>$(q).count(),text=q=>$(q).innerText();
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),profile);
 const frames=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const ready=async()=>{
  await $('main:not([inert]):not([aria-busy]) canvas[data-fitting]').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await frames();
 };
 const tab=k=>click('nav [data-tab="'+k+'"]');
 const fit=name=>$('canvas[data-fitting="'+name+'"]').waitFor();
 const active=async q=>{
  await frames();
  const focus=await page.evaluate(q=>{
   const a=document.activeElement;
   return a.matches(q)?null:a.outerHTML.slice(0,175);
  },q);
  assert.equal(focus,null,'Focus should be on '+q+', found '+focus);
 };
 const exposed=async q=>{
  const hit=await $(q).evaluate(el=>{
   const {x,y,width,height}=el.getBoundingClientRect();
   const at=document.elementFromPoint(x+width/2,y+height/2);
   return width>0&&height>0&&el.contains(at)?null:{x,y,width,height,over:at?.outerHTML.slice(0,80)};
  });
  assert.equal(hit,null,'Obstructed '+q+' at '+JSON.stringify(page.viewportSize())+' '+JSON.stringify(hit));
 };
 const open=async(kind='job')=>{
  await click(openButton(kind));
  await $(directory).waitFor();
  assert.equal(await count('dialog[open]'),1);
  assert.equal(await $(directory).getAttribute('aria-label'),kind==='job'?'Job directory':'Equipment directory');
 };
 const closed=async()=>{
  await $('.arm-index').waitFor({state:'detached'});
  await frames();
  assert.equal(await count('main[inert],.panel[inert],dialog[open]'),0);
  assert.equal(new URL(page.url()).pathname,'/v2/jobs/');
 };
 const query=async term=>{await $('.arm-index input').fill(term)};
 const filter=async k=>{
  await click('.arm-index [data-kind="'+k+'"]');
  assert.equal(await count('.arm-filters [aria-pressed=true][data-kind="'+k+'"]'),1);
 };
 const names=()=>$(entry+' b').allTextContents();
 const select=async(term,id,kind='job')=>{
  await query(term);
  assert.equal(await count(entry),1,term+' should identify exactly one entry');
  await click(entry);await closed();
  const target=key(id,kind==='job'?'job':'item');
  await active(target);
  assert.equal(await $(target).getAttribute('aria-pressed'),'true');
  await exposed(target);
 };
 const reset=async(stage='fresh',tab='jobs')=>{
  await page.setViewportSize(viewport);
  if(!page.url().startsWith(base))await page.goto(url);
  await page.evaluate(async({stage,profile,diary})=>{
   const {freshCompany,battleIds}=await import('/v2/acts/profile.mjs');
   const {jobs}=await import('/shrine/jobs.mjs');
   const p=freshCompany();
   localStorage.removeItem(profile);
   localStorage.removeItem('fallow.v2.victories');
   localStorage.setItem(diary,'unchanged');
   if(stage==='fresh')return;
   if(stage==='rank')p.jp.warden=p.xp.warden=24;
   else for(const j of jobs)p.xp[j.id]=p.jp[j.id]=120;
   if(stage==='bell')localStorage.setItem('fallow.v2.victories','["bell"]');
   if(stage==='all')localStorage.setItem('fallow.v2.victories',JSON.stringify(battleIds));
   localStorage.setItem(profile,JSON.stringify(p));
  },{stage,profile,diary});
  await page.goto(url+'&tab='+tab);
  await ready();
  await fit('warden-sword-sun');
 };
 const test=async(label,fn)=>{
  try{
   await fn();
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),diary),'unchanged');
   console.log('PASS',label);
  }catch(error){
   failures.push(label);
   console.error('FAIL',label,error.stack);
  }
 };
 if(!touch){
  await test('First visit, unlocked and locked filters, multi-word search, rank gate and preview',async()=>{
   await reset();
   assert.match(await text('.arm-rack .arm-bar'),/1 of 16 unlocked/);
   assert.match(await text('.levels'),/Rank 1/);
   assert.equal(await count('.arm-job[data-equipped]'),1);
   assert.equal(await count('.arm-job[data-locked]'),15);
   await open();
   await active('.arm-index input');
   assert.equal(await count(entry),16);
   await filter('ready');
   assert.deepEqual(await names(),['Crown Warden']);
   await filter('locked');
   assert.equal(await count(entry),15);
   await query("Vesna's REPRÍEVE");
   assert.deepEqual(await names(),['Bellfounder']);
   await query('  Fire     PRÓCESSIONAL ');
   assert.deepEqual(await names(),['Censer Keeper']);
   await select('MÓRTAR','mason');
   await fit('mason-sword-sun');
   assert.match(await text('.arm-needs'),/Crown Warden rank 4/);
   assert.match(await text('.arm-needs'),/1\s*\/\s*4/);
   assert.equal(await count('[data-do=equip]'),0);
   await click('[data-do=skills]');
   assert.equal(await count('[data-skill] button:disabled'),3);
   await tab('jobs');await click('[data-do=revert]');
   await active(key('warden'));await fit('warden-sword-sun');
   assert.equal(await saved(),null);
  });
  await test('An empty filter can be cleared by keyboard without losing modal focus',async()=>{
   await reset();await open();await filter('learn');
   assert.equal(await count(entry),0);
   assert.match(await text('.arm-empty'),/Earn JP/);
   await press('Tab');await active('.arm-filters [data-kind=locked]');
   await press('Tab');await active('.arm-empty [data-clear]');await press('Enter');
   assert.equal(await count(entry),16);
   assert.equal(await count('.arm-index [data-kind=all][aria-pressed=true]'),1);
   await active('.arm-index input');
   await query('no such name');
   assert.equal(await count(entry),0);
   await click('.arm-empty [data-clear]');
   assert.equal(await $('.arm-index input').inputValue(),'');
   await press('Escape');await closed();await active(openButton('job'));
  });
  await test('Secret hints and the Regent are inspectable, hidden names and arts are absent',async()=>{
   await reset();
   const sealed='.arm-job[aria-label^="Secret job 1"]';
   await click(sealed);
   await active('.arm-index [data-clue].arm-clue');
   assert.match(await text('.arm-index footer'),/Drowned Bell/);
   for(const word of ['Veil Dancer','Midnight Reel','Star Witness','Pole Star','Crescent','Brass Axis']){
    await query(word);assert.equal(await count(entry),0,word);
   }
   await query('Warden');
   assert.doesNotMatch(await text('.arm-index footer'),/Drowned Bell/);
   await query('Hour Regent');await click(entry);
   assert.match(await text('.arm-index footer'),/Covered Wells/);
   await click('.arm-index [data-back]');await closed();await active(sealed);
   await fit('warden-sword-sun');assert.equal(await saved(),null);
  });
  await test('Rank progression unlocks the Ranger, keyboard selection equips and training preserves XP',async()=>{
   await reset('rank');
   assert.match(await text('.levels'),/Rank 2/);
   await open();await filter('ready');
   assert.deepEqual(await names(),['Crown Warden','Vesper Cantor','Fen Ranger']);
   await filter('learn');assert.deepEqual(await names(),['Crown Warden']);
   await filter('ready');await query('réedshot');await press('ArrowDown');
   await active(entry);await press('Enter');await closed();
   await active(key('ranger'));await fit('ranger-sword-sun');
   assert.equal((await saved()).job,'warden');
   await click('[data-do=equip]');await active(key('ranger'));
   assert.equal((await saved()).job,'ranger');
   await open();
   assert.equal(await text(entry+'[aria-pressed=true] b'),'Fen Ranger');
   await press('Escape');await closed();await active(openButton('job'));
   await tab('skills');await open();await filter('learn');await select('warden','warden');
   await click('[data-skill=rally] button');
   const p=await saved();
   assert.equal(p.xp.warden,24);assert.equal(p.jp.warden,12);
   assert.equal(p.job,'ranger');assert.ok(p.learned.includes('rally'));
   await active('[data-skill=rally] button');
   await click('.bank');await press('Escape');await active('.bank');
   await page.reload();await ready();await fit('ranger-sword-sun');
  });
  await test('Boss clear plus the right ranks reveals each secret separately',async()=>{
   await reset('bell');await open();await filter('ready');
   assert.equal(await count(entry),14);
   await query('Star Witness');assert.equal(await count(entry),0);
   await select('midnight reel','dancer');
   await fit('dancer-sword-sun');
   await click('[data-do=equip]');
   assert.equal((await saved()).job,'dancer');
   await reset('all');await open();await filter('ready');
   assert.equal(await count(entry),15);
   await select('brass axis','stargazer');
   await click('[data-do=equip]');await active(key('stargazer'));
   assert.equal((await saved()).job,'stargazer');
   await click('[data-do=skills]');
   for(const id of ['polestar','conjunction','axis'])await click('[data-skill="'+id+'"] [data-do=learn]');
   const p=await saved();
   assert.equal(p.xp.stargazer,120);assert.equal(p.jp.stargazer,120-44-36-28);
   await tab('jobs');assert.match(await text('#detail'),/Mastered/);
   await open();await filter('learn');
   assert.ok(!(await names()).includes('Star Witness'));
   await press('Escape');await closed();await active(openButton('job'));
   await $(key('stargazer')).press('Home');
   await active(key('warden'));await fit('warden-sword-sun');
   await press('End');await active(key('stargazer'));await fit('stargazer-sword-sun');
   await press('ArrowLeft');await active(key('dancer'));await fit('dancer-sword-sun');
   await click('[data-do=revert]');await active(key('stargazer'));
  });
  await test('Weapon and shield directory matches names, effects, origins and ownership',async()=>{
   await reset('fresh','gear');
   await open('gear');await filter('ready');
   assert.deepEqual(await names(),['Dawnblade']);
   await filter('locked');await query('Price of Bread');
   assert.equal(await count(entry),6);
   await select('drowned bell','vesper','gear');
   assert.match(await text('.arm-compare'),/Locked preview/i);
   await fit('warden-vesper-sun');
   assert.equal(await count('[data-do=equip]'),0);
   await click('[data-do=revert]');await active(key('sword','item'));
   assert.equal(await saved(),null);
   await click(key('shield','gear'));await open('gear');
   await select("  bÀKER's   Pavise ",'pavise','gear');
   await fit('warden-sword-pavise');assert.equal(await saved(),null);
   await click('[data-do=revert]');await active(key('sun','item'));
   await reset('all','gear');
   await open('gear');
   await filter('locked');assert.equal(await count(entry),0);
   await filter('ready');assert.equal(await count(entry),10);
   await select('lantern lit strike','nightstar','gear');
   assert.match(await text('.arm-compare'),/Night Star/);
   assert.equal((await saved()).weapon,'sword');
   await click('[data-do=equip]');await active(key('nightstar','item'));
   await open('gear');
   assert.equal(await text(entry+'[aria-pressed=true] b'),'Night Star');
   await click('.arm-index [data-back]');await closed();await active(openButton('gear'));
   await click(key('shield','gear'));await open('gear');await filter('ready');
   assert.equal(await count(entry),10);
   await select('venom','comb','gear');await click('[data-do=equip]');
   await fit('warden-nightstar-comb');await page.reload();await ready();
   await fit('warden-nightstar-comb');
   const p=await saved();
   assert.equal(p.shield,'comb');assert.equal(p.weapon,'nightstar');
  });
  await test('A second tab changing the profile closes a stale directory without committing it',async()=>{
   await reset('rank');await open();await query('fen ranger');
   const other=await context.newPage();
   try{
    await other.goto(url);await other.waitForSelector('canvas[data-fitting]');
    await other.locator(key('cantor')).click();
    await other.locator('[data-do=equip]').click();
    await closed();await fit('cantor-sword-sun');
    assert.equal((await saved()).job,'cantor');
    await open();await press('Escape');await closed();
   }finally{await other.close()}
  });
 }
 if(touch){
  await test('Loafbridge opens on local goods with the old sword equipped',async()=>{
   await reset();
   for(const [width,height] of [[320,568],[390,844],[844,390]]){
    await page.setViewportSize({width,height});
    await page.goto(url+'&region=2&tab=gear');await ready();
    assert.match(await text(key('weapon','gear')),/Dawnblade/);
    const start=await $('#detail').evaluate(el=>el.scrollTop);
    assert.ok(start<2,'Opening the northern shop scrolled '+start+'px at '+width+'×'+height);
    assert.match(await $('.arm-chapter .chapter').first().innerText(),/Price of Bread/i);
    await exposed('.arm-chapter:first-of-type .chapter');
    await click(key('weapon','gear'));await active(key('sword','item'));await exposed(key('sword','item'));
    assert.equal(await saved(),null);
   }
  });
  await test('Directory filters and close controls remain reachable in either orientation',async()=>{
   await reset('all');await open();
   await query('POLE STAR');
   for(const [width,height] of [[320,480],[320,568],[390,844],[480,320],[568,267],[667,375],[844,390],[1024,768]]){
    await page.setViewportSize({width,height});await frames();
    await exposed('.arm-index [data-back]');
    await exposed('.arm-index input');
    await exposed('.arm-index [data-kind=locked]');
    assert.equal(await $('.arm-index input').inputValue(),'POLE STAR');
    assert.deepEqual(await names(),['Star Witness']);
    const fits=await $('.arm-index').evaluate(d=>{
     const results=d.querySelector('.arm-results');
     return d.scrollWidth<=d.clientWidth+1&&results.clientHeight>=70&&results.scrollWidth<=results.clientWidth+1;
    });
    assert.ok(fits,width+'×'+height+' modal overflow');
   }
   await click('.arm-index [data-back]');await closed();await active(openButton('job'));
   await page.setViewportSize({width:568,height:267});
   await open();await click('.arm-index [data-back]');await closed();
   await tab('gear');await open('gear');await click('.arm-index [data-back]');await closed();
  });
  for(const kind of ['job','gear'])await test('Selected '+kind+' stays in view when rotating and survives a preview and revert',async()=>{
   const job=kind==='job',id=job?'stargazer':'nightstar',button=key(id,job?'job':'item');
   await reset('all',job?'jobs':'gear');
   await page.setViewportSize(desktop);
   await open(kind);await select(job?'brass axis':'Night Star',id,kind);
   await click('[data-do=equip]');
   await active(button);
   const outfit=job?'stargazer-sword-sun':'warden-nightstar-sun';
   for(const [width,height] of [[390,844],[844,390],[320,568],[568,320],[1024,768],[390,844]]){
    await page.setViewportSize({width,height});await frames();
    await fit(outfit);await exposed(button);
    assert.equal(await $(button).getAttribute('aria-pressed'),'true');
   }
   await open(kind);
   await select(job?'Reedshot':'Gilt sceptre',job?'ranger':'sceptre',kind);
   await click('[data-do=revert]');await fit(outfit);await active(button);await exposed(button);
  });
 }
 await page.close();
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-gpu','--disable-webgl']});
 try{
  for(const touch of [false,true]){
   const viewport=touch?phone:desktop;
   const context=await browser.newContext({hasTouch:touch,viewport,locale:touch?'tr-TR':'fr-FR',reducedMotion:'reduce'});
   await context.route('**/v2/jobs/portrait.mjs',r=>r.fulfill({contentType:'application/javascript',body:placeholder}));
   try{await run(context,viewport,touch)}finally{await context.close()}
  }
 }finally{await browser.close()}
 assert.deepEqual(errors,[],'Browser errors');
 assert.deepEqual(failures,[],'Failed directory checks');
 console.log('V2 desktop and touch job directories passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
