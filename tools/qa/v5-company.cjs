// Run against the staged V5 game in an isolated browser context.
// node tools/qa/v5-company.cjs http://127.0.0.1:8050/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL('game/',process.argv[2]||'http://127.0.0.1:8050/');
const failures=[];
async function check(browser) {
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const find=selector=>page.locator(selector).first();
 const click=selector=>find(selector).click();
 const visible=selector=>find(selector).waitFor({state:'visible'});
 const open=file=>page.goto(new URL(file,root).href,{waitUntil:'domcontentloaded'});
 const tabs=()=>page.locator('.c-tabs button').allTextContents();
 page.on('pageerror',e=>failures.push(e.message));
 page.on('response',r=>{if(r.status()>=400)failures.push(r.url())});
 try {
  await open('company.html?tab=gems#mara');
  await visible('.j-summary');
  assert.deepEqual(await tabs(),['Jobs','Gear','Skills','Colours']);
  await click('[data-act=close]');
  await page.getByRole('link',{name:'Back to the main menu'}).click();
  await visible('#company-jobs');
  await open('diary.html');
  await visible('.di-contents');
  assert.equal(await page.locator('.di-summons').count(),0);
  await open('menu.html');
  assert.deepEqual(await page.locator('.trials button:visible').allTextContents(),['Castle Siege']);
  await click('#company-jobs');
  await visible('.c-change');
  assert.match(new URL(page.url()).searchParams.get('room'),/^\/v4\/jobs\//);
  await click('.c-change');
  await visible('.j-summary');
  assert.deepEqual(await tabs(),['Jobs','Gear','Skills','Colours']);
  assert.deepEqual(await page.locator('.j-tile').evaluateAll(nodes=>nodes.map(b=>b.dataset.val)),['warden']);
  assert.equal(await page.locator('.c-bench').count(),0);
  await click('[data-act=train]');
  await visible('#school');
  assert.equal(await page.locator('#school option').count(),1);
  await click('[data-act=step][data-val="1"]');
  assert.deepEqual(await tabs(),['Skills','Colours']);
  await click('[data-act=bench]');
  await visible('[data-act=join]');
  await click('[data-act=join]');
  await visible('[data-act=bench]');
  await click('[data-act=close]');
  await click('.v-round');
  await visible('#company-jobs');
  console.log('Title, fresh roster, training and reserve passed');

  for(const [file,link] of [
   ['chapters.html#glassfen','#jobs'],['map.html','.world-head a[href*="jobs"]'],
   ['village.html?region=1','.v-company-link'],['varda.html?v=3&screen=atlas','.world-head a[href*="jobs"]'],
   ['lantern.html?v=3&screen=map','[data-page-link="jobs"]']
  ]){
   await open(file);
   await click(link);
   await visible('.c-change');
   await click('.c-change');
   await visible('.j-summary');
   assert.equal((await tabs()).includes('Gems'),/varda|lantern/.test(file),file);
   await click('[data-act=close]');
   await click('.v-round');
   await page.waitForURL(u=>u.pathname.endsWith('/'+file.split(/[?#]/)[0]));
   console.log('Return trip passed',file);
  }

  await open('company.html?room=/v4/jobs/&tab=gems&capture=1#mara');
  await page.waitForFunction(()=>window.study);
  assert.equal(await page.locator('[data-val=gems]').count(),0);
  await page.evaluate(()=>window.study.acts.choice('regent'));
  assert.equal(await page.evaluate(()=>window.study.ui.choice),'');
  await page.evaluate(()=>localStorage.setItem('fallow.v2.victories',JSON.stringify(['bell'])));
  await open('company.html?room=/v4/jobs/&tab=summons#mara');
  await visible('.c-list .c-row');
  assert.equal(await page.locator('.c-list .c-row').count(),1);
  assert.equal(await page.locator('[data-val=gems]').count(),0);
  await open('diary.html');
  await visible('.di-summons');
  console.log('Locked deep link, diary and first summon passed');

  await open('company.html?study=1&tab=jobs&capture=1#mara');
  await page.waitForFunction(()=>window.study);
  const current=()=>page.evaluate(()=>window.study.camp.profile.training.job);
  assert.equal(await current(),'warden');
  const cards=page.locator('.j-tile');
  assert.ok(await cards.count()>5);
  await cards.first().focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.j-summary h3').textContent(),'Vesper Cantor');
  await page.keyboard.press('Escape');
  await visible('.c-change');
  await click('.c-change');
  assert.equal(await current(),'warden');
  assert.equal(await page.locator('.j-summary h3').textContent(),'Crown Warden');
  for(const [width,height] of [[320,568],[568,320],[844,390],[390,844],[1024,768],[1440,900]]){
   await page.setViewportSize({width,height});
   await cards.last().click();
   await visible('[data-act=commit]');
   const geometry=await page.evaluate(()=>{
    const box=q=>document.querySelector(q).getBoundingClientRect();
    const tile=box('.j-tile[aria-pressed=true]'),grid=box('.j-grid'),confirm=box('[data-act=commit]');
    return {visible:tile.bottom>grid.top&&tile.top<grid.bottom, fits:confirm.left>=0&&confirm.right<=innerWidth+1&&confirm.bottom<=innerHeight+1, clipped:[...document.querySelectorAll('.j-tile')].filter(n=>n.scrollHeight>n.clientHeight+1).length};
   });
   assert.deepEqual(geometry,{visible:true,fits:true,clipped:0},width+' × '+height+' '+JSON.stringify(geometry));
   await cards.first().click();
   if(height<=390){
    for(const tab of ['gear','skills','gems','summons','colours','jobs']){
     await click('[data-act=tab][data-val='+tab+']');
     const fits=await page.evaluate(()=>{
      const tabs=document.querySelector('.c-tabs'),body=document.querySelector('.c-body');
      return tabs.scrollWidth<=tabs.clientWidth+1&&(document.body.dataset.tab==='jobs'||
       body.clientHeight>=innerHeight/2&&body.getBoundingClientRect().bottom<=innerHeight+1);
     });
     assert.ok(fits,tab+' at '+width+' × '+height);
    }
   }
  }
  await click('.j-tile[data-val=duelist]');
  assert.equal(await current(),'warden');
  await click('[data-act=commit]');
  await visible('[data-val=duelist][aria-current=true]');
  await page.reload();
  await page.waitForFunction(()=>window.study);
  assert.equal(await current(),'duelist');
  await click('[data-act=tab][data-val=gems]');
  await click('.c-bench summary');
  assert.equal(await page.locator('.c-bench button:disabled').count(),0);
  await click('[data-act=tab][data-val=summons]');
  assert.equal(await page.locator('.c-row[data-off]').count(),0);
  assert.deepEqual(failures,[]);
  console.log('Costumes, viewport sweep, preview, equip, reload and later unlocks passed');
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-webgl']});
 try{await check(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
