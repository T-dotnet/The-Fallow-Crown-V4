// Exercise the packaged game with a fresh browser context for each act.
// Supply a staged directory for an offline check, or a local game URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const input=process.argv[2]||'http://127.0.0.1:8050/';
const root=/^https?:/.test(input)?null:path.resolve(input);
const base=new URL(root?'https://crown.test/play/':input);
const [width,height]=(process.env.QA_SIZE||'390x844').split('x').map(Number);
const towns=[
 ['Reedmarket','village.html?battle=glassfen&back=map','Tavern,Market,Loafbridge'],
 ['Loafbridge','village.html?battle=mill&region=2&back=map','Tavern,Market,Contracts,Reedmarket'],
 ['Candle Arcade','varda.html?v=3&screen=town&battle=feast','Tavern,Market,Contracts,Workshop'],
 ['Chalk Hollow','lantern.html?v=3&screen=village&battle=quarry','Tavern,Market,Request,Gems,Relics'],
 ['Ferry Steps','lantern.html?v=3&screen=village&battle=mooring','Tavern,Market,Request,Gems,Relics']
];

async function openPage(browser){
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
 const errors=[];
 page.setDefaultTimeout(Number(process.env.QA_TIMEOUT||30000));
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 if(root)await page.route('**/*',route=>{
  const u=new URL(route.request().url());
  const file=path.resolve(root,decodeURIComponent(u.pathname.slice(base.pathname.length)));
  if(!u.href.startsWith(base.href)||!file.startsWith(root+path.sep)){
   errors.push('Outside the package '+u.pathname);
   return route.abort();
  }
  return route.fulfill({path:file}).catch(error=>{
   errors.push(String(error));
   return route.abort();
  });
 });
 return {page,errors};
}

async function gallery(browser){
 const {page,errors}=await openPage(browser);
 const visit=async i=>{
  const [name]=towns[i],frame=page.frameLocator('iframe');
  await frame.locator('h1').filter({hasText:name}).first().waitFor();
  assert.equal(await page.locator('#choose-town option:checked').textContent(),name);
  assert.equal(await frame.locator('body').evaluate(()=>window.__place.study),true);
  // A visit may use the sample party but must not write to the real drawer.
  await frame.locator('body').evaluate(()=>localStorage.setItem('village-qa','sample'));
  assert.equal(await page.evaluate(()=>localStorage.getItem('village-qa')),'campaign');
 };
 try{
  await page.goto(new URL('index.html#villages',base).href);
  await page.locator('.village-list .room').first().waitFor();
  await page.evaluate(()=>localStorage.setItem('village-qa','campaign'));
  assert.equal(await page.locator('.room:visible').count(),5);
  await page.locator('[data-go=reedmarket]').tap();
  await visit(0);
  for(let i=1;i<towns.length;i++){
   await page.getByRole('button',{name:'Next village'}).tap();
   await visit(i);
  }
  await page.locator('#choose-town').selectOption({label:'Candle Arcade'});
  await visit(2);
  const frame=page.frameLocator('iframe');
  await frame.locator('.v-ways [data-service=market]').tap();
  await frame.locator('.v-local [aria-current=page]').filter({hasText:'Market'}).waitFor();
  assert.equal(await frame.locator('body').evaluate(()=>window.__place.study),true);
  await page.getByRole('button',{name:'All villages'}).tap();
  await page.locator('.village-list').waitFor();
  assert.equal(await page.locator('.room:visible').count(),5);
  assert.deepEqual(errors,[]);
  console.log('Gallery visits keep the campaign save separate');
 }finally{await page.close()}
}

