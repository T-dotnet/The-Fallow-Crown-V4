// In-game fitting room checks, with real WebGL rendering in isolated saves.
// QA_SHOTS goes outside dist. Runs without canvas stubs, hash tricks or fixtures.
const {chromium}=require('playwright');
const {mkdirSync,writeFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const out=process.env.QA_SHOTS||'/tmp/fallow-fittings';
const base=process.env.BASE||'http://127.0.0.1:9044';
const routes={
 v2:'/v2/jobs/?battle=glassfen&back=town',
 v1:'/glassfen-3d.html?panel=jobs&back=map&from=glassfen',
 city:'/varda/?v=2&screen=jobs&battle=feast',
 winter:'/v2/jobs/?battle=thresh&back=town&region=2',
 kiln:'/lantern/?v=1&screen=jobs&battle=kiln',
 ferry:'/lantern/?v=2&screen=jobs&battle=mooring'
};
const defaults=['v2:1500x955:ranger','v2:390x844:censer','v1:1280x800:lancer','city:1440x938:regent','kiln:390x844:scribe','ferry:1344x850:duelist'];
const scenarios=process.argv.length>2?process.argv.slice(2):defaults;
mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:!process.env.DISPLAY,executablePath:process.env.BROWSER||'/usr/bin/chromium',args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--disable-hang-monitor','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
 for(const spec of scenarios){
  const [key,size,role]=spec.split(':'),[width,height,deviceScaleFactor=1]=size.split('x').map(Number);
  const phone=width<540||height<550,pre=key+'-'+size+'-',v1=key==='v1',v2=key==='winter'||key==='v2';
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,reducedMotion:'reduce',deviceScaleFactor,ignoreHTTPSErrors:true});
  const errors=[];
  page.setDefaultTimeout(125000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(/INVALID_OPERATION|shader error|context lost/i.test(e.text()))errors.push(e.text().slice(-200))});
  const get=s=>page.locator(s).first();
  async function present(name){
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
   const info=await page.evaluate(()=>{
    const rect=n=>n.getBoundingClientRect();
    const sel=document.querySelector('.arm-job[aria-pressed=true],.arm-piece[aria-pressed=true]');
    const canvas=document.querySelector('figure canvas, canvas');
    return [canvas?.width,canvas?.height,canvas?.dataset.fitting,Math.round(rect(sel).x),document.documentElement.scrollWidth-innerWidth];
   });
   assert.ok(info[0]>120&&info[1]>120&&info[4]<=1,JSON.stringify(info));
   writeFileSync(out+'/'+pre+name+'.jpg',await page.screenshot({type:'jpeg',quality:95}));
   console.log(spec,name,info.join(' '));
  }
  try{
   await page.goto(base+routes[key],{waitUntil:'domcontentloaded'});
   await get('.arm-job').waitFor({state:'visible'});
   if(!v1)await get('canvas[data-fitting]').waitFor({state:'attached'});
   const select=get('.arm-job['+(v2||v1?'data-value':'data-id')+'="'+role+'"]');
   await select.click();
   if(!v1)await page.waitForFunction(id=>document.querySelector('canvas[data-fitting]')?.dataset.fitting.includes(id),role);
   await present('job');
   await get('[data-arm-open=job]').click();
   await get('dialog.arm-index[open]').waitFor();
   assert.equal(await page.locator('dialog.arm-index [data-entry]').count(),16);
   await present('directory');
   await get('dialog.arm-index [data-back]').click();
   await get(v1?'.cp-tabs [data-value=gear]':v2?'[data-tab=gear]':'[data-do=tab][data-id=gear]').click();
   await get('.arm-piece[data-ref=gsceptre]').click();
   await get('.arm-compare').waitFor();
   if(!v1)await page.waitForFunction(()=>document.querySelector('canvas[data-fitting]').dataset.fitting.includes('sceptre'));
   await present('compare');
   await get('[data-arm-open=gear]').click();
   await get('dialog.arm-index[open]').waitFor();
   await present('gear');
   await page.keyboard.press('Escape');
   assert.deepEqual(errors,[]);
  }catch(err){
   console.log(spec,page.url(),errors,String(err).slice(-560));
   console.log((await page.locator('body').innerText()).slice(0,280));
   process.exitCode=1;
  }finally{await page.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
