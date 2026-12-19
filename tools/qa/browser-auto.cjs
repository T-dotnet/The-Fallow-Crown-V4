// Run Chromium Auto through the on-screen control on the deployed page.
// Each route gets fresh storage. No capture parameter, mock stage, preloaded
// wins, save edits, timer override, or changes to the game or camera logic.
// On software-only workers QA_SAMPLE=N can submit one in N WebGL frames.
// All simulation steps, 3D poses and actual camera placements still run.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE||'http://127.0.0.1:9044';
const [width,height]=(process.env.QA_SIZE||'960x640').split('x').map(Number);
const stride=Number(process.env.QA_SAMPLE||1);
const timeout=Number(process.env.QA_TIMEOUT||1200000);
const ui={viewport:{width,height},ignoreHTTPSErrors:true};
async function connect(stride){
 const T=await import('/shrine/vendor/three.module.min.js');
 const project=T.OrthographicCamera.prototype.updateProjectionMatrix;
 let count=0,reference,previous,first=null,peak=1,min=1,drift=0,step=0,last=1,finite=true,submitted=0;
 const turns=[];
 const heading=document.querySelector('#play')?'#top':'.bh-top';
 let token='';
 T.OrthographicCamera.prototype.updateProjectionMatrix=function(...args){
  const result=project.apply(this,args);
  // Only the positive-height view of the board. Water reflection is below
  // the horizon, the shadow camera has far=45, the composite pass spans 2.
  if(this.right>1.01&&this.position.y>0&&this.far===90){
   const span=this.right-this.left,quaternion=this.quaternion;
   if(!first){first=span;previous=span;reference=quaternion.clone()}
   count++;
   last=first/span;peak=Math.max(last,peak);min=Math.min(last,min);
   step=Math.max(step,Math.abs(span/previous-1));
   drift=Math.max(drift,reference.angleTo(quaternion)*180/Math.PI);
   finite=finite&&this.position.toArray().every(Number.isFinite)&&Number.isFinite(peak+min+drift);
   previous=span;
   const info=document.querySelector(heading)?.innerText.match(/(?:ROUND|TURN)\s+(\d+)/i)?.[1];
   if(info&&token!==info){turns.push(+info);token=info}
  }
  return result;
 };
 let show=true;
 if(stride>1){
  const proto=WebGL2RenderingContext.prototype;
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const submit=proto[name];
   proto[name]=function(...args){if(show)return submit.apply(this,args)};
  }
 }
 let n=0;
 function tick(){
  show=n++%stride===0;
  if(show)submitted++;
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
 window.autoAudit=()=>({count,first,peak,min,drift,step,last,finite,turns,submitted});
}
(async()=>{
 const {battleRoutes}=await import('./battle-routes.mjs');
 const routes=battleRoutes(process.argv.slice(2));
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',
  headless:!process.env.DISPLAY,args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage',
   '--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
   ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const failures=[];
 try{
  for(const {key,route,id} of routes){
   const page=await browser.newPage(ui),errors=[],t=Date.now();
   page.setDefaultTimeout(180000);
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
   try{
    await page.goto(base+route+(route.includes('?')?'&':'?')+'new=1',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('body[data-ready=true]');
    if(id!=='choir'&&id!=='glassfen')assert.equal(new URL(page.url()).searchParams.get('battle'),id);
    await page.evaluate(connect,stride);
    await page.waitForFunction(()=>window.autoAudit().count>0);
    await page.locator('button[data-do=auto]:visible').first().click();
    await page.waitForFunction(()=>document.querySelector('.bh-auto[aria-pressed=true],#play.automatic'));
    console.error(key,'Auto on',new URL(page.url()).pathname,Math.round((Date.now()-t)/1000)+'s');
    await page.waitForFunction(()=>document.querySelector('dialog[open],.ch-result')||
     !document.querySelector('.bh-auto[aria-pressed=true],#play.automatic'),null,{timeout,polling:300});
    const outcome=await page.evaluate(()=>{
     const report=window.autoAudit(),modal=document.querySelector('.ch-result,dialog[open]');
     const label=(modal?.querySelector('h1,h2,[id$=title]')?.textContent||modal?.innerText||'').slice(0,160);
     const result=/victory|bells answer|beacon burns/i.test(label)?'win':/defeat|fell silent|went dark/i.test(label)?'loss':'paused';
     const gl=Array.from(document.querySelectorAll('canvas')).map(c=>c.getContext('webgl2')).find(Boolean);
     return {result,label,...report,webgl:gl?.getError(),contextLost:gl?.isContextLost()};
    });
    console.log(JSON.stringify({key,...outcome,seconds:Math.round((Date.now()-t)/100)/10,width,height,stride,errors}));
    assert.ok(outcome.finite&&outcome.count>5);
    assert.equal(outcome.contextLost,false);assert.equal(outcome.webgl,0);
    assert.deepEqual(errors,[]);
    assert.ok(outcome.peak<1.16&&outcome.drift<.01&&Math.abs(outcome.last-1)<.01,'Camera drift');
    assert.equal(outcome.result,'win');
   }catch(e){
    failures.push(key);
    console.error(key,e.message.slice(0,320),errors.slice(0,3),await page.evaluate(()=>[window.autoAudit?.(),document.body.innerText.slice(-350)]).catch(()=>[]));
   }finally{await page.close()}
  }
 }finally{await browser.close()}
 console.error('Finished',routes.length,'browser battles. Failures',failures);
 assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
