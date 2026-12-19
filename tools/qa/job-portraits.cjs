// Capture each outfit in the shipped fitting room, with its real camera.
// QA_SHOTS points outside the published tree. No profile is read or written.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:9044',out=process.env.QA_SHOTS||'/tmp/job-portraits';
const [width,height]=String(process.env.QA_SIZE||'790x900').split('x').map(Number);
mkdirSync(out,{recursive:true});
(async()=>{
 const errors=[];
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
   ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',ignoreHTTPSErrors:true});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,320))});
 await page.route('**/v2/jobs/proof.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>body,figure{margin:0}canvas{display:block;width:100vw;height:100vh}</style><figure><canvas></canvas><aside></aside></figure>'}));
 await page.goto(base+'/v2/jobs/proof.html');
 const names=await page.evaluate(async()=>{
  const [{portrait},{jobs}]=await Promise.all([import('./portrait.mjs'),import('../../varda/gear.mjs')]);
  window.dress=await portrait(document.querySelector('canvas'),document.querySelector('aside'));
  return jobs.map(j=>j.id);
 });
 for(const id of (process.argv[2]?process.argv.slice(2):names)){
  await page.evaluate(id=>dress({job:id,weapon:'sword',shield:'sun'}),id);
  await page.waitForFunction(id=>document.querySelector('canvas').dataset.fitting===id+'-sword-sun',id);
  writeFileSync(out+'/'+id+'.jpg',await page.screenshot({type:'jpeg',quality:95}));
  console.log(id,'ready');
 }
 if(errors.length)throw Error(errors.join(' / '));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
