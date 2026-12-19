const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.BASE||'http://127.0.0.1:9044';

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--disable-gpu','--disable-webgl','--disable-3d-apis','--disable-dev-shm-usage','--renderer-process-limit=1']});
 try{
 for(const v of [1,2]){
 const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(20000);
 const menu=origin+(v===1?'/crown.html?screen=title':'/v2/menu/'),prologue=origin+'/prologue/?v='+v;
 const intro=v===1?'/crown.html?screen=intro&chapter=glassfen':'/v2/scene/?battle=glassfen&when=in';
 const battle=origin+(v===1?'/glassfen-3d.html?new=1':'/v2/glassfen/?journey=1');
 const slotKey=v===1?'fallow-crown:ledger:v3:1':'fallow.v2.slot.1';
 const auto=()=>page.evaluate(v=>v===1?JSON.parse(localStorage.getItem('fallow-crown:ledger:v3:auto')||'{}').where:localStorage.getItem('fallow.v2.opening'),v);
 const slot=()=>page.evaluate(key=>localStorage.getItem(key),slotKey);
 const tap=selector=>page.locator(selector).tap();
 const ready=()=>page.locator('dialog.cinema.is-ready[data-film-id="glassfen-in"]').waitFor();
 const begin=v===1?'[data-act=new]':'#new',resume=v===1?'[data-act=resume]':'#start';
 const goTitle=async()=>{await page.goto(menu);await page.locator(begin).waitFor()};
 const end=async()=>{await tap('#skip');await page.waitForURL(origin+intro);await ready()};
 const yes='#question button[value=yes]',no='#question button[value=no]';
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(battle,route=>route.fulfill({contentType:'text/html',body:'<h1>Field</h1>'}));
 await goTitle();await tap(begin);await page.waitForURL(prologue);
 assert.equal(await auto(),'prologue');
 console.log('V'+v,'fresh',page.url());
 await page.goBack();await page.locator(resume).waitFor();
 assert.match(await page.locator(resume).innerText(),/prologue/i);
 await tap(v===1?'[data-act=go][data-val=save]':'#save');
 await page.locator('.slot').nth(1).tap();
 await page.waitForFunction(k=>!!localStorage.getItem(k),slotKey);
 const data=await slot();assert.ok(data.includes('prologue'));
 await goTitle();await tap(resume);await page.waitForURL(prologue);
 await end();
 assert.equal(await auto(),v===1?'intro':'glassfen');
 console.log('V'+v,'Continue prologue → Glassfen',await page.locator('.cinema [data-film=exit]').innerText());
 await page.goBack();await page.locator(resume).waitFor();
 assert.doesNotMatch(await page.locator(resume).innerText(),/prologue/i);
 await tap(resume);await page.waitForURL(origin+intro);await ready();
 await tap('.cinema [data-film=exit]');await page.waitForURL(battle);
 assert.notEqual(await auto(),'prologue');
 console.log('V'+v,'Continue Glassfen → field',page.url());
 await goTitle();await tap(begin);await tap(no);await page.locator('#question').waitFor({state:'hidden'});
 assert.notEqual(await auto(),'prologue');
 await tap(begin);await tap(yes);await page.waitForURL(prologue);assert.equal(await auto(),'prologue');
 assert.equal(await slot(),data);
 console.log('V'+v,'cancel, confirmed reset, manual slot intact');
 await end();await goTitle();await tap(v===1?'[data-act=go][data-val=load]':'#load');
 await page.locator('.slot').nth(1).tap();await tap(yes);await page.waitForURL(prologue);
 assert.equal(await auto(),'prologue');assert.equal(await slot(),data);
 console.log('V'+v,'manual Load → prologue. Page errors',errors);
 assert.deepEqual(errors,[]);
 await ctx.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
