// Run in a disposable browser context. QA_WEBGL=1 also verifies both models.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.argv[2]||process.env.QA_BASE||'http://127.0.0.1:9044';
const target=base+'/v2/town/?battle=ford&back=atlas';
const live=process.env.QA_WEBGL==='1';

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',
  args:live?['--enable-unsafe-swiftshader','--disable-gpu-watchdog']:['--disable-webgl']});
 try{
  const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  p.setDefaultTimeout(live?180000:20000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const ready=page=>p.waitForSelector('body[data-page="'+page+'"][data-ready=true]');
  const click=selector=>p.locator(selector).tap();
  const press=(act,val)=>click('[data-act="'+act+'"]'+(val?'[data-val="'+val+'"]':''));
  const item=id=>click('[data-x-item="'+id+'"]');
  const order=key=>click('[data-x="'+key+'"]');
  const confirm=p.locator('[data-x=confirm]');
  const get=key=>p.evaluate(k=>localStorage.getItem(k),key);
  const saved=async()=>JSON.parse(await get('fallow.v2.profile'));
  const go=async(screen,north=false)=>{
   await p.goto(target+'&view=paint&screen='+screen+(north?'&region=2':''));
   await ready(screen);
  };
  const back=async page=>{await click('#back');await ready(page)};
  const v1='fallow-crown:ledger:v3:auto',untouched='["old save"]';
  await go('town');
  await p.evaluate(([key,value])=>localStorage.setItem(key,value),[v1,untouched]);
  assert.equal(await saved(),null);
  assert.match(await p.locator('#jobs').getAttribute('href'),/battle=ford&back=town/);
  assert.equal(await p.locator('#atlas').getAttribute('href'),'/v2/acts/#ford');
  assert.equal(await p.locator('#battle').getAttribute('href'),'/v2/scene/?battle=ford&when=in');
  await press('visit','market');await ready('market');
  await item('tonic');await order('more');
  assert.equal(await p.locator('[data-x-after]').textContent(),'80');
  assert.equal(await saved(),null);
  await order('less');await order('confirm');
  assert.equal((await saved()).silver,90);
  assert.equal((await saved()).bag.tonic,2);
  await order('sell');await item('tonic');await order('confirm');
  assert.equal((await saved()).silver,95);
  assert.equal((await saved()).bag.tonic,1);
  await back('town');await press('visit','tavern');await ready('tavern');
  assert.equal(await p.locator('.recruit').count(),4);
  await press('candidate','guard');await press('hire','guard');
  assert.equal((await saved()).silver,55);
  assert.deepEqual((await saved()).party,['archer','mage']);
  await press('swap');await click('#cancel');
  assert.deepEqual((await saved()).party,['archer','mage']);
  await press('swap');await click('[data-out=archer]');
  assert.deepEqual((await saved()).party,['guard','mage']);
  await press('slot','1');await press('bench');
  assert.deepEqual((await saved()).party,['guard']);
  await press('candidate','archer');await press('deploy');
  assert.deepEqual((await saved()).party,['guard','archer']);
  await press('bench');await press('candidate','healer');await press('hire','healer');
  assert.deepEqual((await saved()).party,['guard','healer']);
  await p.reload();await ready('tavern');
  assert.equal((await saved()).silver,13);
  await back('town');await press('visit','market');await ready('market');
  await item('salt');assert.ok(await confirm.isDisabled());
  assert.match(await p.locator('[data-x-reason]').textContent(),/Need 1 more silver/);
  await order('sell');await item('balm');await order('confirm');
  assert.ok(await confirm.isDisabled());
  assert.equal((await saved()).silver,17);
  await order('buy');
  await p.evaluate(()=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key==='fallow.v2.profile')throw new DOMException('Full','QuotaExceededError');
    return set.call(this,key,value);
   };
  });
  await item('salt');await order('confirm');
  assert.match(await p.locator('.xc-note').innerText(),/Could not save/);
  assert.equal((await saved()).silver,17);
  await p.reload();await ready('market');await item('salt');await order('confirm');
  assert.equal((await saved()).silver,3);
  await back('town');await click('#crossing');await p.waitForURL(/region=2/);await ready('town');
  assert.match(await p.locator('h1').innerText(),/Loafbridge/i);
  assert.equal(await p.locator('#battle').getAttribute('href'),'/v2/scene/?battle=ford&when=in');
  await press('visit','tavern');await ready('tavern');
  assert.equal(await p.locator('.recruit').count(),6);
  assert.ok(await p.locator('[data-act=hire]').isDisabled());
  await click('.inn-sign a');await ready('contracts');
  assert.deepEqual(await p.locator('.notice-card a').evaluateAll(a=>a.map(x=>new URL(x.href).searchParams.get('battle'))),['honey','saltroad','gorge']);
  await p.keyboard.press('Escape');await ready('tavern');await back('town');
  await p.evaluate(()=>localStorage.setItem('fallow.v2.orders.ford','[["guard",null]]'));
  await p.reload();await ready('town');assert.match(await p.locator('.pending').innerText(),/Restart/);
  for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390],[568,320]]){
   await p.setViewportSize({width,height});
   for(const screen of ['town','tavern','market','contracts']){
    await go(screen,true);
    const clipped=await p.evaluate(()=>[...document.querySelectorAll('#folio a,#folio button,.world-head,.hire,.notice-card,.fc-exchange')].filter(n=>
     n.offsetWidth&&(n.scrollWidth>n.clientWidth+3||n.getBoundingClientRect().right>innerWidth+2||n.getBoundingClientRect().left<-2)
    ).map(n=>n.textContent));
    assert.deepEqual(clipped,[],width+'×'+height+' '+screen);
   }
  }
  assert.equal(await get(v1),untouched);
  if(live){
   await p.setViewportSize({width:720,height:440});
   for(const region of [1,2]){
    await p.goto(target+'&capture&region='+region);await ready('town');
    assert.equal(await p.locator('body').getAttribute('data-view'),'relief');
    const west=p.locator('[data-anchor=tavern]');
    const x=(await west.boundingBox()).x;
    await press('zoom','in');assert.ok((await west.boundingBox()).x<x);
    await press('zoom','reset');assert.equal((await west.boundingBox()).x,x);
   }
  }
  assert.deepEqual(errors,[]);
  console.log('V2 town, trade, recruitment, contracts and storage checks passed.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
