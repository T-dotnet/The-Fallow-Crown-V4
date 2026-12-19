// Serve dist locally, then BASE=http://127.0.0.1:9044 node tools/qa/lantern-jobs.cjs
// A fresh browser context per edition. Leave the real battle controller,
// rules, controls, wardrobe and local books in place. No GPU or live host.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044').origin;
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname),'Serve dist locally');
const editions=process.env.QA_EDITION?[Number(process.env.QA_EDITION)]:[1,2];

const scene=`export function makeScene(){
 return {
  resize(){},dispose(){},pick(){},cast:{},art:{camera:{left:-8,right:8},project:()=>[-1000,-1000]},
  draw({state}){window.deployed=state.units.find(u=>u.id==='mara').loadout}
 };
}`;
const inspect=async(page,selector)=>{
 const failures=await page.locator(selector).evaluateAll(nodes=>nodes.flatMap(el=>{
  const r=el.getBoundingClientRect();
  if(!r.width||!r.height)return [];
  return r.x<-.5||r.right>innerWidth+.5||r.y<-.5||r.bottom>innerHeight+.5||el.scrollWidth>el.clientWidth+2?
   [el.outerHTML.slice(0,120)]:[];
 }));
 assert.deepEqual(failures,[],page.url()+' · controls outside the viewport');
};

