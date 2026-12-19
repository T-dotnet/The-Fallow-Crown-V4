// Exercise a fresh browser context. Never modify a real player's local saves.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const root=base+'/v2/menu/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
  const p=await b.newPage({reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  // Stop at the encounter URL. Combat itself has separate WebGL tests.
  await p.route('**/v2/acts/battle.html*',r=>r.fulfill({status:200,contentType:'text/html',body:'Battle'}));
  await p.route('**/v2/scene/*',r=>r.fulfill({status:200,contentType:'text/html',body:'Glassfen'}));
  await p.goto(root);
  const click=q=>p.locator(q).click();
  const get=k=>p.evaluate(key=>localStorage.getItem(key),k);
  const slot='fallow.v2.slot.1',yes='#question .primary',cancel='#question [value=no]';
  assert.equal(await p.isVisible('#start'),false);
  assert.ok(await p.isDisabled('#save'));
  await click('#guide');await click('#close');await click('#settings');await click('#tips');await click('#close');
  await click('#chapters');await click('.brand');await p.waitForURL(root);
  await p.evaluate(()=>{
   localStorage.setItem('fallow-crown:diary:v1','sentinel');
   localStorage.setItem('fallow.v2.victories','["glassfen"]');
   localStorage.setItem('fallow.v2.seen','["bell"]');
  });
  await p.reload();
  assert.equal(await p.locator('#start').getAttribute('href'),'/v2/scene/?battle=ford&when=in');
  await click('.diary-link');
  await click('[data-key="cutscenes"]');
  await click('.di-row[data-key="bell-out"]');
  await p.waitForSelector('.di-sealed');
  assert.equal(await p.locator('.di-screen').count(),0);
  await click('[data-d="back"]');
  await click('[data-key="enemies"]');
  await click('.di-row[data-key="glassfen-thorn"]');
  assert.match(await p.locator('.di-caption').innerText(),/24 HP/);
  await click('[data-d="pin"]');
  assert.deepEqual(JSON.parse(await get('fallow.v2.diary')).pinned,['glassfen-thorn']);
  assert.equal(await get('fallow-crown:diary:v1'),'sentinel');
  await p.goto(root);
  await p.evaluate(()=>{
   localStorage.setItem('fallow.v2.orders.mill','[["guard",null]]');
   localStorage.setItem('fallow.v2.orders.ford','[["guard",null]]');
   localStorage.setItem('fallow.v2.last','mill');
   localStorage.setItem('fallow.other','untouched');
  });
  await p.reload();
  assert.ok((await p.locator('#start').getAttribute('href')).endsWith('battle=mill'));
  for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390],[568,320],[667,375]]){
   await p.setViewportSize({width,height});await p.evaluate(()=>document.fonts.ready);
   const box=await p.locator('.cover-panel').boundingBox();
   assert.ok(box.y>=0&&box.y+box.height<=height,'Menu cropped at '+width);
  }
  await p.setViewportSize({width:390,height:844});
  await click('#save');
  const first=()=>p.locator('.slot').nth(1).click();
  await first();
  const saved=await get(slot);
  assert.equal(JSON.parse(saved).last,'mill');
  if(process.env.QA_DIR)await p.screenshot({path:process.env.QA_DIR+'/saves.jpg'});
  await first();await click(cancel);await click('#close');
  assert.equal(await get(slot),saved);
  await click('#new');await click(cancel);
  assert.equal(await get('fallow.v2.last'),'mill');
  await click('#new');await click(yes);await p.waitForURL('**/scene/?battle=glassfen&when=in');
  assert.equal(await get('fallow.v2.last'),null);
  assert.equal(await get(slot),saved);
  await p.goto(root);await click('#load');await first();await click(cancel);
  assert.equal(await get('fallow.v2.victories'),null);
  await first();await click(yes);await p.waitForURL('**/battle.html?battle=mill');
  assert.equal(await get('fallow.v2.victories'),'["glassfen"]');
  assert.equal(await get('fallow.v2.orders.ford'),'[["guard",null]]');
  assert.equal(await get('fallow.other'),'untouched');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
