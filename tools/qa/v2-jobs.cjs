// Serve dist and run with node tools/qa/v2-jobs.cjs http://127.0.0.1:3000.
// Pass --webgl to exercise the actual wardrobe, mosaic and articulated rig.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.argv.slice(2).find(arg=>arg.startsWith('http'))||process.env.BASE||'http://127.0.0.1:3000').replace(/\/$/,'');
const real=process.argv.includes('--webgl');
const fallback=`
export function portrait(canvas){
 return ({job,weapon,shield})=>canvas.dataset.fitting=[job,weapon,shield].join('-');
}`;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',
  args:real?['--disable-gpu-watchdog','--enable-unsafe-swiftshader']:['--disable-gpu','--disable-webgl']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  page.setDefaultTimeout(real?120000:20000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  if(!real)await page.route('**/v2/jobs/portrait.mjs',r=>r.fulfill({contentType:'application/javascript',body:fallback}));
  const path=base+'/v2/jobs/?battle=glassfen&back=town';
  const waitFor=key=>page.waitForSelector('canvas[data-fitting="'+key+'"]');
  const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('fallow.v2.profile')));
  const click=q=>page.locator(q).click();
  const tab=id=>click('nav [data-tab='+id+']');
  const choose=id=>click('[data-value="'+id+'"]');
  const text=q=>page.locator(q).innerText();
  let release;
  const blocked=new Promise(resolve=>{release=resolve});
  await page.route('**/v2/jobs/jobs.mjs',async route=>{await blocked;await route.continue()},{times:1});
  const entering=page.goto(path);
  await page.waitForSelector('main[inert][aria-busy=true]');
  release();
  await entering;
  assert.ok(await page.locator('main:not([inert]):not([aria-busy])').isVisible());
  await waitFor('warden-sword-sun');
  await page.evaluate(()=>localStorage.setItem('fallow-crown:diary:v1','unchanged'));
  assert.match(await text('#detail'),/0 *\/ *24 XP/);
  await choose('storm');
  await waitFor('storm-sword-sun');
  assert.match(await text('#detail'),/Vesper Cantor rank 3/);
  assert.equal(await stored(),null);
  await click('#expand');
  assert.equal(await page.locator('.panel').isVisible(),false);
  await click('[data-turn=in]');
  await click('[data-turn=right]');
  await click('[data-turn=reset]');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.panel').isVisible(),true);
  // On a phone a lost context must leave a way out of the expanded view.
  await click('#expand');
  await page.locator('figure').evaluate(el=>el.dataset.scene='lost');
  await click('#expand');
  assert.equal(await page.locator('.panel').isVisible(),true);
  assert.equal(await page.locator('[data-turn=in]').isVisible(),false);
  await page.locator('figure').evaluate(el=>el.dataset.scene='ready');
  await click('[data-do=revert]');
  await click('.bank');
  assert.ok(await page.locator('dialog').isVisible());
  await page.keyboard.press('Escape');
  await tab('gear');
  await choose('vesper');
  await waitFor('warden-vesper-sun');
  assert.match(await text('#actions'),/Defeat the Drowned Bell/);
  assert.equal(await stored(),null);

  await page.evaluate(async()=>{
   const {freshCompany}=await import('/v2/acts/profile.mjs');
   const p=freshCompany();
   p.xp.warden=p.jp.warden=52;
   p.xp.cantor=p.jp.cantor=24;
   p.bag={tonic:0,balm:2,salt:5};
   localStorage.setItem('fallow.v2.profile',JSON.stringify(p));
   localStorage.setItem('fallow.v2.orders.glassfen',JSON.stringify([['guard',null]]));
  });
  await page.goto(path);
  await waitFor('warden-sword-sun');
  assert.ok(await page.locator('#pending').isVisible());
  await tab('skills');
  await click('[data-skill=rally] button');
  await click('[data-skill=riposte] button');
  await click('[data-skill=riposte] button');
  assert.equal((await stored()).jp.warden,28);
  assert.equal((await stored()).trait,'riposte');
  await tab('jobs');
  await page.locator('.jobs [aria-pressed=true]').press('ArrowRight');
  await click('[data-do=equip]');
  assert.equal((await stored()).job,'cantor');
  await click('[data-do=skills]');
  await click('[data-skill=sunburst] button');
  await choose('warden');
  await click('[data-skill=rally] button');
  assert.equal((await stored()).active,'rally');
  assert.equal((await stored()).jp.cantor,0);
  assert.equal((await stored()).xp.warden,52);
  await tab('jobs');
  await click('[data-do=equip]');
  await tab('skills');
  assert.match(await text('[data-do=slot][data-value=active]'),/Native here/i);
  assert.match(await text('[data-skill=rally]'),/Saved for other jobs/i);
  await click('[data-do=slot][data-value=active]');
  await click('[data-skill=rally] button');
  assert.equal((await stored()).active,'');
  await tab('jobs');
  await choose('cantor');
  await click('[data-do=equip]');
  await tab('gear');
  await choose('sceptre');
  await click('[data-do=equip]');
  await choose('shield');
  await choose('mirror');
  await click('[data-do=equip]');
  await waitFor('cantor-sceptre-mirror');
  await page.reload();
  await waitFor('cantor-sceptre-mirror');
  await tab('bag');
  for(const [id,count] of Object.entries({tonic:0,salt:5,balm:2})){
   assert.equal(await text('[data-supply='+id+'] strong'),'× '+count);
  }
  assert.match(await text('[data-supply=salt]'),/2 Focus/);
  assert.match(await page.locator('#actions a').getAttribute('href'),/screen=market/);
  await page.evaluate(()=>localStorage.setItem('fallow.v2.profile',JSON.stringify({...JSON.parse(localStorage.getItem('fallow.v2.profile')),silver:5})));
  await tab('jobs');
  await choose('warden');
  await click('[data-do=equip]');
  assert.match(await text('#error'),/Could not save/);
  assert.equal((await stored()).silver,5);
  assert.equal((await stored()).job,'cantor');
  assert.equal(await page.evaluate(()=>localStorage.getItem('fallow-crown:diary:v1')),'unchanged');

  for(const [width,height] of [[320,480],[320,568],[390,844],[480,320],[568,267],[667,375],[844,390],[1024,768],[1440,900]]){
   await page.setViewportSize({width,height});
   for(const section of ['jobs','skills','gear','bag']){
    await tab(section);
    const fit=await page.evaluate(()=>{
     const rect=q=>document.querySelector(q).getBoundingClientRect();
     const detail=document.querySelector('#detail');
     return {width:document.documentElement.scrollWidth,bottom:rect('.panel footer').bottom,
      spill:detail.scrollWidth-detail.clientWidth,height:rect('#detail').height,canvas:rect('canvas').width};
    });
    assert.ok(fit.width<=width+1&&fit.bottom<=height+1&&fit.spill<=1&&Math.round(fit.height)>=64&&fit.canvas>=120,
     [width,height,section,JSON.stringify(fit)].join(' '));
   }
  }
  assert.deepEqual(errors,[]);
  console.log('V2 wardrobe, unlocks, training, gear, supplies, stale saves and responsive layout passed'+(real?' with WebGL.':'.'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
