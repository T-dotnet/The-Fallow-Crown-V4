// Serve dist and run with node tools/qa/village-jobs.cjs http://127.0.0.1:9044.
// Exercise both editions in a fresh browser with WebGL unavailable.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:9044';

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',
  args:['--disable-3d-apis','--disable-gpu','--disable-webgl','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,deviceScaleFactor:3});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  const ready=screen=>page.waitForSelector('body[data-page="'+screen+'"][data-ready=true]');
  const go=link=>page.goto(base+link);
  const tap=s=>page.locator(s).first().tap();
  const saved=()=>page.evaluate(()=>localStorage.getItem('fallow-crown:ledger:v3:auto'));
  const town=async(edition,chapter)=>{
   await go((edition===1?'/crown.html?screen=map&chapter=':'/v2/map/?battle=')+chapter);
   await ready('map');await tap('.world-foot .town');await ready('town');
   assert.match(await page.locator('.world-head').innerText(),chapter==='scales'?/loafbridge/i:/reedmarket/i);
  };
  await town(1,'scales');
  const initial=await saved();
  await tap('[data-act=jobs]');await page.waitForSelector('#rescue:visible');
  assert.equal(await page.locator('#veil h1').textContent(),'Jobs & gear');
  assert.equal(await page.locator('#rescue').getAttribute('href'),'./crown.html?screen=town&chapter=scales');
  await tap('#rescue');await ready('town');assert.equal(await saved(),initial);
  await go('/glassfen-3d.html?battle=weir');await page.waitForSelector('#rescue:visible');
  assert.equal(await page.locator('#veil h1').textContent(),'The Glass Weir');
  assert.match(await page.locator('#rescue').getAttribute('href'),/glassfen-classic/);

  // Replace only the draw stage to exercise the real V1 controller, fitting
  // room, equipment rules and save adapter without a graphics device.
  await page.route('**/shrine/theatre.mjs',r=>r.fulfill({contentType:'application/javascript',body:
   'export async function makeStage(){return {resize(){},draw(){return {poses:{}}}}}'}));
  for(const [chapter,active,won] of [['scales',false,false],['scales',true,true],['glassfen',false,true]]){
   await go('/crown.html?screen=title');
   await page.evaluate(async({active,won})=>{
    const {freshBook,createVault}=await import('/shrine/vault.mjs');
    const {start}=await import('/shrine/rules.mjs');
    const book=freshBook();
    book.profile.xp.warden=book.profile.jp.warden=80;
    if(won){book.profile.cleared=['bell'];book.profile.trophies=['bell']}
    if(active){
     book.where='battle';
     book.battles.glassfen={s:start(book.profile),heads:{mara:.47}};
    }
    if(!createVault().put(book))throw Error('No QA storage');
   },{active,won});
   await town(1,chapter);
   const before=await saved(),old=JSON.parse(before);
   await tap('[data-act=jobs]');await page.waitForSelector('body[data-ready=true] .cp-tabs');
   const params=new URL(page.url()).searchParams;
   assert.equal(params.get('battle')||'glassfen',active?'glassfen':chapter);
   assert.equal(params.get('from'),chapter);
   assert.equal(await page.title(),'Jobs & gear · The Fallow Crown');
   await tap('[data-cp=tab][data-value=gear]');
   assert.match(await page.locator('.cp-catalog').first().innerText(),chapter==='scales'?/The Price of Bread/i:/The Flood Ledger/i);
   assert.equal(await saved(),before);
   await tap('[data-cp=item][data-value=sabre]');await tap('[data-cp=equip]');
   await tap('.cp-close');await ready('town');
   const next=JSON.parse(await saved());
   assert.equal(next.map,old.map);assert.equal(next.where,old.where);
   assert.equal(next.profile.weapon,'sabre');
   assert.deepEqual(Object.keys(next.battles),Object.keys(old.battles));
   if(active){
    const a=next.battles.glassfen.s,b=old.battles.glassfen.s;
    for(const key of ['at','hp','turn','foes'])assert.deepEqual(a[key],b[key]);
    assert.equal(next.battles.glassfen.heads.mara,.47);
   }
  }
  await page.unroute('**/shrine/theatre.mjs');

  const v1=await saved();
  const heading=()=>page.locator('#detail').evaluate(n=>{
   const box=n.getBoundingClientRect();
   return [...n.querySelectorAll('.chapter')].find(el=>{
    const r=el.getBoundingClientRect();
    return r.top>=box.top-1&&r.bottom<=box.bottom+1;
   })?.textContent;
  });
  const visible=()=>page.locator('.piece[aria-pressed=true]').evaluate(n=>{
   const r=n.getBoundingClientRect(),view=document.querySelector('#detail').getBoundingClientRect();
   return r.top>=view.top-1&&r.bottom<=view.bottom+1;
  });
  for(const chapter of ['glassfen','scales']){
   await town(2,chapter);
   await tap('#jobs');await page.waitForSelector('figure[data-scene=unavailable]');
   await tap('button[data-tab=gear]');
   const label=chapter==='glassfen'?'The Flood Ledger':'The Price of Bread';
   for(const slot of ['weapon','shield']){
    const select='[data-do=gear][data-value='+slot+']';
    if(slot==='shield')await tap(select);
    assert.ok((await heading())?.includes(label),'missing '+label+' '+slot);
    await tap(select);assert.ok(await visible());
    await tap('[data-do=item][data-value='+(slot==='weapon'?'quill':'pavise')+']');
    assert.ok(await visible());
    await tap('[data-do=revert]');assert.ok(await visible());
   }
   await tap('#back');await ready('town');await tap('#back');await ready('map');
  }
  assert.equal(await saved(),v1);
  // Both editions share Varda. Its town, workshop and vestry return to
  // the capital map, including from the materials guide and Summons.
  const shop=async(screen,title)=>{
   await tap('.world-foot .town');await ready('town');
   assert.equal(await page.locator('.mn-back').getAttribute('aria-label'),'Back to Act III map');
   await tap('[data-shop='+screen+']');await ready(screen);
   assert.equal(await page.title(),title+' · The Fallow Crown');
  };
  const toAtlas=async selector=>{
   const link=page.locator(selector);
   assert.equal(await link.textContent(),'Act III map');
   assert.ok(await link.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await link.tap();await ready('map');
  };
  for(const v of [1,2]){
   await page.setViewportSize(v===1?{width:320,height:568}:{width:844,height:390});
   await go('/varda/?v='+v+'&screen=atlas&battle=feast');await ready('map');
   await shop('jobs','Royal Vestry');
   await tap('[data-do=tab][data-id=gear]');
   assert.equal(await page.locator('.roll .band').first().textContent(),'The Gilt Hide');
   await tap('[data-do=tab][data-id=summons]');await toAtlas('.foot-summons a');
   await shop('workshop','The Gilt Hide');
   await tap('[data-do=sources]');await toAtlas('dialog .mn-actions a.primary');
   await shop('market','Gilt & Glass');await toAtlas('.stock footer a');
   await shop('tavern','The Rain Barrel');await tap('.inn-tabs a');await ready('contracts');
   assert.equal(await page.title(),'Tavern contracts · The Fallow Crown');
   const cards=await page.locator('[data-contract]').evaluateAll(nodes=>Promise.all(nodes.map(async n=>{
    const i=n.querySelector('.view img');await i.decode();
    return [document.getElementById(n.getAttribute('aria-labelledby')).textContent,
     n.querySelector('.view span').textContent,i.naturalWidth>=1160];
   })));
   assert.deepEqual(cards,[['The Last Delivery','Rooftop Dovecotes',true],
    ['The Salvage Bell','Flooded Shipyard',true],['The Penny Gate','Canal Customs House',true]]);
  }
  assert.deepEqual(errors,[]);
  console.log('Village gear, equipment, battle continuity and return paths passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
