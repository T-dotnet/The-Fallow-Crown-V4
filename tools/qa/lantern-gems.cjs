// Local CPU-only bench. Set OUT to capture the fresh case on three screens.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=new URL(process.env.BASE||'http://127.0.0.1:9044').origin;
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(base).hostname));
const output=process.env.OUT;
if(output)require('node:fs').mkdirSync(output,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--disable-gpu','--disable-webgl','--disable-dev-shm-usage','--renderer-process-limit=1']});
 try{
 const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
 page.setDefaultTimeout(12000);
 const errors=[];
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(base+'/lantern/gem-qa',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><link rel=stylesheet href="/varda/basics.css"><link rel=stylesheet href="/lantern/gems.css"><main><button id=start>Fit</button><div id=root></div></main></html>'}));
 await page.goto(base+'/lantern/gem-qa');
 await page.evaluate(async()=>{
  const {mountGems}=await import('./gems.mjs');
  window.gear=null;window.closes=0;window.saves=0;
  window.openBench=(cleared=[],context={})=>{
   window.end=mountGems(document.querySelector('#root'),{loadout:window.gear,cleared,...context,onClose(){window.closes++},onChange(gear){if(window.fail)return false;window.saves++;window.gear=gear}});
  };window.openBench();
  await Promise.all([document.fonts.ready,document.querySelector('.shop-mural img').decode()]);
 });
 const key=k=>page.locator('[data-gem="'+k+'"]');
 const tap=k=>key(k).tap();
 const note=()=>page.locator('.gb-note').innerText();
 assert.match(await page.locator('.shop-mural img').getAttribute('src'),/\/art\/jeweller\.webp$/);
 async function inspect(label,shots=false){
  for(const [width,height] of [[390,844],[320,568],[568,320],[844,390],[896,414],[768,1024],[1280,720],[1920,1080],[3840,2160]]){
   await page.setViewportSize({width,height});
   const check=await page.evaluate(()=>{
    const d=document.querySelector('dialog');
    const b=d.getBoundingClientRect(),errors=[];
    for(const button of d.querySelectorAll('button')){
     const r=button.getBoundingClientRect();
     if(r.x<0||r.right>innerWidth+1||r.width<43.9||r.height<43.9||
     button.scrollWidth>button.clientWidth+2||button.scrollHeight>button.clientHeight+2)errors.push(['overflow',button.dataset.gem,Math.round(r.width),Math.round(r.height)]);
     if(!button.disabled&&r.bottom<=innerHeight&&!button.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)))errors.push(['hit',button.dataset.gem]);
    }
    return {errors,over:d.scrollWidth-d.clientWidth,scroll:d.scrollHeight-d.clientHeight,work:Math.round(document.querySelector('.gb-work').getBoundingClientRect().height)};
   });
   console.log(label,width,height,JSON.stringify(check));
   if(shots&&[390,568,1280].includes(width))await page.screenshot({path:output+'/gems-'+width+'.jpg',quality:85});
   if(check.errors.length||check.over>1)errors.push([label,width,height,check]);
  }
 }
 await inspect('initial',!!output);
 await page.setViewportSize({width:390,height:844});
 await tap('fire2');assert.match(await note(),/Lantern Gate/);
 assert.equal(await key('fit').isDisabled(),true);
 await tap('fire1');await tap('fit');
 assert.equal(await page.evaluate(()=>window.gear.mara.weapon),'fire1');
 await tap('sela');await tap('armor');await tap('fire1');
 assert.match(await note(),/Mara’s weapon/);
 await tap('fit');
 assert.deepEqual(await page.evaluate(()=>[window.gear.mara.weapon,window.gear.sela.armor]),[null,'fire1']);
 await tap('ice1');
 assert.equal(await page.locator('.gb-grid').innerText().then(s=>s.includes('20 → 10')&&s.includes('10 → 20')),true);
 await tap('fit');await tap('remove');
 assert.match(await note(),/case/);
 await tap('done');assert.equal(await page.evaluate(()=>window.closes),1);
 await page.evaluate(()=>window.openBench(['quarry','rimeway','stormlift','firebird']));
 await tap('ivo');await tap('weapon');await tap('storm2');await tap('fit');await tap('armor');await tap('storm1');await tap('fit');
 await tap('mara');await tap('weapon');await tap('storm1');
 assert.match(await note(),/Ivo’s armour/);
 await inspect('fitted');
 await page.setViewportSize({width:568,height:320});
 await tap('fit');assert.deepEqual(await page.evaluate(()=>[window.gear.ivo.weapon,window.gear.ivo.armor,window.gear.mara.weapon]),['storm2',null,'storm1']);
 await page.evaluate(()=>window.fail=true);
 await tap('ice1');await tap('fit');assert.match(await note(),/Could not save/);
 await page.keyboard.press('Escape');await page.waitForFunction(()=>window.closes===2);
 await page.evaluate(()=>window.openBench([],{suspended:true,returnTo:'battle'}));
 assert.equal(await key('done').innerText(),'Resume');
 assert.match(await page.locator('.shop-note').innerText(),/next battle/i);
 await page.evaluate(()=>window.end());
 await page.evaluate(()=>{window.openBench([]);window.end();window.end()});
 assert.deepEqual(await page.evaluate(()=>[window.closes,window.saves,document.querySelectorAll('dialog').length]),[2,7,0]);
 assert.deepEqual(errors,[]);
 console.log('OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
