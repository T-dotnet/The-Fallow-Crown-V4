// CHROME_BIN=/usr/bin/chromium node tools/qa/campaign-insets.cjs http://127.0.0.1:3000
// Touch controls on the painted maps, the V1 map shortcuts, chapter lists and title
// with a long Continue caption. All progress belongs to this browser context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const sizes=[[320,568],[390,844],[480,320],[568,267],[568,320],[701,395],[740,360],[844,390],[896,414]];
const menu='.cover button,.logotype h1';
const tabs='.chapter-head button,.chapter-head h1,.chapter-index header button,.chapter-group,.chapter-actions button,.chapter-list [aria-pressed=true]';
const map='.world-head :is(a,button),.map-links :is(a,button),.world-foot :is(a,button),.map-zoom button,.atlas .site';

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:['--disable-gpu','--disable-webgl','--num-raster-threads=1']});
 const errors=[];
 try{
  const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(90000);
  const cdp=await page.context().newCDPSession(page);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const ready=()=>page.waitForSelector('body[data-ready=true]');
  const open=async path=>{await page.goto(base+path);await ready()};
  async function check(selector){
   for(const [width,height] of sizes){
    const edge=width>=852?59:44;
    const insets=width>height?{left:edge,right:edge,top:0,bottom:21}:{left:0,right:0,top:47,bottom:34};
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets});
    await page.setViewportSize({width,height});
    const problems=await page.evaluate(async({selector,insets})=>{
     await document.fonts.ready;
     await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
     const result=[];
     for(const el of document.querySelectorAll(selector)){
      const r=el.getBoundingClientRect();
      if(!r.width||getComputedStyle(el).visibility==='hidden')continue;
      const id=el.dataset.anchor||el.getAttribute('aria-label')||el.textContent.trim();
      if(r.left<insets.left-1||r.top<insets.top-1||r.right>innerWidth-insets.right+1||r.bottom>innerHeight-insets.bottom+1)result.push(id+' outside safe area');
      if(el.scrollWidth>el.clientWidth+2)result.push(id+' caption clipped');
      if(el.matches('a,button')&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))result.push(id+' obscured');
     }
     return result;
    },{selector,insets});
    for(const problem of problems)errors.push(page.url()+' at '+width+'x'+height+' '+problem);
   }
  }
  await open('/crown.html?capture=1');
  await page.locator('[data-val=chapters]').tap();await ready();
  await page.locator('[data-act=chapter-group][data-val="1"]').tap();
  await page.locator('[data-act=chapter-pick][data-val=thresh]').tap();
  assert.equal(await page.locator('.chapter-actions .primary').textContent().then(text=>text.trim()),'Enter battle');
  await page.locator('[data-act=chapter-map][data-val="2"]').tap();await ready();
  assert.equal(await page.locator('.site.picked').getAttribute('data-anchor'),'scales');
  assert.equal(await page.locator('.site[data-anchor=thresh]').count(),0);
  await page.locator('.chapter-access').tap();await ready();
  await page.locator('[data-act=chapter-map][data-val="1"]').tap();await ready();
  assert.equal(await page.locator('.site.picked').getAttribute('data-anchor'),'glassfen');
  await page.evaluate(async()=>{
   const {createVault,freshBook}=await import('/shrine/vault.mjs');
   if(createVault().get())throw Error('Previewing the campaign maps must leave Continue untouched');
   const {winterRules}=await import('/shrine/winter-rules.mjs');
   const {chapters}=await import('/shrine/chronicle.mjs');
   const {winterStory}=await import('/shrine/winter-index.mjs');
   const cleared=[...chapters.map(c=>c.id),...winterStory],party=['archer','mage'];
   const book=freshBook();
   Object.assign(book.profile,{cleared,silver:1685,party,roster:party,trophies:['bell','thresh']});
   book.map='letter';book.where='battle';
   book.battles.letter={s:{...winterRules('letter').start(book.profile),turn:10},heads:{}};
   if(!createVault().put(book))throw Error('Could not prepare the campaign');
   localStorage.setItem('fallow.v2.victories',JSON.stringify(cleared));
  });
  await open('/crown.html?capture=1');
  await check(menu);
  await page.locator('[data-val=chapters]').tap();await ready();
  assert.equal(await page.locator('.chapter-head nav button').count(),3);
  await check(tabs);
  for(const [tab,name] of [['3','A Queen for an Hour'],['2','The Crooked Loaf'],['0','The Flood Ledger'],['1','The Price of Bread']]){
   await page.locator('[data-act=chapter-group][data-val="'+tab+'"]').tap();
   assert.equal(await page.locator('#volume-name').textContent(),name);
   if(tab==='3')await check(tabs);
  }
  await page.locator('[data-act=chapter-map][data-val="2"]').tap();await ready();
  assert.equal(await page.locator('body').getAttribute('data-chapter'),'letter');
  await page.locator('.chapter-access').tap();await ready();
  await page.locator('[data-act=varda]').tap();
  await page.waitForURL(url=>url.pathname==='/varda/'&&url.searchParams.get('v')==='1');
  await ready();
  await check(map);
  await page.locator('[data-act=menu]').tap();
  await check('#vm-menu a,#vm-menu button');
  await page.locator('#vm-menu [data-page-link=chapters]').tap();
  await page.waitForURL(url=>url.pathname==='/crown.html'&&url.searchParams.get('screen')==='chapters');
  await ready();
  assert.equal(await page.locator('#volume-name').textContent(),'A Queen for an Hour');
  for(const id of ['letter','bell']){
   for(const url of ['/crown.html?capture=1&screen=map&chapter=','/v2/map/?capture=1&battle=']){
    await open(url+id);
    assert.equal(await page.locator('body').getAttribute('data-chapter'),id);
    await check(map);
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Title, chapter lists, map switches and both painted maps passed at '+sizes.length+' sizes.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
