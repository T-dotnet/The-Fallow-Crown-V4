const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fg-plates/public';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 const errors=[];
 try{
  for(const [w,h,dpr,name] of [[931,656,2,'ledger-hd'],[1024,586,2,'ledger-mac'],[2048,1173,1,'ledger-wide'],[1920,1080,2,'ledger-4k']]){
   const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
   page.setDefaultTimeout(180000);page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
   page.on('console',e=>{if(/GL_INVALID|INVALID_FRAMEBUFFER|Shader Error|original painted atlas|WebGL: INVALID|^ERROR:/i.test(e.text())){errors.push(e.text());console.error(e.text())}});
   await page.goto((process.argv[2]||'http://127.0.0.1:3000')+'/crown.html?screen=map&chapter=glassfen&back=battle&v=39&capture');
   await page.waitForFunction(()=>document.querySelectorAll('#atlas-plates img').length>=2&&[...document.querySelectorAll('#atlas-plates img')].every(e=>e.naturalWidth>1300&&e.style.opacity==='1'));
   await page.waitForSelector('#engraving:visible');
   await page.waitForFunction(()=>document.body.dataset.ready==='true');
   const meta=await page.evaluate(()=>{
    let c=document.querySelector('#engraving');
    return [c.width,c.height,c.getContext('webgl2').getError(),...[...document.querySelectorAll('#atlas-plates img')].map(e=>[e.naturalWidth,Math.round(e.getBoundingClientRect().width*devicePixelRatio)])];
   });
   assert.equal(meta[0],w*dpr);assert.equal(meta[2],0);
   await page.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:94,timeout:180000});
   console.log(name,meta);
   await page.close();
  }
 }finally{await browser.close()}
 assert.deepEqual(errors,[]);
})().catch(err=>{console.error(err);process.exitCode=1});
