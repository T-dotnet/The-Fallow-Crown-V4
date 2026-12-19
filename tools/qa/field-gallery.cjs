const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--disable-dev-shm-usage','--disable-gpu']});
 const url=process.argv[2]||'https://fallow-crown-cinema.lagpostadi.chatgpt.site/field/';
 const errors=[];
 try{
  const p=await b.newPage({ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
  p.setDefaultTimeout(75000);
  await p.goto(url,{waitUntil:'domcontentloaded'});
  const plates=p.locator('nav button');
  await plates.first().waitFor();
  const total=await plates.count();
  assert.ok(total>=8);
  let tests=0;
  for(const [width,height] of [[320,568],[393,852],[844,390],[1055,979],[1728,1117]]){
   await p.setViewportSize({width,height});
   for(let i=0;i<total;i++){
    const tab=plates.nth(i);
    await tab.click();
    await p.waitForFunction(j=>document.querySelectorAll('nav button')[j].getAttribute('aria-pressed')==='true',i);
    for(const k of [0,1,2]){
     if(k&&!(await p.locator('#compare').isVisible()))break;
     if(k)await p.locator('#compare').click();
     const d=await p.evaluate(async()=>{
      const $=s=>document.querySelector(s),img=$('#shot');
      await img.decode();await document.fonts.ready;
      return [img.currentSrc===$('#full').href&&img.currentSrc===$('#zoom').href,img.naturalWidth,document.documentElement.scrollWidth,innerWidth];
     });
     assert(d[0]&&d[1]>300&&d[2]<=d[3],JSON.stringify({d,k,i}));tests++;
    }
   }
   await p.keyboard.press('ArrowRight');
   await p.waitForFunction(()=>document.querySelector('nav button').getAttribute('aria-pressed')==='true');
   if(process.env.QA_DIR)await p.screenshot({path:path.join(process.env.QA_DIR,'gallery-'+width+'.jpg'),quality:90});
  }
  assert.deepEqual(errors,[]);
  console.log({url,total,tests,errors});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
