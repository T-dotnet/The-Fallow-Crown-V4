// Serve dist and run node tools/qa/varda-fog.cjs http://127.0.0.1:3000.
// Exercise both editions in one isolated temporary browser context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:3000';
const road=['feast','town','witness','dye','cistern','glass','hospice','lastkey'];

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-gpu','--disable-webgl']});
 try{
  const p=await browser.newPage({hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(90000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const stored=()=>p.evaluate(()=>JSON.stringify(localStorage));
  const tap=selector=>p.locator(selector).tap();
  const pins=()=>p.locator('.site').evaluateAll(nodes=>nodes.map(n=>n.dataset.anchor).sort());
  async function inspect(known){
   // Sample the actual mask. Every western district under a chip must be
   // transparent, including town. Every future district stays opaque.
   const alpha=await p.locator('[data-varda-clouds]').evaluate(async(canvas,ids)=>{
    const {coords}=await import('/varda/atlas-paint.mjs');
    const g=canvas.getContext('2d');
    const city=document.querySelector('#painted').getBoundingClientRect();
    for(const layer of [canvas,document.querySelector('[data-varda-lights]')]){
     const box=layer.getBoundingClientRect();
     if(['x','y','width','height'].some(k=>Math.abs(box[k]-city[k])>1))throw Error('Map layers diverged');
     if(getComputedStyle(layer).pointerEvents!=='none')throw Error('Painting blocks gestures');
    }
    return ids.map(id=>{
     const [x,y]=coords[id];
     return g.getImageData(x*canvas.width,y*canvas.height,1,1).data[3];
    });
   },road);
   assert.deepEqual(alpha,road.map(id=>known.includes(id)?0:255));
   assert.deepEqual(await pins(),[...known].sort());
  }
  await p.addInitScript(()=>{
   window.lift=[];
   new MutationObserver(records=>{
    for(const record of records){
     for(const node of record.addedNodes)if(node.matches?.('[data-varda-lift]'))window.lift.push('begin');
     for(const node of record.removedNodes)if(node.matches?.('[data-varda-lift]'))window.lift.push('end');
    }
   }).observe(document,{subtree:true,childList:true});
  });
  for(const v of [1,2]){
   const go=async(id='')=>{
    await p.goto(base+'/varda/?v='+v+'&screen=atlas'+(id?'&battle='+id:''));
    await p.waitForSelector('body[data-ready=true] .site.picked');
   };
   await go();
   const before=await stored(),initial=['feast','town'];
   assert.equal(await p.locator('[data-varda-lift],.vb-detail,[data-overview]').count(),0);
   for(const [width,height] of [[320,480],[390,844],[844,390],[1366,768]]){
    await p.setViewportSize({width,height});
    await tap('[data-act=focus]');
    await inspect(initial);
    await p.locator('[data-anchor=town]').tap({trial:true});
    await p.locator('[data-anchor=feast]').tap({trial:true});
    const close=await p.locator('#painted').boundingBox();
    await tap('[data-act=north]');
    assert.ok((await p.locator('#painted').boundingBox()).width<close.width);
    await inspect(initial);
   }
   await p.keyboard.press('ArrowRight');
   await inspect(initial);
   await go('lastkey');
   await tap('[data-act=north]');
   await inspect([...initial,'lastkey']);
   assert.equal(await p.locator('#vb-title').innerText(),'The Last Key');
   assert.equal(await stored(),before);
   await go();
   for(let i=1;i<=6;i++){
    await p.evaluate(async wins=>{
     const {ctx}=await import('/varda/main.mjs');
     if(!ctx.writeBattle(null,{...ctx.profile,varda:wins}))throw Error('Could not prepare victory');
    },road.filter(id=>id!=='town').slice(0,i));
    if(i===1){
     await p.emulateMedia({reducedMotion:'no-preference'});
     await p.goto(base+'/varda/?v='+v+'&screen=atlas&battle=witness&from=feast');
     await p.waitForFunction(()=>window.lift?.includes('end'));
     assert.deepEqual(await p.evaluate(()=>window.lift),['begin','end']);
     await p.emulateMedia({reducedMotion:'reduce'});
    }else await go();
    await tap('[data-act=north]');
    await inspect(road.slice(0,i+2));
   }
   console.log('V'+v+' cloud mask, overview, keyboard, direct links and all seven districts passed');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
