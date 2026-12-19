// node tools/qa/v1-relay.cjs [direct battle URL] [width] [height]
// Seed the party in an isolated context. Resolve all orders via battle controls.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const [base='http://127.0.0.1:3000/glassfen-3d.html',w='1170',h='768']=process.argv.slice(2);
const width=Number(w),height=Number(h),touch=width<600||height<450;
const out=process.env.QA_DIR;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',headless:!process.env.DISPLAY,
  args:['--disable-gpu-watchdog','--disable-hang-monitor','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=gl']});
 try{
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,ignoreHTTPSErrors:process.env.QA_INSECURE==='1'});
  p.setDefaultTimeout(420000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
  const url=new URL(base);url.searchParams.set('capture','');url.searchParams.set('new','1');
  await p.goto(url.href);
  await p.waitForFunction(()=>window.glassfen||!document.querySelector('#rescue').hidden);
  await p.evaluate(async()=>{
   const app=window.glassfen,{vm,stage}=app,party=['archer','mage'];
   const {start}=await import('./shrine/encounter.mjs');
   vm.profile={...vm.profile,party,roster:party};vm.s=start(vm.profile);
   await stage.prepareAllies(vm.s);app.calculate(true);app.paint();await document.fonts.ready;
  });
  const read=()=>p.evaluate(()=>{const {vm}=window.glassfen;return [vm.mode,vm.selected,vm.s.turn]});
  async function check(key,tile=''){
   const state=await read();console.log(state);assert.deepEqual(state,[key,tile,1]);
  }
  async function shot(name){
   if(!out)return;
   await p.evaluate(async()=>{window.glassfen.paint();await Promise.all([...document.images].filter(v=>v.closest('#hud')).map(v=>v.decode()))});
   await p.screenshot({path:out+'/'+name+'-'+width+'.jpg',type:'jpeg',quality:95,animations:'disabled'});
  }
  async function control(key){
   const button=p.locator('[data-do="'+key+'"]:visible').first();
   assert.ok(await button.count(),key+' button missing');
   if(touch)await button.tap();else await button.click();
   await p.evaluate(()=>{const g=window.glassfen;if(g.vm.busy)g.skip();g.paint()});
  }
  const pick=id=>p.evaluate(tile=>window.glassfen.send('field',tile),id);
  await check('move');await shot('crossing');
  await pick('E6');await control('confirm');await check('lightning');
  await pick('I6');await control('confirm');await check('move-archer');await shot('ivo');
  await pick('C5');await control('confirm');await check('art-archer');
  await pick('D3');await check('art-archer','D3');await control('cancel');await check('art-archer');
  await control('undo');await check('move-archer');
  await pick('C5');await control('confirm');await check('art-archer');await shot('archery');
  await pick('D3');await control('confirm');await check('move-mage');
  assert.deepEqual(errors,[]);console.log('OK',width,height);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