async function check(browser,[town,url,labels]){
 const {page,errors}=await openPage(browser);
 const find=target=>page.locator(target).first();
 const tap=target=>find(target).tap();
 const wait=target=>find(target).waitFor();
 const param=key=>new URL(page.url()).searchParams.get(key);
 const room=async text=>{
  await page.locator('.v-local [aria-current=page]').filter({hasText:text}).waitFor();
  assert.equal(await find('.v-local [aria-current]').textContent(),text);
 };
 const switchTo=async label=>{
  await page.locator('.v-local :is(a,button)').filter({hasText:label}).tap();
  await room(label);
 };
 try{
  await page.goto(new URL('game/'+url,base).href);
  await wait('.v-places,.v-ways');
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await find('#folio h1').textContent(),town);
  assert.deepEqual(await page.locator('.v-places strong,.v-ways strong').allTextContents(),labels.split(','));
  const missed=await page.locator('.v-way,.v-place,.vh-journey button,.landing .primary,.v-battle').evaluateAll(nodes=>nodes.filter(n=>{
   const {x,y,width,height,right,bottom}=n.getBoundingClientRect();
   return x<0||y<0||right>innerWidth+1||bottom>innerHeight+1||height<44||
    !n.contains(document.elementFromPoint(x+width/2,y+height/2));
  }).map(n=>n.innerText));
  assert.deepEqual(missed,[],town+' has unreachable controls');
  const checkMarket=async()=>{
   await wait('.xc-confirm');
   const visible=await find('.xc-confirm').evaluate(n=>{
    const r=n.getBoundingClientRect();
    return r.bottom<=innerHeight+1&&n.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
   });
   assert.ok(visible,town+' hides the purchase button');
  };
  if(url.startsWith('village.')){
   await find('[data-screen=tavern]').focus();
   await wait('[data-anchor=tavern].lit');
   await tap('[data-anchor=tavern]');
   await room('Tavern');
   if(town==='Loafbridge'){
    assert.equal(await page.locator('.recruit').count(),6);
    await find('.recruit.picked').press('End');
    assert.equal(await find('.recruit:last-child').getAttribute('aria-pressed'),'true');
    await tap('[data-act=candidate][data-val=smith]');
    await tap('[data-act=hire]');
    await wait('[data-act=swap]');
    assert.equal(await find('.v-silver b').textContent(),'52');
    await tap('[data-act=swap]');
    await tap('dialog[open] [data-out=archer]');
    await wait('[data-act=bench]');
    await tap('.v-company-link');
    await wait('a.v-round[aria-label^=Back]');
    await tap('a.v-round[aria-label^=Back]');
    await room('Tavern');
    assert.equal(param('companion'),'smith');
    await switchTo('Contracts');
    assert.equal(await page.locator('.v-board article').count(),3);
   }
   await switchTo('Market');
   await checkMarket();
   await page.keyboard.press('Escape');
   await wait('.v-places');
   await tap('[data-act=bag]');
   await tap('dialog[open] button[value=buy-tonic]');
   await room('Market');
   const balance=Number(await find('.v-silver b').textContent());
   await tap('[data-x=confirm]');
   await page.waitForFunction(value=>Number(document.querySelector('.v-silver b').textContent)===value,balance-10);
   await page.reload();
   await room('Market');
   assert.equal(Number(await find('.v-silver b').textContent()),balance-10);
   await tap('#back');
   await wait('.v-places');
   assert.match(await find('[data-anchor=market]').textContent(),/4 in bag/);
   if(town==='Loafbridge')assert.match(await find('[data-act=slot]').textContent(),/Borin/);
   await tap('[data-region]');
   assert.equal(await find('h1').textContent(),town==='Loafbridge'?'Reedmarket':'Loafbridge');
  }else if(town==='Candle Arcade'){
   await tap('[data-shop=tavern]');
   await room('Tavern');
   assert.equal(await page.locator('.candidate').count(),8);
   assert.ok(await find('.gallery').evaluate(n=>n.scrollWidth<=n.clientWidth));
   await find('.candidate:first-child').press('End');
   assert.equal(await find('.candidate:last-child').getAttribute('aria-pressed'),'true');
   for(const name of ['Market','Contracts','Workshop']){
    await switchTo(name);
    if(name==='Market')await checkMarket();
    assert.equal(param('via'),'town');
   }
   await page.goBack();
   await wait('.arcade.town .v-ways');
  }else{
   await tap('.v-way[data-site=inn]');
   await room('Tavern');
   await switchTo('Market');
   await checkMarket();
   const before=await find('.vh-purse').textContent();
   await tap('.xc-confirm');
   await wait('.vh-confirm');
   assert.equal(await page.locator('dialog .v-local').count(),0);
   await page.keyboard.press('Escape');
   await room('Market');
   assert.equal(await find('.vh-purse').textContent(),before);
   await switchTo('Request');
   await wait('.vh-reward');
   await page.goBack();
   await page.locator('dialog[open]').waitFor({state:'detached'});
   assert.equal(param('panel'),null);
   await page.goForward();
   await room('Request');
   await tap('.vh-return');
   await page.waitForURL(u=>!u.searchParams.has('panel'));
   await tap('.v-way[data-site=shop]');
   await room('Market');
   await page.keyboard.press('Escape');
   await page.waitForURL(u=>!u.searchParams.has('panel'));
  }
  assert.deepEqual(errors,[]);
  console.log(town,width+'×'+height,'passed');
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-webgl']});
 try{
  await gallery(browser);
  for(const entry of towns)await check(browser,entry);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
