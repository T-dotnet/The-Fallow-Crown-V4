// Serve the output of stage-diorama.mjs and pass its root URL as the first argument.
// The nine cards share a binary download. Exercise real decoding and simulate a
// cut connection, a short response, a server error and a normal visit.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8000/';
const url=new URL('game/dungeon.html?sieges',base);
const castles=['keep','gate','abbey','falls'],fields=['swamp','forest','desert','bloom','ship'];

async function visit(browser,mode,width){
 const page=await browser.newPage({viewport:{width,height:844}});
 const errors=[];
 let attempts=0;
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()===404)errors.push(r.url())});
 await page.route('**/packs/battlefields.bin',async route=>{
  if(++attempts===1){
   if(mode==='short'){
    const response=await route.fetch(),body=await response.body();
    return route.fulfill({status:200,body:body.subarray(0,Math.floor(body.length*.63)),contentType:'application/octet-stream'});
   }
   if(mode==='interrupted')return route.abort('connectionreset');
   if(mode==='unavailable')return route.fulfill({status:503,body:'Retry'});
  }
  await route.continue();
 });
 try{
  await page.goto(url.href);
  await page.waitForSelector('.sieges li img');
  const cards=await page.locator('.sieges li img').evaluateAll(async images=>{
   await Promise.all(images.map(i=>i.decode()));
   return images.map(img=>{
    const a=img.closest('a');
    return [a.dataset.field||a.dataset.place,img.naturalWidth,img.naturalHeight,new URL(a.href).search];
   });
  });
  assert.equal(attempts,mode==='normal'?1:2);
  assert.deepEqual(cards,[...castles,...fields].map(id=>[id,960,720,(fields.includes(id)?'?diorama=':'?siege=')+id]));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  for(const [section,key] of [['fields','swamp'],['forts','keep']]){
   await page.locator('[data-jump='+section+']').click();
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.field||document.activeElement.dataset.place),key);
  }
  assert.deepEqual(errors,[]);
  console.log(mode,width,attempts+' request(s), all nine siege pictures decoded');
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
  for(const mode of ['short','interrupted','unavailable','normal'])await visit(browser,mode,390);
  for(const width of [320,768,1450])await visit(browser,'normal',width);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
