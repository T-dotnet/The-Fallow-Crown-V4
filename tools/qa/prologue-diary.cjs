// node tools/qa/prologue-diary.cjs <origin> [--reader-only]
// The default exercises the real player and Skip. During development the
// optional reader-only mode checks the outgoing URL and simulates a return.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const args=process.argv.slice(2);
const base=(args.find(s=>!s.startsWith('--'))||'http://127.0.0.1:3200').replace(/\/$/,'');
const readerOnly=args.includes('--reader-only');
const cases=[[1,1280,720,false],[2,390,844,false],[1,568,267,true],[2,1440,900,true]];
const movie='.di-screen',heading='.di-rollers h2',cut='.di-chapter-link[data-key="cutscenes"]';
const row=id=>'.di-row[data-key="'+id+'"]';
const wait={waitUntil:'domcontentloaded'};

async function check(browser,[edition,width,height,complete]){
 const mobile=width<720;
 const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,reducedMotion:'reduce',
  ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
 try{
  const page=await context.newPage(),errors=[];
  const diary=base+(edition===1?'/crown.html?screen=diary':'/v2/diary/')+
   (complete?(edition===1?'&':'?')+'edition=complete':'');
  const player=base+'/prologue/?v='+edition+'&replay=1'+(complete?'&edition=complete':'');
  const el=selector=>page.locator(selector);
  const press=async selector=>{
   if(mobile)return el(selector).tap();
   await el(selector).focus();
   await page.keyboard.press('Enter');
  };
  const back=()=>page.keyboard.press('Escape');
  const contents=async()=>{
   await back();
   if(mobile)await back();
   await el(cut).waitFor();
  };
  const focus=async()=>assert.equal(await page.evaluate(()=>document.activeElement.matches('.di-rollers h2')),true);
  const caption=()=>el(cut).getAttribute('aria-label');
  const local=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
  const session=()=>page.evaluate(()=>Object.fromEntries(Object.entries(sessionStorage)));
  page.setDefaultTimeout(60000);
  page.on('pageerror',error=>errors.push(error.message));
  if(readerOnly)await page.route(url=>url.pathname==='/prologue/'&&!!url.search,
   route=>route.fulfill({contentType:'text/plain',body:'Reader-only URL check'}));

  await page.goto(diary,wait);
  await el(cut).waitFor();
  assert.match(await caption(),complete?/37 of 37 unlocked/:/0 of 37 unlocked/);
  if(!complete){
   await press(cut);await press(row('prologue'));
   await el('.di-sealed').waitFor();
   assert.equal(await el(movie).count(),0);
   assert.equal(await el('img[src="/prologue/home.webp"]').count(),0);
   // A second tab plays the prologue while the sealed page is visible.
   // Keep the active page and its keyboard focus when the lock disappears.
   await el(heading).focus();
   const other=await context.newPage();
   await other.goto(base+'/prologue/story.mjs',wait);
   await other.evaluate(v=>localStorage.setItem('fallow.prologue.seen.'+v,'1'),edition);
   await other.close();
   await page.bringToFront();
   await el(movie).waitFor();await focus();await contents();
   assert.equal(await caption(),'Cutscenes, 1 of 37 unlocked');
  }
  await press(cut);await press(row('prologue'));
  await el(movie).waitFor();
  assert.equal(await el(heading).textContent(),'A House in the Ring');
  assert.equal(await el('.di-caption').textContent(),'Prologue · 2:49');
  assert.equal(await el(movie).getAttribute('aria-label'),'Replay cutscene · A House in the Ring');
  await page.waitForFunction(()=>document.querySelector('.di-screen img')?.naturalWidth>0);
  const box=await el(movie).boundingBox();
  assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height,'Visible replay control');
  await press('.di-ribbon');
  await page.keyboard.press('ArrowRight');
  await el(row('glassfen-in')+'[aria-current=true]').waitFor({state:'attached'});
  await page.keyboard.press('ArrowLeft');await focus();
  await el(row('prologue')+'[aria-current=true]').waitFor({state:'attached'});
  const before=await local(),notes=await session();
  if(mobile)await press(movie);
  else{
   await page.keyboard.press('Tab');
   assert.equal(await page.evaluate(()=>document.activeElement.matches('.di-screen')),true);
   await page.keyboard.press('Enter');
  }
  await page.waitForURL(player,wait);
  if(readerOnly)await page.goto(diary+'#prologue',wait);
  else{
   assert.equal(await el('#skip').textContent(),'Close');
   await press('#skip');
   await page.waitForURL(diary+'#prologue',wait);
  }
  await el(movie).waitFor();await focus();
  assert.equal(page.url(),diary+'#prologue');
  assert.equal(await el('.di-ribbon').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await local(),before,'Replay must leave local saves and discoveries intact');
  assert.deepEqual(await session(),notes,'Replay must preserve complete-review annotations');
  await contents();
  if(edition===1)assert.equal(page.url(),diary,'V1 should drop the fragment on leaving the index');
  assert.match(await caption(),complete?/37 of 37 unlocked/:/1 of 37 unlocked$/);

  if(!complete){
   // Replace this disposable context's progress with a pre-prologue save.
   // One Glassfen victory gives seven leaves plus the new film.
   await page.goto(base+'/prologue/story.mjs',wait);
   const key=edition===1?'fallow-crown:ledger:v3:auto':'fallow.v2.victories';
   const save=JSON.stringify(edition===1?
    {version:3,profile:{cleared:['glassfen']},where:'map',map:'ford',battles:{}}:['glassfen']);
   await page.evaluate(({edition,key,save})=>{
    localStorage.removeItem('fallow.prologue.seen.'+edition);
    localStorage.removeItem(edition===1?'fallow-crown:diary:v1':'fallow.v2.diary');
    localStorage.setItem(key,save);
   },{edition,key,save});
   await page.goto(base+(edition===1?'/crown.html?screen=title':'/v2/menu/'),wait);
   const badge=el('.diary-link .unread');
   await badge.waitFor();assert.equal(await badge.textContent(),'8');
   await press('.diary-link');await el(cut).waitFor();
   assert.equal(await caption(),'Cutscenes, 3 of 37 unlocked, 3 new');
   await press(cut);await press(row('prologue'));await el(movie).waitFor();
   await contents();await press('.di-back');
   await badge.waitFor();assert.equal(await badge.textContent(),'7');
   assert.equal((await local())[key],save);
  }

  if(edition===2){
   // Existing V2 battle reels also return via this reader.
   await page.goto(base+'/prologue/story.mjs',wait);
   await page.evaluate(()=>localStorage.setItem('fallow.v2.victories','["mill"]'));
   await page.goto(diary+'#mill-out',wait);
   await el(movie).waitFor();await focus();
   assert.equal(await el(row('mill-out')).getAttribute('aria-current'),'true');
  }
  assert.deepEqual(errors,[]);
  console.log('Passed V'+edition,width+'×'+height,complete?'complete review':'campaign',readerOnly?'reader only':'including Close');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,
  args:['--disable-gpu','--disable-webgl','--disable-3d-apis','--disable-dev-shm-usage','--renderer-process-limit=1']});
 try{for(const entry of cases)await check(browser,entry)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