async function test(browser,v){
 const mobile=v===2,normal=mobile?{width:390,height:844}:{width:1220,height:810};
 const page=await browser.newPage({viewport:normal,hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
 page.setDefaultTimeout(Number(process.env.QA_TIMEOUT||30000));
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await page.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(u.origin!==base||r.request().method()!=='GET'){errors.push(u.href);return r.abort()}
  if(u.pathname==='/lantern/scene.mjs')return r.fulfill({contentType:'text/javascript',body:scene});
  return r.continue();
 });
 const local=async key=>page.evaluate(k=>localStorage.getItem(k),key);
 const book=async()=>JSON.parse(await local('fallow.lantern.'+v));
 const training=async()=>(await book()).profile.training;
 const click=s=>page.locator(s+':visible').first().click();
 const press=(op,id)=>click('[data-do="'+op+'"]'+(id?'[data-id="'+id+'"]':''));
 const ready=async(screen,id='quarry')=>{
  await page.waitForSelector('body[data-ready=true][data-version="'+v+'"][data-page="'+screen+'"][data-chapter="'+id+'"]',{state:'attached'});
  assert.equal(new URL(page.url()).searchParams.get('screen'),screen);
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(errors,[]);
 };
 const visit=async(screen,id='quarry')=>{
  await page.goto(base+'/lantern/?'+new URLSearchParams({v,screen,battle:id}),{waitUntil:'domcontentloaded'});
  await ready(screen,id);
 };
 const goto=async(selector,screen,id)=>{await click(selector);await ready(screen,id)};
 const find=async(text)=>{
  await click('[data-arm-open]');
  const input=page.locator('.arm-index input');
  await input.fill(text);
  await page.locator('.arm-results [data-entry]:visible').first().click();
  await page.locator('.arm-index').waitFor({state:'detached'});
 };
 try{
  await visit('map');
  const earlier=await page.evaluate(async v=>{
   const {openCampaign}=await import('/varda/save.mjs');
   const c=openCampaign('?v='+v);
   if(!c.save({...c.profile,xp:{warden:72},jp:{warden:72},silver:434,bag:{tonic:44}}))throw Error('Could not set up the earlier campaign');
   return localStorage.getItem(c.key);
  },v);
  for(const width of [320,375,390,393,428,540]){
   await page.setViewportSize({width,height:844});
   await inspect(page,'.world-head button');
   const gap=await page.evaluate(()=>{
    const rect=selector=>document.querySelector(selector).getBoundingClientRect();
    return Math.min(rect('.map-links').top,rect('.map-zoom').top)-rect('.world-head').bottom;
   });
   assert.ok(gap>=0,'Map tools obscured at '+width+' px');
  }
  await page.setViewportSize(normal);
  await goto('[data-page-link=jobs]','jobs');
  assert.equal(await book(),null,'Viewing Jobs should not write an autosave');
  assert.equal(await page.locator('.wallet .silver').getAttribute('aria-label'),'48 silver');
  await press('guide');
  assert.match(await page.locator('dialog[open]').innerText(),/24 JP.*8 JP/);
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({state:'detached'});
  await press('tab','skills');
  await press('learn','riposte');
  await press('apply','riposte');
  await press('learn','rally');
  assert.equal((await training()).jp.warden,48);
  await press('tab','jobs');
  await find('Vesper Cantor');
  await press('equip','cantor');
  await press('tab','skills');
  await press('job','warden');
  await press('apply','rally');
  await press('tab','gear');
  await find('Ash sabre');
  assert.match(await page.locator('.arm-compare').innerText(),/Dawnblade/);
  await press('equip','sabre');
  await press('slot','shield');
  await find('Procession shield');
  await press('equip','kite');
  await page.reload();await ready('jobs');
  const loadout={job:'cantor',weapon:'sabre',shield:'kite',active:'rally',trait:'riposte'};
  const trained=await training();
  for(const [k,value] of Object.entries(loadout))assert.equal(trained[k],value);
  assert.equal(trained.xp.warden,72);
  await press('tab','bag');
  assert.match(await page.locator('.roll').innerText(),/Tonic × 2/);
  await goto('.foot-bag a[href*="screen=gems"]','gems');
  assert.equal(await page.locator('[data-gem=done]').innerText(),'Jobs');
  await click('[data-gem=ice1]');await click('[data-gem=fit]');
  await goto('[data-gem=done]','jobs');
  assert.equal((await book()).profile.gems.mara.weapon,'ice1');
  assert.deepEqual(await training(),trained);
  await goto('.mn-back','map');
  const id='rampart';
  await visit('village',id);
  assert.equal(await page.locator('.vh-sign').count(),5);
  await inspect(page,'.vh-head button');
  await goto('[data-op=route][data-key=jobs]','jobs',id);
  await goto('.quick[href*="screen=relics"]','relics',id);
  await inspect(page,'.rq-head button,.rq-panel nav button');
  await goto('[data-rq=jobs]','jobs',id);
  await goto('.mn-back','village',id);
  await goto('[data-site=relics]','relics',id);
  await goto('[data-rq=jobs]','jobs',id);
  await goto('.quick[href*="screen=gems"]','gems',id);
  await goto('[data-gem=done]','jobs',id);
  await goto('.mn-back','relics',id);
  await goto('[data-rq=map]','village',id);
  await visit('jobs');
  for(const [width,height] of [[320,568],[568,320],[844,390]]){
   await page.setViewportSize({width,height});
   for(const tab of ['jobs','skills','gear','bag']){
    await press('tab',tab);
    await inspect(page,'.mn-head .cut,.vestry-tabs button,.mn-sheet footer .cut');
    assert.ok(await page.locator('.roll').evaluate(el=>el.clientHeight>40),'No usable scroll region');
   }
  }
  await page.setViewportSize(normal);
  await press('tab','jobs');
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('Fixture quota exceeded')}});
  await press('job','warden');await press('equip','warden');
  assert.match(await page.locator('.mn-note').innerText(),/Could not save/);
  assert.deepEqual(await training(),trained);
  await visit('battle');
  assert.deepEqual(await page.evaluate(()=>window.deployed),loadout);
  await click('#tools [data-do=list]');await click('#dock [data-do=tile]');await press('confirm');
  await page.waitForSelector('#play:not(.performing)');
  const pending=(await book()).battles.quarry;
  assert.equal(pending.orders[0][0],'move');
  await press('menu');await goto('[data-go=jobs]','jobs');
  assert.match(await page.locator('.waiting').innerText(),/ongoing battles/);
  await press('job','warden');await press('equip','warden');
  assert.equal((await training()).job,'warden');
  await goto('.mn-back','battle');
  assert.deepEqual((await book()).battles.quarry,pending);
  assert.deepEqual(await page.evaluate(()=>window.deployed),loadout);
  assert.equal(await local('fallow.varda.'+v),earlier);
  assert.equal(await local('fallow.lantern.'+(3-v)),null);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({edition:v,loadout,bank:trained.jp.warden,blockedSave:true,heldBattle:true}));
 }catch(error){
  console.error(page.url(),errors,await page.evaluate(()=>document.body.innerText.slice(-490)).catch(()=>null));throw error;
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,
  args:['--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--renderer-process-limit=1','--disk-cache-size=4096']});
 try{for(const v of editions){assert.ok(v===1||v===2);await test(browser,v)}}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
