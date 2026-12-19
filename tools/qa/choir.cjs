// Play the public encounter using its real buttons. Disable only animation time.
// No campaign profile and no state injection. Session storage must be unchanged.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/choir-play';fs.mkdirSync(out,{recursive:true});
const base=process.argv[2]||'http://127.0.0.1:3000';
const route=[
 'move F7, guard, move J7, pin J3, move D6, frost D3, end',
 'select sela, move D5, ring D4, select ivo, move J5, ring J4, move F5, strike F4, end',
 'bash F4, select ivo, strike F4, select sela, storm F4, end',
 'strike F4, select ivo, strike F4, select sela, strike F4'
];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:!process.env.DISPLAY,args:[
 '--disable-gpu-watchdog','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
 ...(process.env.DISPLAY?['--use-gl=angle','--use-angle=gl']:[])]});
 try{
  const w=Number(process.env.WIDTH)||960,h=Number(process.env.HEIGHT)||592;
  const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:true,ignoreHTTPSErrors:process.env.QA_ALLOW_TEST_CERT==='1'});
  p.setDefaultTimeout(220000);
  const errors=[];
  p.on('pageerror',m=>{console.error(m);errors.push(m.message)});
  p.on('response',resp=>{if(resp.status()>=400)errors.push([resp.url(),resp.status()])});
  await p.goto(base+'/v2/?capture');await p.waitForFunction(()=>window.choir);
  const snap=key=>p.screenshot({path:out+'/'+key+'.jpg',quality:94});
  await snap('opening');
  const data=await p.evaluate(route=>{
   const taps=[];
   const press=(id,key)=>{
    const selector='[data-do="'+id+'"]'+(key?'[data-key="'+key+'"]':'');
    const el=document.querySelector(selector);
    if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')throw Error('Missing button '+selector+' at '+taps.join(', '));
    el.click();taps.push(id+' '+(key||''));
   };
   for(const turn of route){
    for(const cmd of turn.split(', ')){
     const [id,to]=cmd.split(' ');
     if(id==='select'){press('select',to);continue}
     if(['bash','rally','pin','frost','ember','storm'].includes(id))press('arts');
     press(id);
     if(!choir.vm.pending&&to){press('list');press('tile',to)}
     if(choir.vm.target!==(to||''))throw Error('Wrong choice for '+cmd);
     press('confirm');if(choir.vm.busy)press('skip');
    }
   }
   const s=choir.vm.state;
   return {taps:taps.length,round:s.round,bells:s.bells,result:s.result,hp:s.units.map(u=>u.hp),
    dialog:document.querySelector('dialog[open] h2')?.textContent,persistent:localStorage.length,session:sessionStorage.length};
  },route);
  console.log(data,errors);
  assert.equal(data.result,'win');assert.equal(data.bells.length,2);
  assert.equal(data.persistent+data.session,0);assert.deepEqual(errors,[]);
  await snap('won');
  await p.evaluate(()=>document.querySelector('[data-do=restart]').click());
  assert.equal(await p.evaluate(()=>choir.vm.state.round),1);
  console.log('passed a full 4-round victory, reset, and save isolation');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
