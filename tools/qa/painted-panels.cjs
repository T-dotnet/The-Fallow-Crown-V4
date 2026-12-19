// CHROME_BIN=/usr/bin/chromium node tools/qa/painted-panels.cjs http://127.0.0.1:3000
// Set QA_WEBGL=1 to exercise GPU reconstruction underneath the brushwork.
// QA_QUICK=1 runs only the original V2 return-to-battle case.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.argv[2]||'http://127.0.0.1:3000').replace(/\/$/,'');
const webgl=process.env.QA_WEBGL==='1';
const args=webgl?['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']:['--disable-webgl','--disable-gpu'];

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:[...args,'--disable-dev-shm-usage']});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:960,height:610},deviceScaleFactor:2,reducedMotion:'reduce'});
  page.setDefaultTimeout(150000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  page.on('console',e=>{if(/original painted atlas|GL_INVALID|Shader Error/i.test(e.text()))errors.push(e.text())});
  const winter=['loafbridge','scales'];
  const cases=[
   ['/v2/map/?battle=scales&back=battle',winter],
   ['/crown.html?screen=map&chapter=scales&capture=1',winter],
   ['/v2/map/?battle=glassfen',['glassfen','reedmarket']],
   ['/varda/?v=1',['feast']],
   ['/varda/?v=2',['feast']]
  ];
  async function inspect(keys){
   await page.waitForFunction(keys=>{
    const imgs=[...document.querySelectorAll('#atlas-plates img:not([hidden])')];
    return imgs.length===keys.length&&imgs.every(e=>keys.includes(e.dataset.site)&&e.style.opacity==='1');
   },keys);
   if(webgl)await page.waitForSelector('#engraving:visible');
   const state=await page.evaluate(()=>{
    const plate=document.querySelector('#atlas-plates'),art=document.querySelector('#painted');
    const gl=document.querySelector('#engraving')?.getContext('webgl2');
    const a=plate.getBoundingClientRect(),b=art.getBoundingClientRect();
    return {
     aligned:['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<=1),
     interactive:getComputedStyle(plate).pointerEvents,
     opacity:getComputedStyle(plate).opacity,
     layers:[...plate.querySelectorAll('img:not([hidden])')].map(el=>el.dataset.site).sort(),
     gpu:gl?[gl.drawingBufferWidth,gl.getError()]:null
    };
   });
   assert.deepEqual(state,{aligned:true,interactive:'none',opacity:'1',layers:keys,gpu:webgl?[1920,0]:null});
  }
  for(const [path,keys] of cases){
   await page.goto(base+path);
   await page.waitForSelector('[data-ready=true] .site.picked');
   await inspect(keys);
   await page.locator('[data-act=north]').click();
   assert.equal(await page.locator('#atlas-plates').isVisible(),false);
   await page.locator('[data-act=focus]').click();
   await inspect(keys);
   console.log(path,keys.join(', '),webgl?'WebGL':'fallback','passed');
   if(process.env.QA_QUICK==='1')break;
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
