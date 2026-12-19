// Serve dist and run node tools/qa/varda-fog.cjs http://127.0.0.1:3000.
// The browser context is temporary. Both editions start with empty records.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const road=['feast','witness','dye','cistern','glass','hospice','lastkey'];

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-gpu']});
 try{
  const p=await browser.newPage({hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(90000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const visible=()=>p.locator('.vb-pin:visible').evaluateAll(nodes=>nodes.map(el=>el.dataset.choose));
  const stored=()=>p.evaluate(()=>JSON.stringify(localStorage));
  const tap=selector=>p.locator(selector).tap();
  const overview='[data-overview]';
  for(const v of [1,2]){
   const go=async(id='')=>{
    await p.goto(base+'/varda/?v='+v+'&screen=atlas'+(id?'&battle='+id:''));
    await p.waitForSelector('body[data-ready=true] .vb-atlas');
   };
   await go();
   const before=await stored();
   assert.deepEqual(await visible(),['feast']);
   assert.equal(await p.locator('.vb-lift').count(),0);
   // Check the actual mask as well as button visibility. Goldsmiths is
   // translucent, while the bridge and the next stop are fully covered.
   const alpha=await p.locator('.vb-clouds').evaluate(async canvas=>{
    const {places}=await import('/varda/book-art.mjs');
    const g=canvas.getContext('2d');
    return ['feast','witness','lastkey'].map(id=>{
     const [x,y]=places[id].point;
     return g.getImageData(x*canvas.width/100,y*canvas.height/100,1,1).data[3];
    });
   });
   assert.deepEqual(alpha,[0,255,255]);
   for(const [width,height] of [[320,480],[390,844],[844,390],[1366,768]]){
    await p.setViewportSize({width,height});
    await tap(overview);
    assert.deepEqual(await visible(),road);
    await tap('[data-choose=lastkey]');
    assert.equal(await p.locator('#vb-title').innerText(),'The Last Key');
    assert.equal(await p.locator('[data-page-link=battle]').getAttribute('href'),'/varda/?v='+v+'&screen=battle&battle=lastkey');
    await tap(overview);
    assert.deepEqual(await visible(),['feast']);
    assert.equal(await p.locator('.vb-pin[aria-current=step]').getAttribute('data-choose'),'feast');
   }
   await p.keyboard.press('End');
   assert.equal(await p.locator(overview).getAttribute('aria-expanded'),'true');
   await go('lastkey');
   assert.deepEqual(await visible(),['feast','lastkey']);
   assert.equal(await stored(),before);
   console.log('V'+v+' cloud mask, overview, keyboard and deep links passed');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
